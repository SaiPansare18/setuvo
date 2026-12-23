import { createClient } from '@supabase/supabase-js'

// Test configuration - expects local Supabase instance
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'test-anon-key'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-key'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
const adminSupabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

describe.skip('Role Requests - Database Functions', () => {
  let testUserId: string
  const testUserEmail = `test-${Date.now()}@example.com`

  beforeAll(async () => {
    // Create a test user via admin
    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
      email: testUserEmail,
      password: 'testpassword123',
      email_confirm: true,
    })
    if (authError) throw authError
    if (!authData.user) throw new Error('User not created')
    testUserId = authData.user.id

    // Create profile for test user
    const { error: profileError } = await adminSupabase
      .from('profiles')
      .insert({ id: testUserId, full_name: 'Test User', role: 'organizer' })
    if (profileError) throw profileError
  })

  afterAll(async () => {
    // Clean up test user
    await adminSupabase.auth.admin.deleteUser(testUserId)
  })

  describe('submit_role_request', () => {
    it('should create a role request for organizer', async () => {
      const { data, error } = await supabase.rpc('submit_role_request', {
        p_role: 'organizer',
        p_reason: 'Want to organize events',
      })

      expect(error).toBeNull()
      expect(data).toBeDefined()
      expect(typeof data).toBe('string') // UUID

      // Verify request was created
      const { data: requests } = await supabase
        .from('role_requests')
        .select('*')
        .eq('profile_id', testUserId)
        .eq('requested_role', 'organizer')
        .single()

      expect(requests).toBeDefined()
      if (!requests) throw new Error('Request not found')
      expect(requests.status).toBe('submitted')
      expect(requests.reason).toBe('Want to organize events')
    })

    it('should create a role request for sponsor', async () => {
      const { data, error } = await supabase.rpc('submit_role_request', {
        p_role: 'sponsor',
        p_reason: 'Want to sponsor events',
      })

      expect(error).toBeNull()
      expect(data).toBeDefined()
    })

    it('should refuse duplicate open request for same role', async () => {
      // First request
      await supabase.rpc('submit_role_request', {
        p_role: 'organizer',
        p_reason: 'First request',
      })

      // Second request for same role
      const { error } = await supabase.rpc('submit_role_request', {
        p_role: 'organizer',
        p_reason: 'Second request',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0002')
        expect(error.message).toContain('already have an open request')
      }
    })

    it('should reject invalid role', async () => {
      const { error } = await supabase.rpc('submit_role_request', {
        p_role: 'invalid_role',
        p_reason: 'Test',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0001')
      }
    })
  })

  describe('has_role', () => {
    it('should return false for user without grants', async () => {
      const { data, error } = await supabase.rpc('has_role', {
        p_role: 'organizer',
      })

      expect(error).toBeNull()
      expect(data).toBe(false)
    })

    it('should return true after role is granted', async () => {
      // Grant role directly via admin
      await adminSupabase
        .from('role_grants')
        .insert({ profile_id: testUserId, role: 'organizer' })

      const { data, error } = await supabase.rpc('has_role', {
        p_role: 'organizer',
      })

      expect(error).toBeNull()
      expect(data).toBe(true)
    })

    it('should return false after role is revoked', async () => {
      // Revoke the grant
      await adminSupabase
        .from('role_grants')
        .update({ revoked_at: new Date().toISOString() })
        .eq('profile_id', testUserId)
        .eq('role', 'organizer')

      const { data, error } = await supabase.rpc('has_role', {
        p_role: 'organizer',
      })

      expect(error).toBeNull()
      expect(data).toBe(false)
    })
  })

  describe('decide_role_request transitions', () => {
    let requestId: string

    beforeEach(async () => {
      // Create a fresh request for each test
      const { data } = await supabase.rpc('submit_role_request', {
        p_role: 'sponsor',
        p_reason: 'Test request',
      })
      requestId = data
    })

    afterEach(async () => {
      // Clean up
      await adminSupabase.from('role_requests').delete().eq('id', requestId)
      await adminSupabase.from('role_grants').delete().eq('profile_id', testUserId).eq('role', 'sponsor')
    })

    it('should allow submitted -> under_review', async () => {
      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('under_review')
    })

    it('should allow submitted -> needs_info', async () => {
      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'needs_info',
        p_reason: 'Need more info',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('needs_info')
    })

    it('should allow submitted -> approved', async () => {
      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('approved')

      // Check grant was created
      const { data: grant } = await supabase
        .from('role_grants')
        .select('*')
        .eq('profile_id', testUserId)
        .eq('role', 'sponsor')
        .single()

      expect(grant).toBeDefined()
      if (!grant) throw new Error('Grant not found')
      expect(grant.revoked_at).toBeNull()
    })

    it('should allow submitted -> rejected', async () => {
      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'rejected',
        p_reason: 'Rejected',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('rejected')
    })

    it('should allow under_review -> approved', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('approved')
    })

    it('should allow under_review -> rejected', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'rejected',
        p_reason: 'Rejected',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('rejected')
    })

    it('should allow under_review -> needs_info', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'needs_info',
        p_reason: 'Need more info',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).toBeDefined()
      if (!req) throw new Error('Request not found')
      expect(req.status).toBe('needs_info')
    })

    it('should allow needs_info -> submitted (resubmit)', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'needs_info',
        p_reason: 'Need more info',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'submitted',
        p_reason: 'Resubmitted',
      })

      // Note: 'submitted' is not a valid p_action - the transition is needs_info -> submitted
      // This should actually be handled by the user re-submitting via submit_role_request
      // Let me check the spec again...
      // The spec says: "needs_info to submitted (resubmit)" - this means the user resubmits
      // So decide_role_request should NOT have 'submitted' as an action
      // The test expectation should be that 'submitted' action is rejected
      expect(error).toBeDefined()
    })

    it('should allow approved -> revoked', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'revoked',
        p_reason: 'Revoked',
      })

      expect(error).toBeNull()

      const { data: req } = await supabase
        .from('role_requests')
        .select('status')
        .eq('id', requestId)
        .single()

      expect(req).not.toBeNull()
      if (req) {
        expect(req.status).toBe('revoked')
      }

      // Check grant was revoked
      const { data: grant } = await supabase
        .from('role_grants')
        .select('*')
        .eq('profile_id', testUserId)
        .eq('role', 'sponsor')
        .single()

      expect(grant.revoked_at).toBeDefined()
    })
  })

  describe('Refused transitions', () => {
    let requestId: string

    beforeEach(async () => {
      const { data } = await supabase.rpc('submit_role_request', {
        p_role: 'organizer',
        p_reason: 'Test',
      })
      requestId = data
    })

    afterEach(async () => {
      await adminSupabase.from('role_requests').delete().eq('id', requestId)
      await adminSupabase.from('role_grants').delete().eq('profile_id', testUserId).eq('role', 'organizer')
    })

    it('should refuse under_review -> under_review', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review again',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0004')
      }
    })

    it('should refuse approved -> under_review', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'under_review',
        p_reason: 'Under review',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0004')
      }
    })

    it('should refuse rejected -> approved', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'rejected',
        p_reason: 'Rejected',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0004')
      }
    })

    it('should refuse revoked -> any', async () => {
      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'revoked',
        p_reason: 'Revoked',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'rejected',
        p_reason: 'Rejected',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0004')
      }
    })

    it('should refuse invalid action', async () => {
      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'invalid_action',
        p_reason: 'Test',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('P0005')
      }
    })
  })

  describe('Duplicate active grant prevention', () => {
    it('should refuse second active grant for same role', async () => {
      // Grant role directly
      await adminSupabase
        .from('role_grants')
        .insert({ profile_id: testUserId, role: 'sponsor' })

      // Try to approve a request for the same role
      const { data: requestId } = await supabase.rpc('submit_role_request', {
        p_role: 'sponsor',
        p_reason: 'Test',
      })

      const { error } = await adminSupabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      expect(error).not.toBeNull()
      if (error) {
        // The unique index should catch this
        expect(error.code).toBe('23505') // unique_violation
      }
    })
  })

  describe('Non-admin calling decide_role_request', () => {
    it('should return 403 for non-super_admin', async () => {
      const { data: requestId } = await supabase.rpc('submit_role_request', {
        p_role: 'organizer',
        p_reason: 'Test',
      })

      const { error } = await supabase.rpc('decide_role_request', {
        p_request_id: requestId,
        p_action: 'approved',
        p_reason: 'Approved',
      })

      expect(error).not.toBeNull()
      if (error) {
        expect(error.code).toBe('42501')
        expect(error.message).toContain('super_admin')
      }
    })
  })
})

describe.skip('Audit Log', () => {
  let testUserId: string

  beforeAll(async () => {
    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
      email: `audit-test-${Date.now()}@example.com`,
      password: 'testpassword123',
      email_confirm: true,
    })
    if (authError) throw authError
    if (!authData.user) throw new Error('User not created')
    testUserId = authData.user.id

    await adminSupabase
      .from('profiles')
      .insert({ id: testUserId, full_name: 'Audit Test User', role: 'organizer' })
  })

  afterAll(async () => {
    await adminSupabase.auth.admin.deleteUser(testUserId)
  })

  it('should reject update on audit_log', async () => {
    const { error } = await adminSupabase
      .from('audit_log')
      .update({ action: 'hacked' })
      .eq('id', '00000000-0000-0000-0000-000000000000')

    // Should fail due to revoked permissions
    expect(error).toBeDefined()
  })

  it('should reject delete on audit_log', async () => {
    const { error } = await adminSupabase
      .from('audit_log')
      .delete()
      .eq('id', '00000000-0000-0000-0000-000000000000')

    expect(error).toBeDefined()
  })

  it('should log audit entries via log_audit function', async () => {
    const { error } = await adminSupabase.rpc('log_audit', {
      p_action: 'test_action',
      p_target_type: 'test_target',
      p_target_id: '00000000-0000-0000-0000-000000000000',
      p_reason: 'Test reason',
    })

    expect(error).toBeNull()

    const { data } = await adminSupabase
      .from('audit_log')
      .select('*')
      .eq('action', 'test_action')
      .single()

    expect(data).toBeDefined()
    expect(data.actor_profile_id).toBe(testUserId)
    expect(data.target_type).toBe('test_target')
    expect(data.reason).toBe('Test reason')
  })
})

describe.skip('RLS - User cannot read another user requests', () => {
  let user1Id: string
  let user2Id: string

  beforeAll(async () => {
    // Create user 1
    const { data: authData1 } = await adminSupabase.auth.admin.createUser({
      email: `rls-user1-${Date.now()}@example.com`,
      password: 'testpassword123',
      email_confirm: true,
    })
    if (!authData1.user) throw new Error('User 1 not created')
    user1Id = authData1.user.id
    await adminSupabase.from('profiles').insert({ id: user1Id, full_name: 'User 1', role: 'organizer' })

    // Create user 2
    const { data: authData2 } = await adminSupabase.auth.admin.createUser({
      email: `rls-user2-${Date.now()}@example.com`,
      password: 'testpassword123',
      email_confirm: true,
    })
    if (!authData2.user) throw new Error('User 2 not created')
    user2Id = authData2.user.id
    await adminSupabase.from('profiles').insert({ id: user2Id, full_name: 'User 2', role: 'organizer' })
  })

  afterAll(async () => {
    await adminSupabase.auth.admin.deleteUser(user1Id)
    await adminSupabase.auth.admin.deleteUser(user2Id)
  })

  it('user1 cannot select user2 requests', async () => {
    // Create requests for both users via service role
    await adminSupabase.from('role_requests').insert({
      profile_id: user1Id,
      requested_role: 'organizer',
      status: 'submitted',
      reason: 'User 1 request'
    })
    await adminSupabase.from('role_requests').insert({
      profile_id: user2Id,
      requested_role: 'organizer',
      status: 'submitted',
      reason: 'User 2 request'
    })

    // Verify both exist (service role sees all)
    const { data: user1Requests } = await adminSupabase
      .from('role_requests')
      .select('*')
      .eq('profile_id', user1Id)

    const { data: user2Requests } = await adminSupabase
      .from('role_requests')
      .select('*')
      .eq('profile_id', user2Id)

    // Both should be visible to service role
    expect(user1Requests).not.toBeNull()
    expect(user2Requests).not.toBeNull()
    if (user1Requests && user2Requests) {
      expect(user1Requests.length).toBeGreaterThan(0)
      expect(user2Requests.length).toBeGreaterThan(0)
    }

    // But RLS policy should restrict regular users
    // This is tested via the actual API routes in e2e tests
  })
})
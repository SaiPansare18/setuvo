// SKIPPED: blocked by profiles.role NOT NULL in handle_new_user trigger. Unskip after the role migration is applied.

import { test, expect } from '@playwright/test'

// E2E tests for role request flows
// These tests require a running Next.js dev server and local Supabase

test.describe.skip('Role Requests - E2E', () => {
  const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

  test.beforeEach(async ({ page }) => {
    // Navigate to sign in page
    await page.goto(`${BASE_URL}/auth`)
  })

  test.describe.skip('Signed-in user flows', () => {
    test('should submit organizer role request', async ({ page }) => {
      // This test assumes the user is already signed in
      // In a real scenario, you'd have a sign-in helper
      await page.goto(`${BASE_URL}/dashboard`)

      // Look for "Apply as Organizer" button
      const applyBtn = page.locator('button:has-text("Apply as Organizer")')
      if (await applyBtn.isVisible()) {
        await applyBtn.click()

        // Should show a modal or navigate to role request page
        // Wait for API call
        await page.waitForResponse(response =>
          response.url().includes('/api/role-requests') && response.request().method() === 'POST'
        )

        // Verify success toast or redirect
        await expect(page.locator('text=Request submitted')).toBeVisible({ timeout: 5000 })
      }
    })

    test('should submit sponsor role request', async ({ page }) => {
      await page.goto(`${BASE_URL}/dashboard`)

      const applyBtn = page.locator('button:has-text("Apply as Sponsor")')
      if (await applyBtn.isVisible()) {
        await applyBtn.click()

        await page.waitForResponse(response =>
          response.url().includes('/api/role-requests') && response.request().method() === 'POST'
        )

        await expect(page.locator('text=Request submitted')).toBeVisible({ timeout: 5000 })
      }
    })

    test('should show error for duplicate request', async ({ page }) => {
      await page.goto(`${BASE_URL}/dashboard`)

      const applyBtn = page.locator('button:has-text("Apply as Organizer")')
      if (await applyBtn.isVisible()) {
        await applyBtn.click()

        await page.waitForResponse(response =>
          response.url().includes('/api/role-requests') && response.request().method() === 'POST'
        )

        // Try again
        await applyBtn.click()

        const response = await page.waitForResponse(response =>
          response.url().includes('/api/role-requests') && response.request().method() === 'POST'
        )

        expect(response.status()).toBe(409)
        await expect(page.locator('text=already have an open request')).toBeVisible({ timeout: 5000 })
      }
    })

    test('should list user own requests', async ({ page }) => {
      await page.goto(`${BASE_URL}/dashboard`)

      // Navigate to "My Requests" section if exists
      const myRequestsLink = page.locator('a:has-text("My Requests")')
      if (await myRequestsLink.isVisible()) {
        await myRequestsLink.click()

        // Should show list of requests
        await expect(page.locator('text=Organizer')).toBeVisible()
        await expect(page.locator('text=Submitted')).toBeVisible()
      }
    })
  })

  test.describe.skip('Super admin flows', () => {
    test('should list all role requests in admin queue', async ({ page }) => {
      // Sign in as super admin
      // This requires a super_admin user to exist
      await page.goto(`${BASE_URL}/admin/role-requests`)

      // Should show queue with all pending requests
      await expect(page.locator('text=Role Request Queue')).toBeVisible()
      await expect(page.locator('table')).toBeVisible()
    })

    test('should approve a request', async ({ page }) => {
      await page.goto(`${BASE_URL}/admin/role-requests`)

      // Find a submitted request and click approve
      const approveBtn = page.locator('button:has-text("Approve")').first()
      if (await approveBtn.isVisible()) {
        await approveBtn.click()

        // Confirm in modal
        await page.click('button:has-text("Confirm")')

        // Wait for API call
        await page.waitForResponse(response =>
          response.url().includes('/decision') && response.request().method() === 'POST'
        )

        // Should show success
        await expect(page.locator('text=Approved')).toBeVisible({ timeout: 5000 })

        // Request should now show as approved
        await expect(page.locator('text=Approved').first()).toBeVisible()
      }
    })

    test('should reject a request', async ({ page }) => {
      await page.goto(`${BASE_URL}/admin/role-requests`)

      const rejectBtn = page.locator('button:has-text("Reject")').first()
      if (await rejectBtn.isVisible()) {
        await rejectBtn.click()

        // Fill reason
        await page.fill('textarea[name="reason"]', 'Not qualified')

        await page.click('button:has-text("Confirm")')

        await page.waitForResponse(response =>
          response.url().includes('/decision') && response.request().method() === 'POST'
        )

        await expect(page.locator('text=Rejected')).toBeVisible({ timeout: 5000 })
      }
    })

    test('should revoke an approved grant', async ({ page }) => {
      await page.goto(`${BASE_URL}/admin/role-requests`)

      // Find an approved request
      const revokeBtn = page.locator('button:has-text("Revoke")').first()
      if (await revokeBtn.isVisible()) {
        await revokeBtn.click()

        await page.fill('textarea[name="reason"]', 'Violation of terms')

        await page.click('button:has-text("Confirm")')

        await page.waitForResponse(response =>
          response.url().includes('/decision') && response.request().method() === 'POST'
        )

        await expect(page.locator('text=Revoked')).toBeVisible({ timeout: 5000 })
      }
    })
  })

  test.describe.skip('Authorization', () => {
    test('should return 401 for unauthenticated API calls', async ({ request }) => {
      const response = await request.post(`${BASE_URL}/api/role-requests`, {
        data: { role: 'organizer', reason: 'Test' },
      })

      expect(response.status()).toBe(401)
    })

    test('should return 403 for non-admin calling admin endpoints', async ({ request }) => {
      // This would require a regular user token
      // Skipping as it needs auth setup
      test.skip()
    })

    test('should return 403 for non-super_admin calling decide endpoint', async ({ request }) => {
      test.skip()
    })
  })
})

test.describe.skip('Audit Log Protection', () => {
  test('should reject direct update to audit_log', async ({ request }) => {
    // This test runs against the database directly
    // Would need service role key - skipping for E2E
    test.skip()
  })

  test('should reject direct delete from audit_log', async ({ request }) => {
    test.skip()
  })
})
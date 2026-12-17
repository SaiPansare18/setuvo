# Complete Auth Rebuild - Inventory of Files/Policies/Triggers/Functions to Delete or Replace

## Current Branch: `rebuild-auth-ssr`

---

## 📁 FILES TO DELETE OR REPLACE

### **Authentication Core (COMPLETE REPLACE)**

| File | Action | Reason |
|------|--------|--------|
| `src/lib/supabase/client.ts` | **REPLACE** | Uses localStorage-based session; must migrate to `@supabase/ssr` cookie-based sessions with publishable key |
| `src/lib/supabase/auth-context.tsx` | **REPLACE** | Reads role from `user_metadata` with fallback "organizer"; must read from `profiles` table via server-side `getClaims()` |
| `src/app/auth/AuthCard.tsx` | **REPLACE** | Current signup/signin logic; must implement email/password + Google OAuth with role selection, email confirmation flow |
| `src/app/auth/callback/page.tsx` | **REPLACE** | Uses `detectSessionInUrl: true` which consumes OAuth code; must use `getCallbackClient()` pattern |
| `src/app/auth/page.tsx` | **REPLACE** | Dead-end "Signed in" card; must redirect to role-based dashboard or show proper auth forms |
| `src/components/auth/RoleGate.tsx` | **REPLACE** | Client-side only; must implement server-side protection + client-side as fallback |

### **New Auth Pages to CREATE**

| File | Action | Description |
|------|--------|-------------|
| `src/app/auth/reset-password/page.tsx` | **CREATE NEW** | Forgot/reset password flow |
| `src/app/onboarding/page.tsx` | **CREATE NEW** | Role selection for Google users / existing users without role |

### **Dashboard Pages (REPLACE - currently exist but need rebuild)**

| File | Action | Reason |
|------|--------|--------|
| `src/app/dashboard/organizer/page.tsx` | **REPLACE** | Must use server-side role verification, RLS-enforced data fetching |
| `src/app/dashboard/sponsor/page.tsx` | **REPLACE** | Must use server-side role verification, RLS-enforced data fetching |

### **Pages Requiring Role-Aware Updates**

| File | Action | Reason |
|------|--------|--------|
| `src/app/organizer/page.tsx` | **UPDATE** | Add server-side role guard (organizer only) |
| `src/app/sponsors/[slug]/page.tsx` | **UPDATE** | Show "Organizers only" card for non-organizers; proposal form for organizers |
| `src/app/events/[slug]/page.tsx` | **UPDATE** | Show "Sponsors only" card for non-sponsors; enquiry form for sponsors |
| `src/app/requests/page.tsx` | **UPDATE** | Auth gate: redirect to `/auth` if signed out |
| `src/components/navigation/Navbar.tsx` | **REPLACE** | Role-aware links: different nav for organizer vs sponsor vs signed-out |

### **Middleware/Proxy (CREATE NEW)**

| File | Action | Reason |
|------|--------|--------|
| `src/middleware.ts` (or `proxy.ts` in Next.js 15+) | **CREATE NEW** | Session refresh via `@supabase/ssr`; must run on every request |

### **Database Queries (UPDATE)**

| File | Action | Reason |
|------|--------|--------|
| `src/lib/supabase/queries.ts` | **UPDATE** | Remove client-side `createUserProfile`; add server-side helpers using service role (server-only) |

### **Types (UPDATE)**

| File | Action | Reason |
|------|--------|--------|
| `src/types/index.ts` | **UPDATE** | Add types for new auth flow, server-side session claims |

---

## 🗄️ DATABASE: POLICIES TO REPLACE (via Migration)

### **Profiles Table - REPLACE ALL POLICIES**

| Current Policy | Action | New Policy |
|----------------|--------|------------|
| `profiles_select_own` | **REPLACE** | `profiles_select_own` - same (read own profile) |
| `profiles_insert_own` | **REPLACE** | `profiles_insert_own` - add check for valid role enum |
| `profiles_update_own` | **REPLACE** | **REMOVE** - role immutable after creation; only allow `full_name`, `company`, `avatar_url` updates |

### **Sponsors Table - REPLACE POLICIES**

| Current Policy | Action | New Policy |
|----------------|--------|------------|
| `sponsors_select_own` | **REPLACE** | `sponsors_select_own` - same |
| `sponsors_insert_own` | **REPLACE** | Add role check: `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'sponsor')` |
| `sponsors_update_own` | **REPLACE** | Add same role check |

### **Events Table - REPLACE POLICIES**

| Current Policy | Action | New Policy |
|----------------|--------|------------|
| `events_select_public` | **KEEP** | Public read access |
| `events_insert_organizer` | **REPLACE** | Add role check: `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'organizer')` |
| `events_update_organizer` | **REPLACE** | Add same role check |
| `events_delete_organizer` | **REPLACE** | Add same role check |

### **Sponsorship Tiers - REPLACE POLICIES**

| Current Policy | Action | New Policy |
|----------------|--------|------------|
| `tiers_select_public` | **KEEP** | Public read access |
| `tiers_insert_organizer` | **REPLACE** | Add role check on organizer |
| `tiers_update_organizer` | **REPLACE** | Add role check on organizer |
| `tiers_delete_organizer` | **REPLACE** | Add role check on organizer |

### **Sponsorship Requests - KEEP (workflow unchanged)**

| Current Policy | Action |
|----------------|--------|
| `requests_select_related` | **KEEP** - two-way workflow preserved |
| `requests_insert_own` | **KEEP** |
| `requests_update_own` | **KEEP** |
| `requests_delete_own` | **KEEP** |

### **Sponsor Shortlists - REPLACE POLICIES**

| Current Policy | Action | New Policy |
|----------------|--------|------------|
| `shortlists_select_own` | **REPLACE** | Add role check: sponsor only |
| `shortlists_insert_own` | **REPLACE** | Add role check: sponsor only |
| `shortlists_delete_own` | **REPLACE** | Add role check: sponsor only |

---

## ⚡ DATABASE: TRIGGERS & FUNCTIONS TO CREATE

| Object | Action | Description |
|--------|--------|-------------|
| `enforce_role_immutable()` | **CREATE** | Trigger function: reject any UPDATE on `profiles` that changes `role` |
| `profiles_role_immutable` | **CREATE** | Trigger: `BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION enforce_role_immutable()` |
| `create_profile_on_signup()` | **CREATE/UPDATE** | Trigger function: create profile row on auth signup; accept `NULL` role for Google users |
| `on_auth_user_created` | **CREATE/UPDATE** | Trigger: `AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION create_profile_on_signup()` |

---

## 📦 DEPENDENCIES TO ADD

| Package | Version | Purpose |
|---------|---------|---------|
| `@supabase/ssr` | latest | Cookie-based session management (replaces localStorage) |

---

## 🔑 ENVIRONMENT VARIABLES (No changes - already configured)

| Variable | Used For |
|----------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Publishable key - browser safe |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key - browser safe |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** - NEVER exposed to browser |

---

## ✅ WHAT STAYS UNCHANGED (User Confirmed)

- Public pages: `/`, `/events`, `/events/[slug]` (browse), `/sponsors`, `/sponsors/[slug]` (browse)
- Sponsorship workflow: requests, shortlists, two-way direction
- Database data: events, sponsors, tiers, requests, shortlists
- User accounts in `auth.users` (preserve)
- Design tokens: rounded-2xl cards, ink/ember palette, bone/bone-dim text, font-display
- UI components: EventCard, RequestCard, Reveal animations, etc.

---

## 📋 APPROVAL REQUIRED

**Please review this inventory and confirm:**

1. ✅ All files listed for DELETE/REPLACE are correct
2. ✅ All database policies to replace are correct  
3. ✅ All new triggers/functions to create are correct
4. ✅ Dependency addition (`@supabase/ssr`) is approved
5. ✅ No items missing that should be included

**Once approved, I will:**
1. Commit current state to `rebuild-auth-ssr` branch
2. Install `@supabase/ssr`
3. Create new middleware/proxy.ts for session refresh
4. Create database migration for RLS hardening + triggers
5. Build all new auth pages and dashboards
6. Update all imports and role checks
7. Run lint, typecheck, build, and manual verification tests
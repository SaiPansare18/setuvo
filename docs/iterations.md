# Iterations

## Iteration 1

### Known Blockers

- **Cause:** The `handle_new_user` trigger in `20260101000001_auth_rebuild_rls.sql` writes a `null` role into `profiles.role`, which has a `NOT NULL` constraint.
- **Fix:** Remove `profiles.role` after moving all role checks to `has_role()` (which reads `role_grants.role`).
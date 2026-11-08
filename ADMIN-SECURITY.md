# Management security rollout

## Applied changes
- `0003_add_owner_role.sql`: additive owner enum value.
- `0004_secure_single_owner_access.sql`: verifies confirmed target account, singleton owner index, controlled owner backfill, owner effective admin inheritance, reduced profile/role grants.
- Only the verified account `52a64cda-614d-4734-89b9-a346cb08f2a5` received owner. Existing customer membership is retained; no admin membership was added.
- `/admin` uses the authenticated layout and a server function that reads the caller's role under RLS before returning any management data. No products/orders management operations exist.
- Shared auth session synchronizes header/account; logout checks errors and clears query cache.

## Verified
- Four role-rule tests pass: guest/customer denied, admin/owner allowed.
- Browser: guest redirected from `/admin`, direct unauthenticated server-function request rejected with no owner payload, owner panel renders and survives refresh, header changes with session, logout blocks subsequent management access. No browser runtime errors observed.
- Authenticated Data API: owner and effective admin permissions true, no owner admin row, own profile readable, client role mutation denied (zero-match target, no data altered).
- Anonymous Data API denies profiles and roles. Catalog grants inspect correctly: authenticated profiles SELECT/UPDATE only and roles SELECT only; anon neither; RLS enabled.
- Exactly one owner and zero admins; singleton unique index confirmed.
- Real separate customer and admin browser/RLS scenarios were NOT run. No administrator was created for testing. Cross-customer writes and profile updates were not executed to preserve data.

## Rollback (not executed)
Use a reviewed compensating migration, not deletion of migration history. Remove `/admin` entry points first or keep their fail-closed checks. Restore the previous exact `has_role` body and previous grants only if explicitly approved; this reintroduces broader base permissions and is not recommended.
Revoke only the target's owner role through an approved controlled change; retain its pre-existing customer row and every profile. The enum value and singleton index can remain unused, avoiding destructive schema changes. Restore the previous frontend files if necessary. No automatic rollback is installed or claimed.

## Deliberate limits
No customer/product edits, additional admins, paid services, payment integration or publish. The backend is shared with the published site: applied permission/role changes take effect there immediately even though frontend changes were not published.
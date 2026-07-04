-- audit_log_immutability.sql
--
-- Run this ONCE, after your first `prisma migrate dev` (so the audit_logs
-- table already exists). It creates a restricted role that the running
-- application uses instead of the Postgres superuser/migration user.
--
-- The point: an append-only audit trail that's just an app-code convention
-- ("always call logAudit() after a mutation") breaks the moment someone
-- fixes data by hand, or a bug skips the call. This makes it structurally
-- impossible for the application connection to UPDATE or DELETE a row in
-- audit_logs, no matter what the application code does.
--
-- Usage: npm run db:harden   (see src/db/harden.ts — it runs this file)

-- 1. Create the restricted application role (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'schoolpay_app') THEN
    CREATE ROLE schoolpay_app WITH LOGIN PASSWORD 'change_this_password_before_deploying';
  END IF;
END
$$;

GRANT CONNECT ON DATABASE schoolpay TO schoolpay_app;
GRANT USAGE ON SCHEMA public TO schoolpay_app;

-- 2. Normal read/write on every table...
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO schoolpay_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO schoolpay_app;

-- 3. ...except audit_logs, which is append-only: SELECT + INSERT only.
REVOKE UPDATE, DELETE ON audit_logs FROM schoolpay_app;
GRANT SELECT, INSERT ON audit_logs TO schoolpay_app;

-- 4. Apply the same restriction to any table created after this script runs
--    (defense in depth if the schema grows — remember to re-run step 3's
--    REVOKE manually for audit_logs specifically after future migrations,
--    since ALTER DEFAULT PRIVILEGES can't special-case one table).
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO schoolpay_app;

-- After this runs successfully:
--   1. Change the role's password above to something real.
--   2. Point the app's runtime DATABASE_URL at schoolpay_app, e.g.
--      postgresql://schoolpay_app:<password>@<host>:5432/schoolpay
--   3. Keep using the original superuser connection string ONLY for
--      `prisma migrate dev` / `prisma migrate deploy` — this restricted
--      role deliberately cannot run migrations either (no CREATE/ALTER).

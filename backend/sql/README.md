# Database hardening

`audit_log_immutability.sql` creates a restricted Postgres role, `schoolpay_app`,
that the running API and worker connect as. It can read and write every table
normally — except `audit_logs`, where it can only `SELECT` and `INSERT`. It
cannot run migrations either (no `CREATE`/`ALTER`).

This means two different connection strings exist in this project:

| Purpose                  | Role            | Used by                          |
| ------------------------- | --------------- | ---------------------------------- |
| Migrations                | `schoolpay` (superuser, from docker-compose) | `prisma migrate dev`, `prisma migrate deploy` |
| Application runtime        | `schoolpay_app` (restricted) | The Express API and the BullMQ worker |

## Order of operations

```bash
# 1. Bring up local infra
docker-compose up -d postgres redis

# 2. Run migrations with the superuser connection (default .env DATABASE_URL)
npx prisma migrate dev

# 3. Harden the schema — creates schoolpay_app and locks down audit_logs
npm run db:harden

# 4. Switch your .env DATABASE_URL to the schoolpay_app connection string
#    before starting the API/worker for real use
DATABASE_URL="postgresql://schoolpay_app:<password>@localhost:5432/schoolpay"
```

For local day-to-day development this extra step is easy to skip — and that's
fine, the app runs the same either way. Do it before recording your demo or
deploying, though: "the audit log literally cannot be altered by this
connection" is a much stronger thing to say (and show) than "we always
remember to call the logging function."

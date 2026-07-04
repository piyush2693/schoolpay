import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";
import "dotenv/config";

// Runs backend/sql/audit_log_immutability.sql against DATABASE_URL.
// Must be run with a connection that has permission to CREATE ROLE and
// GRANT/REVOKE — i.e. the migration/superuser connection, not schoolpay_app
// itself (schoolpay_app deliberately can't grant its own permissions).

async function main() {
  const sqlPath = path.join(__dirname, "..", "..", "sql", "audit_log_immutability.sql");
  const sql = fs.readFileSync(sqlPath, "utf-8");

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    console.log("🔒 Applying audit_log_immutability.sql ...");
    await client.query(sql);
    console.log("✅ Done. schoolpay_app can now SELECT/INSERT on audit_logs, but not UPDATE/DELETE.");
    console.log("   Remember to: (1) change its password, (2) point runtime DATABASE_URL at it.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("❌ Hardening failed:", err.message);
  process.exit(1);
});

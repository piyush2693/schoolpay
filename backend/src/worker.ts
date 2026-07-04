import { redisConnection } from "./db/redis";

// Phase 0: just proves the worker process boots and can reach Redis.
// Phase 4 replaces this with a real BullMQ Worker consuming the
// payment-webhook queue (see the roadmap's "Idempotency & Event-Driven
// Webhooks" phase).
async function main() {
  const pong = await redisConnection.ping();
  console.log(`👷 SchoolPay worker started — Redis reachable: ${pong === "PONG"}`);
}

main().catch((err) => {
  console.error("Worker failed to start:", err);
  process.exit(1);
});

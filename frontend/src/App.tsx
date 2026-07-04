import { useEffect, useState } from "react";

// Phase 0 placeholder — deliberately undesigned. Its only job is to prove
// the deploy pipeline works end to end: frontend can reach backend, backend
// can reach Postgres + Redis. The real glassmorphism dashboard is Phase 7.

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

type HealthResponse = {
  status: "ok" | "degraded";
  checks: { database: "ok" | "down"; redis: "ok" | "down" };
  timestamp: string;
};

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((res) => res.json())
      .then(setHealth)
      .catch(() => setError("Could not reach the backend API."));
  }, []);

  return (
    <main style={{ fontFamily: "monospace", padding: "2rem", maxWidth: 480 }}>
      <h1>🏫 SchoolPay</h1>
      <p>Phase 0 — deploy skeleton. Real UI arrives in Phase 7.</p>

      <h2 style={{ fontSize: "1rem", marginTop: "2rem" }}>Backend status</h2>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {!error && !health && <p>Checking {API_URL}/health ...</p>}
      {health && (
        <ul>
          <li>Overall: {health.status}</li>
          <li>Database: {health.checks.database}</li>
          <li>Redis: {health.checks.redis}</li>
        </ul>
      )}
    </main>
  );
}

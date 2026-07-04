# 🏫 SCHOOLPAY — Digital School Fee Management System

> A showcase prototype of a production-grade fee management platform — event-driven payment processing, an immutable audit trail, and maker-checker verification, built to demonstrate real backend engineering depth. **Sandbox/test-mode only — not connected to a real school or real money.**

**🔗 Live demo:** _add your deployed URL here once live_
**🎥 Demo video:** _add your Loom/YouTube link here_
**🏷️ Current version:** `v0.1.0` — see [CHANGELOG.md](./CHANGELOG.md)

---

## 📦 Tech Stack

| Layer         | Technology                                              |
| ------------- | -------------------------------------------------------- |
| Frontend      | React + TypeScript + Vite                                |
| State         | Zustand (UI state) + TanStack Query (server state)       |
| Backend       | Node.js + Express                                         |
| ORM           | Prisma                                                     |
| Database      | PostgreSQL                                                 |
| Queue / Cache | Redis + BullMQ                                             |
| Real-time     | Socket.io                                                   |
| Payments      | Razorpay (test mode)                                        |
| Styling       | Tailwind CSS + Framer Motion (glassmorphism)               |
| Deployment    | Vercel (frontend) + Railway/Render (backend, Postgres, Redis) |

---

## ⚙️ Setup

```bash
git clone https://github.com/<your-username>/schoolpay.git
cd schoolpay && npm install
docker-compose up -d postgres redis

cd backend && npm install && cp .env.example .env
npx prisma generate && npx prisma migrate dev && npx prisma db seed
npm run dev       # API — http://localhost:5000
npm run worker    # payment worker

cd ../frontend && npm install && cp .env.example .env.local
npm run dev       # http://localhost:5173
```

**Demo login** (seeded): `admin@demo.school` / `demo1234` (also `accountant@demo.school` / `frontdesk@demo.school`, same password — these are your two Phase 5 maker-checker demo accounts)

### Deploying (Phase 0's remaining item)

This needs your own free-tier accounts — no tool in this conversation can create those for you.

1. **Push this repo to GitHub** first (see Git & Versioning below).
2. **Backend → Railway or Render:** new Web Service from your repo, root directory `backend`, build command `npm install && npx prisma generate && npm run build`, start command `npm run start`. Add a Postgres and Redis addon (or Upstash Redis), copy their connection strings into the service's environment variables matching `.env.example`.
3. **Frontend → Vercel:** import the repo, root directory `frontend`, framework preset "Vite". Set `VITE_API_URL` to your deployed backend URL.
4. Once both are live, run migrations against the deployed Postgres from your machine: `DATABASE_URL="<railway-postgres-url>" npx prisma migrate deploy`, then `npm run db:harden` and `npm run prisma:seed` the same way.

---

---

# 🗺️ SHOWCASE BUILD ROADMAP

> **Duration:** 12–14 days | **Goal:** a live, deployed, portfolio-ready prototype.
>
> Every phase ends with a git tag — see 🏷️ Versioning & Releases below. Tag as you go, don't batch them at the end; the point is a visible history of incremental, working progress.
>
> **Legend:** `[ ]` Not started · `[x]` Completed

---

## 📋 PHASE 0 — Setup & Deploy Skeleton _(Day 1)_ → `v0.1.0`
- [x] Monorepo, Docker Compose for local Postgres/Redis
- [ ] Deploy an empty backend to Railway/Render and empty frontend to Vercel — **your action item, see "Deploying" below, needs your own accounts**
- [x] Prisma schema: all 18 tables (schools, users, students, parent_student_map, fee_components, fee_structures, fee_structure_items, student_fee_assignments, invoices, invoice_line_items, payments, payment_attempts, wallets, wallet_transactions, penalties, waivers, audit_logs, webhook_events)
- [x] Restricted DB role with no UPDATE/DELETE grant on `audit_logs` (`backend/sql/audit_log_immutability.sql`, applied via `npm run db:harden`)
- [x] Backend TypeScript compiles clean (`tsc --noEmit`), frontend builds clean (`vite build`)

## 📋 PHASE 1 — Auth & RBAC _(Day 2)_ → `v0.2.0`
- [ ] JWT access + refresh rotation, bcrypt, role middleware
- [ ] Deliverable: login → protected route → refresh → logout works end-to-end

## 📋 PHASE 2 — Dynamic Fee Engine _(Day 3)_ → `v0.3.0`
- [ ] Fee component/structure CRUD, per-student assignment, invoice generation
- [ ] Deliverable: assign a structure to 5 seeded students, generate invoices, amounts reconcile

## 📋 PHASE 3 — Penalty & Waiver Engine _(Day 4)_ → `v0.4.0`
- [ ] Compounding late-fee function (unit tested), waiver workflow writing to `audit_logs`
- [ ] Deliverable: overdue invoice accrues penalty correctly; waiver reduces it and shows in the audit trail

## 📋 PHASE 4 — Idempotency & Event-Driven Webhooks _(Days 5–6)_ → `v0.5.0` — Flagship Story #1
- [ ] `payment_attempts` unique constraint on `(idempotency_key, school_id)`
- [ ] `PaymentProvider` interface, Razorpay implemented
- [ ] Webhook handler: HMAC verification, `event_id` dedupe, enqueue to BullMQ, respond 200 immediately
- [ ] Payment worker: transactional DB update + audit log write
- [ ] Deliverable: fire the same webhook 10x concurrently — exactly one payment recorded

## 📋 PHASE 5 — Maker-Checker & Advance Wallet _(Day 7)_ → `v0.6.0` — Flagship Story #2 — Week 1 Gate — Backend Core Complete
- [ ] Cash/cheque maker → checker approval flow, both IDs in the audit log
- [ ] Wallet: overpayment auto-credits, next invoice auto-deducts
- [ ] Deliverable: full backend flow test — assign fees, pay via mock webhook, overpay, generate next invoice, confirm wallet auto-deduction
- [ ] **Gate: don't start frontend until this passes**

## 📋 PHASE 6 — WebSocket Realtime Layer _(Day 8)_ → `v0.7.0`
- [ ] Socket.io, `payment.succeeded` emitted only after DB commit
- [ ] Deliverable: a bare WS client sees a live event on a test payment

## 📋 PHASE 7 — Frontend Scaffold & Design System _(Day 9)_ → `v0.8.0`
- [ ] Vite + React + TS, Tailwind glassmorphism tokens, Framer Motion
- [ ] `GlassCard`/`GlassPanel` primitives, Zustand auth store, login page

## 📋 PHASE 8 — Dashboard & Live Revenue Ticker _(Day 10)_ → `v0.9.0`
- [ ] Sidebar/topbar layout, ticker with Socket.io-driven Framer Motion count-up
- [ ] Deliverable: two open tabs animate on one test payment

## 📋 PHASE 9 — Prioritized Defaulter List & Contextual Panel _(Day 11)_ → `v0.10.0`
- [ ] Risk-ranked table (`overdue_amount × recency_weight × historical_default_ratio`, documented in code)
- [ ] Slide-out panel: WhatsApp deep link (`wa.me`), waive penalty, log cash promise
- [ ] Deliverable: waive a penalty from the panel, table updates live without reload

## 📋 PHASE 10 — Fee Management & Maker-Checker UI _(Day 12)_ → `v0.11.0`
- [ ] Fee structure builder, maker-checker approval queue for both roles
- [ ] Deliverable: front-desk logs a cash entry → head-accountant approves → front-desk's view updates live

## 📋 PHASE 11 — Realistic Seed Data & Deploy Hardening _(Day 13)_ → `v0.12.0`
- [ ] Realistic names, fee amounts, spread of transaction dates/statuses
- [ ] Final deploy: frontend, backend, worker, managed Postgres + Redis all live and talking
- [ ] Smoke test the entire live deployment end-to-end

## 📋 PHASE 12 — Showcase Polish _(Day 14)_ → `v1.0.0` 🚀
- [ ] Record a 60–90 second demo video
- [ ] README: demo GIF at the top, architecture diagram, live link
- [ ] "Engineering Decisions" section written out in full
- [ ] Resume/LinkedIn paragraph drafted

---

## 🏷️ Versioning & Releases

This project follows [Semantic Versioning](https://semver.org). Every phase ends in a git tag and a GitHub Release — tag as you finish each phase, not in a batch at the end. An interviewer scrolling your Releases page and seeing 13 incremental, working checkpoints is a far stronger signal than a single final commit.

| Phase | Tag | Milestone |
| ----- | ------- | --------- |
| 0  | `v0.1.0`  | Repo, deploy skeleton, schema live |
| 1  | `v0.2.0`  | Auth & RBAC working |
| 2  | `v0.3.0`  | Dynamic fee engine |
| 3  | `v0.4.0`  | Penalty & waiver engine |
| 4  | `v0.5.0`  | Idempotent event-driven webhooks |
| 5  | `v0.6.0`  | Maker-checker & wallet — **backend core complete** |
| 6  | `v0.7.0`  | Realtime WebSocket layer |
| 7  | `v0.8.0`  | Frontend scaffold & design system |
| 8  | `v0.9.0`  | Dashboard & live revenue ticker |
| 9  | `v0.10.0` | Defaulter list & contextual panel |
| 10 | `v0.11.0` | Fee management & maker-checker UI |
| 11 | `v0.12.0` | Realistic seed data, deploy hardening |
| 12 | `v1.0.0`  | 🚀 **Showcase-ready release** |

### Tagging workflow — run at the end of every phase

```bash
git add .
git commit -m "feat: complete Phase N — <phase name>"
git tag -a vX.Y.0 -m "<phase name> — <one-line summary>"
git push origin main --tags
```

Then go to **GitHub → Releases → Draft a new release**, pick the tag, and paste in that version's entry from `CHANGELOG.md`. Takes two minutes per phase; do it every time, not "later."

---

## 🧠 Engineering Decisions (fill this in as you build — this is your interview script)

**Why idempotency is a DB constraint, not a header check:**
_[Explain the race condition an app-level-only check misses, and how the unique constraint on `(idempotency_key, school_id)` closes it.]_

**Why audit logs are immutable at the database role level:**
_[Explain what breaks if immutability is just an application convention, and how a restricted Postgres role prevents it regardless of application code.]_

**Why webhooks are verified, deduped, and queued — never processed inline:**
_[Explain gateway retry behavior and why synchronous processing under a slow handler causes double-processing.]_

---

## 🏁 COMPLETION CHECKLIST

- [ ] Live URL works end-to-end for a reviewer with zero setup (demo login pre-seeded)
- [ ] Idempotency demo reproducible: concurrent duplicate requests → one payment
- [ ] Maker-checker demo reproducible: two roles, two logins, live update between them
- [ ] Revenue ticker animates live on a test payment
- [ ] README has a demo GIF, live link, and the Engineering Decisions section filled in
- [ ] 13 tags pushed, matching `CHANGELOG.md`, `v1.0.0` released
- [ ] You can explain all three flagship stories out loud, unscripted, in under 2 minutes each

---

## 📅 Timeline Overview

| Days  | Focus                                              | Ends at |
| ----- | --------------------------------------------------- | ------- |
| 1–2   | Setup, deploy skeleton, schema, auth                | v0.2.0  |
| 3–4   | Fee engine, penalty/waiver                          | v0.4.0  |
| 5–7   | Idempotency, webhooks, maker-checker, wallet        | v0.6.0  |
| 8     | Realtime layer                                      | v0.7.0  |
| 9–12  | Frontend: dashboard, defaulters, fee/maker-checker UI | v0.11.0 |
| 13–14 | Seed data, deploy hardening, showcase polish        | v1.0.0  |

---

## 🚫 Deliberately Out of Scope (this is a showcase, not a product)

- Live payment gateway KYC — test mode only, on purpose
- Real WhatsApp Business API — `wa.me` deep links only
- Dual payment gateways, multi-school tenant UI, legal/compliance work, external pentest, real pilot

---

> _Built to be clicked, not audited. 13 tagged releases, three things done deeply._

# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org).

Fill in the date on each entry when you actually tag it — don't backfill dates, an honest timeline is more credible than a suspiciously tidy one.

## [Unreleased]

## [1.0.0] - YYYY-MM-DD — 🚀 Showcase-ready release
### Added
- Demo video and architecture diagram in README
- Full "Engineering Decisions" writeup
- Final realistic seed data pass and production deploy smoke test

## [0.12.0] - YYYY-MM-DD — Realistic seed data & deploy hardening
### Added
- Realistic student/parent names, fee amounts, and spread of transaction dates/statuses
- Full stack deployed live: frontend, backend, worker, managed Postgres + Redis

## [0.11.0] - YYYY-MM-DD — Fee management & maker-checker UI
### Added
- Fee structure builder (form-driven)
- Maker-checker approval queue UI for front-desk and head-accountant roles

## [0.10.0] - YYYY-MM-DD — Defaulter list & contextual panel
### Added
- Risk-ranked defaulter table (overdue amount × recency × historical default ratio)
- Slide-out panel with WhatsApp deep link, waive-penalty, and log-cash-promise actions

## [0.9.0] - YYYY-MM-DD — Dashboard & live revenue ticker
### Added
- Admin dashboard shell (sidebar, topbar, glassmorphism layout)
- Real-time revenue ticker driven by WebSocket events, animated count-up

## [0.8.0] - YYYY-MM-DD — Frontend scaffold & design system
### Added
- React + Vite + TypeScript scaffold
- Tailwind glassmorphism design tokens, Framer Motion
- `GlassCard` / `GlassPanel` component primitives
- Login page with role-aware redirect

## [0.7.0] - YYYY-MM-DD — Realtime WebSocket layer
### Added
- Socket.io server, room-per-school
- `payment.succeeded` event emitted only after DB commit

## [0.6.0] - YYYY-MM-DD — Maker-checker & wallet (backend core complete)
### Added
- Cash/cheque maker → checker approval workflow, both user IDs recorded in the audit log
- Advance wallet: overpayment auto-credit, auto-deduction on next invoice
### Verified
- Full backend integration test: assign fees → pay via webhook → overpay → generate next invoice → confirm wallet auto-deduction

## [0.5.0] - YYYY-MM-DD — Idempotent event-driven webhooks
### Added
- `payment_attempts` table with unique constraint on `(idempotency_key, school_id)`
- `PaymentProvider` interface with Razorpay implementation
- Webhook handler: HMAC signature verification, `event_id` dedupe, BullMQ enqueue
- Payment worker: transactional DB update + audit log write
### Verified
- 10 concurrent identical webhook deliveries produce exactly one payment record

## [0.4.0] - YYYY-MM-DD — Penalty & waiver engine
### Added
- Compounding late-fee calculation (pure function, unit tested)
- Waiver workflow with approver role, writes to `audit_logs`

## [0.3.0] - YYYY-MM-DD — Dynamic fee engine
### Added
- Fee component and fee structure CRUD
- Per-student fee assignment with override support
- Invoice generation from an assigned structure

## [0.2.0] - YYYY-MM-DD — Auth & RBAC
### Added
- JWT access + refresh token rotation
- Role-based access control (`super_admin`, `head_accountant`, `front_desk`, `parent`)
- `bcrypt` password hashing

## [0.1.0] - 2026-07-04 — Setup & deploy skeleton
### Added
- Monorepo structure (npm workspaces), Docker Compose for local Postgres/Redis
- Full Prisma schema (18 tables), with `schoolId` on every business table
- `backend/sql/audit_log_immutability.sql` + `npm run db:harden` — creates a restricted `schoolpay_app` Postgres role that can `SELECT`/`INSERT` but never `UPDATE`/`DELETE` on `audit_logs`
- Express API skeleton with a real `/health` check (verifies Postgres + Redis, not just process liveness), graceful shutdown on `SIGTERM`
- Worker process skeleton (proves Redis connectivity; becomes the BullMQ payment worker in Phase 4)
- Seed script with a demo school, three role-based users, and five named students
- Zod-validated environment config — the app refuses to boot with a missing/weak secret instead of failing confusingly later
### Verified
- Backend: `tsc --noEmit` — zero type errors
- Frontend: `vite build` — builds clean
### Pending (your action, needs your own accounts — see README "Deploying")
- Live deploy to Railway/Render (backend) and Vercel (frontend)

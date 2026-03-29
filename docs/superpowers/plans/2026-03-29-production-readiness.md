# Lumio Production Readiness Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade Lumio from MVP state to a production-ready release with explicit runtime safeguards, operational health checks, cleaner CI signal, and deployment runbook.

**Architecture:** Keep the existing monorepo boundaries (`apps/web`, `apps/server`, `packages/*`) and harden runtime behavior at the server entrypoint and API layer. Add non-invasive observability endpoints and improve test reliability without changing external API contracts.

**Tech Stack:** TypeScript, Fastify, Prisma, Supabase, BullMQ/Redis, Next.js 14, Turborepo, Vitest, GitHub Actions

---

### Task 1: Runtime Config Contract + Production Startup Validation

**Files:**
- Create: `apps/server/src/config/runtime.ts`
- Modify: `apps/server/src/server.ts`
- Test: `apps/server/src/__tests__/app.test.ts`

- [ ] **Step 1: Write failing tests for runtime config behavior**

Add test cases that verify:
- production mode fails fast when critical env vars are missing
- non-production modes can start with local/dev defaults

- [ ] **Step 2: Run targeted tests to confirm failure**

Run: `pnpm --filter @lumio/server test`
Expected: env-validation tests fail before implementation.

- [ ] **Step 3: Implement runtime config parser and validator**

Implement a dedicated config module that:
- parses and normalizes env values once
- enforces strict required variables only in production
- returns actionable startup errors

- [ ] **Step 4: Wire validation into server startup**

Validate config during process startup in `server.ts` before opening listeners.

- [ ] **Step 5: Re-run tests and type-check**

Run:
- `pnpm --filter @lumio/server test`
- `pnpm --filter @lumio/server lint`

Expected: pass.

- [ ] **Step 6: Commit**

```bash
git add apps/server/src/config/runtime.ts apps/server/src/server.ts apps/server/src/__tests__/app.test.ts
git commit -m "feat(server): add runtime config validation for production startup"
```

---

### Task 2: Add Readiness Endpoint with Dependency Probes

**Files:**
- Modify: `apps/server/src/app.ts`
- Modify: `apps/server/src/__tests__/app.test.ts`
- Modify: `apps/server/src/__tests__/setup.ts`

- [ ] **Step 1: Write failing readiness tests**

Add tests for:
- `GET /ready` returns 200 when dependencies are reachable
- `GET /ready` returns 503 with probe details when checks fail

- [ ] **Step 2: Run tests and confirm failure**

Run: `pnpm --filter @lumio/server test`
Expected: readiness tests fail pre-implementation.

- [ ] **Step 3: Implement `/ready` endpoint**

Add probe checks for:
- database connectivity (Prisma ping)
- essential auth configuration presence

Return structured payload with `status` and per-check details.

- [ ] **Step 4: Update test doubles/mocks**

Ensure mock Prisma in test setup supports readiness probe calls.

- [ ] **Step 5: Verify**

Run:
- `pnpm --filter @lumio/server test`
- `pnpm test`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add apps/server/src/app.ts apps/server/src/__tests__/app.test.ts apps/server/src/__tests__/setup.ts
git commit -m "feat(server): add readiness endpoint with dependency checks"
```

---

### Task 3: Stabilize Test Signal for CI

**Files:**
- Modify: `packages/animations/src/__tests__/setup.ts`
- Modify: `apps/web/src/components/presentation/__tests__/RevealWrapper.test.tsx`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Capture noisy warnings as reproducible cases**

Track current warning sources:
- jsdom canvas `getContext` noise in animations tests
- React `act(...)` warning in web presentation tests

- [ ] **Step 2: Add minimal test-side shims/fixes**

Implement:
- canvas mock in test setup
- proper `act` wrapping in reveal wrapper tests

- [ ] **Step 3: Tighten CI signal**

Add/update checks to fail on real test failures while keeping warning output meaningful.

- [ ] **Step 4: Verify**

Run:
- `pnpm test`
- workflow-equivalent local command sequence

- [ ] **Step 5: Commit**

```bash
git add packages/animations/src/__tests__/setup.ts apps/web/src/components/presentation/__tests__/RevealWrapper.test.tsx .github/workflows/ci.yml
git commit -m "test: reduce noisy warnings and improve CI signal quality"
```

---

### Task 4: Production Deployment & Rollback Runbook

**Files:**
- Create: `docs/operations/production-runbook.md`
- Modify: `.env.example`
- Modify: `apps/server/Dockerfile` (if required by runbook gaps)

- [ ] **Step 1: Draft runbook sections**

Include:
- required environment matrix (web/server/worker)
- migration sequence
- deploy verification steps
- rollback procedure and incident checklist

- [ ] **Step 2: Align examples with actual runtime requirements**

Update `.env.example` to match validated runtime contract.

- [ ] **Step 3: Verify runbook via dry run**

Execute commands in order locally (or staging-equivalent) and confirm no missing steps.

- [ ] **Step 4: Commit**

```bash
git add docs/operations/production-runbook.md .env.example apps/server/Dockerfile
git commit -m "docs: add production deployment and rollback runbook"
```


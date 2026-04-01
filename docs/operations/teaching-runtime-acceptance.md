# Teaching Runtime Acceptance Checklist

Last updated: 2026-04-01

## Purpose

This checklist validates the core classroom workflow:

1. login with default admin
2. open seeded examples
3. edit slides in dashboard editor
4. present with adaptive layout and interactive animations

## Environment

1. Start backend: `pnpm --filter @lumio/server dev`
2. Start web: `pnpm --filter @lumio/web dev`
3. Open: `http://localhost:3000`

## Acceptance Flow

### A. Authentication and examples

1. Visit `/login`
2. Confirm admin auto-login happens without manual input
3. Confirm redirect to `/dashboard`
4. Confirm at least 3 seeded examples are visible for admin

Pass criteria:

- no login error banner
- no empty dashboard state for admin

### B. Editor loading and basic operations

1. Open any example and click "编辑课件"
2. Confirm editor page loads without persistent loading or 404 chunk errors
3. In left panel, add one `动画` and one `正文` element
4. Reorder element layers using up/down controls
5. Select the animation element and edit parameters in the right property panel
6. Click save and refresh the editor page

Pass criteria:

- editor renders preview and side panels normally
- modified values persist after refresh

### C. Runtime preview behavior (inside editor)

1. In editor center preview, switch slides from the left list
2. Verify preview follows current slide
3. For scene-based examples, interact with controls (slider/button/toggle)

Pass criteria:

- preview switches correctly without full remount flicker
- interaction updates animation state visibly

### D. Presentation page behavior

1. Click `演示` in editor top bar (opens `/present/:id`)
2. Resize browser window between desktop and narrow width
3. Navigate slides using keyboard arrows
4. Operate interactive controls on slides with animations

Pass criteria:

- slide content remains fully visible (no major clipping)
- animation blocks render as live components, not text placeholders
- controls affect animation state in real time

## Regression Checks

Run:

1. `pnpm --filter @lumio/web test`
2. `pnpm --filter @lumio/web build`
3. `pnpm --filter @lumio/animations test`

Pass criteria:

- all commands exit 0
- no noisy jsdom canvas getContext errors in animation tests

# Prompt Wizard preflight

Completed before source generation. The original request is the acceptance authority; the enhancement only adds clarity and cannot remove source requirements.

Model: claude-sonnet-4-6

## Original request (verbatim)

Recoup Recovery Tracker: a polished TypeScript/React single-page app (emerald #0f5132 / mint, Inter, light + dark mode toggle) that tracks money-recovery claims through a strict state machine.

## Additive Wizard enhancement

Key Requirements:
Preserve every requirement in the source prompt and build the full application from scratch. Create all necessary files and features for the new project.
Goal:
Build "Recoup Recovery Tracker," a polished TypeScript/React SPA that manages money-recovery claims through a strict enforced state machine, using the emerald/mint design system, Inter font, and a light/dark mode toggle.
Execute these tasks exactly:
1. Tech stack: React 18 + TypeScript, Vite scaffold, Tailwind CSS v3 configured with Inter as the default sans font and a custom color token "emerald-brand: #0f5132" plus a mint accent "#a7f3d0". No external UI component libraries.
2. State machine: Define a TypeScript discriminated union for claim status with exactly these states: New, Submitted, UnderReview, Negotiating, Settled, Rejected, Appealing. Encode valid transitions in a TRANSITIONS constant record. A useClaimMachine hook wraps a useReducer and exposes only the legal next actions for the current state, throwing on invalid transitions.
3. Data model: Claim type includes id (UUID), title, creditor, amountClaimed (number), amountRecovered (number), status (ClaimStatus), createdAt, updatedAt, and auditLog (array of AuditEntry with timestamp, fromStatus, toStatus, note).
4. Layout — three visual scenes, not cards for every paragraph:
   Scene A: Full-width header bar, emerald-brand background in dark mode / white with emerald-brand text in light mode, app name left-aligned in Inter 600, a summary strip (total claims, total amount at stake, settled count) center, and a dark/light toggle button right.
   Scene B: Claims list occupying the left 38% of the viewport as a compact scrollable column. Each row shows a colored status badge, claim title, creditor, and amount claimed. Active claim highlighted with a mint-tinted left border.
   Scene C: Right 62% is a detail panel. Top section shows all claim fields editable inline. Below that, a horizontal action bar renders only the valid next-state transition buttons (emerald filled, disabled styling for illegal states). Bottom section is the full audit log timeline with timestamps and notes.
5. Add Claim: A floating "+" button bottom-right opens a slide-up modal form with fields for title, creditor, and amountClaimed. Submitting creates a new claim in New state.
6. Theme: Implement via React context toggling a "dark" class on the html element. CSS custom properties define --bg-surface, --text-primary, --border-subtle. Light mode uses white surfaces, dark mode uses #0d1f17 (very dark emerald-tinted). Status badge colors: New slate, Submitted blue, UnderReview amber, Negotiating violet, Settled emerald, Rejected red, Appealing orange.
7. Persistence: Save claims array to localStorage on every state change, rehydrate on mount.

## Planned changes

1. **medium** Define the complete claim state machine (New → Submitted → Under Review → Negotiating → Settled / Rejected / Appealing) with valid transitions, enforced in TypeScript discriminated unions and a reducer.
2. **medium** Build the data model and UI: claim list with status badges, a detail panel with timeline/audit trail, an action bar that only surfaces legal next-state transitions, and a header with light/dark toggle — all using the emerald/mint design system and Inter.
3. **medium** Implement light/dark mode via a CSS custom-property theme layer toggled by a React context, with the emerald #0f5132 anchor color and mint accent adapted for both surfaces.
4. **medium** Add a compact "Add Claim" modal/form and a summary stats bar (total claims, total $ at stake, settled count) to give the tracker real utility beyond a list.
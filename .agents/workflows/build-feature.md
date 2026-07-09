# Workflow: /build-feature

Build ONE work package of AI Foundry, spec-driven, matching the locked contracts. Obey `.agents/rules/00-invariants.md` at all times.

## Steps
1. **Check Build State.** FIRST, read `BUILD_STATE.md` at the repo root. Pick "Now building" if set, else the top item of the "Backlog". Update the "Now building" status to this package and move it to "In progress".
2. **Locate the package details.** Open `docs/implementation-plan.md` and find the work package block.
3. **Load the right skill(s).** The package names which docs to read; the matching skill (e.g. `readiness-engine`, `auth-identity`, `api-contracts`, `ui-screens`) will load the exact sections. Do NOT read whole bibles.
4. **Write a short spec first** (Antigravity SDD): restate the goal, the screens/endpoints/events/entities to build, and the constraints. Save it to `docs/specs/<package>.md` and PAUSE for my approval.
5. **Implement** after approval: match the cited API contract exactly; one owner per entity; idempotent writes via outbox; authorize via PEP→PDP; never write a score outside the Engine; never block the Loop on AI; never log PII/secrets.
6. **Verify** against the package's Definition of Done AND `docs/implementation-plan.md` Appendix B (the master DoD checklist). For UI, test in the browser. For scoring/AI, run the eval gate.
7. **Update Build State & Stop for review.** Update `BUILD_STATE.md` per rule `.agents/rules/02-build-state.md` (add a row to "Completed" with the package, summary, key files, and invariants verified; clear "In progress" and "Now building"; set "Next up" to the new top of Backlog). Summarize what changed, which guardrails were most at risk, how each was honored, and print the new "Current status" + "Next up" from `BUILD_STATE.md`.

## Never
- Invent endpoints/entities/fields not in `packages/contracts` or the cited API section.
- Write a readiness score anywhere but `apps/readiness-engine`.
- Read another context's tables. Skip validation/authz. Commit secrets. Block the first Loop with a plan gate.

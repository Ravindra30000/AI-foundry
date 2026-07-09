---
name: workflows-workspace
description: When building the workflow catalog, challenge detail, the challenge/project WORKSPACE, artifact upload, submit, or the async Reviewer. This is the core doing surface that produces evidence. Use to handle uploads securely and route evidence to the Engine.
---
# Skill: Workflows & Workspace (the doing)

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> Artifact uploads use Supabase Storage signed URLs (private buckets). Long-running AI reviews are dispatched asynchronously to the Render AI Gateway service.

## Read for the task
- Flows → `docs/bibles/prd-2.md` UF-07/UF-10; modules M-06/M-09. Screens → SCR-23/24/25 (25 is the core surface).
- API → `docs/bibles/api-bible.md` §3.5 + §9.2 (async jobs). Domain → `docs/bibles/backend-bible.md` §3.7 + §9 (files).
- Secure uploads → `docs/bibles/security-bible.md` §3.7. Reviewer pattern → `docs/bibles/ai-bible.md` §3 (via `ai-mentor` skill).

## Hard rules
- Uploads go DIRECT to **Supabase Storage** via short-lived signed URLs (the BFF API never proxies bytes). Scan, validate content-type and size, and scrub EXIF metadata before marking files as READY. Artifact content is untrusted (invariant #5).
- Submit for review returns a 202 status and triggers an async job on the **Render AI Gateway**; it must never block the main Loop (invariant #7).
- Completion emits evidence events (`ChallengeAttemptCompleted`, `WorkflowTransformationRecorded`) to the `readiness.outbox` table that the Engine consumes to update scores. NEVER write a score here (invariant #1). Capture provenance and attribution details for integrity checks.

## Definition of done
Signed-URL uploads to Supabase Storage scanned and validated; submission triggers async evaluation on the Render AI Gateway (never blocks); completion writes evidence events to the outbox; artifacts treated as untrusted; provenance captured.

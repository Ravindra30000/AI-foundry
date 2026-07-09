---
name: infra-devops
description: When setting up the repo, IaC (Terraform), CI/CD, containers, environments, networking, deploys, or storage provisioning. Use to keep everything IaC, isolate the Engine + Zone F, and preserve one-store-per-context.
---
# Skill: Infra & DevOps

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> Replace Terraform/ECS with Supabase (DB/Auth/Storage), Vercel (Next.js web/BFF), and Render (Python services) with environment-variable-driven configuration.

## Read for the task
- Topology/env ladder/DR → `docs/bibles/infra-bible.md` §2. Monorepo → §3. Dev env → §4. CI/CD → §5. Components → §6. Networking → §7. Deploy → §8. Backend project structure → `docs/bibles/backend-bible.md` §4. Infra security → `docs/bibles/security-bible.md` §6.

## Hard rules
- Use Vercel to host the Next.js web application and BFF handlers.
- Use Supabase for database, authentication, storage, and realtime services.
- Use Render to host the Python/FastAPI `readiness-engine` and `ai-gateway` services.
- Compute isolation for the `readiness-engine` is achieved by running it as a separate service on Render. Data isolation is achieved logically via database schemas and RLS policies (in place of physical VPC subnets and separate database instances).
- Secrets management: Use Vercel/Render dashboard env vars. The Supabase `service_role` key must only exist on the Render Readiness Engine service environment. The LLM provider keys must only exist on the Render AI Gateway service environment.

## Definition of done
Vercel, Supabase, and Render projects configured; environment variables set; database schemas and RLS policies deployed; Readiness Engine isolated on Render with `service_role` credentials; AI Gateway isolated with LLM keys; deployment configuration documented.

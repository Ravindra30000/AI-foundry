---
name: billing
description: When building billing, plans, checkout, subscription changes, Stripe webhooks, or entitlements. Use to keep card data off our systems and entitlements server-enforced without blocking the first Loop.
---
# Skill: Billing
## Read for the task
- Flow → prd-2 UF-20; module M-17. API → `docs/bibles/api-bible.md` §3.10 + §10 (webhooks). Payment security → `docs/bibles/security-bible.md` §8. Domain → `docs/bibles/backend-bible.md` §3.19.
## Hard rules
- Card data goes DIRECTLY to Stripe (Stripe fields); we NEVER store PAN/CVV. Entitlements derive from verified Stripe state, server-enforced (invariant #6) — never client-set.
- Webhooks are signature-verified + replay-guarded + reconciled against Stripe before touching entitlements. Ack fast, process async.
- First complete Loop is never paywalled (invariant #9). Operations idempotent. Chargeback/refund/promo abuse detected + audited.
## Definition of done
No card data stored; entitlements server-enforced from verified Stripe; webhooks verified+reconciled; first loop free; idempotent + audited.

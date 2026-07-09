---
name: events-async
description: When adding a domain event, the transactional outbox, queue consumers, async jobs, DLQ, or event schema/versioning. Use to guarantee no dual-write, idempotency, and correct ordering.
---
# Skill: Events & Async

> [!NOTE]
> MVP STACK NOTE (see [0001-mvp-stack-supabase.md](file:///c:/Users/91999/Desktop/ai-foundry/docs/adr/0001-mvp-stack-supabase.md)):
> MVP event infrastructure utilizes a PostgreSQL transactional `readiness.outbox` table, database triggers, and Supabase Realtime instead of SQS/Kafka/RabbitMQ.

## Read for the task
- Event APIs / Published Language / envelope / schema evolution → `docs/bibles/api-bible.md` §11. Events/queues → `docs/bibles/backend-bible.md` §7/§8. Event-sourcing → `docs/bibles/data-bible.md` §5.

## Hard rules
- Dual-write is prohibited: all mutations write to the transactional `readiness.outbox` table within the same database transaction.
- Consumers process events from the outbox. Implement consumer idempotency by deduplicating on `event_id` or unique event business keys.
- Order must be guaranteed per user: `ScoreUpdated` events must be processed sequentially per `profile_id`. A stale score snapshot must never overwrite a newer score.
- Supabase Realtime or database triggers are utilized to dispatch outbox events to subscribers (e.g. notifying the Vercel BFF or Render Readiness Engine).

## Definition of done
Outbox table insertion integrated with mutations; idempotent event consumer skeleton set up; sequential ordering enforced; Supabase Realtime or triggers configured to process events; event schemas documented.

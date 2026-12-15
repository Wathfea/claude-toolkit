# Impact checklist

Use this list in the impact map step of `grill-with-docs`. Walk each area against the change. Skip an area that the change cannot reach. For an area that the change can reach, find evidence in the code, or turn the area into a question.

## Existing system

1. Callers and consumers: code that calls, reads, extends, or subscribes to the changed thing.
2. Data at rest: existing records in the old shape. Ask about migration, backfill, and defaults for old records.
3. Contracts with other services: API responses, events, queue messages, webhooks, and files sent to partners. Name each consumer and check that it accepts the new shape.
4. Background work: scheduled jobs, queue workers, and retries that run the changed code. Messages that are already queued in the old shape.
5. Permissions: which roles can do the new thing, and which roles can see the result.
6. Reports, exports, and totals that aggregate the changed data.
7. Notifications: emails and messages that the change starts, stops, or alters.
8. User interface: every screen that shows or edits the data, admin screens included.
9. Configuration: feature flags, environment variables, and differences between environments.
10. Caches and search indexes that hold the old value.
11. Tests and fixtures that encode the old behavior.
12. User-facing text and its translations.

## Edge cases

1. Empty, null, zero, or a missing related record.
2. Large input or large volume. A new query must be fast on production-size data.
3. Repeated requests: a double click, a retried job, a message delivered twice.
4. Concurrency: two users or two workers change the same record at the same time.
5. Partial failure: a later step fails after an earlier step wrote data. Name the state that remains and how to retry.
6. A record in a state that the ticket does not mention: deleted, archived, pending, or cancelled.
7. Dates: time zones, period boundaries, and daylight saving changes.
8. Money: currency, rounding, and sums that must match another report.
9. Text: long values, special characters, and other locales.
10. Old clients that still send the old request.

## Questions that tickets often forget

1. What happens to existing data and to work in progress at deploy time?
2. Who can do it, and who can see the result?
3. What does the user see when it fails?
4. Who must know that it happened: a notification, an audit record, a log line?
5. How do we roll it back? Does it need a feature flag?
6. Must a report, an export, or a partner integration change in the same release?
7. What volume do we expect, and is there a time limit?
8. How do we confirm in production that it works?

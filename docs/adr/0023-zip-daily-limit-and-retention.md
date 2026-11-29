# 0023. ZIP daily limit without reuse, one ZIP kept per event

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

ADR 0008 leaves open ZIP reuse and the P-08 limit. Each ZIP may weigh gigabytes, and nothing deleted them (RNF-COS-01).

## Options

| Option | Pro | Con |
|---|---|---|
| Reuse an unchanged ZIP (fingerprint of its photos) | No new generation when nothing changed | New column and logic kept in sync between the API and the worker |
| Only the P-08 limit, showing how many are left | Simple; the organizer sees the cost before requesting | A request without changes spends a generation |

## Decision

**Only the P-08 limit, and only the latest ZIP is kept.**

1. Every generation counts toward P-08 since the start of the UTC day, failed ones included; the API answers how many are left.
2. Once a ZIP is available, the worker deletes the event's older ZIP files and sets their `expires_at`.

## Consequences

- ✅ Storage is at most one ZIP per event, with no new column.
- ⚠️ A link to an older ZIP stops working once a newer one is available, before P-07 ends; the page always offers the latest.
- ⚠️ The day is UTC, so the limit resets in the evening in the Americas.
- ⚠️ Deletion is best effort: a file left behind is removed after the next ZIP.

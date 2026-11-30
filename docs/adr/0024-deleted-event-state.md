# 0024. Deleted is an event state and replaces Archived

- **Status:** Accepted
- **Date:** 2026-11-30

## Context

#227 modelled deletion as `events.deleted_at` only, beside the states Open, Closed and Archived. Administrators now need to list deleted events (RF-ADM-15), and an event that ends its retention (P-05) ends the same way as one an administrator deletes: gone for everyone but administrators, files purged after P-04.

## Options

| Option | Pro | Con |
|---|---|---|
| `deleted_at` only, Archived kept (#227) | One column; deletion is orthogonal to the lifecycle | Deletion is invisible in `status`; two final outcomes for one result |
| Deleted state, Archived kept | Deletion explicit in `status` | Two final states that mean the same for users |
| Deleted state replaces Archived, `deleted_at` kept as its date | One final state; `status` alone says whether an event exists | Two columns that must agree |

## Decision

**Deleted replaces Archived as the only final state**; `deleted_at` only records when it happened, for P-04. The state is what every query and rule reads; a check constraint keeps both columns consistent.

## Consequences

- ✅ Events are Open, Closed or Deleted; admin deletion and the end of retention share one state and one purge.
- ✅ Hiding a deleted event filters on `status`, and the administrator's list of deleted events reads the same column.
- ⚠️ `(status = 'DELETED') = (deleted_at IS NOT NULL)` must hold, enforced in the database.
- ⚠️ The end of retention no longer differs from a deletion in the data; only an audit record (RF-ADM-13) tells them apart.

---
title: PostgreSQL
category: databases
summary: The relational database behind most of my backends.
questions:
  - q: "What causes index bloat, and how do you fix it?"
    a: |
      Under MVCC, every update writes a new row version; updating an indexed column also
      adds index entries, and the dead ones stay until vacuum reclaims them. Fixes: reduce
      update churn on indexed columns (enabling HOT updates), tune autovacuum, and rebuild
      with `REINDEX CONCURRENTLY`.
  - q: "How do you find out why a query is slow?"
    a: |
      Run `EXPLAIN (ANALYZE, BUFFERS)` and read the plan: sequential scan versus index scan,
      row estimate versus actual rows (stale statistics), sort or hash spills to disk, and
      join order. Then fix the index, rewrite the query, or run `ANALYZE`.
  - q: "What is MVCC?"
    a: |
      Multi-version concurrency control: each transaction sees a snapshot, updates create new
      row versions instead of overwriting, and readers never block writers. The cost is dead
      tuples that `VACUUM` must clean up.
  - q: "When does an index not get used?"
    a: |
      Low-selectivity columns, functions applied to the indexed column (`lower(col)` needs an
      expression index), type mismatches, a leading wildcard in `LIKE`, composite indexes where
      the leading column isn't filtered, and tiny tables where a scan is cheaper.
---

## Core concepts

- **MVCC and vacuum:** how updates, dead tuples, and autovacuum interact.
- **Indexes:** B-tree by default; GIN (full-text, JSONB), partial, expression, and covering
  (`INCLUDE`) indexes.
- **Planner:** statistics, `EXPLAIN ANALYZE`, and join strategies.
- **Transactions:** isolation levels (read committed by default) and row locks.

## How I used it

At JAXL, a hot indexed `latest_activity` field was updated on every call activity, which bloated
the index and hurt query performance. I traced it and redesigned the update strategy
(see the JAXL role page for the details).

TODO: before/after numbers and what the new strategy was.

## Gotchas

- Updating an indexed column defeats HOT updates and bloats the index.
- Long-running transactions hold back vacuum cleanup.
- `CREATE INDEX` locks writes; use `CONCURRENTLY` on live tables.
- `COUNT(*)` on big tables is a scan, not a cheap lookup.

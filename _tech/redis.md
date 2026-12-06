---
title: Redis
category: databases
summary: In-memory data store for caching, queues, and pub/sub.
questions:
  - q: "What are common uses of Redis in a Django stack?"
    a: |
      Caching, the Celery broker, the Django Channels channel layer, rate limiting, and
      short-lived data like sessions or OTPs with a TTL.
  - q: "Which Redis data structure for which job?"
    a: |
      Strings for cache values and counters, hashes for small objects, lists for simple queues,
      sets for uniqueness, sorted sets for leaderboards and delayed jobs, and streams for
      durable event logs with consumer groups.
  - q: "How do you stop a cache stampede?"
    a: |
      When a hot key expires, many requests recompute it at once. Add jitter to TTLs, use a lock
      so one request recomputes, or refresh the value before it expires.
  - q: "Is Redis durable?"
    a: |
      Optionally. RDB snapshots are compact but can lose recent writes; AOF logs each write and
      can be fsynced every second or every write. Even so, treat it as a cache or broker, not
      your system of record.
---

## Core concepts

- **In-memory** key-value store with rich structures: strings, hashes, lists, sets, sorted sets,
  streams.
- **TTL and eviction policies** (`allkeys-lru`, etc.) control memory use.
- **Pub/sub** for fire-and-forget messaging, and streams when messages must not be lost.
- **Single-threaded commands** make each one atomic; `MULTI` and Lua scripts group them.

## How I used it

TODO: where Redis shows up in your work (channel layer, cache, Celery broker?).

## Gotchas

- Pub/sub drops messages for subscribers that are offline.
- `KEYS *` blocks the server; use `SCAN`.
- Without an eviction policy and a TTL, memory only grows.
- Big values and slow commands block every other client.

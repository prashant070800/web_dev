---
title: Elasticsearch
category: databases
summary: Distributed full-text search engine.
questions:
  - q: "Why use Elasticsearch instead of SQL LIKE for search?"
    a: |
      Elasticsearch builds an inverted index with analyzers (tokenizing, stemming), so
      full-text queries are fast and ranked by relevance. `LIKE '%term%'` can't use a
      normal B-tree index and has no notion of relevance.
  - q: "What is an analyzer?"
    a: |
      The pipeline that turns text into index terms: character filters, a tokenizer, then token
      filters (lowercase, stemming, stop words). The same analysis runs on queries, which is why
      "Running" can match "run".
  - q: "`match` versus `term` queries?"
    a: |
      `match` analyzes the query text and suits full-text fields. `term` looks for the exact
      value and suits `keyword` fields such as IDs or tags. Using `term` on an analyzed text
      field is a classic reason for "no results".
  - q: "How do you keep Elasticsearch in sync with your primary database?"
    a: |
      Treat the database as the source of truth and index changes asynchronously (signals or an
      outbox feeding a background task). Expect brief lag, and keep a way to reindex everything.
---

## Core concepts

- **Inverted index** mapping terms to documents, scored with BM25.
- **Mappings:** `text` (analyzed) versus `keyword` (exact) fields.
- **Shards and replicas** for scale and availability.
- **Query DSL:** `bool` queries with `must`, `filter`, and `should`.

## How I used it

At JAXL, Elasticsearch powered full-text search over call tags.

TODO: what was indexed, how it was kept in sync with PostgreSQL, and why search needed it.

## Gotchas

- It's eventually consistent: a document is searchable only after a refresh.
- Mapping changes usually need a reindex.
- Deep pagination with `from`/`size` is costly; use `search_after`.
- It is a search index, not a primary datastore.

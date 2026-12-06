---
title: Django Channels
category: frameworks
summary: Long-lived connections (WebSockets) in Django over ASGI.
questions:
  - q: "How is a Channels consumer different from a Django view?"
    a: |
      A view handles one HTTP request and returns one response. A consumer runs under
      ASGI and handles a long-lived connection as events: `connect`, `receive`, and
      `disconnect`. A channel layer (usually Redis) lets consumers in different
      processes message each other, for example to broadcast to a group.
  - q: "Sync or async consumer: which and why?"
    a: |
      `AsyncWebsocketConsumer` runs on the event loop and suits streaming and I/O-bound
      work, as long as nothing in it blocks. `WebsocketConsumer` runs in a thread pool, which
      is simpler when you need the ORM but costs a thread per connection.
  - q: "What is a channel layer and when do you need one?"
    a: |
      A message bus (Redis via `channels_redis`) that lets one consumer send events to another
      channel or to a group. You need it to broadcast or to reach a connection from outside its
      consumer, for example from a view or a background task. A single consumer streaming
      to its own client doesn't need it.
  - q: "How would you scale Channels to many concurrent connections?"
    a: |
      Run several ASGI workers (Daphne or Uvicorn) behind a load balancer, with a shared Redis
      channel layer so groups work across processes. Keep consumers non-blocking, set
      timeouts and heartbeats, and watch memory per connection.
---

## Core concepts

- **ASGI:** the async successor to WSGI that lets Django handle WebSockets as well as HTTP.
- **Consumers:** classes with `connect`, `receive`, `disconnect` handlers, sync or async.
- **Routing:** `URLRouter` and `ProtocolTypeRouter` map WebSocket paths to consumers.
- **Channel layers and groups:** named channels and groups for sending events between consumers.

## How I used it

In the QWR voice bot, a consumer receives the live call audio from the telephony provider over
a WebSocket, converts it, and streams it to and from the Gemini Live API.

The project settings use the in-memory channel layer, so there is no Redis and it only works in a single process. That is fine for a proof of concept, and a Redis layer is the first change for multiple workers.

TODO: why Channels over a plain async server.

## Gotchas

- Blocking calls (sync ORM, `requests`, CPU-heavy audio work) inside an async consumer stall
  every connection on that worker. Use `database_sync_to_async` or run it in an executor.
- Database access from async code needs the same wrapping.
- A channel layer is a shared bottleneck at scale, and messages in it are best-effort.
- Always handle `disconnect` and clean up tasks you spawned for the connection.

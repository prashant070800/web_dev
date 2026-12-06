---
title: WebSockets
category: realtime
summary: Full-duplex connections for realtime data.
questions:
  - q: "How is a WebSocket different from HTTP polling?"
    a: |
      After one HTTP upgrade handshake, a WebSocket keeps a single TCP connection open,
      and both sides can send messages at any time. Polling opens repeated requests and
      adds latency and overhead between updates.
  - q: "How does the WebSocket handshake work?"
    a: |
      The client sends an HTTP `GET` with `Upgrade: websocket` and a `Sec-WebSocket-Key`. The
      server replies `101 Switching Protocols` with a hash of that key, and the same TCP
      connection then carries WebSocket frames.
  - q: "How do you detect dead connections?"
    a: |
      Use ping/pong frames or application heartbeats with a timeout. Without them, a client
      that vanished (network drop, sleeping phone) can look connected for a long time.
  - q: "WebSockets, SSE, or long polling: when would you pick each?"
    a: |
      WebSockets for two-way, low-latency traffic such as audio or chat. Server-Sent Events for
      one-way server push over plain HTTP with built-in reconnect. Long polling as a fallback
      where neither is available.
---

## Core concepts

- **Full duplex** over one long-lived TCP connection after an HTTP upgrade.
- **Frames:** text or binary messages, plus ping/pong and close control frames.
- **Stateful:** each connection holds server memory, which changes how you scale and deploy.
- **Subprotocols and auth:** pass tokens in the URL or first message, since browsers can't set
  custom headers on a WebSocket.

## How I used it

The voice bot uses two WebSocket legs: the telephony provider streams call audio in, and the
Gemini Live API session streams the model's audio back.

Exotel's leg uses JSON events (`connected`, `start`, `media`, `dtmf`, `mark`, `clear`, `stop`), with base64 PCM in the `media` payload, in 20ms frames. The Gemini leg is handled by the Google SDK.

## Gotchas

- Proxies and load balancers close idle connections: send heartbeats.
- Backpressure: a slow consumer can make buffers grow unbounded.
- Reconnects are your job; design messages so a resumed session makes sense.
- Deploys drop every open connection, so drain gracefully.

---
title: Gemini Live API
category: ai
summary: Streaming, realtime voice conversations with Gemini.
questions:
  - q: "What does a live streaming API give you over a request/response LLM API?"
    a: |
      A persistent bidirectional session: audio streams in and out continuously and the
      user can interrupt mid-response, which is what natural, low-latency voice
      conversation needs.
  - q: "Why is audio format conversion needed with telephony?"
    a: |
      Phone providers typically stream narrowband audio (often 8 kHz), while the model expects
      its own PCM sample rate and returns audio at another. You resample and re-encode in both
      directions, and the conversion must keep up in real time.
  - q: "How does interruption (barge-in) work in a live voice session?"
    a: |
      The service detects the user speaking over the model and signals that the current response
      was interrupted. Your side must then stop and flush any audio already queued for playback,
      or the caller keeps hearing stale speech.
  - q: "Can the model call functions during a live session?"
    a: |
      Yes. You declare tools, the model emits a function call mid-conversation, and you send the
      result back into the session. Keep handlers fast so the conversation doesn't stall.
---

## Core concepts

- **Session over a WebSocket:** you send audio (and text) frames and receive audio, text, and
  events back on the same connection.
- **Server-side voice activity detection** decides when a turn starts and ends, and supports
  interruption.
- **System instruction** sets persona and knowledge; **tools** enable function calling.
- **Audio formats:** fixed input and output PCM sample rates, so a phone call needs resampling.

## How I used it

The QWR voice bot streamed call audio to a Gemini Live session and played Gemini's spoken replies
back to the caller, which is how it reached ~350–500ms to first audio.

I used function calling for `select_mode`, `update_profile` and `end_call`, turned on input and output transcription for speaker-labelled transcripts, and enabled the built-in Google Search tool. The persona, mode definitions and QWR fact sheet all live in the system instruction. The model is configured by an environment variable (a Gemini 3.1 Flash Live preview model by default).

## Gotchas

- Sessions have time limits and need reconnect or resumption logic.
- Latency adds up across hops (telephony, conversion, model); chunk size matters.
- Flush queued audio on interruption.
- Model names and live API features change quickly; check current docs.

---
title: QWR AI Voice Bot
summary: Proof of concept built as the hiring assignment for QWR — an inbound AI voice agent that answers questions about QWR.
order: 1
experience: qwr
experience_label: Hiring assignment for
tech: [django-channels, gemini-live-api, websockets, postgresql, exotel, telegram-api]
questions:
  - q: "Tell me about this project."
    a: |
      It was the hiring assignment QWR gave me before I joined: build an AI voice bot
      that picks up inbound phone calls and answers callers' questions about QWR.
      I built it as a proof of concept, following the assignment brief and its grading rubric.

      Exotel answers the call and streams audio over a WebSocket to a Django Channels
      consumer. The consumer resamples it and streams it to a Gemini Live session, which
      speaks the reply back. Around that core I built four conversation modes, keypad (DTMF)
      input, caller identity extraction, a silence watchdog, call storage in PostgreSQL, a
      dashboard, and a post-call summary sent over Telegram.

      TODO: one line on the result (it got me the job).
  - q: "Why Gemini Live instead of a speech-to-text, LLM, text-to-speech pipeline?"
    a: |
      I first built the pipelined version (STT, then a text LLM, then TTS) and kept it behind
      a `VOICE_ENGINE` setting. Each stage adds its own delay, so the first audio arrives late.
      Gemini Live takes audio in and gives audio out over one session, which cuts the stages,
      and it handles interruptions natively. The trade-off is vendor lock-in to Google for both
      speech recognition and voice.
  - q: "How did you get time to first audio down to ~350–500ms?"
    a: |
      By streaming everything instead of processing whole turns, and by keeping telephony and
      the AI engine decoupled. Caller audio goes to Gemini as it arrives (each Exotel frame is
      resampled and forwarded without waiting), and Gemini's reply audio is queued and played
      out in 20ms frames as soon as the first chunk lands.
  - q: "How did you measure that latency?"
    a: |
      Per turn, in the Gemini session wrapper: it records a timestamp when the turn starts
      and another when the first audio chunk comes back from Gemini, and stores the gap as
      `latency_ms` on the bot's transcript turn (it is also logged).

      The caveats matter. It is measured on my server, so it excludes the network between
      Exotel and the caller and the time to play audio out. The turn start is set when the
      caller's transcription first arrives, so it isn't measured from the moment they stop
      speaking. And the ~350–500ms range is a rough average from test calls, not a formal
      benchmark. A cleaner measure would timestamp the last caller audio frame against the
      first reply frame sent to Exotel.

      TODO: confirm how many test calls the range came from.
  - q: "How does the bot know about QWR?"
    a: |
      Two things, and no RAG. A short QWR fact sheet is in the system instruction (what QWR
      makes, its products, certifications), and the Gemini session has the built-in Google
      Search tool turned on. The instruction tells it to search `site:questionwhatsreal.com`
      for anything about QWR instead of guessing. I chose that over scraping the site into a
      vector store: zero infrastructure to maintain, at the cost of less control over the
      exact wording of the context.
  - q: "Exotel and Gemini use different audio formats. How did you handle that?"
    a: |
      I resampled in both directions. Exotel streams 16-bit mono PCM at **8 kHz**; Gemini Live
      takes **16 kHz** input and returns **24 kHz** output. So caller audio goes 8k to 16k on
      the way in, and the reply goes 24k to 8k on the way out, then is cut into 20ms frames
      (320 bytes) and base64-encoded for Exotel. I used Python's `audioop.ratecv`.
  - q: "What happens if the caller interrupts the bot?"
    a: |
      Gemini detects the interruption and sends an `interrupted` event. My handler empties the
      queue of reply audio that hasn't been played yet and sends Exotel a `clear` event so
      it drops what it has buffered. Without the flush the caller would keep hearing the old
      answer for a second or two.
  - q: "How do the four modes and keypad input work?"
    a: |
      The system instruction defines four styles: Think, Challenge, Explore and Guide. Early
      in the call the bot offers them, and the caller can say a name or press 1 to 4. A keypad
      press arrives as a DTMF event, which I forward to Gemini as text ("User pressed key 2"),
      so voice and keypad go through the same path. When a mode is chosen, Gemini calls a
      `select_mode` tool, which stores it on the call record. If nothing is chosen it defaults
      to Think.
  - q: "How did you extract the caller's identity?"
    a: |
      With function calling. The caller's phone number is matched against saved profiles at
      call start. A known caller is greeted by name; for an unknown one the bot offers to take
      a few details or stay anonymous, then asks naturally (no form). When the caller mentions
      their name, company, role or city, Gemini calls an `update_profile` tool, which saves
      only the fields that were actually said. The prompt tells it never to guess.
  - q: "How did you measure transcription accuracy?"
    a: |
      I took real call transcripts, wrote the ground truth by hand, and computed word error
      rate with `jiwer` after lower-casing and stripping punctuation. On a small set of six
      utterances (Indian-accented English over 8 kHz phone audio) it came to about 7%. The
      errors were mostly sound-alikes, like a company name heard as a common word.
      It's a small sample, so I'd call it indicative, not a benchmark.
  - q: "What happens when the caller goes silent?"
    a: |
      A silence watchdog runs per call and escalates in three steps: a gentle "I'm still here",
      then "Would you like to continue?", then a goodbye and hang-up. The bot can also end the
      call itself by calling an `end_call` tool after saying goodbye.
  - q: "How does the post-call summary work?"
    a: |
      When the call record is marked completed, a Django `post_save` signal starts a background
      thread. It loads the stored transcript turns, asks the LLM for a summary, saves it, and
      sends it to Telegram with a link to the call in the dashboard. The assignment suggested
      email or SMS; I chose Telegram instead as the faster delivery channel to set up.
  - q: "What would you change to take it to production?"
    a: |
      From reading my own code: authenticate the Exotel WebSocket (right now it accepts any
      connection), swap the in-memory channel layer for Redis so it can run on more than one
      process, and resample with state kept between chunks (or a maintained library),
      because `audioop` is deprecated and was removed in Python 3.13. I'd also move the
      summary out of a daemon thread into a proper task queue, and replace the rough latency
      figure with a measured one.

      TODO: confirm this matches what you'd actually say.
---

## Overview

A proof of concept I built as the hiring assignment for QWR, before joining. The brief:
when someone calls in, an AI voice bot answers and responds to questions about QWR.
It handles **inbound calls** only. The assignment came with a grading rubric (voice and
latency, transcription accuracy, modes, storage, identity, summary, dashboard, architecture),
and I built to it.

The bot knows about QWR from a short fact sheet in its system instruction plus Gemini's
built-in Google Search tool. There is no document store or retrieval pipeline.

## How it works

1. A caller dials the number; **Exotel** answers and streams the call audio over a **WebSocket**
   (8 kHz, 16-bit mono PCM, base64 in JSON events).
2. A **Django Channels** consumer receives each frame and **resamples** it to 16 kHz for the
   **Gemini Live API**.
3. Gemini streams back 24 kHz audio, which is resampled to 8 kHz, queued, and sent to Exotel in
   20ms frames, paced in real time.
4. Gemini also sends transcripts of both sides and tool calls (`select_mode`, `update_profile`,
   `end_call`), which update the call and profile records.
5. After hang-up, the call, its speaker-labelled transcript turns and latency per turn are in
   **PostgreSQL**, and a summary goes out over **Telegram**.

Audio rates: Exotel **8 kHz** in and out; Gemini **16 kHz** input and **24 kHz** output.

## Key decisions & trade-offs

- **One audio-to-audio model instead of STT, LLM and TTS:** lower latency and native
  interruption handling, at the cost of lock-in to Google.
- **Stream everything:** audio flows both ways continuously instead of waiting for whole
  turns, which is what keeps time to first audio low (~350–500ms, estimated).
- **Decouple telephony from the AI engine:** Exotel and Gemini only meet through the
  conversion layer, and the old pipeline engine is selectable with a setting, so either side
  could be swapped.
- **Keep the database off the hot path:** transcripts and the call record are written on turn
  completion and at hang-up, so storage never delays audio.
- **Search tool instead of RAG:** no vector database to run, less control over wording.

## Challenges

- **Audio conversion:** three different rates in play (8, 16, 24 kHz), converted in real time
  without audible gaps.
- **Latency:** every hop adds up, so audio is forwarded per frame instead of buffered.
- **Interruption:** stopping stale audio means flushing both my queue and Exotel's buffer.
- **Identity extraction:** getting structured fields out of casual speech without inventing
  values, solved with a function call that only includes what the caller said.

TODO: your own hardest bug or surprise, and what a good call sounds like.

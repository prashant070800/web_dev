---
title: Flutter
category: frameworks
summary: Cross-platform UI toolkit in Dart.
questions:
  - q: "What is the difference between a StatelessWidget and a StatefulWidget?"
    a: |
      A `StatelessWidget` is rebuilt purely from its constructor arguments. A
      `StatefulWidget` owns a `State` object that persists across rebuilds and calls
      `setState()` to trigger a rebuild when its data changes.
  - q: "Explain the widget, element, and render trees."
    a: |
      Widgets are cheap, immutable descriptions of UI. Elements are the live instances that
      hold the position in the tree and decide whether to update or replace. Render objects do
      layout and painting. Flutter rebuilds widgets freely but reuses elements and render objects.
  - q: "How do you manage state in a Flutter app?"
    a: |
      Start with `setState` for local state, and lift state up when siblings share it. For app-wide
      state, use a dedicated solution such as Provider, Riverpod, or Bloc, which expose state to
      the widgets that need it and rebuild only those.
  - q: "How do you avoid janky UI?"
    a: |
      Keep `build()` cheap, use `const` widgets, build long lists lazily with `ListView.builder`,
      move heavy work off the UI isolate, and profile with Flutter DevTools.
---

## Core concepts

- **Everything is a widget**, composed into a tree; layout flows constraints down and sizes up.
- **Hot reload** for a fast edit loop; the app compiles to native code.
- **Async:** `Future`, `Stream`, and `async`/`await`; isolates for CPU-heavy work.
- **Platform channels** for native features (microphone, notifications).

## How I used it

Flutter is the client for the Humbl app at QWR, alongside the Python backend and the Gemini Live
voice pipeline.

TODO: which features you built in the app, and how it talks to the backend (WebSocket for audio?).

## Gotchas

- Calling `setState` after a widget is disposed throws; check `mounted`.
- Deep rebuilds from state held too high in the tree.
- Platform permissions (microphone) need per-platform configuration.
- Streams and controllers must be cancelled or disposed to avoid leaks.

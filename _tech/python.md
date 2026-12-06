---
title: Python
category: languages
summary: The language behind most of my backend and AI work.
questions:
  - q: "What is the GIL, and when does it matter?"
    a: |
      CPython's Global Interpreter Lock lets only one thread run Python bytecode at a time.
      It limits CPU-bound threading; I/O-bound work still benefits from threads or asyncio,
      and CPU-bound work uses multiprocessing or native extensions.
  - q: "How does asyncio work?"
    a: |
      A single-threaded event loop runs coroutines and switches at each `await`, so many
      I/O-bound tasks interleave without threads. One blocking call freezes the whole loop.
  - q: "What is a generator, and why use one?"
    a: |
      A function with `yield` that produces values lazily and keeps its state between them. It
      lets you stream large or unbounded data, such as audio chunks, without holding it all in
      memory.
  - q: "Mutable default arguments: what's the trap?"
    a: |
      Defaults are evaluated once at definition time, so `def f(x=[])` shares one list across
      calls. Use `None` and create the list inside.
---

## Core concepts

- **Data model:** everything is an object; lists, dicts, and sets are mutable, tuples and strings
  are not.
- **Iterators, generators, comprehensions** for lazy, readable data handling.
- **Decorators and context managers** for cross-cutting behaviour and resource cleanup.
- **Concurrency:** threads (GIL-bound), `multiprocessing`, and `asyncio`.
- **Typing:** optional type hints checked by tools like mypy.

## How I used it

Python is the main language across the roles and projects: Django and Flask backends, the RAG
API at Infosys, OpenCV and ROS work on Vargi-Bot, and the voice bot's audio pipeline.

TODO: any Python-specific piece you're proud of (a tricky async bit, a performance fix).

## Gotchas

- Mutable default arguments and late-binding closures in loops.
- Blocking calls inside `async` code stall the event loop.
- CPU-bound threads don't speed up because of the GIL.
- Import cycles and circular dependencies in larger apps.

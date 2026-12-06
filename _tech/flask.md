---
title: Flask
category: frameworks
summary: Minimal Python web framework.
questions:
  - q: "When would you choose Flask over Django?"
    a: |
      For small services or APIs where you want to pick your own components (ORM, auth,
      validation) instead of Django's built-ins, such as a single-purpose ML or RAG API.
  - q: "What are blueprints and the application factory?"
    a: |
      A blueprint groups routes and handlers for one feature so the app can be split into
      modules. The application factory is a `create_app()` function that builds the app with
      config passed in, which makes testing and multiple configurations easy.
  - q: "How do you run Flask in production?"
    a: |
      Not with the built-in dev server. Run it under a WSGI server such as Gunicorn (several
      workers), behind a reverse proxy, with config from the environment.
  - q: "How do you handle a slow call, like an LLM request, in Flask?"
    a: |
      Keep workers from being tied up: set timeouts, use more workers or threads, stream the
      response if the client can use partial output, or hand long jobs to a queue and poll.
---

## Core concepts

- **Micro-framework:** routing, request/response, templating (Jinja2); everything else is opt-in.
- **Blueprints and application factory** for structure.
- **Extensions:** SQLAlchemy, Marshmallow or Pydantic for validation, Flask-CORS, and so on.
- **Request context:** `request` and `g` are context-local proxies.

## How I used it

At Infosys, the RAG API was a Flask service in front of a Milvus vector store and an LLM.

TODO: endpoints, how requests were validated, and how it was deployed on GCP.

## Gotchas

- You assemble auth, validation, and migrations yourself, and they drift without discipline.
- The dev server is single-purpose; use Gunicorn in production.
- Context-local globals only work inside a request or app context.

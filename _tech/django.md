---
title: Django
category: frameworks
summary: Batteries-included Python web framework.
questions:
  - q: "What happens during a Django request/response cycle?"
    a: |
      The WSGI/ASGI handler builds an `HttpRequest`, request middleware runs, the URL
      resolver picks a view, the view returns an `HttpResponse` (often via templates or
      serializers), and response middleware runs on the way out.
  - q: "What is the N+1 query problem and how do you avoid it in the ORM?"
    a: |
      Looping over a queryset and touching a related object per row issues one extra query
      per row. Use `select_related()` for foreign keys and one-to-one (a SQL join) and
      `prefetch_related()` for many-to-many and reverse relations (a second query joined in
      Python). `django-debug-toolbar` or `assertNumQueries` helps catch it.
  - q: "How do migrations work, and what makes one risky on a large table?"
    a: |
      `makemigrations` diffs your models against the migration history and writes a Python
      file; `migrate` applies it and records it in `django_migrations`. Adding a column with a
      default, adding an index, or altering a type can lock or rewrite a big table. Safer:
      add nullable columns first, backfill in batches, and create indexes concurrently.
  - q: "What are signals, and when would you avoid them?"
    a: |
      Signals (`post_save`, etc.) let code react to events elsewhere without a direct call.
      They hide control flow and run on every save, including bulk-unfriendly paths
      (`bulk_create` and `update()` skip them). Prefer an explicit service function unless
      decoupling across apps is the point.
---

## Core concepts

- **MTV:** models (ORM), templates, and views. URLs route to views; middleware wraps the cycle.
- **ORM:** lazy querysets, `filter`/`exclude`, `F` and `Q` objects, `annotate`/`aggregate`,
  `transaction.atomic`.
- **Batteries:** admin, auth, forms, sessions, migrations, caching, and the test client.
- **Apps and settings:** a project is a set of reusable apps configured through `settings.py`.

## How I used it

Django is the backbone of the JAXL work (the Call Campaign Engine and its APIs, alongside
Django REST Framework and PostgreSQL) and of an earlier internship, and it hosts the voice
bot via Django Channels.

TODO: one or two concrete things you built in plain Django (models, admin, management commands).

## Gotchas

- Querysets are lazy: evaluate once and reuse, or you re-run the query.
- `update()` and `bulk_create()` skip `save()` and signals.
- Wrap multi-step writes in `transaction.atomic`; use `select_for_update()` to avoid races.
- Don't run slow work (telephony calls, third-party APIs) in the request path; push it to a
  background worker.

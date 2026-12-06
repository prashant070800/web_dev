---
title: Django REST Framework
category: frameworks
summary: Toolkit for building REST APIs on Django.
questions:
  - q: "What is the difference between a Serializer and a ModelSerializer?"
    a: |
      A `Serializer` declares every field and its create/update logic by hand. A
      `ModelSerializer` generates fields and validators from a model and provides default
      `create()` and `update()`, so it needs far less code for model-backed endpoints.
  - q: "APIView, GenericAPIView, or ViewSet: how do you choose?"
    a: |
      `APIView` gives you raw HTTP-method handlers. `GenericAPIView` plus mixins adds
      queryset, serializer, and pagination plumbing. A `ViewSet` groups the actions for one
      resource and pairs with a router to generate URLs. Use `ModelViewSet` for plain CRUD and
      drop to `APIView` for endpoints that aren't resource-shaped.
  - q: "How do you stop a list endpoint from causing N+1 queries?"
    a: |
      Override `get_queryset()` to apply `select_related`/`prefetch_related` for every
      relation the serializer touches, including nested serializers and `SerializerMethodField`s.
  - q: "How do authentication, permissions, and throttling fit together?"
    a: |
      Authentication classes identify the user, permission classes decide whether the request
      is allowed (checked per view and per object), and throttles limit request rate. They run
      in that order before the handler.
---

## Core concepts

- **Serializers:** validate input and shape output; nested serializers and custom
  `validate_<field>` / `validate()` hooks.
- **Views:** `APIView`, generic views, `ViewSet`s with routers.
- **Auth, permissions, throttling:** pluggable classes set globally or per view.
- **Pagination and filtering:** page-number, limit/offset, or cursor pagination; filter backends.

## How I used it

DRF served the JAXL APIs on top of Django and PostgreSQL.

TODO: which endpoints (campaigns, call tags, integrations?) and anything notable like custom
permissions or pagination.

## Gotchas

- Nested writes aren't automatic: override `create()`/`update()`.
- `SerializerMethodField` and nested serializers are the usual N+1 source.
- Offset pagination gets slow on very large tables; cursor pagination scales better.
- Validate in the serializer, not the view, so every entry point gets the same rules.

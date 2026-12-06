---
title: Google Cloud Platform
category: cloud
summary: Where I've deployed and run applications.
questions:
  - q: "Cloud Run or Compute Engine: when would you use each?"
    a: |
      Cloud Run for stateless containers that should scale with traffic, down to zero.
      Compute Engine when you need a long-running VM, custom OS setup, or workloads that
      don't fit the request-driven container model.
  - q: "How do you manage secrets on GCP?"
    a: |
      Store them in Secret Manager and grant the service account access, instead of baking them
      into images or committing them. Inject them as environment variables or mounted volumes at
      runtime.
  - q: "How does Cloud Run handle scaling and cold starts?"
    a: |
      It adds container instances as concurrent requests rise and can scale to zero, so the first
      request after idle pays a cold start. Setting minimum instances avoids that at a cost.
  - q: "What is IAM and the principle of least privilege here?"
    a: |
      IAM binds identities (users, service accounts) to roles on resources. Give each service its
      own service account with only the roles it needs, rather than broad project-wide access.
---

## Core concepts

- **Compute:** Compute Engine (VMs), Cloud Run (containers), GKE (Kubernetes).
- **Data:** Cloud SQL (managed PostgreSQL), Cloud Storage buckets, Memorystore (Redis).
- **Identity:** IAM roles and service accounts; Secret Manager for credentials.
- **Observability:** Cloud Logging and Monitoring.

## How I used it

I deployed applications on GCP at JAXL and Infosys.

TODO: which services (Compute Engine, Cloud Run, Cloud SQL, Storage?) and what ran on each.

## Gotchas

- Long-lived WebSockets on Cloud Run are limited by the request timeout.
- Egress, idle VMs, and always-on instances all cost money.
- Over-broad IAM roles are an easy security hole.
- Region choice affects latency and where data lives.

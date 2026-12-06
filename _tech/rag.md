---
title: RAG
category: ai
summary: Retrieval-Augmented Generation, grounding LLM answers in your own documents.
questions:
  - q: "What is Retrieval-Augmented Generation?"
    a: |
      Instead of relying only on what the model memorised, you retrieve the most relevant
      chunks of your own documents (usually by vector similarity) and pass them to the LLM
      as context, so answers are grounded in that data and can cite it.
  - q: "How do you choose a chunking strategy?"
    a: |
      Chunks must be small enough to be specific and large enough to carry meaning. Common
      choices are fixed-size windows with overlap or splitting on structure (headings,
      paragraphs). Tune size and overlap against retrieval quality on real questions.
  - q: "How do you evaluate a RAG system?"
    a: |
      Evaluate retrieval and generation separately. For retrieval: recall@k or hit rate on a set
      of questions with known source passages. For generation: faithfulness to the retrieved
      context and answer relevance, using human review or an LLM judge.
  - q: "RAG or fine-tuning?"
    a: |
      RAG for knowledge that changes or must be cited, since you update the index, not the
      model. Fine-tuning for style, format, or behaviour. They combine well.
  - q: "What do you do when retrieval returns the wrong chunks?"
    a: |
      Improve chunking, add metadata filters, combine vector and keyword search (hybrid),
      rewrite the query, and add a reranker over the top results.
---

## Core concepts

- **Pipeline:** load, chunk, embed, index; then at query time embed, retrieve top-k, build the
  prompt, generate.
- **Vector store** doing nearest-neighbour search over embeddings.
- **Improvements:** hybrid search, reranking, metadata filtering, query rewriting.
- **Grounding:** instruct the model to answer only from the context and to say when it doesn't know.

## How I used it

At Infosys I built a RAG API in Flask over a Milvus vector store for semantic search across
large enterprise document sets.

TODO: chunk size, embedding model, how many chunks went into the prompt, and how you checked quality.

## Gotchas

- Bad chunking is the most common cause of bad answers.
- Retrieved text can contain instructions (prompt injection); treat it as data.
- Too many chunks dilute the context and raise latency and cost.
- Re-embed everything if you change the embedding model.

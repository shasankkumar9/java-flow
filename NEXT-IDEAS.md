# Next modules

For a developer with about 5 years' experience. Same format as the rest of the app: a diagram you can redraw for an interviewer, then questions with answers, why, common mistake and follow-ups. DSA and coding practice stay out of scope.

Suggested order: each module builds on the one before, and the first three are the most likely to be asked today.

## 1. DevOps and delivery

- [ ] Docker: image vs container, layers and build cache. *Draw: Dockerfile → image → registry → container.*
- [ ] Kubernetes: pod, deployment, service, ingress, config and secrets. *Draw: a request from the internet to a pod.*
- [ ] Health checks and releases: liveness vs readiness, rolling, blue-green, canary. *Draw: traffic shifting between versions.*
- [ ] CI/CD pipeline: build, test, scan, deploy, roll back. *Draw: commit to production.*
- [ ] Observability: logs, metrics, traces, alerts. *Draw: one slow request followed across three services.*
- [ ] Production debugging stories: high CPU, memory leak, thread pool exhaustion, slow query.

## 2. Cloud basics (pick one provider, name the others)

- [ ] Compute choices: VM, containers, serverless. When each one fits.
- [ ] Load balancer, managed database, object storage, queue, cache.
- [ ] Networking and access: private subnets, IAM roles, secrets.
- [ ] *Draw: your last project deployed on it.*

## 3. Generative AI for backend developers

- [ ] How an LLM answers: tokens, context window, temperature. *Draw: prompt in, tokens out, one at a time.*
- [ ] Prompting and structured output (JSON that your code can trust).
- [ ] Embeddings and vector search. *Draw: text → vector → nearest neighbours.*
- [ ] RAG: chunking, retrieval, re-ranking, citing sources. *Draw: the two pipelines, indexing and answering.*
- [ ] Calling a model from Spring: streaming, timeouts, retries, cost.
- [ ] Evals: how you know an answer got better or worse.
- [ ] Safety: prompt injection, personal data, what the model must never be allowed to do.

## 4. AI agents

- [ ] Agent vs chatbot vs fixed workflow, and when not to use an agent.
- [ ] Tool calling. *Draw: the loop of model → tool → result → model.*
- [ ] Model Context Protocol (MCP): how tools are exposed to agents.
- [ ] Memory and context management.
- [ ] Multiple agents: one coordinator with workers, and writer with reviewer.
- [ ] Guardrails: permissions, human approval, limits on steps and spend.
- [ ] Design question: "an agent that handles support tickets".

## 5. Messaging and data at scale

- [ ] Kafka in depth: ordering, offsets, rebalancing, delivery guarantees.
- [ ] Redis: caching patterns, expiry, distributed locks and their limits.
- [ ] NoSQL vs SQL: document, key-value, wide-column, search.

## 6. Security

- [ ] OAuth 2.0 and OpenID Connect. *Draw: the authorization code flow.*
- [ ] Common attacks on APIs and how Spring Security handles them.
- [ ] Service-to-service authentication.

## 7. The senior-round extras

- [ ] Explaining your own project: problem, design, your part, one trade-off, one failure.
- [ ] Behavioural questions with the situation, action, result shape.
- [ ] Code review, mentoring, estimating and disagreeing with a decision.

## App ideas

- [ ] "Draw it yourself": hide the diagram, let the learner sketch it, then reveal it step by step.
- [ ] Mark questions as "know it" or "revise", and list the ones to revise.

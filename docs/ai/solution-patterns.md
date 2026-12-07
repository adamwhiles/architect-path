# Generative AI solution patterns

<p class="ap-meta">AI · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Recognize the handful of patterns that almost every generative AI system is assembled from, and draw each one.
    - Design a retrieval-augmented generation pipeline and name where it usually fails.
    - Decide when an agent is justified and when a fixed workflow is the better answer.
    - Choose between retrieval, fine-tuning, long context and agents for a given requirement.
    - Size an AI feature: tokens, cost per interaction, latency budget and rate limits.

## Why this matters

Generative AI architecture looks chaotic from outside: new frameworks every month, new acronyms every week. Underneath, the systems are built from a small and stable set of patterns. Once you can see them, a vendor pitch or a team's proposal decomposes into parts you can reason about: what is retrieved, what the model is asked to do, what it is allowed to touch, and what checks the result.

The patterns below are ordered from simplest to most complex. That order is also your default: use the simplest pattern that meets the requirement. Each step up buys capability and costs you predictability, testability, latency and money. This is the same trade-off thinking as in [decision making](../mindset/decision-making.md), applied to a new set of options.

## Pattern 1: direct prompting with structured output

One request, one response. The application builds a prompt from a template and some input, and asks the model to return data in a defined shape, usually JSON that matches a schema.

Use it for classification, extraction, summarization, rewriting and routing. Most providers offer a structured output or schema-constrained mode. Use it, and still validate the result in code, because a valid shape does not mean valid content.

A large share of valuable enterprise AI is this pattern and nothing more: classify an incoming email, extract twelve fields from a contract, summarize a call. Do not be embarrassed by simple designs. They are the ones that reach production.

## Pattern 2: retrieval-augmented generation

Retrieval-augmented generation (RAG) answers questions from your own content by fetching the relevant passages at request time and placing them in the prompt. It has two halves that run at different times.

```mermaid
flowchart LR
    subgraph Ingestion["Ingestion, offline"]
        A["Source documents"] --> B["Parse and clean"]
        B --> C["Split into chunks"]
        C --> D["Embed"]
        D --> E["Index with metadata and permissions"]
    end
    subgraph Query["Query, online"]
        F["User question"] --> G["Search the index"]
        G --> H["Rerank and filter"]
        H --> I["Assemble prompt"]
        I --> J["Model generates answer with citations"]
    end
    E -.-> G
```

**Ingestion.** Parsing is where quality is won or lost. Tables, scanned pages, headers and footers, and slide decks all need care. Then content is split into **chunks**, commonly a few hundred tokens each with some overlap, ideally along the document's own structure such as headings and sections. Each chunk is embedded and stored with metadata: source, title, date, and who is allowed to see it.

**Search.** Pure vector search finds meaning but misses exact terms such as part numbers, error codes and names. Keyword search does the opposite. **Hybrid search** runs both and merges the results, and is the sensible default. A **reranker**, a small model that scores each candidate against the question, then orders the top results. Reranking is one of the cheapest quality improvements available.

**Prompt assembly and citations.** The top few chunks go into the prompt with an instruction to answer only from them, to say so when the answer is not there, and to cite which chunk supports each statement. Citations are what make the system trustworthy, because the user can verify an answer in one click.

**Access control.** The index must carry each document's permissions, and retrieval must filter by the identity of the person asking, before anything reaches the model. If a user cannot open a document in the source system, its chunks must never be retrieved for them. Enforce this in the retrieval layer, never by asking the model to withhold information.

**Freshness.** Decide how quickly a changed or deleted document must be reflected. Nightly batch is easy. Near-real-time needs event-driven ingestion. Deletions matter as much as additions.

### Where RAG fails

| Symptom | Usual cause | Fix |
| --- | --- | --- |
| Answer is wrong but the right document exists | Retrieval missed it: poor chunking, vector-only search, vague question | Hybrid search, reranking, query rewriting, better chunk boundaries |
| Answer mixes up two versions of a policy | Duplicates and outdated documents in the index | Curate the corpus; index metadata such as version and effective date; filter on it |
| Confident answer with no basis | The model fell back on its own knowledge | Stricter instructions, require citations, check that cited text supports the claim |
| Good on single facts, poor on "summarize all" or "compare across" | Retrieval returns a handful of chunks; the question needs the whole corpus | A different pattern: pre-computed summaries, structured extraction to a database, or an agent that iterates |
| Users see content they should not | Permissions not carried into the index | Permission-aware retrieval, tested explicitly |

Most RAG quality problems are retrieval problems, not model problems. When a team says "the model is hallucinating", first ask to see what was retrieved.

## Pattern 3: tool use

In tool use, also called function calling, you describe a set of functions to the model: name, purpose and parameters. When the model decides a function would help, it returns a structured request instead of text. Your code executes the call and sends the result back, and the model continues.

```mermaid
sequenceDiagram
    participant U as User
    participant A as Application
    participant M as Model
    participant S as Order API
    U->>A: "Where is my order 8841?"
    A->>M: Prompt plus tool definitions
    M-->>A: Request: get_order(id 8841)
    A->>S: Authorized call as this user
    S-->>A: Order status
    A->>M: Tool result
    M-->>A: Answer in plain language
    A-->>U: "It shipped yesterday..."
```

The crucial point is in the diagram: **the model never calls anything itself.** Your application does, which means your application decides whether the call is allowed, runs it with the user's own permissions, validates the parameters and logs it. Tools give the model live data and the ability to act. They are also where the security risk concentrates, discussed in [AI risk, security and evaluation](security-governance.md).

Design tools the way you would design a good API for a junior colleague: few, clearly named, narrow in scope, with read and write operations separated, and idempotent where possible.

**The Model Context Protocol (MCP)** and similar standards address the integration cost of tools. Instead of writing custom glue for each application and each system, a system exposes its tools and data through a server that speaks a standard protocol, and any compatible AI application can connect to it. Think of it as a common connector between models and enterprise systems. Architecturally it is an integration layer, so the usual questions apply: who runs each server, how it authenticates, what it is permitted to expose, and how you govern which servers an application may connect to.

## Pattern 4: workflows and agents

When one model call is not enough, there are two ways to chain several.

A **workflow** is a fixed sequence that you design: classify the request, retrieve, draft, check, send. The control flow is in your code. Each step may call a model, but the path is predetermined. Workflows are predictable, testable step by step, and easy to cost.

An **agent** is a model running in a loop that decides its own next step: plan, act by calling a tool, observe the result, and repeat until it judges the goal met.

```mermaid
flowchart LR
    A["Goal"] --> B["Model decides next step"]
    B --> C["Call a tool"]
    C --> D["Observe result"]
    D --> B
    B --> E["Done: return result"]
    C -.-> F["Approval gate for consequential actions"]
```

Agents suit open-ended tasks where the steps cannot be known in advance: investigating an incident across several systems, researching a question, working through a multi-file code change. The price is real. Each loop iteration resends a growing context, so cost and latency multiply. Errors compound: a step that is 95 percent reliable gives about 60 percent end-to-end reliability over ten steps (0.95 to the power of 10 is about 0.60). Behaviour is harder to test and to explain.

| Choose a workflow when | Choose an agent when |
| --- | --- |
| You can draw the steps in advance | The path depends on what is discovered along the way |
| Predictability and auditability matter most | Flexibility matters more than predictability |
| Volume is high and cost per run must be tight | Volume is modest and each task is valuable |
| Failures must be traceable to a step | A person reviews the outcome anyway |

**Multi-agent** designs split work across several agents with different instructions and tools, coordinated by an orchestrator. They help when subtasks are separable and benefit from separate context, and they add coordination overhead and cost. Start with one agent and a good set of tools. Split only when you can show the single agent failing for a reason that separation fixes.

**Human in the loop.** For any action that spends money, changes records, sends something outside the organization or cannot be undone, put an approval gate in front of it: the agent proposes, a person confirms. Widen autonomy later, action by action, on evidence.

## Supporting patterns

**Fine-tuning.** Pays off when you need consistent format or tone that prompting cannot hold, a narrow task done by a small, cheap model at high volume, or behaviour that would take thousands of prompt tokens to describe. It needs hundreds to thousands of quality examples and an evaluation set, and it ties you to a base model that will eventually be retired.

**Model routing and cascades.** Not every request needs the best model. A router sends easy requests to a small model and hard ones to a large one. A cascade tries the small model first and escalates only when a check fails. This is the largest cost lever in most systems.

**Caching.** *Prompt caching* is a provider feature that discounts the repeated prefix of a prompt, such as a long system prompt or a document reused across requests. *Semantic caching* stores answers and returns them for questions with near-identical meaning. It saves cost and latency, and it risks serving a stale or wrong-context answer, so scope it carefully and never share cached answers across users with different permissions.

**Batch versus real time.** If nobody is waiting, use the provider's batch interface. It is typically much cheaper and avoids rate-limit pressure. Document enrichment, nightly summaries and evaluation runs belong here.

**Guardrails.** Checks before the model (block disallowed topics, detect personal data, screen for injection attempts) and after it (validate format, check that claims are grounded in the retrieved text, filter unsafe content). Guardrails are additional layers, not a guarantee.

**The AI gateway.** As soon as a second team starts calling models, put a gateway in front of them: a central service through which all model traffic passes. It holds the provider credentials, enforces per-team quotas and budgets, logs every request for audit and cost allocation, applies shared guardrails, and can route or fail over between models and providers. It is the API gateway pattern you already know, applied to model traffic, and it is what makes governance practical rather than aspirational.

## Reference architecture: an enterprise assistant

Put the patterns together and most enterprise assistants look like this.

```mermaid
flowchart TD
    U["User in chat or business app"] --> APP["Assistant service: orchestration, session state"]
    IDP["Identity provider"] --> APP
    APP --> GI["Input guardrails"]
    GI --> RET["Retrieval: hybrid search with permission filter"]
    RET --> IDX["Search and vector index"]
    APP --> TOOLS["Tool layer: business APIs called as the user"]
    APP --> GW["AI gateway: keys, quotas, routing, logging"]
    GW --> M["Model providers"]
    APP --> GO["Output guardrails and citation check"]
    GO --> U
    SRC["Document sources"] --> ING["Ingestion pipeline"]
    ING --> IDX
    APP --> OBS["Traces, usage, feedback, evals"]
```

When you review a proposal, check that each box has an owner and an answer: where identity comes from, how permissions reach retrieval, which tools exist and what they can change, what is logged, and how quality is measured.

## Decision guide

| Requirement | Reach for | Why not the others |
| --- | --- | --- |
| Answer from a large or changing body of documents, with sources | RAG | Fine-tuning freezes knowledge and cannot cite. Long context is costly per request and degrades at scale. |
| Answer from one or a few documents supplied at request time | Long context: put the whole document in the prompt | Retrieval adds moving parts you do not need. Use prompt caching if the document is reused. |
| Use live data or take actions in systems | Tool use | Retrieval indexes go stale; actions need APIs. |
| Consistent style, format or a narrow skill at high volume | Fine-tuning, usually of a small model | Prompting may work at lower volume. Try it first. |
| Multi-step task with a known sequence | Workflow | An agent adds cost and unpredictability for no gain. |
| Multi-step task with an unknown path | Agent with approval gates | A workflow cannot anticipate the branches. |
| Aggregate questions across the whole corpus | Extract to structured data, then query it | Retrieval only sees a few chunks. |

These combine. A typical assistant uses RAG for knowledge, tools for live data, and a workflow to hold it together.

### Build versus buy

| Option | Choose it when | Watch for |
| --- | --- | --- |
| AI features built into software you already license (office suites, CRM, service desk) | The task lives entirely inside that product and its data | Per-seat pricing, limited customization, data scattered across several copilots |
| A cloud AI platform's managed building blocks (managed retrieval, agent services) | You need your own data and systems, standard patterns, fast delivery | Less control over retrieval quality; provider coupling |
| Custom build on model APIs | The capability differentiates you, or quality needs tuning the managed services do not allow | You own evaluation, operations and security in full |

The reasoning is the build, buy or adopt analysis from [decision making](../mindset/decision-making.md). Most organizations should buy the generic and build only where their own data and processes make the difference.

## Non-functional requirements specific to AI

Add these to the quality attributes in [requirements and quality attributes](../mindset/requirements.md).

- **Latency.** Split it into time to first token and total time. With streaming, users tolerate a long total if text starts appearing within a second or two. Budget each stage: retrieval, reranking, model, guardrails.
- **Throughput.** Providers limit requests per minute and tokens per minute. Your peak has to fit within quota, with a plan for queueing or shedding when it does not.
- **Quality.** A measurable target on an evaluation set, for example "at least 90 percent of answers rated correct and grounded". Agree it before building.
- **Cost per interaction.** Tokens in, tokens out, times price, times volume.
- **Wrong-answer handling.** What the user sees when the system is unsure, and the route to a person.

## Worked example: a support-ticket assistant

!!! example "Scenario (prices and figures are illustrative)"
    A software company handles 40,000 support tickets a month with 60 agents. Leadership wants "AI to answer tickets". Agents spend much of their time searching 6,000 knowledge-base articles and past tickets, then writing replies.

**Frame the requirement.** Fully automatic replies to customers are high risk on day one. You propose a draft-assist design: for every ticket, the system prepares a suggested reply with cited sources, and the agent edits and sends. That keeps a person accountable and generates the data (edits and acceptances) needed to judge whether automation is ever justified.

**Choose patterns.** A workflow, not an agent, because the steps are known:

1. Classify the ticket (product area, urgency, language) with a small model. Pattern 1.
2. Retrieve from knowledge-base articles and resolved tickets with hybrid search and reranking, filtered to the customer's product and version. Pattern 2.
3. Look up the customer's plan and open incidents through two read-only tools. Pattern 3.
4. Draft the reply with a large model, citing sources.
5. Check the output: every citation resolves, no internal-only content, tone guidelines. Guardrails.

**Size the tokens.** Per draft: system prompt 800, ticket text 400, five retrieved chunks of 500 each for 2,500, account data 300. Total input 4,000 tokens. Output about 350 tokens.

**Cost it.** Assume a large model at 3.00 per million input tokens and 15.00 per million output tokens, and a small model at 0.25 and 1.25.

- Draft: (4,000 × 3.00 + 350 × 15.00) ÷ 1,000,000 = 0.012 + 0.00525 = about 0.0173 per ticket.
- Classification: (600 × 0.25 + 20 × 1.25) ÷ 1,000,000 = about 0.0002 per ticket.
- Monthly: 40,000 × 0.0175 = about 700.

Embedding 6,000 articles once is a negligible one-off. Now compare with the value. If a draft saves an agent two minutes per ticket, that is 80,000 minutes, about 1,330 hours a month. At a loaded cost of 30 an hour, roughly 40,000 a month. Model spend is under 2 percent of the benefit. The conclusion to state plainly: **cost is not the constraint here; draft quality and agent adoption are.** That tells you to spend on the large model, on retrieval quality and on evaluation, and not to waste effort shaving tokens.

**Latency.** At an assumed 50 output tokens a second, a 350-token draft takes about seven seconds plus a second or two of retrieval. Rather than make agents wait, generate the draft asynchronously when the ticket arrives, so it is ready when the agent opens it. A design choice removes the latency problem entirely.

**Rate limits.** 40,000 tickets over 22 working days of 10 hours is about 180 an hour. Allow a peak of three times that: roughly 550 an hour, nine a minute. At 4,350 tokens per draft, that is about 40,000 tokens per minute. Check that against the provider quota, and queue with backoff when throttled, which the asynchronous design makes easy.

**Quality target and review trigger.** Before launch, build an evaluation set of 300 real tickets with the replies agents sent. Target: at least 70 percent of drafts rated "usable with minor edits" by senior agents. In production, track the acceptance rate and edit distance. Revisit automatic sending for a narrow category, such as password-reset instructions, only when its drafts are accepted unedited more than 95 percent of the time over a sustained period.

## Common mistakes

- **Reaching for an agent first.** If you can draw the flow, build the workflow.
- **Blaming the model for retrieval failures.** Inspect what was retrieved before changing prompts or models.
- **Ignoring permissions in the index,** creating a tool that lets anyone find anything.
- **One huge prompt that does everything.** Split into steps you can test separately.
- **No gateway,** so keys, costs and logs are scattered across teams.
- **Optimizing token cost when it is 2 percent of the value,** or ignoring it when it is the whole margin. Do the arithmetic first.
- **Automating the customer-facing action on day one** instead of starting with a person in the loop and earning autonomy.
- **Letting the framework dictate the architecture.** Frameworks change yearly. The patterns do not.

## Check yourself

??? question "Users report that the assistant gives wrong answers about the expenses policy. What do you check first?"
    What was retrieved for those questions. Most likely retrieval returned the wrong or an outdated chunk, or duplicates of several policy versions. Look at the retrieved passages, the corpus hygiene and the search method before touching the prompt or the model.

??? question "Why must authorization be enforced in the tool and retrieval layers and not in the prompt?"
    Because a prompt instruction such as "do not reveal salary data to non-managers" is a request, not a control. The model can be talked out of it or make a mistake. If the data never reaches the model unless the user is entitled to it, and tools execute with the user's own permissions, there is nothing to leak.

??? question "A ten-step agent has 95 percent reliability per step. Roughly what is the end-to-end success rate, and what does that imply?"
    About 60 percent. Errors compound across steps. It implies fewer, more reliable steps; checkpoints and validation between steps; a workflow where the path is known; and human review of the result.

??? question "When is putting an entire document in the prompt better than building RAG?"
    When the question is about one or a few documents supplied at request time and they fit comfortably in the context window, for example reviewing a single contract. Retrieval would add an ingestion pipeline and a failure mode for no benefit. Use prompt caching if the same document is queried repeatedly.

??? question "What does an AI gateway give you that calling providers directly does not?"
    One place for credentials, per-team quotas and budgets, complete request logging for audit and cost allocation, shared guardrails, and the ability to route or fail over between models and providers without changing every application.

??? question "In the worked example, why was the latency problem solved by design and not by a faster model?"
    Because nobody needed the draft synchronously. Generating it when the ticket arrives means it is ready before the agent opens it. Asking "does anyone actually have to wait for this?" often removes a constraint that would otherwise drive expensive choices.

## Practice

Take one use case from the practice exercise in [AI fundamentals](fundamentals.md) that you judged a good fit. Produce a one-page design:

1. Name the patterns it uses and why you did not need the next more complex one.
2. Draw the flow as a workflow diagram with each model call marked.
3. Estimate tokens in and out per interaction, pick illustrative prices, and calculate cost per interaction and per month.
4. Compare that cost with the value per interaction and state what the real constraint is.
5. Write the latency budget, the rate-limit check and the quality target.
6. State where a human is in the loop and what evidence would justify removing them.

## Go deeper

- Anthropic, "Building Effective Agents". A short, practical essay on workflows versus agents and when simple is better.
- Chip Huyen, *AI Engineering*, the chapters on retrieval, agents and architecture.
- The Model Context Protocol specification and introduction, for the tool-integration standard.
- The retrieval, tool use and structured output sections of your chosen provider's official documentation.
- The generative AI reference architectures in the AWS, Microsoft Azure and Google Cloud architecture centres.
- The [AI knowledge assistant case study](../practice/case-study-ai.md) in this guide, for a full design from discovery to operations.

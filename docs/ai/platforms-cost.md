# AI platforms, operations and cost

<p class="ap-meta">AI · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Choose between a model provider's API, a cloud AI platform and self-hosting, and defend the choice.
    - Explain the basics of GPU infrastructure well enough to size and question a self-hosting proposal.
    - Build a token-based cost model for an AI workload and find the levers that reduce it.
    - Describe what has to be versioned, tested, observed and owned to run an AI system in production.
    - Design for provider rate limits, latency and model retirement.

## Why this matters

A prototype that impresses a steering group is a few days of work. A system that 5,000 people rely on, at a known cost, with predictable latency, that survives the provider retiring its model, is an architecture problem. This chapter covers the decisions between those two points: where the model runs, what it costs, and how it is operated.

It also covers the question finance will ask you in your first AI project: "what will this cost at full rollout?" With a token model you can answer in an hour, and you can show which assumption the answer is most sensitive to. That is far better than the usual alternatives of a shrug or a surprise invoice. The general cost discipline is in [cost and FinOps](../fundamentals/cost.md). This chapter adds what is specific to AI.

## Three ways to consume a model

| | Model provider API | Cloud AI platform | Self-hosted open-weight model |
| --- | --- | --- | --- |
| What it is | Call the model maker's own service directly | Call models through your cloud provider's managed AI service | Run downloadable model weights on GPU capacity you operate |
| Model choice | That provider's models, usually first with new releases | A catalogue from several model makers, sometimes with a delay on the newest | Any open-weight model |
| Identity, networking, billing | Separate account, keys and contract | Your existing cloud identity, private networking, logging and bill | Entirely yours |
| Data control | Per the provider's enterprise terms | Within your cloud tenancy and its compliance scope | Maximum: nothing leaves your environment |
| Cost shape | Pay per token | Pay per token, or reserve capacity | Fixed: you pay for GPUs whether used or not |
| Operations burden | Minimal | Low | High: capacity, scaling, patching, model updates |
| Choose it when | You want the newest models fast and the contract is acceptable | You are already on that cloud and want governance and integration by default | Hard data-sovereignty or offline requirements, steady high volume, or deep customization |

The cloud platforms at the time of writing are Amazon Bedrock and Amazon SageMaker AI on AWS, Microsoft Foundry on Azure (the successor to Azure AI Foundry, which includes the Azure OpenAI models), and Google Cloud's Gemini Enterprise Agent Platform (the successor to Vertex AI). These names have changed more than once and will change again. Learn the shape, and check the provider's current documentation for the label. Each offers roughly the same set of parts: a model catalogue, managed retrieval, agent runtimes, evaluation tools, guardrails and fine-tuning. Each also has a lower-level machine learning service for training and hosting your own models.

**A practical default** for an organization already committed to one cloud: start with that cloud's AI platform, behind your own gateway. You inherit identity, private networking, audit logging and consolidated billing, which removes most of the security and procurement work. Move outside it for a specific reason, such as a model you need that is not in the catalogue.

### On-demand versus provisioned capacity

On-demand is pay per token on shared capacity, subject to **rate limits**: quotas on requests per minute and tokens per minute, per model, per region, per account. During peak times, on-demand latency can vary. **Provisioned capacity** reserves dedicated throughput for a fixed hourly or monthly fee: predictable latency and guaranteed capacity, paid for whether you use it or not.

Rate limits are a design constraint in the same way that database connection limits are. Find the quotas for the specific model and region before you commit to a design, calculate your peak tokens per minute, and request increases early, because they are not always granted quickly. Use on-demand until you have real traffic data. Consider provisioned capacity when you have steady volume, strict latency targets, or have been throttled.

## AI infrastructure basics

You will usually rent models as a service. You still need to understand the hardware, to question a self-hosting proposal and to understand why capacity is constrained.

**GPUs and accelerators.** Neural networks are enormous matrix multiplications. Graphics processing units do these in parallel far faster than CPUs. Cloud providers also offer their own accelerator chips. Supply of the most capable accelerators has been tight for years, which is why availability varies by region and why reserved capacity exists.

**VRAM is the sizing constraint.** The model's parameters must fit in the accelerator's memory. A rough rule: memory needed is the parameter count times the bytes per parameter, plus overhead for the context being processed. At 16-bit precision that is 2 bytes per parameter, so a model with 7 billion parameters needs about 14 GB and one with 70 billion about 140 GB, which means several accelerators.

**Quantization** stores parameters at lower precision, for example 4 bits, cutting memory to roughly a quarter (about 3.5 GB and 35 GB in the examples above) with a modest loss of quality. It is the main technique for fitting models on smaller, cheaper hardware. The quality loss must be measured on your own evaluation set, not assumed.

**Training versus inference.** Training needs clusters of top-end accelerators for days or weeks and is throughput-oriented. Inference needs enough memory for the model and is latency-oriented. Fine-tuning sits between. Do not let a quote sized for training hardware be used for inference.

**Inference servers and batching.** Specialized serving software, such as vLLM or the providers' own runtimes, handles many requests at once on one accelerator by batching them together. This raises total throughput substantially and makes each individual request a little slower. Throughput is measured in tokens per second across all concurrent requests.

**Why GPU capacity planning differs from CPU.** Units are large and expensive, so you scale in big steps. Starting a new instance and loading tens of gigabytes of model weights takes minutes, so autoscaling reacts slowly and scale-to-zero means a long cold start. Capacity may simply be unavailable in your region when you ask for it. Requests vary enormously in cost depending on token counts, so "requests per second" is a poor measure. The consequence is that self-hosted inference usually runs with standing headroom, which is paid for whether used or not.

## Choosing a vector store

| Option | Choose it when | Trade-off |
| --- | --- | --- |
| A vector extension in a database you already run, such as pgvector for PostgreSQL | Up to millions of vectors; you want one system, transactional consistency with your data, and familiar operations | Performance tuning at large scale is on you; search features are basic |
| A search service with vector support, from your cloud provider or a search engine | You need hybrid keyword and vector search, filtering, relevance tuning, and probably already run it | Another service to operate or pay for; more concepts to learn |
| A dedicated vector database | Very large scale, high query rates, or advanced vector features | A new system to secure, back up, operate and keep consistent with the source data |
| The retrieval feature built into a cloud AI platform | You want the pipeline managed end to end and standard quality is enough | Less control over chunking and ranking; provider coupling |

For most enterprise assistants, start with the first or second row. Hybrid search and permission filtering matter far more than raw vector speed. The broader database trade-offs are in [data architecture](../fundamentals/data.md).

## The cost model

Every generative AI cost model has the same structure.

**Cost per request = (input tokens × input price) + (output tokens × output price)**

Four facts shape it:

- **Output tokens cost several times more than input tokens,** typically three to five times. Long answers are expensive.
- **Input is usually the bigger total anyway,** because each request carries instructions, retrieved content and history, often ten times more tokens than the answer.
- **Context grows.** In a conversation the history is resent every turn. In an agent the context grows with every tool result, so a 20-step agent run can consume hundreds of thousands of tokens. Agent cost must be modelled per task, not per call.
- **Discounts exist for repetition and patience.** Prompt caching makes a repeated prefix much cheaper. Batch interfaces are typically discounted substantially in exchange for results within hours.

Smaller items: embeddings (cheap, mostly a one-off at ingestion), vector storage, reranking, guardrail calls, and logging storage. Add the non-model costs too: the engineers, the evaluation effort and the human review.

### Worked example: a 5,000-user internal assistant

!!! example "Scenario (all prices are illustrative; check current pricing)"
    An internal knowledge assistant is rolled out to 5,000 staff. From the pilot: about 40 percent use it on a working day, asking six questions each. Each request carries a 1,000-token system prompt, 3,000 tokens of retrieved content, 1,500 tokens of conversation history on average and a 100-token question. Answers average 400 tokens. Assumed prices: a large model at 3.00 per million input tokens and 15.00 per million output tokens; a small model at 0.25 and 1.25.

**Volume.** 5,000 × 40% = 2,000 daily users × 6 = 12,000 requests a day. Over 22 working days: 264,000 requests a month.

**Tokens per request.** Input: 1,000 + 3,000 + 1,500 + 100 = 5,600. Output: 400.

**Cost per request on the large model.** (5,600 × 3.00 + 400 × 15.00) ÷ 1,000,000 = 0.0168 + 0.0060 = 0.0228.

**Monthly.** 264,000 × 0.0228 = about 6,020. That is roughly 1.20 per licensed user per month.

Notice that input is 74 percent of the bill even though output tokens cost five times as much. The levers follow from that.

| Lever | Change | New monthly cost | Saving |
| --- | --- | --- | --- |
| Baseline | All requests to the large model | 6,020 | |
| Prompt caching | The 1,000-token system prompt is billed at an assumed 10% when cached: 900 fewer token-equivalents × 264,000 = 237.6 million tokens × 3.00 | 5,310 | 710 |
| Trim retrieval | Better reranking lets you send 2,000 tokens of context, not 3,000: 264 million fewer tokens × 3.00 | 5,230 | 790 |
| Model routing | 60% of requests are simple and go to the small model at 0.0019 each; 40% stay on the large model: (0.6 × 0.0019 + 0.4 × 0.0228) × 264,000 | 2,710 | 3,310 |

Each saving is against the baseline. They combine, though not by simple addition. Routing dominates, and it is also the one that puts quality at risk, so it needs an evaluation showing that the small model's answers on "simple" questions are good enough.

**Sensitivity.** The estimate rests mostly on the adoption figure. If 70 percent of staff use it daily at ten questions each, volume is 770,000 requests and the baseline becomes about 17,600 a month. Present the number as a range with the driver named, and set a budget alert.

**Peak rate.** 12,000 requests concentrated in about eight hours is 1,500 an hour. Allow a peak of twice that: 3,000 an hour, 50 a minute. At 6,000 tokens per request, that is 300,000 tokens per minute. That figure goes to the provider quota check.

### The same workload, self-hosted

A director asks whether running an open-weight model yourselves would be cheaper.

Assume a mid-sized open-weight model that fits on one GPU instance costing 4.00 an hour on demand, and that load testing shows one instance sustains about two requests a second for this token profile. Peak is under one request a second, so one instance carries the load, and you run two for availability.

- Compute: 2 × 4.00 × 730 hours = 5,840 a month. With a one-year commitment at an assumed 40 percent discount: about 3,500.
- People: someone must own the serving stack, upgrades, scaling and on-call. Half an engineer at a loaded 150,000 a year is 6,250 a month.
- Total: about 12,100 a month on demand, or about 9,750 with commitment.

Against the API baseline of 6,020, or 2,710 with routing, self-hosting costs more at this volume. The break-even: fixed cost divided by API cost per request. 12,100 ÷ 0.0228 is about 530,000 requests a month, twice the current volume. Against the optimized API cost of roughly 0.0103 per request, it is nearly 1.2 million requests a month, by which point you would need more instances and the fixed cost would have risen too.

And cost is only one column. The open-weight model must pass the same evaluation set as the proprietary one. If it scores lower, the comparison is not like for like.

The honest conclusion: **self-host for sovereignty, isolation, customization or very large steady volume. Rarely for cost alone at enterprise-assistant scale.** If the driver is data control, say so, and the extra cost becomes a deliberate price for that requirement.

## LLMOps: running it in production

The [operations chapter](../fundamentals/operations.md) covers delivery and observability in general. An AI system adds the following.

**Version everything that shapes behaviour.** Prompts, model identifier and version, temperature and other parameters, retrieval settings, tool definitions and guardrail configuration. Keep them in source control and deploy them through the pipeline. A prompt edited by hand in a console is an untracked production change.

**Evaluation gates in CI/CD.** Any change to the items above triggers the offline evaluation suite described in [AI risk, security and evaluation](security-governance.md). A score below threshold fails the build. This is the equivalent of the unit-test gate.

**Observability.** Trace each request end to end: retrieval query and results, each model call with token counts and latency, each tool call, guardrail decisions, and the final output. Dashboards should show:

- Usage and cost: tokens and spend by application, team and model.
- Performance: time to first token, total latency, error and throttle rates.
- Quality signals: user feedback, acceptance or edit rate, "I don't know" rate, escalation to a human, guardrail triggers, periodic automated scoring of sampled traffic.

The quality signals are what distinguish this from ordinary monitoring. A system can be fast, cheap and healthy by every infrastructure measure while giving worse answers than last week.

**Model lifecycle.** Providers publish retirement dates for model versions. Pin a specific version, never an alias that silently moves. Track retirement dates in your system inventory. Budget a migration, with a full evaluation run and prompt adjustments, at least once a year per system.

**Fallback and resilience.** Model endpoints have outages and throttle under load. Options, in increasing cost: retry with backoff and jitter; fail over to the same model in a second region; fail over to a different model or provider, which requires that you have evaluated prompts against it in advance; degrade gracefully, for example returning search results without a generated answer. Decide the target using the same RTO thinking as in [reliability and disaster recovery](../fundamentals/reliability.md).

```mermaid
flowchart LR
    A["Application"] --> G["AI gateway"]
    G --> P["Primary model, region 1"]
    G -. "throttled or down" .-> S["Same model, region 2"]
    G -. "provider outage" .-> F["Fallback model, evaluated in advance"]
    G --> L["Usage, cost and trace logs"]
    A -. "all unavailable" .-> D["Degraded mode: search results only"]
```

## Latency engineering

Total latency is roughly time to first token plus output length divided by generation speed. The levers:

- **Stream** the response. Perceived latency becomes time to first token.
- **Shorten the output.** Ask for concise answers and cap maximum tokens. Output length is the largest factor in total time.
- **Use a smaller model** for steps where it is good enough, such as classification and query rewriting.
- **Run independent steps in parallel:** several retrievals or tool calls at once.
- **Cache:** prompt caching also speeds up processing of the cached prefix.
- **Keep the model close:** same region as the application and data.
- **Remove the wait altogether:** precompute or process asynchronously when nobody needs the answer immediately.

Reasoning modes improve quality on hard problems and add seconds or more. Use them selectively.

## Capacity, regions and sustainability

Model availability differs by region, and the newest models often launch in few regions. Some platforms offer cross-region or global routing that sends requests wherever capacity exists, which improves throughput and may conflict with data residency requirements. Check which mode you are using and confirm it against the data rules.

Inference consumes meaningful energy, and the largest models consume the most. The choices that cut cost, such as smaller models, shorter prompts, caching and batch, also cut energy use. If your organization reports on sustainability, add AI workloads to that reporting, and prefer the smallest model that meets the quality bar.

## A simple operating model

Decide ownership before launch. Unowned prompts and evaluation sets decay quickly.

| Asset or event | Owner | Responsibility |
| --- | --- | --- |
| Platform: gateway, approved models, quotas, shared guardrails | Platform team | Availability, cost allocation, provider relationships, model retirement notices |
| Prompts, tools and retrieval configuration | The product team for that application | Changes through the pipeline with evaluation gates |
| Evaluation set and quality thresholds | Product owner with subject-matter experts | Keeping test cases representative; signing off thresholds |
| Source content | Business content owners | Accuracy and currency of what is indexed |
| Quality incident, such as a harmful or badly wrong answer | Product team on call, with a defined severity scale | Triage, add the case to the regression set, fix, communicate |
| Security incident | Security operations | As for any system, with prompt and tool logs as evidence |
| Spend | Each team against its budget, reported by the platform team | Alerts at agreed thresholds |

## Common mistakes

- **Estimating cost from the question and answer only,** forgetting the system prompt, retrieved content and history that make up most of the input.
- **Modelling agent cost per call** when one task may make dozens of calls with a growing context.
- **Discovering rate limits in production.**
- **Self-hosting to save money** without counting people, headroom and the quality gap.
- **Using a model alias that moves,** then wondering why behaviour changed overnight.
- **Monitoring infrastructure but not quality.**
- **Editing prompts in a console.**
- **No fallback plan,** or a fallback model that was never evaluated with your prompts.
- **Optimizing tokens when value per interaction dwarfs cost,** or the reverse: ignoring unit cost on a high-volume, low-margin feature.

## Check yourself

??? question "In the worked example, output tokens cost five times as much as input tokens, yet input was 74 percent of the bill. Why, and what does it tell you about where to optimize?"
    Each request carried 5,600 input tokens and only 400 output tokens, fourteen times as many. So context size and routing matter more than answer length for this workload. Trim retrieved content, cache the stable prefix, manage history, and send simple requests to a cheaper model.

??? question "A team proposes self-hosting an open-weight model 'to avoid per-token fees'. What three things do you ask for?"
    The monthly request volume and its token profile, to compute the break-even against the API. The full fixed cost including standing headroom, redundancy and the people who will operate it. And evaluation results for the open-weight model on the project's own test set, so the comparison is at equal quality.

??? question "Why is VRAM, not CPU or system memory, the first thing to check when sizing a self-hosted model?"
    The model's parameters must fit in accelerator memory to run at usable speed. Parameter count times bytes per parameter gives the floor: about 14 GB for a 7-billion-parameter model at 16-bit precision, about a quarter of that at 4-bit quantization, plus overhead for context.

??? question "Dashboards show normal latency, zero errors and stable cost, but users complain the assistant has got worse. What might have happened and how would you have caught it?"
    A model alias moved to a new version, a prompt or retrieval setting changed, or the source content changed. Infrastructure metrics cannot see answer quality. Pinned versions, evaluation gates on every change, and quality signals in production (feedback, acceptance rate, sampled scoring) would have caught it.

??? question "When does provisioned capacity make sense over on-demand?"
    When volume is steady enough to use most of what you reserve, when latency must be predictable, or when on-demand quotas cannot cover your peak. Start on-demand, gather real traffic data, then decide.

??? question "Your assistant must stay available during a provider outage. What has to be true before you can fail over to another provider's model?"
    The prompts and tools must have been tested against the fallback model and passed the evaluation thresholds in advance, the gateway must be able to route to it, the fallback must be approved for the same data classes and region, and quota must exist there. Otherwise failover is untested hope.

## Practice

Build a one-page cost and capacity model for an AI feature, real or from the earlier practice exercises.

1. State the volume assumptions: users, active share, requests per user, working days.
2. Break down input tokens per request into system prompt, retrieved content, history and user input. Estimate output tokens.
3. Using current list prices from one provider's pricing page, calculate cost per request and per month.
4. Calculate peak requests and tokens per minute, and look up the default quota for that model.
5. Apply two cost levers and recalculate.
6. Identify the one assumption the total is most sensitive to, and show the result if it doubles.
7. Write three sentences for a finance stakeholder: the expected cost, the range, and what you will monitor.

## Go deeper

- The pricing, quota and model lifecycle pages for Amazon Bedrock, Microsoft Foundry and Google Cloud's Gemini Enterprise Agent Platform. Read all three once; the structures are similar and the comparison is instructive.
- Chip Huyen, *AI Engineering*, the chapters on inference optimization and on architecture and user feedback.
- The FinOps Foundation's guidance on FinOps for AI.
- The documentation for an open-source inference server such as vLLM, to see what self-hosting involves.
- The generative AI lens or workload guidance in the AWS, Azure and Google Cloud well-architected frameworks.
- The [AI knowledge assistant case study](../practice/case-study-ai.md) in this guide, which applies this cost model to a full design.

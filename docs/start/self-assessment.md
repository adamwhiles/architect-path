# Baseline self-assessment

<p class="ap-meta">Start · About 25 minutes</p>

!!! abstract "What this page is for"
    - Turn a general sense of "I'm not sure I'm ready" into a specific list of what you can and cannot do yet.
    - Show you which chapters to prioritize.
    - Give you a baseline to compare against when you finish the guide.

## Why do this first

Vague worry is hard to act on. "I don't know enough about architecture" has no next step. "I cannot yet derive a peak request rate from business numbers, and I have never written a threat model" has two, and this guide has a chapter for each.

Most people who complete this honestly find two things: they already know more than they thought, and the gaps are fewer and more specific than the worry suggested. Both are worth knowing.

Nobody will see your scores. Be accurate rather than kind or harsh.

## How to score

Copy the statements into a note or spreadsheet and give each a score from 0 to 3.

| Score | Meaning |
| --- | --- |
| **0** | I have not come across this, or could not say what it means |
| **1** | I know roughly what it is but could not do it or explain it well |
| **2** | I can explain it and have done it with help, or once or twice |
| **3** | I can do it independently and could teach someone else |

A 2 is a good score. An experienced architect has plenty of 2s. A sheet full of 3s usually means the scale was misread.

## 1. Thinking and judgment

| # | I can... | Chapter |
| --- | --- | --- |
| 1.1 | Explain a technical issue in terms of its business consequence | [The architect's mindset](../mindset/architect-mindset.md) |
| 1.2 | Answer "it depends" by naming what it depends on and what I would choose in each case | [The architect's mindset](../mindset/architect-mindset.md) |
| 1.3 | Separate facts, assumptions and opinions in a brief or a meeting | [Critical thinking](../mindset/critical-thinking.md) |
| 1.4 | Trace the second-order consequences of a design change | [Critical thinking](../mindset/critical-thinking.md) |
| 1.5 | Diagnose a vague problem ("it's slow") with hypotheses and evidence | [Critical thinking](../mindset/critical-thinking.md) |
| 1.6 | Tell a reversible decision from an irreversible one and adjust my effort | [Decision making](../mindset/decision-making.md) |
| 1.7 | Compare three options against ranked drivers in a trade-off table | [Decision making](../mindset/decision-making.md) |
| 1.8 | Write an architecture decision record | [Decision making](../mindset/decision-making.md) |
| 1.9 | Give a recommendation with a stated confidence level when information is incomplete | [Decision making](../mindset/decision-making.md) |

## 2. Communication and influence

| # | I can... | Chapter |
| --- | --- | --- |
| 2.1 | Turn a vague request into a clear problem statement through questions | [Asking the right questions](../mindset/asking-questions.md) |
| 2.2 | Convert words like "fast" and "highly available" into numbers | [Asking the right questions](../mindset/asking-questions.md) |
| 2.3 | Run a discovery session and send a written summary afterwards | [Asking the right questions](../mindset/asking-questions.md) |
| 2.4 | Write measurable quality attribute scenarios and rank them | [Requirements](../mindset/requirements.md) |
| 2.5 | Derive load and storage estimates from business facts | [Requirements](../mindset/requirements.md) |
| 2.6 | Write a conclusion-first summary for an executive | [Communication](../mindset/communication.md) |
| 2.7 | Draw a context diagram and a container diagram others can read unaided | [Communication](../mindset/communication.md) |
| 2.8 | Present a design, including its weaknesses, to a mixed audience | [Communication](../mindset/communication.md) |
| 2.9 | Handle a strong objection in a review without becoming defensive | [Communication](../mindset/communication.md) |
| 2.10 | Say "I don't know" in a meeting and follow it with a next step | [Imposter syndrome](../mindset/imposter-syndrome.md) |

## 3. Architecture fundamentals

| # | I can... | Chapter |
| --- | --- | --- |
| 3.1 | Calculate the availability of components in series and in parallel | [System design fundamentals](../fundamentals/system-design.md) |
| 3.2 | Explain the CAP trade-off and choose a consistency model for a given need | [System design fundamentals](../fundamentals/system-design.md) |
| 3.3 | Say when a modular monolith, microservices or an event-driven style fits | [Architecture styles and patterns](../fundamentals/architecture-patterns.md) |
| 3.4 | Choose a type of data store from the access patterns | [Data architecture](../fundamentals/data.md) |
| 3.5 | Explain replication, partitioning and caching and what each costs | [Data architecture](../fundamentals/data.md) |
| 3.6 | Choose between synchronous calls, queues and event streams | [Integration, APIs and messaging](../fundamentals/integration.md) |
| 3.7 | Design a call to an unreliable dependency: timeouts, retries, idempotency | [Integration, APIs and messaging](../fundamentals/integration.md) |
| 3.8 | Plan non-overlapping IP ranges and explain how DNS and TLS work | [Networking](../fundamentals/networking.md) |
| 3.9 | Explain OAuth 2.0 and OpenID Connect at a whiteboard | [Security architecture](../fundamentals/security.md) |
| 3.10 | Produce a simple threat model for an application | [Security architecture](../fundamentals/security.md) |
| 3.11 | Define SLOs, RTO and RPO with a business stakeholder and pick a recovery strategy | [Reliability and disaster recovery](../fundamentals/reliability.md) |
| 3.12 | Specify what a service needs to be operable: signals, alerts, deployment, rollback | [Operations, observability and delivery](../fundamentals/operations.md) |
| 3.13 | Build a monthly cost estimate with stated assumptions | [Cost and FinOps](../fundamentals/cost.md) |

## 4. Cloud platform knowledge

| # | I can... | Chapter |
| --- | --- | --- |
| 4.1 | Map a need (compute, storage, messaging, identity) to the matching service on at least one provider | [Cloud foundations](../cloud/foundations.md) |
| 4.2 | Explain the shared responsibility model for IaaS, PaaS and SaaS | [Cloud foundations](../cloud/foundations.md) |
| 4.3 | Describe the pillars of a well-architected framework and use them in a review | [Frameworks and landing zones](../cloud/frameworks.md) |
| 4.4 | Explain what a landing zone contains and why it comes first | [Frameworks and landing zones](../cloud/frameworks.md) |
| 4.5 | Choose between VMs, containers, Kubernetes and serverless for a workload | [Compute, containers and serverless](../cloud/compute.md) |
| 4.6 | Select storage classes and a managed database with suitable HA and backup settings | [Cloud storage and databases](../cloud/storage-databases.md) |
| 4.7 | Design a hub-and-spoke network with private access to managed services | [Cloud networking](../cloud/networking.md) |
| 4.8 | Compare VPN and dedicated connectivity for a hybrid link | [Cloud networking](../cloud/networking.md) |
| 4.9 | Design identity and guardrails across multiple accounts or subscriptions | [Cloud identity, security and governance](../cloud/security-governance.md) |
| 4.10 | Classify applications with the 7 Rs and plan migration waves | [Migration and modernization](../cloud/migration.md) |
| 4.11 | Respond with numbers when someone says "we need multi-cloud" | [Hybrid, multi-cloud and edge](../cloud/hybrid-multicloud.md) |

## 5. AI literacy

| # | I can... | Chapter |
| --- | --- | --- |
| 5.1 | Explain tokens, context windows, embeddings and hallucination to a non-specialist | [AI fundamentals](../ai/fundamentals.md) |
| 5.2 | Judge whether a proposed use case is a good fit for AI at all | [AI fundamentals](../ai/fundamentals.md) |
| 5.3 | Draw a retrieval-augmented generation architecture and name its failure modes | [Generative AI solution patterns](../ai/solution-patterns.md) |
| 5.4 | Choose between prompting, retrieval, tools, agents and fine-tuning | [Generative AI solution patterns](../ai/solution-patterns.md) |
| 5.5 | Explain prompt injection and the design controls that limit it | [AI risk, security and evaluation](../ai/security-governance.md) |
| 5.6 | Outline an evaluation plan for an AI feature | [AI risk, security and evaluation](../ai/security-governance.md) |
| 5.7 | Estimate the token cost of an AI workload | [AI platforms, operations and cost](../ai/platforms-cost.md) |
| 5.8 | Use an AI assistant in my own design work and know what to verify | [Working with AI as an architect](../ai/working-with-ai.md) |

## 6. Delivery practice

| # | I can... | Chapter |
| --- | --- | --- |
| 6.1 | Describe the phases of an architecture engagement and what each produces | [The engagement lifecycle](../practice/engagement-lifecycle.md) |
| 6.2 | Write a solution design document | [Deliverables and templates](../practice/deliverables.md) |
| 6.3 | Maintain a log of risks, assumptions, issues and dependencies | [Deliverables and templates](../practice/deliverables.md) |
| 6.4 | Take a migration from brief to plan | [Case study: migrating a legacy platform](../practice/case-study-migration.md) |
| 6.5 | Take a new product from brief to an architecture that can grow | [Case study: designing a SaaS product](../practice/case-study-saas.md) |
| 6.6 | Take an AI request from brief to a governed design | [Case study: an AI knowledge assistant](../practice/case-study-ai.md) |
| 6.7 | Work through a system design interview question in a structured way | [Interviews](../practice/interviews.md) |
| 6.8 | Plan my first 90 days in an architect role | [Your first 90 days](../practice/first-90-days.md) |

## Reading your results

Add up each section and divide by the maximum (the number of statements times 3) to get a percentage per area.

| Area score | What it suggests |
| --- | --- |
| **Below 35 percent** | A priority area. Give these chapters full attention and do every practice exercise. |
| **35 to 65 percent** | A working foundation with gaps. Read the chapters, concentrating on the statements you scored 0 or 1. |
| **Above 65 percent** | A strength. Skim the chapters, take the check-yourself questions, and spend the time saved on a weaker area. |

Then look at the pattern across areas.

- **Strong in 3 and 4, weaker in 1 and 2.** The most common profile for people coming from engineering. You have the technical base. The Mindset and Practice parts are where your biggest gains are, and they are what will make the difference between senior engineer and architect.
- **Strong in 1 and 2, weaker in 3 and 4.** Common for people from consulting, analysis or delivery. You already work like an architect; you need technical depth to be credible and to judge feasibility. Budget extra time for Fundamentals and do hands-on labs alongside Cloud.
- **Low in 5.** True of most people. The AI part is written for that starting point.
- **Low in 6.** Expected if you have not held the role. The case studies and capstone are designed to substitute for the experience you have not had yet.

Finally, write down:

1. Your three highest-scoring statements. These are what you will lean on while you learn the rest.
2. Your five lowest-scoring statements that matter most for the role you want. These are your priorities.
3. One sentence on what surprised you.

## Keep it

Save the scores with today's date. You will score yourself again in the [capstone and readiness check](../practice/capstone.md). The comparison is the most direct answer you will get to "am I actually getting better at this?", and it is hard for the imposter voice to argue with.

## Next

Start with [the architect's mindset](../mindset/architect-mindset.md), or use the routes in [how to use this guide](how-to-use.md) if your situation calls for a different order.

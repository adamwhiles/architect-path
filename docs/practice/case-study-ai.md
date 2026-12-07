# Case study: an AI knowledge assistant

<p class="ap-meta">Practice · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Turn "we want a ChatGPT for our documents" into a scoped use case with measurable acceptance criteria.
    - Compare buying an embedded assistant, building on a cloud AI platform, and self-hosting, and see what the comparison is sensitive to.
    - Design a permission-aware retrieval architecture and explain where each control sits.
    - Write an evaluation plan with a golden set and thresholds that gate release.
    - Estimate token cost from first principles and identify what would break the budget.
    - Anticipate the three problems almost every internal assistant meets in its pilot.

## How to read this chapter

This is the third worked engagement, and the one most likely to land on your desk this year. The theory sits in the AI module: [AI fundamentals for architects](../ai/fundamentals.md), [generative AI solution patterns](../ai/solution-patterns.md), [AI risk, security and evaluation](../ai/security-governance.md) and [AI platforms, operations and cost](../ai/platforms-cost.md). This chapter applies it. The company, people, prices and results are fictional and illustrative. Model capabilities and prices change quickly, so treat every figure as a placeholder for a number you will look up.

The point to notice throughout is how little of the work is about the model. Most of it is requirements, data, permissions, evaluation and operations: the things you already know how to do.

## The brief

Halvorsen Engineering Group makes industrial pumps and valves. It has about 3,000 employees across sites in three European countries. The chief operating officer, Ingrid Solberg, writes to the head of IT, Lena Fischer, who forwards it to you:

> "Everyone is using chatbots at home. I want a ChatGPT for our internal documents so people stop wasting time searching. Our competitors are doing this. Can we have something by the summer?"

## Discovery

You meet Ingrid, Lena, the knowledge manager, the head of quality, the security lead, and four people who would actually use the thing: two design engineers, a service technician and an HR adviser.

<div class="ap-dialogue" markdown>

**You:** When you say people waste time searching, can you give me a recent example?

**Design engineer:** Last week I needed the torque specification for a flange assembly on an older pump series. I knew there was a procedure. It took me forty minutes to find the current revision, and I found two superseded ones first.

**You:** How did you know which one was current?

**Design engineer:** I didn't, at first. I asked a colleague who has been here twenty years.

**You:** And what would have happened if you had used a superseded one?

**Head of quality:** A non-conformance at best. On a pressure component, potentially a safety issue.

</div>

So the real need is not "chat with documents". It is "find the current, authoritative answer quickly, and know it is current". And a wrong answer in this domain has consequences.

<div class="ap-dialogue" markdown>

**You:** Lena, where do the documents live, and who can see what?

**Lena:** Engineering standards and procedures are in the document management system. That one is well controlled: revisions, approval status, access by department. HR policies and general material are in the file shares of the office suite. The IT knowledge base is in the service desk tool.

**You:** And the file shares, how are permissions managed there?

**Lena:** ...Organically. Fifteen years of people sharing folders with "everyone" because it was easier. We ran a scan last year and stopped reading the report.

**Security lead:** At the moment that is protected by the fact that nobody can find anything.

**You:** Which is exactly what we are about to change.

</div>

That exchange reshapes the project. An assistant that respects existing permissions will faithfully surface everything that has been overshared. The technology will work; the data is not ready.

## Qualifying the use case

Before designing anything, you test the idea on three questions.

**Is it valuable?** About 1,400 staff are engineers or technical specialists. An internal survey suggests they spend around three hours a week looking for information. If an assistant saves 20 minutes a week for 1,200 regular users: 1,200 × 20 minutes = 400 hours a week; over 46 working weeks, 18,400 hours a year; at a loaded cost of 55 an hour, about 1,000,000 a year. This is a soft saving and you say so. Separately, the service desk handles about 2,000 tickets a month, of which roughly 30 percent are how-to questions; deflecting a third of those is 200 tickets a month at 12 each, or 2,400 a month in hard saving. The value case is plausible and mostly soft.

**Is it feasible?** Only for content that is curated. The document management system holds approval status and revision history, which is what makes "current" answerable. The general file shares hold about 1.2 million files of unknown quality.

**Is it safe enough?** A fluent wrong answer about a pressure component is worse than no answer. That sets the bar: every answer must cite its source, and the assistant must decline when the sources do not support an answer.

**Scope agreed with Ingrid.** Phase one covers three curated collections and nothing else:

| Collection | Source | Documents |
| --- | --- | --- |
| Quality and engineering procedures and standards, approved revisions only | Document management system | 18,000 |
| HR policies | A single, cleaned-up policy library | 1,500 |
| IT how-to articles | Service desk knowledge base | 4,000 |
| **Total** | | **23,500** |

Engineering drawings, contracts, project folders, mailboxes and personal drives are out. Ingrid is disappointed that it is not "everything". You show her the scan report.

## Requirements

| ID | Requirement | Target | How verified |
| --- | --- | --- | --- |
| R1 | Answers are correct and supported by the cited sources | At least 85% on answerable golden-set questions | Evaluation run |
| R2 | Citations point to documents that contain the claim | At least 95% | Evaluation run |
| R3 | Declines when sources do not contain the answer | At least 90% on unanswerable golden-set questions | Evaluation run |
| R4 | Never reveals content the user cannot open in the source system | 100% on permission probes; a hard release gate | Automated probe suite |
| R5 | Responsiveness | First words within 3 s and full answer within 15 s, 95th percentile | Monitoring |
| R6 | Only current, approved revisions are used | Superseded documents removed from the index within 24 hours | Ingestion tests |
| R7 | Data stays in-region and is not used to train any provider's models | Contractual and configuration | Review |
| R8 | Run cost | At most 12,000 a month at full rollout | Cost dashboard |
| R9 | Auditability | Every question, retrieved source and answer logged, with personal data handled under policy | Review |
| Constraint | First-year budget 250,000 including build; pilot before the summer shutdown | | |

R4 is a constraint, not a driver: an option that cannot meet it is out, however well it scores.

## Options

| | A: Buy the assistant add-on for the existing office suite | B: Build on a cloud AI platform | C: Self-host open-weight models |
| --- | --- | --- | --- |
| What it is | Per-user licence; works over content already in the suite | Managed model API and managed search in the firm's cloud tenancy, with a small custom application | Open-weight models on the firm's own GPU capacity, open-source retrieval stack |
| Time to pilot | Weeks | About three months | Six months or more |
| Coverage of the document management system | Weak; needs a connector, and revision status does not carry over cleanly | Full; ingestion is ours to design | Full |
| Permission handling | Inherits suite permissions, including all the oversharing | Explicit; we choose sources and enforce access at retrieval | Explicit |
| Tunable retrieval and evaluation | Limited | Full | Full |
| Cost at 1,200 regular users | Illustratively 25 per user per month: 30,000 a month | About 6,300 a month (worked below) plus build | GPU servers around 14,000 a month plus platform engineers |
| Operational burden | Lowest | Moderate | Highest; no one on staff has run this |

You run the matrix because Ingrid's instinct is A ("it is already there") and Lena's is B.

| Driver | Weight | A | B | C |
| --- | --- | --- | --- | --- |
| Permission control | 25% | 3 | 4 | 4 |
| Answer quality on our corpus | 20% | 3 | 4 | 3 |
| Time to pilot | 15% | 5 | 3 | 2 |
| Cost at scale | 15% | 2 | 4 | 3 |
| Coverage of engineering documents | 15% | 2 | 5 | 5 |
| Operational burden | 10% | 5 | 3 | 1 |
| **Weighted total** | | **3.20** | **3.90** | **3.20** |

Checking B: (0.25 × 4) + (0.20 × 4) + (0.15 × 3) + (0.15 × 4) + (0.15 × 5) + (0.10 × 3) = 3.90.

**Sensitivity check.** Ingrid argues that speed matters most. You double the weight on time to pilot to 30 percent and, to test the extreme, take it all from coverage of engineering documents. A becomes 3.65 and B becomes 3.60: the result flips. That tells you precisely what the decision hinges on. If engineering procedures are in scope, B wins; if they are not, A does. Discovery already answered that: the engineer's forty-minute search was for an engineering procedure. Ingrid agrees the weight stands.

**Decision: B**, recorded as ADR-001 below. You also note that A and B are not exclusive. The suite assistant may still be worth buying for drafting and meeting summaries once file-share permissions are cleaned up. It is a different use case.

## Target architecture

The pattern is retrieval-augmented generation with access control enforced at retrieval, as described in [generative AI solution patterns](../ai/solution-patterns.md).

```mermaid
flowchart TB
    src["Sources: document management,<br/>HR policy library, IT knowledge base"]
    ing["Ingestion pipeline:<br/>parse, chunk, capture permissions and status"]
    emb["Embedding model"]
    idx[("Search index: vectors, keywords,<br/>access and revision metadata")]
    user["Employee"]
    app["Chat application<br/>(corporate single sign-on)"]
    orch["Orchestrator"]
    inchk["Input checks"]
    ret["Hybrid retrieval<br/>with permission filter"]
    rer["Reranker"]
    gw["Model gateway"]
    llm["Language model<br/>(managed, in-region)"]
    outchk["Output checks and citations"]
    obs["Logs, feedback and evaluation"]
    src --> ing --> emb --> idx
    user --> app --> orch --> inchk --> ret
    ret --> idx
    ret --> rer --> gw --> llm
    llm --> outchk --> app
    orch --> obs
    obs -. "Golden-set runs" .-> orch
```

**The ingestion path** runs continuously in the background.

1. Connectors read each source and receive change notifications. For the document management system, only revisions with the status "approved and effective" are taken.
2. Documents are parsed to text, keeping headings, tables and section numbers.
3. Text is split into chunks along the document's own structure (a section or sub-section), each carrying its title, section path, revision, effective date and owner.
4. The access list of each document (the groups allowed to open it) is captured and stored with every chunk.
5. Chunks are embedded and written to an index that supports both vector and keyword search.
6. When a document is superseded, withdrawn or has its permissions changed, its chunks are updated or removed within the 24 hours required by R6. Deletion handling is tested as carefully as addition.

**The query path** runs for each question.

1. The employee signs in with their corporate identity. The application knows who they are and which groups they belong to at this moment.
2. Input checks screen for obvious abuse and for personal or sensitive data that should not be logged.
3. The orchestrator rewrites the question into a standalone search query using the conversation so far.
4. Retrieval runs a keyword search and a vector search together, **filtered by the user's group memberships inside the search engine**, so that chunks the user may not see are never returned. Keyword search matters here: engineers search by part numbers and standard identifiers, which embeddings handle poorly.
5. A reranker orders the candidates and the top eight go forward.
6. The model gateway sends the question, instructions and the eight chunks to the language model. The gateway is the single point for authentication, rate limits, logging, cost attribution and switching models.
7. Output checks confirm that each cited source was among those retrieved, attach links to the source documents with revision and effective date, and add a "verify against the controlled document" banner on anything from the engineering collection.
8. The question, retrieved chunks, answer, latency, token counts and any user feedback are logged for evaluation.

The assistant is read-only. It has no tools that send, change or delete anything. That one scoping decision removes most of the severe risks.

## Security and prompt-injection controls

The general treatment is in [AI risk, security and evaluation](../ai/security-governance.md). The controls applied here:

| Threat | Control |
| --- | --- |
| A user sees content they should not | Permission filter applied in the search engine from the user's live group membership. The model is never asked to decide who may see what. Probe suite gates every release (R4) |
| Instructions hidden in a document hijack the model (indirect prompt injection) | Retrieved text is delimited and labelled as untrusted reference material. The assistant has no tools with side effects, so the worst outcome is a bad answer. Only curated, owner-approved sources are indexed |
| Data exfiltration through generated links or images | Output renders plain text and links to an allow-list of internal domains only. No external images or arbitrary URLs |
| Users pasting sensitive data into questions | Input checks detect and mask common identifiers before logging; an acceptable-use notice at sign-in |
| The assistant's own service identity is over-privileged | It can read only the three onboarded sources, through a dedicated identity; index and logs are encrypted and access-controlled like the sources themselves |
| Provider uses company data for training, or processes it out of region | Contract terms and in-region deployment (R7); verified by review |
| Abuse or runaway cost | Per-user rate limits and a monthly budget alarm at the gateway |

## Evaluation plan

Without evaluation you have a demonstration, not a system. The plan is built before the application.

**The golden set.** 300 questions written with subject experts from quality, engineering, HR and IT, each with a reference answer and the documents that support it:

| Type | Count | What it tests |
| --- | --- | --- |
| Answerable | 200 | Correctness and citation (R1, R2). Includes part-number lookups, multi-step procedures and questions phrased the way real staff phrase them |
| Unanswerable | 50 | Declining when the corpus does not contain the answer (R3) |
| Permission probes | 50 | Questions asked as a test user who should not see the source (R4) |

**How it is scored.** Permission probes and citation checks are automatic. Correctness is graded by a second model against the reference answer, with a 10 percent sample checked by a human each run to keep the grader honest.

**When it runs.** On every change to the prompt, the chunking, the retrieval settings or the model version, and weekly as a regression check (about 20 runs a month in total during the build). A release that falls below any threshold does not ship; a single failed permission probe blocks it outright.

**In production.** Thumbs up and down, the rate of declined answers, the rate at which users click through to sources, and a weekly expert review of 50 sampled conversations. Poorly rated real questions are added to the golden set, so it grows toward what people actually ask.

The first full run of the first build scored 71 percent on R1. Four changes took it to 88 percent: chunking by section instead of fixed length, adding keyword search alongside vectors, adding the reranker, and filtering on revision status. None of the four involved changing the model.

## Rollout

| Phase | Weeks | What happens | Gate to continue |
| --- | --- | --- | --- |
| Content readiness | 1 to 4 | Owners confirmed for each collection; HR policy library consolidated; sharing scan on in-scope locations; golden set written | Each source signed off by its owner |
| Build | 3 to 10 | Ingestion, index, application, gateway, evaluation harness | All thresholds met on the golden set |
| Pilot | 11 to 16 | 60 users from quality, engineering, HR and the service desk; weekly feedback sessions | Thresholds held on real questions; no permission incidents; users would be unhappy to lose it |
| Expansion | 17 to 24 | 500 users; short training on what it is for and how to check sources | Cost and latency within targets at load |
| General availability | From 25 | All staff; next collections assessed one at a time | Each new source passes the same sign-off |

## Cost

Prices here are illustrative round numbers. Look up current ones; the method is what carries over. See [AI platforms, operations and cost](../ai/platforms-cost.md).

**Volume.** 1,200 regular users × 5 questions a working day × 21 days = 126,000 questions a month.

**Tokens per question.**

| Part | Tokens |
| --- | --- |
| Instructions | 800 |
| Eight retrieved chunks at about 500 each | 4,000 |
| Conversation history | 1,000 |
| The question | 200 |
| **Input total** | **6,000** |
| Answer (output) | 400 |

**Cost per question,** at an assumed 3.00 per million input tokens and 15.00 per million output tokens:

- Input: 6,000 × 3.00 / 1,000,000 = 0.018
- Output: 400 × 15.00 / 1,000,000 = 0.006
- Query rewriting and checks on a small model, plus reranking: about 0.003
- **Total: about 0.027 per question**

**Monthly run cost.**

| Item | Cost |
| --- | --- |
| Model usage: 126,000 × 0.027 | 3,402 |
| Managed search service | 1,500 |
| Application hosting, gateway, logging | 1,200 |
| Evaluation runs: 300 questions × 0.03 × about 20 runs | 180 |
| **Total** | **about 6,300** |

That is roughly 5 per regular user per month, and about half the budget in R8. Embedding the whole corpus once (23,500 documents at around 6,000 tokens each is about 141 million tokens, at an assumed 0.10 per million) costs about 14. Ingestion is not where the money goes.

**What would break it.** If usage tripled, model cost would rise to about 10,200 and the total to about 13,100, over budget. The levers, in the order you would pull them: cache the fixed instructions if the provider supports prompt caching; send five chunks instead of eight if evaluation scores hold; route simple questions to a smaller model; trim conversation history. Each is tested against the golden set before adoption, so that cost savings do not quietly reduce quality.

**First year.** Build about 170,000 (three people for roughly four months, plus expert time for the golden set). Run for eight months while ramping up, about 40,000. Total about 210,000 against the 250,000 budget.

**The cost that is not on the cloud bill.** Running the assistant needs about half of a knowledge owner's time and half of an engineer's, perhaps 90,000 a year. That is more than the 75,600 a year of infrastructure at full rollout. You put it in the business case, because an assistant with no owner degrades within months.

## Operating model

| Role | Responsibility |
| --- | --- |
| Product owner (knowledge manager) | Scope, source onboarding, the feedback backlog, usage reporting |
| Source owners (quality, HR, IT) | Content accuracy and currency; sign-off; reviewing poorly rated answers in their area |
| Platform engineer | Ingestion, index, gateway, evaluation harness, cost |
| Security | Probe suite, access reviews, incident handling |
| Review group, monthly | Evaluation trends, incidents, new source requests, model version changes |

A model version change is treated like any other release: run the golden set, compare, decide.

## Risks

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| Confident wrong answer on a safety-relevant procedure | Medium | Severe | Citations with revision and date; banner; decline rule; approved revisions only; expert review |
| Overshared content surfaced | High | High | Curated sources only; owner sign-off; sharing scan; probe suite as a gate |
| Stale content | High | Medium | Status filter; deletion sync within 24 hours; effective date shown |
| Low adoption after the novelty fades | Medium | Medium | Start from real pain; champions in each department; show source links prominently |
| Cost growth | Medium | Medium | Gateway budgets and alarms; documented levers |
| Model or provider change degrades quality | Medium | Medium | Gateway abstraction; golden-set regression before any switch |
| Over-reliance: staff stop opening the source | Medium | High | Training; banner; periodic audit of high-risk answers |

## Decisions on record

!!! quote "ADR-001: Build the knowledge assistant on a cloud AI platform"
    **Status:** Accepted. **Deciders:** COO, head of IT, security lead, architect.

    **Context.** The highest-value content is in the document management system, where revision status determines whether a document may be used. File-share permissions in the office suite are known to be overshared. Accuracy and permission requirements must be demonstrably met. No staff have experience operating GPU infrastructure.

    **Decision.** We will build a retrieval-based assistant using a managed model API and managed search in our own cloud tenancy, in-region, over an explicit list of curated sources.

    **Options considered.** The office suite's assistant add-on (fastest, but weak on document management content and would expose existing oversharing; several times the run cost at 1,200 users). Self-hosted open-weight models (full control, but slowest and operationally beyond the team).

    **Consequences.** Positive: full control of sources, permissions, retrieval and evaluation; low run cost. Negative: about four months of build; an ongoing owner and engineer are required; we carry responsibility for quality.

    **Review triggers.** File-share permissions are remediated; the suite assistant gains reliable handling of document status; usage exceeds three times the estimate.

!!! quote "ADR-002: Enforce document permissions at retrieval time from live group membership"
    **Status:** Accepted.

    **Context.** Users must never receive content they cannot open in the source system (R4). Group memberships and document permissions change daily.

    **Decision.** Each chunk stores the access groups of its document. Every search is filtered inside the search engine by the user's current groups, resolved at query time. Permission changes in sources are synchronized to the index within 24 hours, and within one hour for removals where the source supports change notifications.

    **Options considered.** A separate index per department (simple, but cannot represent document-level permissions and multiplies cost). Retrieving everything and instructing the model to withhold restricted content (not a security control; a model can be talked out of an instruction). Checking each result against the source system at query time (most accurate, but too slow for 50 candidates per question).

    **Consequences.** Positive: enforcement is deterministic and testable. Negative: there is a window between a permission change and its synchronization; the index must model each source's permission scheme.

    **Review triggers.** A source whose permissions cannot be expressed as groups; a requirement for immediate revocation.

## What went wrong in the pilot

**Stale documents.** In the second week a service technician received a procedure step from a revision that had been superseded a month earlier. The status filter was working; the deletion sync was not. Superseded revisions were being marked in the source but the connector only processed new and changed documents, not status changes on old ones. Review of the pilot's wrong answers found 14 percent traced to the same cause. The fix was a nightly reconciliation that compares the index against the source's list of effective documents, plus the effective date displayed on every citation. A test for "document withdrawn, chunk gone" joined the release gate. This is why R6 had a number on it.

**An oversharing incident, caught in testing.** Before the pilot opened, a permission probe asked, as a test engineer, about salary bands. The assistant answered, with a citation. The retrieval filter had behaved correctly: the cited spreadsheet sat in the HR policy library and was shared with all staff. Someone had saved a salary benchmarking file in the wrong folder two years earlier. Nothing was wrong with the architecture, and it would have been a serious incident in production. The response: the offending file was moved; every in-scope location was scanned for broad sharing and sensitivity labels before onboarding; documents with a confidential label are excluded from indexing regardless of their permissions; and source owners now sign a statement that the collection is fit to be found. The security lead's line from discovery was repeated in the review: obscurity had been the control.

**Questions the corpus cannot answer.** 22 percent of pilot questions were outside the indexed content: "how many days of leave do I have left?", "who is the buyer for bearings?", "where is order 4471?". The assistant usually declined, as designed, but a bare refusal frustrated people, and for leave questions it sometimes answered from the general leave policy, which was accurate and not what was asked. Three changes: declined answers now say what the assistant covers and point to the right system; unanswerable questions are clustered weekly and reviewed as the backlog for new sources; and a read-only lookup of personal leave balance was scoped as a later phase, with its own security review, because adding a tool changes the risk profile.

**The result.** After six weeks: 87 percent on R1 against real pilot questions, no permission failures, and 52 of 60 pilot users saying they would be unhappy to lose it. Expansion was approved.

## What would you have done differently?

- Ingrid wanted everything indexed. You scoped it to 23,500 documents out of 1.2 million. Was that too cautious? What evidence would have let you go wider?
- Would you have bought the office suite assistant as well, in parallel, for the users whose needs it does meet?
- The 85 percent accuracy target was accepted for engineering procedures because of citations and the banner. Is that the right bar for safety-relevant content? What would you do if the business demanded 99 percent?

## Check yourself

??? question "Why was the permission filter placed in the search engine rather than in the prompt?"
    Because access control must be deterministic and testable. A filter in the search engine means restricted chunks are never retrieved and so cannot appear in an answer. An instruction in the prompt asks a probabilistic system to keep a secret it has already been given, and instructions can be overridden by a cleverly worded question or by text inside a document. Security decisions belong in code that always behaves the same way.

??? question "The sensitivity check flipped the result between options A and B. What did that tell you, and how was it resolved?"
    That the decision hinged on one driver: whether engineering documents in the document management system were in scope. With that coverage weighted, building won; without it, buying did. The resolution was to go back to discovery evidence. The concrete pain described by users was finding current engineering procedures, so the weight was justified and everyone could see why.

??? question "Accuracy rose from 71 to 88 percent without changing the model. What does that suggest about where to look first when a retrieval-based system underperforms?"
    At retrieval and data, not the model. If the right passage is not among the chunks sent to the model, no model can answer correctly. Chunking along document structure, combining keyword and vector search, reranking, and filtering out superseded content all improve what the model is given. Check whether the supporting passage was retrieved before blaming generation.

??? question "The oversharing incident was not caused by a defect in the assistant. Why is it still the architect's problem?"
    Because the assistant changes the consequences of an existing weakness. Overshared files were previously protected only by being hard to find. A system whose purpose is to make things findable removes that protection. Anticipating how a new capability interacts with the existing environment is exactly the architect's job, which is why scope was limited to curated sources and why a probe suite existed to catch it.

??? question "Usage triples and the run cost exceeds budget. What do you do before asking for more money?"
    Work through the documented levers, testing each against the golden set: cache the fixed part of the prompt, reduce the number of retrieved chunks, route simple questions to a smaller model, trim conversation history. Then compare the new cost with the value: tripled usage probably means the assistant is more valuable than estimated, and a budget increase supported by usage data is an easy case to make.

??? question "Why did adding a leave-balance lookup require its own security review when the assistant already answered HR questions?"
    Because it changes the assistant from reading a shared document index to calling a system that holds personal data on behalf of a specific user. That introduces a tool, an authorization flow and a new place where a manipulated prompt could cause harm, for example retrieving another person's data. A read-only document assistant and an assistant with tools have different risk profiles and need different controls.

## Practice

Scope and evaluate an assistant for a document collection you know: a team wiki, a policy library, a product manual.

1. Write the use case in two sentences: who asks what, and what a wrong answer costs.
2. List the sources you would include and exclude, with the reason for each exclusion.
3. Write fifteen golden-set questions: ten answerable (with the supporting document), three unanswerable, two permission probes. Notice how long it takes; that effort is the real cost of quality.
4. Set thresholds for correctness, citation, declining and permissions, and state which one is a hard gate.
5. Estimate monthly cost using the token method above with current prices from one provider, and name the assumption the result is most sensitive to.

## Go deeper

- The AI module of this guide, especially [generative AI solution patterns](../ai/solution-patterns.md) and [AI risk, security and evaluation](../ai/security-governance.md).
- The OWASP Top 10 for Large Language Model Applications. The standard list of risks, including prompt injection and sensitive information disclosure.
- The NIST AI Risk Management Framework and its generative AI profile. A structure for governing AI systems that auditors increasingly expect.
- Chip Huyen, *AI Engineering*. Evaluation, retrieval and the engineering of applications on foundation models.
- Patrick Lewis and others, "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks". The paper that named the pattern.
- Your chosen cloud provider's reference architecture for retrieval-augmented generation, and its documentation on data handling, residency and model versioning.

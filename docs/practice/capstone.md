# Capstone and readiness check

<p class="ap-meta">Practice · About 40 minutes to read, 25 to 40 hours to complete</p>

!!! abstract "What you will be able to do"
    - Take a realistic, incomplete brief from first questions to an executive presentation, using every module of this guide.
    - Produce the set of deliverables a working architect is expected to produce.
    - Score your own work against a rubric and get it reviewed by people and by an AI assistant acting as a critic.
    - Judge your readiness with a checklist of concrete "I can" statements.
    - Explain what "ready" means, and plan what to do next.

## Why this matters

Reading about architecture produces recognition. Doing it produces ability. The capstone is one complete piece of architecture work done on your own, at the scale of a real engagement, with nobody telling you which chapter applies when.

It serves three purposes. It shows you where your method holds and where it has gaps, while the stakes are zero. It gives you a portfolio piece you can walk an interviewer through. And it is the most direct evidence you can give yourself against the feeling of being an imposter: at the end you will have a document set that looks like the work of an architect, because it is.

## The brief

!!! example "Meridian Care Scheduling (fictional; all figures illustrative)"
    Meridian provides appointment scheduling software to outpatient clinics. Clinics pay a monthly subscription per practitioner. Patients book, change and cancel appointments through a web portal and receive reminders by text message and email. Clinic staff use a desktop web application.

    **Business facts**

    - 140 clinic customers, about 3,200 practitioners, roughly 1.2 million appointments booked a month.
    - The company plans to double its customer count within two years and to enter a second country within 18 months.
    - Two large hospital groups are in late-stage sales talks. Both have asked for single sign-on, an uptime commitment in the contract, and evidence of security certification.
    - The chief executive has told the board that Meridian will ship "AI features" within a year: a chat assistant that lets patients book in natural language, and a prediction of which appointments are likely to be missed.

    **Current technology**

    - A single application built over eleven years, deployed on virtual machines in rented racks at one colocation facility. A second, smaller rack at another site holds nightly database backups.
    - One large relational database holds all customers' data, separated by a customer identifier column.
    - Integration with clinic record systems uses healthcare messaging interfaces over site-to-site VPNs; about 60 clinics have one.
    - A nightly batch job generates the next day's reminders. It currently takes almost five hours and has overrun into the morning twice this quarter.
    - Releases happen every six weeks, at night, with a two-hour maintenance window.
    - Last year there were three outages longer than two hours. One was caused by a failed storage controller.

    **People**

    - 22 engineers in four teams, two operations engineers, one security and compliance manager.
    - A handful of engineers have used a public cloud in previous jobs. There is a small cloud account used for the marketing website.
    - The chief technology officer favours moving to the cloud. The finance director is concerned about unpredictable monthly bills. The head of operations has seen a previous "re-architecture" fail.

    **Compliance**

    - Meridian processes health-related personal data and is subject to the health privacy and data protection regulations of the country it operates in. The second country has its own rules.

    **What you have been asked**

    The chief technology officer asks you to "produce a target architecture and a plan to get us to the cloud, and tell me what to do about the AI features."

### What the brief does not tell you

The gaps are deliberate. A real brief always has them, and finding them is the first test. Among the things you have not been told: recovery objectives, the budget, the colocation contract end date, peak load, data residency rules for the second country, which provider if any is preferred, what the hospital groups mean by an uptime commitment, what data the AI features may use, and what is fixed versus negotiable.

**How to handle the gaps.** Write your discovery questions first (deliverable 1). Then, because nobody is there to answer, answer each one yourself with a stated assumption and a note on how the design would change if the assumption were wrong. That is exactly what you do in practice when an answer is slow to arrive. Do not skip this by reading ahead and designing; the order matters.

## Deliverables

Produce these in order. Suggested sizes are guides, not limits. Formats and templates are in [deliverables and templates](deliverables.md).

| # | Deliverable | What good looks like | Draws on |
| --- | --- | --- | --- |
| 1 | **Discovery question list** with assumed answers | 40 or more questions grouped by theme, prioritized; each with an assumption and its impact if wrong | [Asking the right questions](../mindset/asking-questions.md), [question bank](../reference/question-bank.md) |
| 2 | **Requirements and quality attribute catalogue** | Functional scope in a page; 12 to 20 quality attribute requirements, each measurable and ranked; constraints listed separately | [Requirements and quality attributes](../mindset/requirements.md) |
| 3 | **Three options with a trade-off table** | Genuinely different strategies (for example rehost first, replatform, or rebuild selectively), including a minimal-change option; a recommendation with reasons | [Decision making](../mindset/decision-making.md), [migration and modernization](../cloud/migration.md) |
| 4 | **Target architecture diagrams** | Context, container and deployment views; network and identity shown; a key that explains notation | [Communication](../mindset/communication.md), [cloud networking](../cloud/networking.md) |
| 5 | **Three ADRs** | The three most consequential decisions (candidates: tenancy and data isolation, compute platform, disaster recovery strategy, second-country deployment model), each with options, consequences and review triggers | [Decision making](../mindset/decision-making.md) |
| 6 | **Cost estimate** | Monthly run cost for the target state with assumptions shown, a range not a point, the top five cost drivers, migration one-off costs, and an answer to the finance director's concern | [Cost and FinOps](../fundamentals/cost.md) |
| 7 | **Risk register** | 10 to 15 risks with likelihood, impact, mitigation and owner; includes people and delivery risks, not only technical ones | [Reliability](../fundamentals/reliability.md), [security architecture](../fundamentals/security.md) |
| 8 | **Migration and rollout plan** | Phases with entry and exit criteria, what moves when, how the reminder batch and clinic integrations are handled, cutover and rollback, team enablement | [Migration and modernization](../cloud/migration.md), [engagement lifecycle](engagement-lifecycle.md) |
| 9 | **AI feature assessment** | For each of the two requested features: the user problem, a candidate pattern, data needed and whether it may be used, risks specific to health data, how quality would be evaluated, rough cost, and a go, defer or reshape recommendation | [Generative AI solution patterns](../ai/solution-patterns.md), [AI risk, security and evaluation](../ai/security-governance.md) |
| 10 | **Ten-minute executive presentation** | Six to eight slides: the situation, the recommendation, what it costs, what it risks, the plan, the decision you need today | [Communication and stakeholders](../mindset/communication.md) |

Record yourself giving the presentation. Watching it once will teach you more than rewriting the slides three times.

!!! tip "Time-box it"
    Give yourself 25 to 40 hours over three to five weeks. Real architecture work is always done against a deadline, and the discipline of deciding what is good enough is part of the exercise. An unfinished capstone polished for three months teaches less than a complete one done in four weeks.

## Score yourself

Use this rubric honestly after you finish, and again after review. "Solid" across the board means you are working at the level expected of someone new in the role. "Strong" in a few areas is a bonus, not a requirement.

| Criterion | Not yet | Developing | Solid | Strong |
| --- | --- | --- | --- | --- |
| **Discovery** | Jumped to design; few questions | Questions asked but mostly technical; assumptions unstated | Questions cover business, users, data, operations and constraints; assumptions explicit | Questions prioritized by impact on the design; each assumption shows what changes if it is wrong |
| **Requirements** | Quality attributes vague ("fast", "secure") | Some measurable; not ranked | Measurable, ranked, constraints separated from preferences | Each traced to a stakeholder and a business reason; conflicts between them identified |
| **Options and trade-offs** | One option presented | Options are variations of one idea | Three distinct options, each with stated costs; recommendation follows from the ranked drivers | Includes a minimal-change option taken seriously; sensitivity of the choice discussed |
| **Architecture** | Product logos without flows | One diagram mixing levels; key concerns missing | Context, container and deployment views; network, identity and data placement clear | Views are consistent with each other; failure behaviour and scaling visible |
| **Decisions (ADRs)** | Decisions not recorded | Decision stated without alternatives or consequences | Context, options, consequences including negatives, review triggers | A stranger could reconstruct the reasoning; assumptions tested or flagged for a spike |
| **Reliability and security** | Not addressed | Mentioned in general terms | Recovery objectives set and met by design; threat model and compliance mapped to controls | Recovery approach costed against alternatives; tenant isolation and health-data handling argued in detail |
| **Cost** | No estimate | A single number without assumptions | A range with assumptions and top cost drivers; one-off costs included | Unit cost per customer or appointment; levers and guardrails addressing bill predictability |
| **Plan and risk** | "Migrate" as one step | Phases listed without criteria | Phased with entry and exit criteria, rollback, and people enablement; risks have mitigations and owners | Early phases reduce the biggest risks first; plan survives one phase slipping |
| **AI assessment** | Enthusiastic yes or flat no | Describes technology without data, risk or evaluation | Each feature assessed for value, data, risk, evaluation and cost, with a recommendation | Reshapes the request into something safer and more valuable; includes human oversight and a pilot design |
| **Communication** | Dense, unstructured | Structured but written for engineers only | Recommendation first; executive presentation is clear about the ask | Each audience (CTO, finance, operations) would find their concern answered |

## Get it reviewed

Self-assessment has limits. Find at least two of these:

- **A peer on the same path.** Swap capstones and review each other's with the rubric. Reviewing someone else's work is as instructive as being reviewed.
- **A working architect.** Ask for 45 minutes: you present for ten, they ask questions for thirty. Ask specifically, "What would you challenge if I brought this to you at work?"
- **A community.** Local meetups, professional communities and study groups often welcome design walkthroughs. Anonymize anything that resembles a real company.
- **An AI assistant as a critical reviewer.** Useful for finding gaps and practising under challenge. It is not a substitute for human review, and its technical claims need checking; see [working with AI as an architect](../ai/working-with-ai.md).

A prompt that produces useful criticism rather than praise:

```text
Act as a sceptical principal architect reviewing a design from a new colleague.
I will paste my requirements, options, target architecture description, ADRs,
cost estimate and plan for a healthcare scheduling company moving to the cloud.

Do not praise. Do not rewrite it for me. Instead:
1. List the ten most important questions you would ask me in a design review,
   ordered by how much the answer could change the design.
2. Identify assumptions I have made without stating them.
3. Point out where a quality attribute requirement is not actually met by the
   design, or is not measurable.
4. Name the three risks I have missed or underweighted, including
   non-technical ones.
5. Say which decision you would push back on hardest, and argue the opposite
   position as strongly as you can.

Then wait. I will answer your questions one at a time, and you will tell me
where my answers are weak.
```

Then answer the questions aloud or in writing. That exchange is close to a real design review, and rehearsing it is the point.

## The readiness check

Tick a statement only if you could do it now, without notes, in front of a colleague. Unticked items are your study list, each one pointing back to a module.

### Start and mindset

- [ ] I can explain what a solution architect and a cloud solutions architect do, and how the roles differ from senior engineering.
- [ ] I can state both sides of a trade-off for any technology I recommend.
- [ ] I can identify the assumptions in a proposal, including my own, and say which ones matter.
- [ ] I can classify a decision by reversibility and impact and spend effort accordingly.
- [ ] I can run a structured decision process and build a trade-off table from ranked drivers.
- [ ] I can write an ADR that a stranger would understand in two years.
- [ ] I can run a discovery conversation that finds the business outcome behind a technical request.
- [ ] I can turn "fast, secure and reliable" into measurable, ranked quality attribute requirements.
- [ ] I can explain the same design to an engineer, a security lead and an executive in language suited to each.
- [ ] I can draw context, container and deployment views that are consistent with each other.
- [ ] I can say "I don't know yet" and follow it with how and when I will find out.

### Fundamentals

- [ ] I can estimate load, storage and bandwidth for a system from a few business numbers.
- [ ] I can calculate what an availability target means in downtime and what composing dependencies does to it.
- [ ] I can explain when a monolith, a modular monolith, microservices or an event-driven style fits, and what each costs.
- [ ] I can choose between relational, key-value, document, and analytical data stores for a stated access pattern.
- [ ] I can explain consistency trade-offs, replication and partitioning without hand-waving.
- [ ] I can design an integration with retries, idempotency, timeouts and dead-letter handling.
- [ ] I can plan an IP address scheme and explain DNS, TLS and load balancing at the level a network engineer would accept.
- [ ] I can run a basic threat model and map threats to controls.
- [ ] I can explain authentication versus authorization, and how federation and tokens work.
- [ ] I can set RTO and RPO with the business and choose a disaster recovery pattern that meets them at a justified cost.
- [ ] I can define service level objectives and say what should be monitored and alerted on.
- [ ] I can describe a delivery pipeline and why infrastructure as code matters to architecture.
- [ ] I can produce a cost estimate as a range, name the top cost drivers and suggest levers.

### Cloud

- [ ] I can explain the shared responsibility model for IaaS, PaaS and SaaS.
- [ ] I can map a common need (compute, storage, database, messaging, identity) to the equivalent services on at least one provider, and find it on the others.
- [ ] I can use a Well-Architected framework to review a workload.
- [ ] I can describe what a landing zone contains and why it comes before workloads.
- [ ] I can choose between virtual machines, containers, Kubernetes and serverless for a workload and defend the choice.
- [ ] I can design a cloud network with segmentation, private connectivity and a hybrid link.
- [ ] I can design least-privilege access across multiple accounts or subscriptions with guardrails.
- [ ] I can assess an application portfolio and assign migration strategies with reasons.
- [ ] I can plan a migration in waves with cutover and rollback.
- [ ] I can give a balanced answer to "should we be multi-cloud?".

### AI

- [ ] I can explain how large language models work at the level needed to reason about their limits: tokens, context, non-determinism, hallucination.
- [ ] I can choose between prompting, retrieval, fine-tuning and agents for a use case.
- [ ] I can sketch a retrieval-based architecture and name where it usually fails.
- [ ] I can identify AI-specific risks, including prompt injection and data leakage, and propose controls.
- [ ] I can describe how to evaluate an AI feature before and after launch.
- [ ] I can estimate the running cost of an AI feature and name the levers that reduce it.
- [ ] I can assess whether an AI feature is worth building at all, and say so to an enthusiastic executive.
- [ ] I can use an AI assistant to speed up my own work while verifying what it produces.

### Practice

- [ ] I can describe the stages of an engagement from discovery to handover and what I deliver in each.
- [ ] I can write a solution design document with the right level of detail for its audience.
- [ ] I can review someone else's design constructively using a checklist.
- [ ] I can present a design to a critical audience and handle challenge without becoming defensive.
- [ ] I can tell a past project as an architecture story: context, drivers, options, decision, outcome, lessons.
- [ ] I can outline what I would do in my first 90 days in a new architect role.
- [ ] I have completed the capstone and had it reviewed by at least one other person.

## What "ready" means

Ready does not mean you ticked every box. Nobody working in the role could tick every box on every day, and the list will be different in three years.

Ready means three things:

1. **You have a method that works on problems you have not seen before.** Clarify, rank the drivers, generate options, compare trade-offs, test assumptions, decide, record, communicate. If you can run that under pressure, missing knowledge becomes a lookup, not a crisis.
2. **You have enough breadth to know what questions to ask,** and at least one area of real depth that anchors your credibility.
3. **You can be wrong well.** You state your confidence, expose your assumptions, change your mind when the evidence changes, and say so.

A rough guide: if you have ticked around three-quarters of the statements, completed the capstone and survived a review of it, you are ready to do the job and to keep learning inside it. That is how every architect you admire started. The remaining quarter is not a barrier to entry. It is the first year's work.

If you are well short of that, the unticked statements tell you exactly where to go next, which is a better position than a vague sense of not being good enough.

## What to do next

- **Use it at work this month.** Write one ADR, draw one diagram or run one discovery conversation for something real. Applied once, a technique is yours.
- **Tell someone what you want.** Your manager, a mentor, an architect you respect. People cannot give you architecture work if they do not know you want it.
- **Find a reviewer and be a reviewer.** A regular exchange of design feedback with one peer accelerates both of you.
- **Pick your depth area deliberately.** Security, networking, data, or AI. Go one level deeper than this guide takes you, using the [reading list](../reference/reading-list.md).
- **Keep a decision journal.** Record significant decisions, your confidence and your reasoning, and revisit them after six months. It is the fastest way to calibrate judgment.
- **Stay current on a schedule.** An hour a week on provider announcements, one conference or community event a quarter, one new hands-on experiment a month. Not everything, not constantly.
- **Teach.** Explain a chapter of this guide to a colleague, write up your capstone, mentor someone a step behind you. Teaching exposes gaps faster than studying.
- **Contribute back.** If something in this guide was wrong, unclear or missing, the next reader would benefit from your correction.

## A closing note

At some point in your first year as an architect, you will be in a room where a decision is needed, the information is incomplete, and people are looking at you. You will feel that you are not qualified to make the call.

In that moment, remember what you actually have. You know how to ask what matters most. You know how to lay out options and what each one costs. You know how to say how confident you are and what would change your mind. You know how to write it down so it can be revisited. That is not a way of faking the job. That is the job.

Go and do the capstone. Then go and do the work.

## Check yourself

??? question "Why does the capstone require you to write questions and assumed answers before designing?"
    Because the order mirrors real work and prevents the most common failure: designing for the problem you imagined. Writing assumptions down with their impact also gives you a list of what to confirm first and shows reviewers which parts of the design are provisional.

??? question "The chief executive has promised AI features to the board. Your assessment suggests the chat booking assistant carries significant risk with health data. What should deliverable 9 recommend?"
    Not a flat no. Reshape the request: for example, start with the missed-appointment prediction, which uses structured data and keeps a human in the loop, and pilot the assistant in a narrow, low-risk scope with clear guardrails, evaluation criteria and oversight. Give the executive a path that delivers something credible to the board within the year.

??? question "You score 'Solid' on most rubric rows but 'Not yet' on cost. Are you ready?"
    Close, with a specific gap. Rework the cost deliverable using the cost chapter until it has a range, stated assumptions and the top drivers. One weak area is normal and fixable; ignoring it would be the problem, particularly as the finance director's concern is central to this brief.

??? question "What is the single most useful thing a human reviewer can give you that the rubric cannot?"
    The questions a real stakeholder would ask, in the order they would ask them, and their reaction to your answers. That shows you which parts of your reasoning are convincing to someone else and which only make sense in your own head.

??? question "How would you explain 'ready' to someone who feels they must master every topic first?"
    The role does not require knowing everything; it requires a reliable method, enough breadth to ask the right questions, depth in at least one area, and the habit of stating uncertainty and correcting course. Everyone in the role is still learning. Waiting for complete knowledge means never starting.

## Practice

The capstone is the practice. To begin today:

1. Block four sessions in your calendar over the next two weeks.
2. In the first session, write deliverable 1: at least 40 discovery questions for Meridian, grouped and prioritized, each with an assumed answer.
3. Send the list to one person and ask which three questions they would have asked that you did not.
4. Set a completion date four weeks from now and tell that person what it is.

## Go deeper

- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*. Reread the chapters on architecture characteristics and trade-off analysis after finishing the capstone; they will read differently.
- Neal Ford and co-authors, *Software Architecture: The Hard Parts*. For the tenancy, data and decomposition decisions the brief raises.
- Gregor Hohpe, *The Software Architect Elevator*. For the executive presentation.
- Your chosen provider's Well-Architected framework and migration guidance, to check your target architecture against.
- [Design review checklists](../reference/checklists.md), to run against your own capstone before anyone else sees it.
- [Interviews](interviews.md), for turning the capstone into a presentation for a hiring panel.

# Requirements and quality attributes

<p class="ap-meta">Mindset · About 50 minutes</p>

!!! abstract "What you will be able to do"
    - Separate functional requirements, quality attributes and constraints, and explain why the last two drive architecture.
    - Identify which requirements are architecturally significant.
    - Rewrite a vague quality ("fast", "secure", "always on") as a measurable, testable statement.
    - Derive missing numbers from business facts when nobody can give them to you.
    - Build a quality attribute catalogue, rank it, and connect the top drivers to design choices.

## Why this matters

Two systems with identical features can require completely different architectures. An appointment booking page for one clinic and one for a national health service do the same thing. What separates a single small server from a multi-region platform is everything that is *not* a feature: how many people, how fast, how reliably, how securely, under which laws, for how much money.

Those things are called quality attributes, or non-functional requirements (NFRs). They are the main input to architecture, and they are the requirements least likely to be written down. Business stakeholders describe what the system should do. They assume it will be fast, safe and available, and rarely say how much. If you design without pinning those down you are guessing, and you will find out which guesses were wrong in production.

The practical skill in this chapter is turning what people say into something you can design against and later test.

## Three kinds of input

| Kind | What it is | Example | Effect on architecture |
| --- | --- | --- | --- |
| **Functional requirement** | Something the system must do | "A patient can book, change and cancel an appointment" | Shapes the components and data, but most architectures can deliver most features |
| **Quality attribute** | How well it must do it | "95 percent of bookings complete in under 2 seconds at 300 requests per second" | Drives structure, technology choice and cost |
| **Constraint** | A decision already made for you | "Must run in the EU; must integrate with the existing patient record system; go-live by 1 March; team knows C#" | Removes options before you start |

A fourth category runs alongside: **assumptions**, the things you are treating as true until verified. They were covered in [asking the right questions](asking-questions.md) and they belong in the same document.

## Which requirements are architecturally significant?

You cannot give every requirement the same attention. A requirement is architecturally significant when getting it wrong would force a structural change later. Signs to look for:

- It affects many components or crosses team boundaries (authentication, multi-tenancy, audit).
- It is at the extreme of some dimension: very high load, very low latency, very strict availability.
- It would be expensive to add afterwards (encryption of data, multi-region operation, offline capability, data residency).
- It is associated with high business value and high technical uncertainty at the same time.
- It involves something the team has never done.

A practical filter: for each requirement ask, "if this changed after go-live, would we be editing code or redrawing the diagram?" The ones that redraw the diagram are yours.

## The quality attribute catalogue

These are the attributes that come up again and again. You will not need every one for every system, but you should consciously decide which matter rather than forget to consider them.

| Attribute | The question it answers | Typical measures |
| --- | --- | --- |
| **Performance** | How quickly does it respond? | Response time at p50, p95, p99; throughput in requests per second |
| **Scalability** | Does performance hold as load grows? | Load range supported; time to add capacity; cost per additional unit of load |
| **Availability** | What proportion of the time can it be used? | Percentage per month (99.9, 99.95, 99.99); allowed maintenance windows |
| **Recoverability** | After a disaster, how fast is it back and how much is lost? | Recovery time objective (RTO); recovery point objective (RPO) |
| **Durability** | Will stored data still be there? | Probability of loss; number of independent copies; backup retention |
| **Security** | Who can do what, and how is data protected? | Classification of data; authentication strength; encryption; audit coverage |
| **Compliance** | Which laws, standards and contracts apply? | Named regimes; residency; retention periods; evidence required |
| **Data integrity and consistency** | Can users see stale or conflicting data, and where is that acceptable? | Consistency model per data type; tolerated staleness |
| **Operability** | Can it be run and diagnosed by the people who will run it? | Time to detect and to recover from a fault; alert coverage; runbooks |
| **Deployability** | How often and how safely can it be changed in production? | Release frequency; deployment duration; rollback time |
| **Maintainability** | How easily can it be modified by people who did not build it? | Lead time for a typical change; onboarding time |
| **Interoperability** | What must it exchange data with, and how? | Protocols, formats, standards, partner SLAs |
| **Portability** | How hard is it to move to another platform or provider? | Estimated exit effort; use of open standards |
| **Usability and accessibility** | Can the intended users use it, including those with disabilities? | Task completion; accessibility standard and level |
| **Cost efficiency** | What may it cost to build and to run? | Budget; monthly run-rate ceiling; cost per transaction or customer |

Later chapters go deep on most of these: [system design fundamentals](../fundamentals/system-design.md) for performance and availability, [reliability and disaster recovery](../fundamentals/reliability.md) for recovery, [security architecture](../fundamentals/security.md), [operations](../fundamentals/operations.md), and [cost and FinOps](../fundamentals/cost.md).

## Making a requirement measurable

A quality attribute is only useful when it is specific enough to test. The most reliable way to get there is a **scenario**: a short statement of a stimulus, the conditions, and the measurable response.

> **When** *[something happens]* **under** *[these conditions]*, **the system** *[responds like this]* **within** *[this measure]*.

| As stated | As a testable scenario |
| --- | --- |
| "It must be fast." | When a patient searches for available slots during the Monday morning peak (300 requests per second), results are returned in under 1 second for 95 percent of requests and under 3 seconds for 99 percent. |
| "It must be highly available." | The booking service is available 99.9 percent of each calendar month between 06:00 and 22:00 local time, excluding one announced maintenance window of up to two hours per month outside those hours. |
| "We can't lose data." | If the primary database is lost, no confirmed booking older than 5 minutes is lost (RPO 5 minutes) and booking is restored within 1 hour (RTO 1 hour). |
| "It must scale." | When load rises from 50 to 300 requests per second within 10 minutes, capacity is added automatically and the latency targets above continue to be met. |
| "It must be secure." | All patient-identifiable data is encrypted in transit and at rest; staff access requires multi-factor authentication; every read of a patient record is logged with user, time and record identifier, and logs are retained for 8 years. |
| "Easy to change." | A developer new to the team can add a new appointment type, tested and deployed to production, within two working days. |

Notice three things about the right-hand column. Each one names a number. Each one names the conditions under which the number applies, because "under one second" means nothing without a load. And each one tells you how to verify it: a load test, an availability report, a restore exercise, an audit, a timed change.

!!! tip "Use percentiles, not averages"
    "Average response time of one second" can hide one request in twenty taking fifteen seconds. Specify latency as percentiles: p95 is the time within which 95 percent of requests complete. The slow tail is what users remember and what triggers timeouts in other systems.

## The numbers every design needs

Whatever the system, try to leave discovery with these. A range is fine. "Unknown, assumed X" is fine as long as it is written down.

- **Users:** registered, active per day, concurrent at peak.
- **Load:** requests or transactions per second, average and peak; the shape of the peak (daily, weekly, seasonal, event-driven).
- **Data:** size per record, records created per day, total volume, growth rate, retention period.
- **Latency:** target at p95 and p99 for the two or three most important operations.
- **Availability:** target percentage, service hours, tolerance for maintenance.
- **Recovery:** RTO and RPO.
- **Security:** data classification, applicable regulations, who the users are and how they authenticate.
- **Growth:** what all of the above look like in one year and in three.
- **Money:** build budget, acceptable run cost.
- **Dates:** hard deadlines and what makes them hard.

## When nobody has the numbers: derive them

Stakeholders often cannot tell you requests per second. They can tell you how many customers they have and what those customers do. Arithmetic does the rest. This is one of the most confidence-building skills you can develop, because it means you are never stuck waiting for a number.

!!! example "Worked example: a clinic booking system (illustrative figures)"
    **What the business knows:** a group of 120 clinics, about 600,000 registered patients, about 25,000 appointments booked per day. Most activity is between 08:00 and 18:00. New slots are released at 08:00 each Monday and "the phones go mad". Records must be kept for 8 years.

    **Request rate.**

    - A booking session involves roughly 20 requests (log in, search, view slots, select, confirm): 25,000 × 20 = 500,000 requests a day.
    - People also check, change and cancel appointments and view reminders. Assume three times as much again: 1,500,000.
    - Total about 2,000,000 requests a day.
    - 80 percent arrive in the 10 busy hours (36,000 seconds): 1,600,000 ÷ 36,000 ≈ 44 requests per second on average during the day.
    - Monday 08:00 is a spike. With no measurement available, assume a peak factor of 6: about 270 requests per second. Round up and design for 300.

    **Storage.**

    - Appointment record about 2 KB: 25,000 × 365 ≈ 9.1 million records a year ≈ 18 GB a year. Over 8 years, about 146 GB before indexes. Small.
    - Audit log of every request at about 0.5 KB: 2,000,000 × 0.5 KB = 1 GB a day, about 365 GB a year, nearly 3 TB over 8 years. The audit log, not the business data, dominates storage, and it will need a cheaper storage tier and a retention policy.

    **What this tells you before any design work.** The steady load is modest; a small, well-built system handles 44 requests per second comfortably. The architecture must cope with a sharp, predictable spike of six or seven times that once a week. The interesting storage problem is audit data. None of these were stated as requirements. All of them came from three business facts and some multiplication.

State the assumptions (20 requests per booking, peak factor 6) next to the result so they can be challenged and later replaced with measurements. An estimate with visible assumptions is far more useful than a precise-looking number with none.

## Building the catalogue

Collect the scenarios in one table. This becomes a core section of your design document and the basis for acceptance testing.

Continuing the clinic example:

| ID | Attribute | Requirement | Priority | Source | Verified by |
| --- | --- | --- | --- | --- | --- |
| Q1 | Performance | Slot search under 1 s at p95 and 3 s at p99, at 300 requests per second | Must | Derived; agreed with product owner | Load test before go-live |
| Q2 | Scalability | Scale from 50 to 300 requests per second within 10 minutes with no manual action | Must | Monday release pattern | Load test with ramp |
| Q3 | Availability | 99.9 percent per month, 06:00 to 22:00 | Must | Operations director | Monthly availability report |
| Q4 | Recoverability | RTO 1 hour, RPO 5 minutes | Must | Operations director | Twice-yearly recovery exercise |
| Q5 | Security | Patient data encrypted in transit and at rest; MFA for staff | Must | Health data regulation; security policy | Security review; penetration test |
| Q6 | Audit | Every access to a patient record logged; logs kept 8 years, tamper-evident | Must | Regulation | Audit sample each quarter |
| Q7 | Compliance | All patient data stored and processed in-country | Must (constraint) | Regulation | Architecture review; provider region configuration |
| Q8 | Integrity | A slot can never be booked by two patients | Must | Product owner | Concurrency test |
| Q9 | Interoperability | Appointments synchronized to the patient record system within 60 seconds | Should | Clinical lead | Integration test |
| Q10 | Deployability | Release to production at least weekly with rollback in under 15 minutes | Should | Engineering lead | Release metrics |
| Q11 | Accessibility | Patient-facing pages meet the recognized web accessibility standard at level AA | Must | Legal | Accessibility audit |
| Q12 | Cost | Run cost not to exceed 20,000 per month in year one | Should | Finance director | Monthly cost report |

Each row has a source, so you know whom to ask when it is questioned, and a verification method, because **a requirement nobody tests is a wish.**

## Prioritizing: you cannot have everything

Quality attributes compete. Pushing one up pushes others down or pushes cost up.

| Raise this... | ...and you tend to pay with |
| --- | --- |
| Security | Usability, performance, delivery speed |
| Availability | Cost, complexity, consistency |
| Performance | Cost, maintainability (caches, denormalization, special cases) |
| Strong consistency | Availability and latency across regions |
| Flexibility and configurability | Simplicity, testability, performance |
| Time to market | Almost everything else |
| Low cost | Headroom, resilience, speed |

So you need a ranking, and getting one is a facilitation task, not an analysis task. Techniques that work:

- **Forced ranking.** "If we could only be excellent at three of these, which three?" Do not accept "all of them".
- **Pairwise comparison.** "If we had to choose between hitting the date and hitting the latency target, which gives?" Repeat for the pairs that matter.
- **Price the levels.** People cannot choose between 99.9 and 99.99 percent in the abstract. They can choose between "about 9 hours of downtime a year at today's cost" and "under an hour a year at roughly twice the infrastructure cost and more engineering". Give options with price tags.
- **Importance and difficulty.** Rate each scenario high, medium or low on business importance and again on technical difficulty. The high-high ones are your architectural drivers and deserve prototypes. High importance, low difficulty: just do them. Low importance, high difficulty: challenge whether they are needed at all.

For the clinic system the ranking came out as: (1) security and compliance of patient data, (2) correctness of bookings, (3) coping with the Monday spike, with cost and deployability following. That ranking is what you will point to when a later decision needs justifying.

## Constraints: accept, but verify

Constraints simplify your life by removing options. They also deserve one round of polite challenge, because many stated constraints are really preferences or outdated history.

| Type | Examples | Worth asking |
| --- | --- | --- |
| Business | Budget, deadline, contract with a vendor | What happens if we miss it? Who set it, and on what basis? |
| Technical | Existing platform, mandated language, system to integrate with | Is it a standard or a habit? Is there an exceptions process? |
| Organizational | Team size and skills, support hours, outsourcing arrangements | Is training or hiring possible within the timeline? |
| Regulatory | Data residency, retention, accessibility, sector rules | Which specific regulation and clause? Has compliance confirmed the interpretation? |

The test is simple: **who can change it, and what would it cost?** If the answer is "nobody, it's the law", it is a constraint. If the answer is "the CTO, if we made a good case", it is a strong preference and should be treated as a heavily weighted driver, not a wall.

## From drivers to design

The reason for all this work is that the top-ranked attributes point directly at design tactics. You will learn the tactics in the fundamentals chapters; this table shows how the connection works.

| If a top driver is... | Expect the design to feature... |
| --- | --- |
| Handling sharp load spikes | Stateless services, autoscaling, queues to absorb bursts, caching, a waiting room, pre-scaling for known events |
| High availability | Redundancy across zones, health checks, automated failover, no single points of failure, graceful degradation |
| Tight recovery objectives | Continuous replication, a standby environment, rehearsed failover |
| Protection of sensitive data | Strong identity, least privilege, encryption, network isolation, audit trails, data minimization |
| Frequent change | Modular boundaries, automated tests and pipelines, feature flags, independent deployability |
| Low run cost | Managed and serverless services, scale-to-zero, storage tiering, simple topology |
| Strict correctness | Transactions, a single source of truth, idempotent operations, reconciliation |
| Small or inexperienced team | Fewer components, managed services, conventional technology |

When you present a design, you should be able to draw a line from each significant element back to a ranked requirement. Elements with no line are candidates for removal. Requirements with no line are gaps.

## Common mistakes

- **Designing from features alone,** then discovering the load, the compliance regime or the recovery expectation late.
- **Accepting adjectives.** "Fast", "secure" and "scalable" are not requirements until they have numbers and conditions.
- **Inventing requirements.** Designing for a million users when the business plan says twenty thousand is not prudence; it is spending someone else's money on your assumption.
- **Gold-plating availability.** Every extra nine costs substantially more. Match the target to what downtime actually costs.
- **Treating all requirements as equal.** Without a ranking you cannot resolve the first conflict.
- **Requirements with no owner.** If nobody will defend a requirement, it may not be one.
- **Never testing them.** Load, failover and restore tests belong in the plan from the start.
- **Freezing them.** Requirements change as people learn. Revisit the catalogue at each major milestone.

## Check yourself

??? question "Classify each: (a) 'Users can export invoices as PDF.' (b) 'Must be hosted in Canada.' (c) 'Export completes within 10 seconds for invoices up to 500 lines.'"
    (a) is a functional requirement: something the system does. (b) is a constraint: a decision already made, here by regulation or policy, that removes options. (c) is a quality attribute scenario for performance: it has a condition (up to 500 lines) and a measure (10 seconds).

??? question "A stakeholder insists on 99.999 percent availability. How do you respond?"
    Translate and price it. Five nines is about five minutes of downtime a year, which typically means multi-region active-active operation, no maintenance windows and a significant engineering and operations investment. Ask what an hour of downtime costs the business and whether that justifies the spend, then offer a ladder: what 99.9, 99.95 and 99.99 would each cost and deliver. Most stakeholders choose a lower tier once the price is visible.

??? question "You are told there will be 50,000 daily active users. How do you get to a peak request rate?"
    Estimate requests per user per day (say 40) for 2,000,000 requests a day. Concentrate most of it into the active hours (80 percent in 10 hours gives about 44 per second). Apply a peak factor based on the usage pattern (3 to 10 times for typical business applications; more for event-driven spikes). State each assumption so it can be corrected, and replace the estimate with measurements when they exist.

??? question "Why does the clinic example make audit logging a top-ranked concern when nobody mentioned storage?"
    Because deriving the numbers showed that audit data, at about 1 GB a day kept for 8 years, is roughly twenty times the volume of the business data, and it carries regulatory requirements (retention, tamper evidence). An unstated requirement turned out to be the largest storage and compliance design problem. Deriving numbers surfaces requirements people did not know to state.

??? question "What is the difference between RTO and RPO?"
    RTO, the recovery time objective, is how long the service may be unavailable after a disaster: the time until it is working again. RPO, the recovery point objective, is how much data may be lost, measured as time: the maximum age of the last recoverable copy. RTO drives how much standby infrastructure and automation you need; RPO drives how frequently data is replicated or backed up.

??? question "A requirement says 'the system should be easy to maintain'. Rewrite it."
    Tie it to a measurable outcome for a specific person, for example: "A developer who has been on the team for one month can add a new report type, with tests, and deploy it to production within three working days," or "A typical defect fix reaches production within one working day of being merged." Then agree how it will be checked.

## Practice

Take a system you work on or a project you are joining.

1. List its five most important functions in one line each.
2. From the catalogue in this chapter, choose the six quality attributes that matter most and write one measurable scenario for each. Where you do not know the number, derive it and state your assumptions.
3. List the constraints, and for each note who could change it.
4. Force-rank the six attributes. Then ask a business stakeholder and an engineer to rank them independently and compare. The differences are the conversation you need to have.
5. For the top three, write one sentence on how the current architecture does or does not support them.

## Go deeper

- Len Bass, Paul Clements and Rick Kazman, *Software Architecture in Practice*. The standard text on quality attributes, scenarios and tactics.
- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*. The chapters on architecture characteristics are an accessible alternative.
- The ISO/IEC 25010 product quality model. A formal taxonomy of quality characteristics, useful as a completeness checklist.
- The Architecture Tradeoff Analysis Method (ATAM) from the Software Engineering Institute. The origin of utility trees and scenario-based evaluation.
- Karl Wiegers and Joy Beatty, *Software Requirements*. Thorough on elicitation and on writing requirements that can be verified.
- The [design review checklists](../reference/checklists.md) in this guide include a requirements completeness check.

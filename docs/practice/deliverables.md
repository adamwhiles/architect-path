# Deliverables and templates

<p class="ap-meta">Practice · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Name the documents an architect is expected to produce, who each one is for, and how long it should be.
    - Start any of them from a working template instead of a blank page.
    - Draw a consistent diagram set using the C4 model plus deployment and sequence views.
    - Judge your own documents against a quality bar before a reviewer does.
    - Keep documentation alive after go-live with a docs-as-code workflow.

## Why this matters

Decisions are the substance of architecture, and documents are how decisions travel. A design that exists only in your head cannot be reviewed, estimated, built by someone else or defended when you are on holiday.

New architects tend to fail in one of two directions. Some produce nothing written and rely on meetings, which works until the first disagreement about what was agreed. Others produce an eighty-page document that nobody reads, which gives the appearance of rigour and the reality of the first case. The skill is to write the smallest document that lets its specific reader do their specific job.

Every template below is a starting point. Delete sections that do not apply and say so ("Not applicable: no personal data is processed") rather than leaving them blank, so the reader knows you considered it.

## The deliverables map

| Deliverable | Reader | Length | When (see [the engagement lifecycle](engagement-lifecycle.md)) |
| --- | --- | --- | --- |
| One-page solution overview | Sponsor, executives, anyone new | 1 page | End of options; kept current |
| Requirements and NFR catalogue | Everyone; testers especially | 2 to 6 pages | Requirements |
| Options paper | Decision maker | 2 to 4 pages | Options |
| Solution design document (high-level design) | Engineers, reviewers, security, operations | 15 to 30 pages | Design |
| Low-level design | Build and operations teams | As needed, often as code | Design and delivery |
| Architecture decision records | Future maintainers | Half a page each | Throughout |
| Diagram set | Everyone | 5 to 8 diagrams | Design |
| RAID log | Project lead, sponsor | A living table | Throughout |
| Cost estimate summary | Sponsor, finance | 1 to 2 pages | Propose |
| Runbook | Operations, on-call | Per service | Before go-live |
| Executive summary slides | Steering committee | 5 slides | Propose; key milestones |

## The one-page solution overview

**Purpose.** Let someone understand the problem, the solution and the status in three minutes. It is the document you will send most often.

**Quality bar.** A person outside the project can explain the solution to someone else after reading it. No undefined acronyms. One diagram.

**Common flaws.** It describes technology instead of outcomes. It omits cost and risk. It runs to three pages.

```markdown
# <Solution name>: overview            Version / date / owner

## The problem (2-3 sentences)
What hurts today, for whom, and what it costs.

## What we are doing (2-3 sentences)
The solution in plain language. No product names in the first sentence.

## Outcomes and measures
- Outcome 1, with the number that proves it
- Outcome 2 ...

## How it works
One context-level diagram and three or four bullet points.

## Key decisions
- Decision, and the main reason (link to ADR)

## Cost and timeline
Build: range. Run: per month or year. Go-live: target date.

## Top risks
- Risk, and what we are doing about it

## Status and next step
Where we are; what we need from the reader.
```

!!! example "Filled-in overview (fictional, figures illustrative)"
    **Order Desk replacement: overview.** Version 1.2, 9 May. Owner: solution architect.

    **The problem.** Sales staff re-key about 1,100 orders a day from email and phone into a fifteen-year-old order-entry system. Around 3 percent contain errors that reach the warehouse, each costing roughly 40 to correct, which is about 1,300 a day. The system cannot take orders from customers directly and its vendor ends support next year.

    **What we are doing.** Customers and sales staff will place orders through one web application that checks stock and pricing live. Orders flow automatically to the existing finance and warehouse systems.

    **Outcomes and measures.** Order error rate below 0.5 percent (from 3). At least 40 percent of orders placed by customers themselves within twelve months. Order confirmation in under 2 seconds for 95 percent of orders.

    **How it works.** A commercial SaaS order platform provides the ordering screens and rules. A small integration layer, which we build and run in our cloud tenancy, connects it to the ERP system for stock, price and invoicing and to the warehouse system for fulfilment. Customers sign in with their existing portal accounts. Stock levels are cached for 60 seconds to keep confirmation fast.

    **Key decisions.** Buy the order platform rather than build (ADR-001): ordering is not a differentiator and the platform covers 85 percent of requirements as configured. Integrate through queues rather than direct calls (ADR-003): orders are still accepted when the ERP system is down for maintenance.

    **Cost and timeline.** Build 280,000 to 340,000. Run about 9,500 a month including licences. Pilot with ten customers in October; full go-live in January.

    **Top risks.** ERP stock-check performance at peak (mitigated by the cache; proven in a proof of concept). Customer adoption (sales team incentive under discussion). Data quality of customer price lists (clean-up owned by sales operations, due August).

    **Status and next step.** Design approved by the review board with two conditions. We need funding approval at the steering committee on 20 May.

## Requirements and NFR catalogue

**Purpose.** A single agreed list that the design is tested against. See [requirements and quality attributes](../mindset/requirements.md) for how to elicit and phrase them.

**Quality bar.** Every quality attribute has a number, a way to measure it, an owner and a priority. A tester could write an acceptance test from each row.

**Common flaws.** Adjectives instead of numbers. No source, so nobody knows whom to ask when it conflicts with another row.

```markdown
| ID     | Category     | Requirement                                             | Measure / how verified              | Priority | Source        |
| ------ | ------------ | ------------------------------------------------------- | ----------------------------------- | -------- | ------------- |
| NFR-01 | Availability | Ordering available 99.9% during 06:00-20:00 Mon-Sat     | Synthetic probe, monthly report     | Must     | Sales ops dir |
| NFR-02 | Performance  | 95% of order confirmations in under 2 s at 30 orders/min | Load test before go-live; APM p95   | Must     | Product owner |
| NFR-03 | Recovery     | RTO 4 h, RPO 15 min                                      | DR test twice a year                | Must     | IT director   |
| NFR-04 | Security     | All access via corporate SSO with MFA                    | Config review; penetration test     | Must     | CISO          |
| CON-01 | Constraint   | Customer data stays in-region                            | Deployment review                   | Fixed    | Legal         |
```

## Options paper

**Purpose.** Get a direction approved with the reasoning on record. This is the [decision-making process](../mindset/decision-making.md) written up for a decision maker.

**Quality bar.** Each option is described fairly enough that its advocate would accept the description. The recommendation is on the first page.

**Common flaws.** Strawman alternatives. No do-nothing option. Recommendation buried at the end.

```markdown
# Options paper: <decision to be made>

## Recommendation (3-4 sentences, first)
## Background and the decision required
## Ranked drivers and constraints
## Options
   For each: description, how it meets the drivers, cost range,
   time, risks, what we would be committed to.
## Comparison table
## Recommendation in detail, assumptions, and what would change it
## Next steps and the decision requested
```

## Solution design document

**Purpose.** The reference description of what will be built and why. Often called the high-level design (HLD).

**Audience.** Engineers, reviewers, security and operations. Executives read the one-pager instead.

**Quality bar.** A competent engineer who was not in the meetings could start work from it and would know why things are the way they are. Every requirement in the catalogue is traceable to something in the design. Every significant choice names the alternative that lost.

**Common flaws.** Describes components but not how they behave under failure. Copies vendor documentation. Mixes current and target state in one diagram. No statement of what is out of scope.

```markdown
# Solution design: <name>
Version, date, author, reviewers, approval status, change history

1. Summary
   One page. Can be the solution overview.

2. Context and scope
   Business context, goals, what is in and out of scope,
   stakeholders. System context diagram.

3. Requirements summary
   Top functional capabilities. Quality attributes with targets
   (link to catalogue). Constraints. Assumptions.

4. Current state (if replacing something)
   Brief. Diagram, pain points, what must be preserved.

5. Solution overview
   Container diagram. A paragraph per major component:
   responsibility, technology, why chosen.

6. Key decisions
   Table of ADRs: ID, decision, status. Link to each.

7. Data
   Main entities and stores, ownership, classification,
   volumes and growth, retention, backup, data flows,
   migration approach.

8. Integration
   Each interface: systems, direction, protocol, sync or async,
   volume, error handling, owner. Sequence diagrams for the
   two or three most important flows.

9. Security
   Identity and access model, network boundaries, encryption in
   transit and at rest, secrets, logging and audit, threat model
   summary, compliance mapping.

10. Infrastructure and deployment
    Deployment diagram. Environments, regions and zones, network
    layout, sizing and scaling, infrastructure as code approach.

11. Reliability and recovery
    How availability targets are met. Failure modes and behaviour.
    Backup, restore, disaster recovery procedure and test plan.

12. Operations
    Monitoring, alerting, SLOs, logging, deployment and rollback,
    support model, runbook references.

13. Cost
    Build estimate and run cost summary, main cost drivers,
    optimization levers.

14. Delivery approach
    Phases or increments, dependencies, migration and cutover.

15. Risks, assumptions, issues, dependencies
    Top items; link to the RAID log.

16. Requirements traceability
    Table: requirement ID -> where in the design it is met.

Appendices: glossary, sizing calculations, detailed tables.
```

Go deep where the risk is and stay shallow elsewhere. If integration is the hard part of this solution, section 8 might be a third of the document while section 4 is half a page.

## Low-level design

**Purpose.** The detail the build and operations teams need that would clutter the high-level design.

**Scope.** Typically: network addressing and subnet tables, firewall and security group rules, identity roles and policy definitions, naming and tagging conventions, instance and database sizing, configuration parameters, pipeline stage definitions, monitoring thresholds, and interface specifications down to field level.

**Quality bar.** It matches what is deployed. That is hard to sustain in a word-processor document, which is why as much of the low-level design as possible should be the infrastructure code, API specifications and pipeline definitions themselves, with a short document that explains the structure and points to them.

**Common flaws.** Written once and never updated, so within three months it describes a system that no longer exists.

## Architecture decision records

One record per significant decision, short and immutable, stored beside the code. The template, a filled example and guidance on what deserves one are in [decision making and trade-offs](../mindset/decision-making.md). In the design document, include only an index table and link out, so decisions have one home.

## The diagram set

Use the **C4 model** as your backbone. It gives you levels of zoom with clear rules about what belongs at each.

| Diagram | Shows | Audience | Rule of thumb |
| --- | --- | --- | --- |
| System context (C4 level 1) | Your system as one box, its users, and the systems it talks to | Everyone | Fits on a slide; no technology names needed |
| Container (C4 level 2) | The deployable or runnable parts: applications, services, databases, queues | Technical readers | The diagram engineers will use most |
| Component (C4 level 3) | The internals of one container | Its developers | Only for containers that warrant it |
| Deployment | Where containers run: regions, zones, networks, instances | Infrastructure, security, operations | One per environment type |
| Sequence | How a specific scenario flows over time | Engineers, testers | The two or three flows that are critical or surprising |

C4's fourth level, code, is rarely worth drawing by hand.

A context diagram for the order system in the example above:

```mermaid
flowchart TB
    cust["Customer<br/>(places orders)"]
    sales["Sales staff<br/>(place and amend orders)"]
    od["Order Desk<br/>(the system in scope)"]
    erp["ERP system<br/>(stock, pricing, invoicing)"]
    wms["Warehouse system<br/>(fulfilment)"]
    idp["Corporate identity provider"]
    cust -- "Places orders via web" --> od
    sales -- "Places orders via web" --> od
    od -- "Reads stock and price, posts orders" --> erp
    od -- "Sends pick requests" --> wms
    od -- "Authenticates users" --> idp
```

A deployment diagram for its integration layer:

```mermaid
flowchart TB
    saas["SaaS order platform<br/>(vendor hosted)"]
    subgraph region["Cloud region"]
        gw["API gateway"]
        subgraph za["Zone A"]
            a1["Integration service"]
        end
        subgraph zb["Zone B"]
            a2["Integration service"]
        end
        q["Managed queue"]
        cache["Managed cache<br/>(stock levels, 60 s)"]
    end
    subgraph dc["Company data centre"]
        erp["ERP system"]
    end
    saas -- "HTTPS webhooks" --> gw
    gw --> a1
    gw --> a2
    a1 --> q
    a2 --> q
    a1 --> cache
    q -- "Private link, order posting" --> erp
```

### What makes a diagram good

- **A title that states the scope and type.** "Order Desk: container diagram, target state."
- **A legend,** even if it seems obvious. Shapes, colours and line styles mean nothing until you say what they mean.
- **Every arrow labelled** with what flows and, where it matters, how: "Posts orders (HTTPS, JSON)". An unlabelled arrow is an argument waiting to happen.
- **One idea per diagram.** If you are showing both network zones and data flows and deployment pipelines, make three diagrams.
- **Consistent notation across the set.** A database is the same shape everywhere.
- **Current and target state never share a diagram** unless the diagram is explicitly a transition view.
- **Readable without you in the room.** If it needs narration, add a few sentences beneath it.

Cloud provider icons are fine on deployment diagrams for a technical audience. On context and container diagrams, plain labelled boxes communicate better and do not go out of date when an icon set changes. More on drawing and presenting is in [communication and stakeholders](../mindset/communication.md).

## RAID log

**Purpose.** One place for Risks, Assumptions, Issues and Dependencies, so nothing important lives only in a meeting.

**Quality bar.** Every row has an owner and a date. Risks state probability and impact. Assumptions state what happens if they are false.

**Common flaws.** A long list created in week two and never opened again. Risks phrased as vague worries ("performance") rather than events ("the ERP stock API may exceed 2 seconds at peak, causing order timeouts").

```markdown
| ID   | Type       | Description                                         | Prob. | Impact | Response / next action                         | Owner     | Due    | Status |
| ---- | ---------- | --------------------------------------------------- | ----- | ------ | ---------------------------------------------- | --------- | ------ | ------ |
| R-03 | Risk       | ERP stock API exceeds 2 s at peak; orders time out  | Med   | High   | Cache stock for 60 s; load test in sprint 4    | Architect | 14 Jun | Open   |
| A-07 | Assumption | Vendor API rate limit of 50 req/s is sufficient     | -     | High   | Confirm in writing with vendor                 | PM        | 30 May | Open   |
| I-02 | Issue      | Test ERP environment has no pricing data            | -     | Med    | Refresh from production, masked                | ERP lead  | 7 Jun  | Open   |
| D-04 | Dependency | Network team to provision private link by sprint 3  | -     | High   | Request raised; weekly check                   | Net lead  | 21 Jun | Open   |
```

## Cost estimate summary

**Purpose.** Tell the sponsor and finance what it costs to build and to run, and what drives the number. The method is in [cost and FinOps](../fundamentals/cost.md).

**Quality bar.** Ranges, not points. Assumptions about volume stated. Run cost split so the reader can see the two or three items that dominate. A comparison with the current cost if something is being replaced.

**Common flaws.** Infrastructure only, omitting licences, support plans, data transfer, people and the period of running old and new in parallel.

```markdown
# Cost summary: <solution>     Confidence: +/- 25% (post high-level design)

## One-off (build)
| Item                         | Low     | High    | Notes                    |
| ---------------------------- | ------- | ------- | ------------------------ |
| Delivery team                |         |         | N people x M months      |
| Licences / setup fees        |         |         |                          |
| Migration and parallel run   |         |         |                          |
| Contingency (named risks)    |         |         | Tied to R-03, R-05       |
| Total                        |         |         |                          |

## Recurring (run), per month
| Item                         | Estimate | Driver                        |
| ---------------------------- | -------- | ----------------------------- |
| Compute                      |          | Instances x hours             |
| Data stores and storage      |          | Size, IOPS, backups           |
| Network and data transfer    |          | GB out, private links         |
| Licences and SaaS            |          | Users or volume               |
| Monitoring, security tooling |          | Ingest volume                 |
| Support plan                 |          | % of spend                    |
| Total                        |          |                               |

## Assumptions and sensitivities
What volumes were assumed. What happens to cost if volume doubles.

## Comparison
Current annual cost vs. target; three-year view including one-off.
```

## Runbook

**Purpose.** Let an on-call engineer who did not build the system diagnose and fix common problems.

**Quality bar.** Every alert links to an entry. Steps are commands or clicks, not concepts. It has been used in a rehearsal by someone other than its author.

**Common flaws.** Written as a design description. Out of date after the first change. Missing the "how do I know it worked" step.

```markdown
# Runbook: <service>

## Service summary
What it does, who uses it, business impact when down, SLOs.

## Ownership and contacts
Team, on-call rota, escalation, vendor support references.

## Architecture in brief
One diagram. Dependencies upstream and downstream.

## Dashboards and logs
Where to look first. Links.

## Alerts
For each alert: meaning, likely causes, diagnostic steps,
remediation steps, verification, when to escalate.

## Routine procedures
Deploy, roll back, scale, rotate secrets, restore from backup,
fail over and fail back.

## Known issues and accepted debt
```

## Executive summary slides

**Purpose.** Get a decision from a steering committee in fifteen minutes.

**Quality bar.** The ask is on the first slide. Each slide's title is a sentence that states its conclusion. No slide needs architecture knowledge to read.

**Common flaws.** A tour of the architecture. Twenty slides. The ask revealed at the end, after the time has run out.

```markdown
Slide 1  The ask and the recommendation in two sentences.
Slide 2  Why now: the problem and what it costs to do nothing.
Slide 3  What we will do: one simple picture, three outcomes with numbers.
Slide 4  Cost, timeline and options considered (a small table).
Slide 5  Top three risks with mitigations; the decision required today.
Backup   Detailed design, cost breakdown, comparison, for questions.
```

## Docs as code, and keeping documents alive

A document is only useful while it is true. The practices that keep it true are the ones that already keep code healthy.

- **Store documents in version control** as Markdown beside the code or infrastructure they describe. Changes go through pull requests, so design changes are reviewed and have a history.
- **Diagrams as text** where practical (Mermaid, PlantUML, Structurizr). They can be compared between versions and updated in the same change as the code. Use a drawing tool for the few diagrams that need careful layout, and commit the source file.
- **Make the system describe itself.** Infrastructure code, API specifications and generated dependency views are always current. Hand-written documents should explain intent and reasoning, which cannot be generated.
- **Add "update the design" to the definition of done** for any work that changes a container, an interface or a data store.
- **Give every document an owner and a review date** on its first page. Review the design document at each major release and archive what is obsolete. A wrong document is worse than none, because people trust it.
- **Publish where people already look.** A rendered site built from the repository beats a file share nobody opens.

## Common mistakes

- **Writing for yourself.** Decide who the reader is and what they need to do after reading. Cut everything else.
- **One document for all audiences.** The sponsor needs a page; the engineer needs the detail. Write both, and link them.
- **Diagrams without legends or labels.** If two readers interpret an arrow differently, the diagram has failed.
- **Describing what, never why.** The components will be visible in the code. The reasons will not.
- **Polishing before sharing.** A rough draft reviewed in week one beats a perfect document reviewed in week six. Mark it as a draft and send it.
- **Templates as a checklist to fill.** Thirty pages of headings with a sentence under each is worse than eight pages that say something.
- **Letting documents rot.** Budget time for maintenance or delete them deliberately.

## Check yourself

??? question "A steering committee member says your thirty-page design document is too long to read. Is that a problem with the document?"
    No, it is a problem of sending the wrong document. The design document is for engineers and reviewers. The committee member needs the one-page overview and the five-slide summary. Keep both, make sure they agree with each other, and send each audience its own.

??? question "What belongs on a container diagram that does not belong on a context diagram?"
    The internal runnable parts of your system (applications, services, databases, queues, caches) and the technology and protocols connecting them. The context diagram treats your system as a single box and shows only who and what it interacts with, so that a non-technical reader can understand its place in the world.

??? question "Your low-level design document and the deployed infrastructure disagree. Which is right, and what do you change?"
    The deployed system is the fact; the document is wrong. Find out whether the difference was an intentional change that was never recorded (update the document, and add an ADR if it was significant) or an unintended drift (fix the system). Then reduce the chance of recurrence by moving that detail into infrastructure code, which cannot disagree with itself.

??? question "Why does the design document template include a requirements traceability table?"
    It proves that each requirement is addressed somewhere in the design and exposes those that are not. It also works in reverse: a component that traces to no requirement is a candidate for removal. Reviewers and auditors use it to check coverage quickly, and you will use it when a requirement changes and you need to find what is affected.

??? question "A risk in your RAID log reads 'Security'. What is wrong with it and how would you rewrite it?"
    It names a topic, not an event, so nobody can assess or act on it. Rewrite it as something that could happen, with cause and consequence: "Partner SFTP credentials are shared accounts with no rotation; a leaked credential would expose all partners' files." Then add probability, impact, a response, an owner and a date.

## Practice

Choose a system you know well, ideally one with thin or outdated documentation.

1. Write the one-page solution overview using the template. Time-box it to forty-five minutes.
2. Draw the context and container diagrams as Mermaid text. Label every arrow and add a legend or key sentence.
3. Fill in five rows of an NFR catalogue with real or best-guess numbers, and note which ones you could not find.
4. Give all three to a colleague who does not work on the system and ask them to explain it back to you. Every point where they hesitate is a defect in the document, not in the reader.

## Go deeper

- Simon Brown, *The C4 Model for Visualising Software Architecture*. The definitive description of the four levels and their notation.
- Paul Clements and others, *Documenting Software Architectures: Views and Beyond*. The thorough academic treatment of views and view selection.
- The arc42 template. A widely used open structure for architecture documentation, close in spirit to the outline above.
- Michael Keeling, *Design It! From Programmer to Software Architect*. Practical, workshop-style methods for producing just enough design.
- Barbara Minto, *The Pyramid Principle*. How to structure a document or slide deck so the conclusion comes first.
- Nick Rozanski and Eoin Woods, *Software Systems Architecture*. Viewpoints and perspectives, with checklists for each.

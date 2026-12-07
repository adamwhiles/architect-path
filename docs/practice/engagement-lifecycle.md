# The engagement lifecycle

<p class="ap-meta">Practice · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Describe the nine phases an architecture engagement moves through, and what you owe the people around you at each one.
    - Plan and run a discovery workshop that produces ranked requirements instead of a wish list.
    - Estimate effort as a range with stated assumptions, and defend it when someone asks for a single number.
    - Keep a design intact during delivery through a design authority, a deviation process and a technical debt register.
    - Hand a solution to operations in a way that lets them run it without calling you.

## Why this matters

The earlier modules taught you how to think, ask, decide and design. This chapter is about sequence: what happens first, what you produce when, and who is waiting for it. Most of the anxiety new architects feel is not about technology. It is about not knowing what is expected of them this week. "Am I supposed to have a design by now? Should I have been in that meeting? Who signs this off?"

The lifecycle below is the answer. It applies whether you are an in-house solution architect taking a business request through to production, or a cloud solutions architect at a vendor or consultancy taking an opportunity through to a signed statement of work. The phase names differ between organizations. The underlying flow does not.

Knowing the flow also protects you. When someone asks for a cost estimate in week one, you can say which phase produces that, what is needed before it can be trusted, and what rough range you can give today. That is a far stronger position than either refusing or guessing.

## The lifecycle at a glance

```mermaid
flowchart LR
    A["1. Qualify and understand"] --> B["2. Define requirements"]
    B --> C["3. Explore options"]
    C --> D["4. Design"]
    D --> E["5. Validate"]
    E --> F["6. Propose and estimate"]
    F --> G["7. Hand over to delivery"]
    G --> H["8. Govern the build"]
    H --> I["9. Operate and learn"]
    E -. "design does not hold" .-> C
    I -. "feedback" .-> A
```

| Phase | Question it answers | Main outputs | Typical share of a design engagement |
| --- | --- | --- | --- |
| 1. Qualify and understand | Is this worth doing, and what is the real problem? | Problem statement, stakeholder map, go or no-go | 10% |
| 2. Define requirements | What must be true for this to succeed? | Ranked requirements, quality attributes, constraints | 15% |
| 3. Explore options | What are the realistic ways to do it? | Options paper, recommended direction | 10% |
| 4. Design | What exactly are we building? | High-level design, then detailed design, ADRs | 30% |
| 5. Validate | Will it work, and has someone tried to break it? | Proof-of-concept results, review outcomes | 15% |
| 6. Propose and estimate | What will it cost and how long will it take? | Estimate with ranges, plan, statement of work | 10% |
| 7. Hand over to delivery | Does the build team understand it? | Walkthroughs, backlog seeds, design authority set up | 5% |
| 8. Govern the build | Is what is being built still the design? | Deviation decisions, updated ADRs, debt register | Ongoing, about a day a week |
| 9. Operate and learn | Did it do what we said? | Runbooks, operational review, lessons | 5%, then periodic |

The arrows suggest a neat sequence. In practice you loop: validation sends you back to options, estimation exposes a requirement nobody can afford, and the design changes. Looping is normal. Skipping a phase is the thing to avoid.

## Three seats at the table

The same lifecycle looks different depending on which chair you occupy.

| | Presales or consulting solutions architect | Delivery or in-house solution architect | Enterprise architect |
| --- | --- | --- | --- |
| Works for | A vendor, partner or consultancy | The organization that will own the system | The same organization, at portfolio level |
| Heaviest phases | 1 to 3 and 6 | 2 to 8 | Sets the context for all of them |
| Success looks like | A solution the customer buys and that can actually be delivered | A system in production that meets its requirements | A coherent estate: fewer duplicated platforms, standards that help |
| Time horizon | Weeks to a few months | Months to a couple of years | Three to five years |
| Typical tension | Sales wants a yes this quarter | Project wants to cut scope to hit the date | Standards versus what this project needs |

The three roles depend on each other. The enterprise architect gives you the standards, approved platforms and principles you design within; when your project has a good reason to deviate, they are the person you ask. The presales architect's promises become the delivery architect's constraints, so if you are in presales, write down every assumption, and if you are in delivery, read them before kickoff. In small organizations one person plays all three parts, and it helps to notice which one you are playing in a given meeting.

## Phase by phase

### 1. Qualify and understand

**Purpose.** Decide whether this is worth pursuing and find the real problem behind the request.

**What you do.** Meet the sponsor. Ask why now, what happens if nothing is done, how success will be measured, and who else cares. Read whatever exists: the business case, the incident reports, the current architecture. Draw a stakeholder map. The techniques are in [asking the right questions](../mindset/asking-questions.md).

**Who you talk to.** Sponsor, product or business owner, one or two people who do the work today.

**Outputs.** A one-paragraph problem statement the sponsor agrees with. A stakeholder list. A go, no-go or not-yet recommendation.

**How long.** A few days.

**What goes wrong.** You accept the solution in the request ("we need a data lake") as the problem. Or, in presales, you chase an opportunity with no budget, no sponsor and no deadline.

### 2. Define requirements

**Purpose.** Turn the problem into things a design can be tested against.

**What you do.** Run discovery interviews and at least one workshop (covered below). Capture functional scope at a coarse level, quality attributes with numbers, and constraints. Rank them. See [requirements and quality attributes](../mindset/requirements.md) and the [discovery question bank](../reference/question-bank.md).

**Who you talk to.** Business owners, users, operations, security, compliance, finance, the teams that own systems you must integrate with.

**Outputs.** A requirements and NFR catalogue, a context diagram, a list of assumptions and open questions.

**How long.** One to three weeks.

**What goes wrong.** Requirements without numbers ("fast", "highly available"). Requirements without owners. Everything marked as priority one.

### 3. Explore options

**Purpose.** Establish that you chose a direction rather than drifting into one.

**What you do.** Generate three or four realistic approaches including do-nothing, compare them against the ranked drivers, and recommend one. This is the process from [decision making and trade-offs](../mindset/decision-making.md), applied to the whole solution shape.

**Who you talk to.** Technical leads, the enterprise architect, the sponsor for the recommendation.

**Outputs.** An options paper of two to four pages. Agreement on direction.

**How long.** Up to a week.

**What goes wrong.** One real option and two strawmen. Or a recommendation the sponsor first hears about in a formal meeting.

### 4. Design

**Purpose.** Describe the solution precisely enough to estimate, review and build.

**What you do.** Work in two passes. The **high-level design** fixes the shape: major components, data stores, integrations, environments, security boundaries, how each quality attribute is met. The **detailed design** fills in what the build team needs: network ranges, identity roles, sizing, naming, pipeline stages, configuration. Record significant decisions as ADRs as you go.

**Who you talk to.** Engineers who will build it (early and often), security, operations, owners of integrated systems.

**Outputs.** Solution design document, diagram set, ADRs. Templates are in [deliverables and templates](deliverables.md).

**How long.** Two to six weeks for the high-level design. Detailed design usually overlaps with the first weeks of delivery.

**What goes wrong.** Designing alone and presenting a finished document. Detailing everything to the same depth instead of going deep where the risk is.

### 5. Validate

**Purpose.** Find the flaws while they are cheap.

**What you do.** Run proofs of concept for the riskiest assumptions, each with a written question and a pass criterion set in advance. Put the design through peer review, security review and, where one exists, the architecture review board. Walk through failure scenarios: "this zone is gone, what happens?"

**Who you talk to.** Reviewers who did not help write the design. Operations. Security.

**Outputs.** Proof-of-concept findings, review actions, an updated design.

**How long.** One to three weeks, partly in parallel with design.

**What goes wrong.** A proof of concept that proves the easy part. Reviews treated as a formality a day before the deadline.

### 6. Propose and estimate

**Purpose.** Give the decision maker a cost, a timeline and a clear statement of what is and is not included.

**What you do.** Break the work down, estimate in ranges, price the run cost, list assumptions and exclusions, and write the proposal or statement of work. Present it yourself where you can.

**Who you talk to.** Delivery lead, finance, commercial or procurement, the sponsor.

**Outputs.** Estimate, plan, statement of work or internal business case.

**How long.** One to two weeks.

**What goes wrong.** A single number with no range. Assumptions that live only in your head.

### 7. Hand over to delivery

**Purpose.** Transfer understanding, not documents.

**What you do.** Walk the build team through the design and, more importantly, the reasoning. Help seed the backlog. Agree how design questions will be raised and decided. If you are leaving after this phase, record a walkthrough and name who owns the architecture now.

**Outputs.** Walkthrough sessions, initial epics, an agreed design authority.

**How long.** A week, spread across several sessions.

**What goes wrong.** Emailing a sixty-page document and considering the job done.

### 8. Govern the build

**Purpose.** Keep the design and the system the same thing as both evolve.

**What you do.** Attend key ceremonies, review significant pull requests or designs, decide deviations, update ADRs, maintain the debt register. Details below.

**How long.** Roughly a day a week per active project, more at the start and around go-live.

**What goes wrong.** Disappearing after handover, then discovering at go-live that the system no longer resembles the diagram.

### 9. Operate and learn

**Purpose.** Confirm the solution does what was promised and feed what you learned into the next one.

**What you do.** Support the operational readiness review. Check the real numbers against your estimates after a month and after a quarter: cost, load, latency, incidents. Write down what you would do differently.

**Outputs.** Runbooks, a post-implementation review, updated estimating notes.

**What goes wrong.** Never looking back, so the same estimating error recurs on every project.

## Running a discovery workshop

A workshop is the fastest way to get conflicting stakeholders to rank requirements in front of each other. Half a day is usually right. Longer and attention goes; shorter and you only collect opinions.

**Attendees.** Six to ten people: the sponsor (at least for the opening and the close), a product or business owner, two people who do the work today, a technical lead, operations, security, and someone from finance if money is contentious. Bring a second person to take notes so you can facilitate.

**Before.** Send a one-page brief stating the purpose, the outputs you want, and what people should bring (volumes, current costs, known pain points). Hold short one-to-one calls with the two or three most influential attendees so you know their positions beforehand.

| Time | Activity | Output |
| --- | --- | --- |
| 0:00 | Sponsor states the goal and what success looks like in a year | Shared goal, in the sponsor's words |
| 0:15 | Walk the current process or system end to end on a whiteboard | Current-state sketch, pain points marked |
| 1:00 | Who uses it, how much, and when: users, volumes, peaks, growth | Numbers, even rough ones |
| 1:30 | Break | |
| 1:45 | Quality attributes: for each, "what is the worst acceptable outcome?" | Measurable targets |
| 2:30 | Constraints: dates, budget, skills, compliance, contracts | Constraint list with owners |
| 3:00 | Ranking: each person gets five votes across the requirements | Ranked top five |
| 3:30 | Open questions, owners, dates; play back what you heard | Action list |

**Facilitation tips.**

- Draw while people talk. A wrong diagram on the wall gets corrected in seconds; a wrong sentence in your notebook survives for weeks.
- Ask for numbers and accept ranges. "Between 500 and 2,000 a day" is useful. "Lots" is not.
- When two people disagree, write both positions down and move on. Resolve it afterwards with the decision owner. The workshop is for surfacing, not winning.
- Keep a visible "parking" list for solutions people propose. Thank them and return to the problem.
- End by reading the ranked list back and asking the sponsor, "If we deliver the top three and nothing else, is that a success?"
- Send the write-up within 24 hours. It should fit on two pages.

## Estimating with ranges

A single number is a promise. A range is an estimate. You will be pushed for the former; your job is to give the latter in a form people can use.

Use a three-point estimate per work package: optimistic (O), most likely (M) and pessimistic (P). A weighted expected value is (O + 4M + P) / 6.

!!! example "Illustrative estimate, in person-days"
    | Work package | O | M | P | Expected |
    | --- | --- | --- | --- | --- |
    | Landing zone and network | 10 | 15 | 30 | 16.7 |
    | Delivery pipeline | 5 | 8 | 15 | 8.7 |
    | Application containerization | 15 | 25 | 50 | 27.5 |
    | Data migration | 10 | 20 | 45 | 22.5 |
    | Testing and cutover | 10 | 15 | 25 | 15.8 |
    | **Total** | **50** | **83** | **165** | **91.2** |

    Checking one row: (10 + 4 × 15 + 30) / 6 = 100 / 6 = 16.7.

    Two things to notice. The expected total (about 91 days) is ten percent higher than the sum of the most-likely values (83), because overruns are larger than underruns. And the honest answer is a range. A common shortcut treats (P − O) / 6 as each package's spread and combines them as the square root of the sum of squares, which here gives about 9 days, so roughly 72 to 110 days at two spreads either side. Problems on a project tend to arrive together rather than independently, so lean toward the upper half: quote **85 to 110 days**, and say what would push it higher.

Rules that keep estimates honest:

- Estimate with the people who will do the work, not for them.
- Estimate everything, including environments, security review, testing, data migration rehearsals, documentation, handover, project management and your own time. Forgotten work packages cause more overruns than underestimated ones.
- Add contingency explicitly as a line item tied to named risks, not hidden inside each number.
- State your confidence. An estimate before requirements are agreed might be plus 100, minus 50 percent. After high-level design, plus or minus 25. Say which one you are giving.
- When asked to "sharpen the pencil", remove scope or risk, not days.

## Statements of work, assumptions and scope

Whether the document is a consultancy's statement of work or an internal project charter, it needs the same five parts: what will be delivered, what is explicitly excluded, what the customer or other teams must provide, the assumptions the estimate rests on, and how changes are handled.

Write assumptions so that each one is testable and has a consequence:

```markdown
A-07  The customer will provide a named network engineer with authority to
      change firewall rules, available at least two days a week from week 2.
      If not: connectivity work (WP-2) slips day for day.

A-11  Source database is under 2 TB and uses no features unsupported by the
      target managed service. Verified in week 1 by assessment tooling.
      If not: migration approach is re-estimated.
```

**Managing scope.** Scope grows through reasonable-sounding requests, not dramatic ones. When a new request arrives, do three things: write it down, state its impact on cost, time and risk, and take it to whoever owns the budget for a decision. Never absorb it silently and never refuse it yourself. The phrase to practise is "Yes, we can do that. Here is what it does to the plan. Which would you like?"

## Taking a design to an architecture review board

Many organizations have a review board or design authority that approves significant designs. Treat it as a service, not a hurdle: these are experienced people looking for the problem you missed.

- **Socialize first.** Talk to the security, network and data representatives individually before the meeting. Nothing in the formal session should surprise them.
- **Submit a short pack.** One-page overview, context and container diagrams, the top five requirements, key decisions with alternatives, known risks, any standards you are deviating from and why, and what you are asking the board to approve.
- **Lead with the ask.** "I am asking for approval to proceed to build, with one exception to the database standard."
- **Declare deviations yourself.** A deviation you raise is a request. One they discover is a finding.
- **Record the outcome.** Approved, approved with conditions, or return. Conditions go on your action list with owners and dates.

The [design review checklists](../reference/checklists.md) are a good pre-flight before you submit.

## Governing the design during delivery

A design that is never changed during the build was either trivial or ignored. Governance is how changes happen deliberately.

**Design authority.** A small standing group (you, the technical lead, security, operations) that meets weekly for thirty minutes and whenever needed. It decides questions the team cannot settle within the existing design. Decisions are recorded as ADRs.

**Deviation handling.** When the team needs to depart from the design, ask for a short written request: what, why, the alternatives, the impact on requirements, whether it is temporary. Then choose one of three responses: accept and update the design; accept temporarily and record it as debt with a removal date; or reject and help find another way. Respond within days. A governance process slower than the sprint will be bypassed.

**Technical debt register.** A simple table kept where the team works.

| ID | Debt | Why accepted | Risk if left | Owner | Remove by |
| --- | --- | --- | --- | --- | --- |
| TD-04 | Batch jobs run on a single VM, no failover | Deadline; redesign deferred | Missed nightly invoicing if the VM fails | Ops lead | End of Q3 |

Review it monthly with the product owner. Debt that is visible and dated gets paid. Debt that lives in people's memories becomes the architecture.

## Handover to operations

The people who run the system at three in the morning were probably not in your design sessions. Before go-live, hold an operational readiness review that confirms:

- Monitoring, dashboards and alerts exist, and each alert links to a runbook entry.
- Backups have been restored at least once in a test, and failover has been exercised.
- On-call ownership, escalation paths and vendor support contacts are documented.
- Capacity limits and scaling behaviour are known and written down.
- Access for operators is in place and follows least privilege.
- Known issues and accepted debt are listed.
- The operations team has run a deployment and a rollback themselves.

The background is in [operations, observability and delivery](../fundamentals/operations.md). The test of a good handover is simple: an incident happens in the first month and nobody needs to phone you.

## A worked twelve-week engagement

!!! example "Scenario (illustrative)"
    You are the solution architect for a building-supplies distributor replacing its order-entry system. The sponsor is the sales operations director. A delivery team of six starts in week 9.

| Week | What you do | What exists at the end of the week |
| --- | --- | --- |
| 1 | Meet the sponsor; read the business case and incident history; map stakeholders; book interviews | Problem statement agreed; stakeholder map |
| 2 | Eight discovery interviews; shadow two order-entry clerks for a morning | Interview notes; current-state sketch; first list of numbers |
| 3 | Half-day discovery workshop; write-up within a day; chase open questions | Ranked requirements and NFR catalogue; context diagram; assumptions list |
| 4 | Develop three options (configure the existing ERP module, buy a SaaS order platform, build); compare; preview the recommendation with the sponsor | Options paper; direction agreed: buy, with a custom integration layer |
| 5 | High-level design: components, integrations with ERP and warehouse systems, identity, environments; first ADRs | Container diagram; draft design document; ADR-001 to ADR-003 |
| 6 | Continue the design; start a proof of concept on the riskiest assumption (can the SaaS platform's API sustain peak order volume with ERP stock checks under two seconds?) | Deployment and sequence diagrams; proof of concept running |
| 7 | Proof-of-concept results; security review; peer review; one-to-ones with review board members | Findings; design updated with a stock-level cache after the proof of concept shows 3.5 seconds without it; ADR-004 |
| 8 | Review board submission; three-point estimate with the delivery lead; run-cost model; internal statement of work | Board approval with two conditions; estimate as a range; assumptions and exclusions |
| 9 | Present the proposal to the sponsor and finance; delivery team walkthroughs; seed the backlog | Funding approved; team understands the design and the reasons |
| 10 | Detailed design for the first increments alongside the team; set up the weekly design authority | Network and identity detail; first deviation request handled |
| 11 | Govern: review the integration design; update ADRs; start the debt register | TD-01 recorded; design document at version 1.1 |
| 12 | Draft the operational readiness checklist with the operations lead; agree your ongoing commitment (one day a week) | Readiness checklist; governance rhythm in place |

Notice what happened in week 7. The proof of concept failed its criterion, the design changed, and a decision was recorded. That is the lifecycle working. Had validation been skipped, the same discovery would have been made in week 20 by users.

## Common mistakes

- **Designing before discovering.** Opening a diagramming tool in week one because it feels productive. The first two weeks should produce questions and numbers.
- **Treating phases as gates you pass once.** Requirements change when people see options. Go back willingly.
- **Estimating alone and committing to a point.** Involve the delivery lead and give a range with assumptions.
- **Writing assumptions for self-protection rather than clarity.** An assumption nobody will read or test protects no one. Make each one checkable and get the important ones confirmed early.
- **Hiding from the review board.** Turning up cold with a finished design invites the hardest version of every question.
- **Leaving at handover.** The design decisions with the longest consequences are often made during build, as deviations. Be there for them.
- **Skipping the look back.** Without comparing estimates to actuals you cannot improve, and you cannot show that you have.

## Check yourself

??? question "A sales lead asks you for a price for a migration on your first day with the customer. What do you say?"
    Say what phase produces a reliable price and what it depends on, then give what you honestly can now: an order-of-magnitude range based on similar work, labelled as such, with the two or three facts that would narrow it (size of the estate, data volumes, the deadline). Offer a date by which you will have a figure to plus or minus 25 percent. Refusing outright is unhelpful; a confident single number before discovery is a liability you will carry for the whole engagement.

??? question "Your workshop produces 40 requirements, all marked high priority. What do you do?"
    Force a ranking. Give each participant a limited number of votes, or ask the sponsor which three they would keep if they could keep only three. Separate true constraints (non-negotiable) from drivers (tradeable). A list where everything is a priority gives the design nothing to optimize for and gives you nothing to point to when trade-offs are challenged.

??? question "During the build, the team wants to replace the message queue in your design with direct API calls to save two weeks. How do you handle it?"
    Ask for the deviation in writing with its impact on the requirements the queue was serving, typically resilience when the downstream system is unavailable and smoothing of load. If those requirements still hold, the options are to reject and help find the two weeks elsewhere, or to accept temporarily and record it in the debt register with an owner and a removal date. Either way, decide quickly and record the decision as an ADR.

??? question "Why is the sum of most-likely estimates usually too low?"
    Because the distribution of outcomes for each task is skewed: a task can only finish a little early but can finish very late. The weighted three-point formula captures some of that skew. Work that was never listed at all adds further overrun, which is why a checklist of commonly forgotten packages matters as much as the arithmetic.

??? question "What is the difference between the presales architect's risk and the delivery architect's risk?"
    The presales architect risks proposing something that wins the deal but cannot be delivered for the price, usually through unstated assumptions or untested integration points. The delivery architect risks building something that drifts from the requirements through a series of individually reasonable compromises. The handover between them, with assumptions in writing, is where both risks are best controlled.

## Practice

Take a project you were part of in the last two years, in any role.

1. Map what actually happened onto the nine phases. Which phases were skipped or compressed?
2. For each skipped phase, write one sentence on what it cost later.
3. Write five assumptions that should have been in the statement of work or charter, in the testable format shown above.
4. Produce a three-point estimate for the work as you now understand it, and compare the expected total and the range with what was originally quoted.

Keep the result. In an interview, "here is a project that went badly and here is exactly where the lifecycle broke" is one of the strongest stories you can tell.

## Go deeper

- Gregor Hohpe, *The Software Architect Elevator*. On connecting engineering work to organizational decision making.
- Simon Brown, *Software Architecture for Developers*. Practical guidance on how much design to do up front and how to communicate it.
- Steve McConnell, *Software Estimation: Demystifying the Black Art*. The standard reference on ranges, confidence and why single-point estimates fail.
- Peter Block, *Flawless Consulting*. Contracting, discovery and handling resistance, written for consultants but equally useful in-house.
- John Care, *Mastering Technical Sales*. The presales lifecycle from the solutions engineer's seat.
- The TOGAF Standard, Architecture Development Method. Heavier than most projects need, but worth knowing as the reference model many review boards are built on.

# Architecture styles and patterns

<p class="ap-meta">Fundamentals · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Describe the main architecture styles, and for each say when to choose it, when to avoid it and what it costs.
    - Recognize a dozen recurring patterns by name and explain the problem each one solves.
    - Use bounded contexts and Conway's law to decide where service boundaries belong.
    - Answer "monolith or microservices?" for a specific organization with reasons, not fashion.
    - Plan how an architecture evolves from one style to another without a rewrite.

## Why this matters

Styles and patterns are the shared vocabulary of the profession. When someone says "we will put a strangler in front of it and move orders out behind an anti-corruption layer", a whole design has been communicated in one sentence. If you know the words, you can follow and challenge. If you do not, you nod, and that is where the imposter feeling starts.

The vocabulary carries a risk. Patterns are solutions to specific problems, and each has a price. The most common architectural failure of the last decade was adopting a style (microservices, usually) because successful companies used it, without having the problem it solves or the organization it requires. Your value is not in knowing the patterns. It is in knowing which problem each one answers and being willing to say "we do not have that problem."

A distinction to hold on to: a **style** is the overall shape of a system (how it is divided and deployed). A **pattern** is a reusable solution to a narrower problem inside or between those parts. You choose one or two styles per system and many patterns.

## Architecture styles

| Style | Deployable units | Best at | Main cost |
| --- | --- | --- | --- |
| Layered monolith | One | Simplicity, speed for small teams | Becomes tangled as it grows |
| Modular monolith | One | Clear boundaries without distribution | Needs discipline to keep modules separate |
| Service-based | A few (4 to 12) | Independent deployment with modest complexity | Shared database couples the services |
| Microservices | Many | Team autonomy and independent scaling | Distributed-system complexity everywhere |
| Event-driven | Varies | Decoupling, responsiveness, extensibility | Hard to trace, eventual consistency |
| Serverless | Many small functions | Low operations, spiky or low traffic | Provider coupling, limits, cold starts |
| Pipeline | Stages | Data transformation, batch and stream processing | Poor fit for interactive work |
| Space-based | Processing units with in-memory data | Extreme, unpredictable spikes | Complex and expensive to run |

### Layered (n-tier)

**What it is.** Code organized in horizontal layers (presentation, business logic, data access), deployed as one unit, usually with one database.

**Choose when** the team is small, the domain is not yet well understood, or the application is simple and likely to stay that way. It is the fastest route to something working.

**Avoid when** many teams must change the system at once, or parts of it need to scale or deploy very differently.

**What it costs.** A change to one business capability touches every layer. Without boundaries between capabilities, everything gradually depends on everything. This is how a "big ball of mud" forms.

### Modular monolith

**What it is.** One deployable unit, divided internally into modules aligned to business capabilities (orders, billing, catalogue). Each module owns its data and exposes a narrow interface. Modules do not reach into each other's tables.

**Choose when** you want clear boundaries and the option to split later, without paying for distribution now. This is the right default for most new products with fewer than about 30 to 50 engineers.

**Avoid when** modules truly need different technology, different scaling profiles or independent release cadences today.

**What it costs.** Discipline. Nothing physically prevents a developer from calling across a boundary or joining across schemas, so you need automated checks on dependencies and a team that respects them. One bad deployment still takes everything down.

### Service-based

**What it is.** A handful of coarse-grained services, each a significant business area, deployed separately, frequently sharing a database.

**Choose when** you need independent deployment for a few parts of the system and want to avoid the full weight of microservices. It is a pragmatic stopping point, not merely a stepping stone.

**Avoid when** the shared database is already the bottleneck for change.

**What it costs.** Schema changes need coordination across services, and the database is a shared point of failure.

### Microservices

**What it is.** Many small services, each owning a single business capability and its own data store, deployed independently, communicating over the network.

**Choose when** several teams (as a rough guide, more than five to eight) are blocking each other in a shared codebase; parts of the system have very different scaling, availability or compliance needs; and the organization already has strong automation: continuous delivery, infrastructure as code, centralized logging and tracing, and people on call.

**Avoid when** the team is small, the domain boundaries are still moving, or operational maturity is low. If you cannot deploy a monolith reliably, deploying forty services will not go better.

**What it costs.** Every in-process call that becomes a network call can now fail, time out or arrive twice. Transactions across services need sagas. Debugging needs distributed tracing. Each service needs a pipeline, monitoring and an owner. Local development gets harder. Get the boundaries wrong and you have a **distributed monolith**: services that must be deployed together, with all of the cost and none of the benefit.

!!! tip "The honest summary"
    Microservices solve an organizational scaling problem by accepting a technical complexity problem. If you do not have the first, do not buy the second.

### Event-driven

**What it is.** Components communicate by publishing and reacting to events ("order placed") instead of calling each other directly. Usually combined with another style.

Two topologies:

- **Broker.** Events flow through a message broker with no central coordinator. Each consumer reacts and may publish further events. Highly decoupled and easy to extend. The overall workflow exists nowhere in particular, which makes it hard to see and to handle errors.
- **Mediator.** A central orchestrator receives the initial event and directs each step. The workflow is explicit and error handling is centralized. The mediator is a coupling point and must be kept from accumulating business logic.

Three things people mean by "event", in increasing weight:

| Kind | What the event carries | Consequence |
| --- | --- | --- |
| Event notification | "Order 123 changed", little else | Consumers call back for details. Simple; keeps the coupling of the callback |
| Event-carried state transfer | The data consumers need | Consumers keep their own copy and need no callback. More resilient; data is duplicated and eventually consistent |
| Event sourcing | The events *are* the system of record; current state is derived by replaying them | Full audit trail and time travel. Significant complexity in schema evolution, replays and querying |

**Choose when** several consumers need to react to the same business facts, producers should not know about consumers, work can be done asynchronously, or load needs smoothing.

**Avoid when** the user needs an immediate, consistent answer, or the workflow is simple request and response.

**What it costs.** Eventual consistency, duplicate and out-of-order delivery, and difficulty answering "what happened to this order?". Event sourcing in particular should be chosen only where the audit trail is a core business need (ledgers, regulated workflows). Details of delivery guarantees are in [integration, APIs and messaging](integration.md).

### Serverless

**What it is.** Business logic runs in managed functions triggered by events (an HTTP request, a queue message, a file upload), with managed services for data, messaging and authentication. You do not manage servers and you pay per execution.

**Choose when** traffic is spiky, unpredictable or low; the work is event-shaped (process this file, react to this message); or the team is small and should not spend time on infrastructure.

**Avoid when** load is steady and high (per-execution pricing overtakes reserved capacity), latency must be consistently low (cold starts), jobs run longer than the platform's time limit, or portability is a top-ranked driver.

**What it costs.** Provider coupling, execution limits, harder local testing, and architectures made of many small pieces that are individually simple and collectively hard to follow. Compute options are compared in [compute, containers and serverless](../cloud/compute.md).

### Pipeline and space-based

**Pipeline (pipes and filters).** Data flows through a sequence of independent stages, each transforming it. This is the natural style for ETL, stream processing, media processing and build systems. Choose it for data transformation. It is a poor fit for interactive, back-and-forth work.

**Space-based.** Processing units hold data in replicated in-memory grids and write to the database asynchronously, removing the database from the request path. It exists for extreme, unpredictable spikes such as ticket sales and bidding. It is complex and costly. You should know it exists and be suspicious if someone proposes it for an ordinary workload.

## Patterns worth knowing by name

| Pattern | The problem it solves | Watch out for |
| --- | --- | --- |
| **API gateway** | Clients need one entry point; cross-cutting concerns (authentication, rate limiting, TLS, routing) should not be re-implemented per service | Business logic creeping into the gateway; it becoming a bottleneck for change |
| **Backend for frontend (BFF)** | Web, mobile and partner clients need differently shaped APIs | One BFF per client type means more to maintain; keep them thin |
| **Strangler fig** | Replacing a legacy system without a big-bang rewrite | Stalling half-way and running both systems forever |
| **Anti-corruption layer** | A new system must talk to a legacy one without inheriting its model | It is real code that must be maintained and tested |
| **CQRS** | Reads and writes have very different shapes or loads | Two models to keep in sync; eventual consistency on the read side |
| **Saga** | A business transaction spans several services with no shared database | Compensations must be designed for every step; hard to test |
| **Transactional outbox** | Updating a database and publishing an event must both happen or neither | Needs a relay process and idempotent consumers |
| **Sidecar** | Every service needs the same infrastructure capability (TLS, telemetry, proxying) regardless of language | Resource overhead and one more thing to operate per instance |
| **Circuit breaker** | A failing dependency should fail fast instead of tying up callers | Thresholds need tuning; needs a sensible fallback |
| **Bulkhead** | One overloaded dependency or tenant should not exhaust shared resources | More pools to size |

A little more on the ones you will discuss most.

**Strangler fig.** Put a routing layer in front of the legacy system. Build one capability in the new system, route that slice of traffic to it, and repeat until the old system serves nothing.

```mermaid
flowchart LR
    C["Clients"] --> R["Routing layer"]
    R -- "orders and catalogue" --> N["New services"]
    R -- "everything else" --> L["Legacy system"]
    N --> ACL["Anti-corruption layer"]
    ACL --> L
```

Each step is small, reversible and delivers value. The risk is organizational: funding dries up at 70 percent and you operate two systems indefinitely. Agree up front what "done" means and who pays to finish.

**CQRS** (command query responsibility segregation) separates the model used to change data from the models used to read it. In its light form this is just a read replica or a search index fed from the main database. In its heavy form, separate services and stores are synchronized by events. Use the light form freely. Reserve the heavy form for where read and write loads really diverge.

**Saga.** A sequence of local transactions, one per service. If a step fails, earlier steps are undone by **compensating actions** (refund the payment, release the stock).

- **Orchestration:** a coordinator tells each service what to do and tracks state. The flow is visible in one place. Choose this for anything with more than three or four steps or with real money involved.
- **Choreography:** each service reacts to the previous service's event. No central component, and no single place to see the flow. Fine for short, simple sequences.

```mermaid
sequenceDiagram
    participant O as Order orchestrator
    participant P as Payment service
    participant S as Stock service
    participant D as Delivery service
    O->>P: Take payment
    P-->>O: Payment taken
    O->>S: Reserve stock
    S-->>O: Out of stock
    O->>P: Refund payment (compensation)
    P-->>O: Refunded
    Note over D: Delivery is never called
```

**Outbox.** A service that saves an order and then publishes "order placed" can crash between the two. The outbox pattern writes the event to an outbox table in the *same* database transaction as the order. A separate process reads the table and publishes. The event is delivered at least once, so consumers must be idempotent.

Circuit breakers and bulkheads are covered with retries and timeouts in [integration](integration.md) and [reliability](reliability.md).

## Boundaries: domain-driven design and Conway's law

Choosing a style is the easy part. Deciding where the boundaries go is the hard part, and two ideas do most of the work.

### Domain-driven design, the parts an architect needs

- **Ubiquitous language.** Use the business's own words, precisely, in conversation, documents and code. When the warehouse says "shipment" and the code says "delivery order", bugs live in the translation.
- **Bounded context.** A boundary within which a term has exactly one meaning. "Customer" means a billing account to finance, a set of delivery addresses to logistics and a lead to sales. Do not build one giant Customer model to satisfy all three. Give each context its own, and translate at the edges. **Bounded contexts are the best available guide to module and service boundaries.**
- **Context mapping.** A diagram of the contexts and the relationships between them: who is upstream, who conforms to whose model, where an anti-corruption layer is needed. It doubles as a map of team dependencies.

A practical way to find contexts is an event-storming workshop: put domain experts in a room, have them write every business event on sticky notes in time order, and look for where the language changes and where handoffs occur. Those seams are your candidate boundaries.

A good boundary shows **high cohesion** inside (things that change together live together) and **low coupling** across (a typical change touches one module). Test a proposed split by listing the last ten real change requests and counting how many would have crossed a boundary. If most would, the boundary is wrong.

### Conway's law

Organizations produce designs that mirror their communication structure. Three teams will build a three-part system, whatever the diagram says. This is an observation you can use:

- Do not design an architecture the organization cannot staff. Twenty microservices and one team means one team context-switching twenty ways.
- If you want a particular architecture, shape the teams to match (the "inverse Conway manoeuvre"). The *Team Topologies* model is a useful vocabulary: stream-aligned teams own a slice of the business end to end, supported by a platform team that provides self-service infrastructure.
- A sensible sizing check: a team of five to nine people can properly own a small number of services. If the ratio of services to engineers approaches one to one, you have too many services.

## Monolith first?

For a new product, usually yes. Start with a modular monolith, keep the modules honest, and extract a service when a specific pressure justifies it. The reasons are practical: early on, you do not know the domain well enough to draw service boundaries that will last, and moving a boundary inside a monolith is a refactor, while moving one between services is a migration.

Extract a service when one of these is demonstrably true, not merely anticipated:

- A module needs to scale very differently from the rest.
- A module needs a different release cadence, and coordinated releases are slowing teams down.
- A module has distinct compliance or security requirements that are cheaper to isolate.
- A team is large enough to own it fully and is being blocked by the shared codebase.
- A module needs a different technology for a good reason.

!!! example "Worked example: choosing a style for Tidewater Freight (illustrative)"
    Tidewater Freight sells booking and tracking software to regional shipping agents. It has 22 engineers in three teams, a seven-year-old layered monolith on a single relational database, and releases every two weeks with a manual regression cycle. Pain points: releases are slow and risky; the tracking feature takes ten times the traffic of anything else and slows the whole application at peak; a new carrier-integration team keeps colliding with the bookings team in the same code. The new CTO proposes "moving to microservices" over the next year.

    **Frame.** Which architecture style should Tidewater move toward over the next 12 months to reduce release risk and remove the tracking bottleneck, with 22 engineers and no dedicated platform team?

    **Ranked drivers.** (1) Safer, faster releases. (2) Tracking scales independently. (3) Teams stop blocking each other. (4) No drop in feature delivery for more than one quarter. Constraint: no budget for a platform team this year.

    **Options.** (A) Stay as is and improve test automation. (B) Modular monolith, plus extraction of tracking as one service. (C) Full microservices, about 15 services.

    | Driver | A: improve the monolith | B: modular monolith plus tracking service | C: microservices |
    | --- | --- | --- | --- |
    | Release safety | Better with automation; still all-or-nothing | Better: automation, plus tracking deploys alone | Best in theory; requires 15 pipelines and mature operations the company lacks |
    | Tracking scales alone | No | Yes | Yes |
    | Team independence | Little change | Good: module ownership per team | Best, if boundaries are right |
    | Delivery impact | Smallest | Moderate, spread over the year | Severe: most of a year on plumbing |
    | Fits the constraint | Yes | Yes | No: needs platform capability |

    **Assumption to test.** That tracking can be separated cleanly. A one-week spike shows that tracking reads four tables written by bookings. The plan becomes: bookings publishes change events through an outbox; tracking keeps its own read-optimized store. This is CQRS in its practical form.

    **Decision.** Option B. Quarter 1: automate regression tests and enforce module boundaries inside the monolith with dependency checks. Quarters 2 and 3: extract tracking behind a routing layer, strangler-style. Quarter 4: review whether carrier integrations is the next candidate.

    **Review trigger.** Revisit further extraction when engineering passes 40 people or when a second module shows a scaling profile unlike the rest.

    **What you say to the CTO.** "We get the two things microservices would give us that we actually need this year, independent scaling for tracking and teams out of each other's way, without taking on fifteen services with no platform team. Every step moves us toward services if we later need more."

## Evolving an architecture

Architectures are grown, not installed. A few practices keep growth under control:

- **Move one step at a time.** Layered monolith to modular monolith to a few services is a path where each stage is stable and useful. Jumping two stages rarely works.
- **Find the seams first.** Before extracting anything, separate it inside the existing codebase: its own module, its own tables, an explicit interface. If you cannot separate it in-process, you will not manage it across a network.
- **Split the data last and carefully.** Shared tables are the strongest coupling there is. Give each module ownership of its tables, replace cross-module joins with interface calls or replicated read copies, and only then move the data.
- **Automate architectural rules.** Checks that run in the build ("module A may not import module B", "no service calls another's database", "p99 stays under 300 ms") are sometimes called fitness functions. Rules that live only in a document erode.
- **Record each step.** Every stage is a decision with a context and a review trigger. Write the ADR, as described in [decision making](../mindset/decision-making.md).

## Common mistakes

- **Choosing a style by reputation.** "Large streaming and retail companies do it" describes their problems and their thousands of engineers, not yours.
- **Building a distributed monolith.** Services that share a database, must deploy together, or call each other synchronously in long chains.
- **Drawing boundaries by technical layer or by noun** ("the user service", "the data service") instead of by business capability.
- **Sharing a database between services** and calling the result microservices.
- **Using events for everything,** including flows where the user is waiting for an answer.
- **Adopting event sourcing or heavy CQRS for an ordinary application** because it is intellectually appealing.
- **Starting a strangler migration without agreeing how it ends.**
- **Ignoring Conway's law.** The architecture diagram and the organization chart will converge. Decide which one changes.

## Check yourself

??? question "A startup with six engineers and no customers yet wants to begin with microservices 'so we don't have to rewrite later'. What do you advise?"
    A modular monolith. They do not yet know their domain boundaries, and the boundaries they guess now will be wrong. In a monolith a wrong boundary is a refactor; across services it is a migration. Six engineers cannot operate many services well. Keep modules cleanly separated, with each owning its data, so extraction later is cheap. Offer the extraction triggers so "later" has a definition.

??? question "What is a distributed monolith and how would you recognize one?"
    A system split into services that are still tightly coupled. Signs: services must be released together; a single feature routinely changes several services; services read each other's tables; one service going down takes the others with it; long synchronous call chains. It has the operational cost of microservices and the change-coupling of a monolith.

??? question "When would you pick saga orchestration over choreography?"
    When the workflow has more than a few steps, involves money or compensation logic, or when the business needs to see where an instance of the process stands. Orchestration puts the flow and its error handling in one place. Choreography suits short sequences where services are owned by different teams and loose coupling matters more than visibility.

??? question "A service writes to its database and then publishes an event. What can go wrong, and what is the standard fix?"
    It can crash, or the broker can be unavailable, after the database commit and before the publish. The data changes and the event is never sent, so downstream systems silently diverge. The transactional outbox fixes this: write the event to an outbox table in the same transaction, and have a relay publish it. Delivery becomes at-least-once, so consumers must be idempotent.

??? question "Finance, logistics and sales each mean something different by 'customer'. What does that tell you about the design?"
    That these are three bounded contexts. Each should have its own model of customer containing what it needs, with a shared identifier and explicit translation at the boundaries. Forcing one universal Customer model couples the three areas, so every change needs agreement from all of them.

??? question "Your team proposes heavy CQRS with separate read and write stores for an internal admin application with 200 users. How do you respond?"
    Ask which problem it solves. At 200 users there is no divergence between read and write load, and the cost is two models, synchronization and eventual consistency. If the real need is a few slow reports, a read replica or some well-chosen indexes answers it. Keep the pattern for where reads and writes really differ in shape or scale.

## Practice

Take a system you know well and produce a one-page architecture assessment:

1. Name its current style honestly (including "big ball of mud" if that is the truth).
2. List its bounded contexts. For each, write the two or three terms that mean something specific there.
3. Look at the last ten significant changes. How many touched more than one context? What does that say about the boundaries?
4. Draw the team structure beside the system structure. Where do they disagree?
5. Identify the single extraction or boundary change that would relieve the most pain, state which pattern you would use, and write the review trigger for the step after that.

## Go deeper

- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*. The catalogue of styles with ratings for each quality attribute.
- Sam Newman, *Building Microservices* and *Monolith to Microservices*. The second is the practical guide to strangler migrations and splitting data.
- Eric Evans, *Domain-Driven Design*, or Vaughn Vernon, *Domain-Driven Design Distilled* for a shorter route to bounded contexts and context mapping.
- Matthew Skelton and Manuel Pais, *Team Topologies*. Conway's law turned into organizational design.
- Chris Richardson, *Microservices Patterns*. Sagas, outbox, CQRS and API gateway in implementation detail.
- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns*. The reference for messaging-based designs.
- Martin Fowler's articles "MonolithFirst", "StranglerFigApplication" and "What do you mean by Event-Driven?".

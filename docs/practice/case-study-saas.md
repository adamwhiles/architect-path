# Case study: designing a SaaS product

<p class="ap-meta">Practice · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Take a greenfield product from a founder's pitch to an architecture with numbers behind it.
    - Choose a tenancy model (silo, pool or bridge) and defend the choice.
    - Argue for the simplest architecture that meets today's needs, and name the triggers for changing it.
    - Work out cost per tenant and find the cost drivers that are not infrastructure.
    - Lay out an evolution roadmap so that "we will scale later" is a plan and not a hope.

## How to read this chapter

A migration is constrained by what exists. A new product has the opposite problem: everything is possible, so the risk is building for an imagined future. This case study follows one design across three stages of growth. The company, people and all figures are fictional and illustrative. As in the [migration case study](case-study-migration.md), stop at each decision and ask what you would have done.

## The brief

Crewline is a startup building scheduling software for field-service businesses: heating, plumbing and electrical contractors. Dispatchers plan the day on a schedule board, and technicians use a mobile app to see jobs, navigate, capture photos and get a customer signature. You are engaged as the architect for three months. The chief executive, Maya Okafor, sets the scene:

> "We have 20 paying customers on a prototype and investors who want to see 2,000 within three years. We need an architecture that scales. Daniel thinks microservices on Kubernetes. Can you design it properly?"

Daniel Reyes is the chief technology officer and leads a team of five engineers.

## Discovery

<div class="ap-dialogue" markdown>

**You:** When you picture 2,000 customers, what does a typical one look like?

**Maya:** Twenty to thirty technicians and a few office staff. Some are five people. But we are talking to a national facilities company with 400 engineers, and they would be worth as much as sixteen normal customers.

**You:** What has that prospect asked for that the others have not?

**Maya:** Single sign-on with their corporate directory. A security questionnaire with 180 questions. And they asked whether their data is "separate" from other customers'.

**You:** Did they say what separate means to them?

**Maya:** No. I said yes.

</div>

That last answer is now a requirement you have to define before someone else does.

<div class="ap-dialogue" markdown>

**You:** Daniel, how is the prototype built?

**Daniel:** One server, one database, a schema per customer. It was quick. Adding a column means running the migration twenty times, but it's scripted.

**You:** What breaks first if you sign fifty customers next quarter?

**Daniel:** Honestly, deployments. And the big board query. A customer with 60 technicians sees the schedule board take four seconds.

**You:** How many people would be on call for a Kubernetes platform?

**Daniel:** ...All five of us. Which is also everyone writing features.

</div>

## Requirements, with numbers

You size the system at the three-year target, then at today's scale, so that you can see the gap you are designing across. The estimating method is in [system design fundamentals](../fundamentals/system-design.md).

**At 2,000 tenants (stage three).**

| Quantity | Working | Result |
| --- | --- | --- |
| Technicians | 2,000 tenants × 25 | 50,000 |
| Office users | 2,000 × 5 | 10,000 |
| Jobs | 50,000 technicians × 5 a day | 250,000 a day |
| API requests | 60,000 users × 200 a day = 12 million; over a 10-hour day (36,000 s) | About 330 per second average; design for 1,000 at peak |
| Location updates | One every 30 s for 8 hours = 960 per technician; × 50,000 | 48 million a day; about 1,700 per second in working hours |
| Core data growth | 250,000 jobs × 250 working days × about 4 KB | About 250 GB a year |
| Photo storage growth | 2 photos × 500 KB per job = 1 MB; × 250,000 jobs × 250 days | About 62 TB a year |
| Location data | 48 million × 100 bytes | About 4.8 GB a working day; roughly 300 GB at 90-day retention (about 62 working days) |

**At 20 tenants (today).** 500 technicians, 2,500 jobs a day, about 17 location updates per second. One modest database server handles this with room to spare.

Three conclusions come straight from the arithmetic. The relational data is small: a few hundred gigabytes a year fits comfortably in one well-run database for a long time. Photos are large but simple, and belong in object storage. Location updates are the only high-volume stream, they are write-heavy and disposable, and they are the first thing that will need to be separated.

**Quality attributes, ranked with the founders.**

| Rank | Attribute | Target |
| --- | --- | --- |
| 1 | Tenant isolation | No request can read or write another tenant's data; proven by automated tests on every build |
| 2 | Speed of delivery | Five engineers ship daily; a new feature reaches all tenants in one deployment |
| 3 | Availability | 99.9 percent monthly for the API and schedule board (about 43 minutes of error budget in 30 days) |
| 4 | Performance | Schedule board loads in under 400 ms at the 95th percentile for a 100-technician tenant |
| 5 | Mobile resilience | The app works without signal and synchronizes without losing or duplicating work |
| 6 | Recoverability | RPO 5 minutes; RTO 4 hours now, 1 hour by stage three |
| 7 | Cost | Infrastructure and third-party services under 12 percent of revenue at scale |

**Constraints.** Five engineers. Eighteen months of funding. SOC 2 Type II needed within about eighteen months to close enterprise deals. The 20 existing customers must be migrated without downtime during working hours.

## Decision 1: the tenancy model

This is the most expensive decision to reverse in any SaaS product, so it gets the full process from [decision making and trade-offs](../mindset/decision-making.md).

| | Silo | Bridge | Pool |
| --- | --- | --- | --- |
| What it means | Each tenant has its own database, possibly its own whole stack | Shared application; a database or schema per tenant | Shared application and shared tables; every row carries a tenant ID |
| Isolation | Strongest; easy to explain to a customer | Strong at the data layer | Logical; depends on correct enforcement |
| Noisy neighbours | None | Limited to shared compute | Possible; needs rate limits and query discipline |
| Cost per tenant | Highest; a fixed floor per tenant | Medium | Lowest; small tenants cost almost nothing |
| Operations at 2,000 tenants | 2,000 databases to patch, back up and migrate | 2,000 schemas; every migration runs 2,000 times; connection pooling strained | One schema, one migration |
| Onboarding | Provision infrastructure; minutes to hours | Create a schema; seconds to minutes | Insert a row; instant |
| Per-tenant restore and deletion | Simple | Simple | Harder; needs tooling |

Against the ranked drivers: pool wins clearly on delivery speed and cost, and loses on isolation unless isolation is engineered and proven. The prototype's schema-per-tenant approach is the bridge model, and Daniel has already described how it hurts at 20 tenants.

**The decision** is pool by default, with isolation enforced in the database rather than left to application code, and a design that allows individual large tenants to be placed on a dedicated database later. A tenant catalog maps each tenant to its database from day one, even while every entry points to the same place. That one indirection turns a one-way door into a two-way door.

**What "separate" will mean to the enterprise prospect:** logically isolated by database-enforced policy, tested on every release, with a dedicated database available on the enterprise plan. You write that sentence for Maya so that sales and engineering say the same thing.

!!! quote "ADR-001: Pooled multi-tenancy with database-enforced isolation"
    **Status:** Accepted. **Deciders:** CTO, CEO, architect.

    **Context.** Target of 2,000 tenants, most with fewer than 30 users. Five engineers. Tenant isolation is the top-ranked quality attribute. An enterprise prospect has asked for data separation. The prototype uses a schema per tenant and migrations are already slow.

    **Decision.** All tenants share one application and one database schema. Every table carries a tenant ID. Row-level security policies in the database restrict every query to the current tenant. A tenant catalog records which database serves each tenant.

    **Options considered.** Silo (operational cost and per-tenant floor incompatible with small customers and team size). Bridge (migration and connection overhead grows linearly with tenants).

    **Consequences.** Positive: one deployment and one migration serve everyone; marginal cost of a small tenant is near zero. Negative: a policy mistake could expose data across tenants, so isolation tests are mandatory in the pipeline; noisy-neighbour controls are required; per-tenant restore needs tooling.

    **Review triggers.** A customer contractually requires physical separation; a single tenant exceeds 10 percent of database load; a data-residency requirement in a new jurisdiction.

## Decision 2: architecture style

Daniel's instinct was microservices on Kubernetes. The comparison, in terms of the styles described in [architecture styles and patterns](../fundamentals/architecture-patterns.md):

| Driver | Microservices on Kubernetes | Modular monolith on a managed container service |
| --- | --- | --- |
| Delivery speed with five engineers | Slow at first; platform work competes with features | Fast; one codebase, one pipeline |
| Operational load | A cluster plus a dozen services, on five people | One service and one worker |
| Scaling to 1,000 requests per second | Yes | Yes; stateless instances behind a load balancer |
| Independent scaling of hot paths | Yes | Not initially; extract when a hot path proves itself |
| Fault isolation | Better | Weaker; mitigated by a separate worker process |
| Cost of being wrong | High; hard to merge services back | Low, if module boundaries are clean |

The load does not require distribution, and the team cannot afford it. **The decision is a modular monolith:** one deployable application with strict internal modules (tenants and identity, customers, jobs, scheduling, notifications, billing, integrations), each owning its tables and exposing an internal interface, plus a separate worker process for background work. Module boundaries are checked in the build so that they stay real. When a module needs to become a service, the seam already exists.

This agrees with what Daniel values, scalability, and offers a cheaper route to it. That framing matters: he has to lead the team that builds this.

## Stage one architecture

```mermaid
flowchart TB
    web["Dispatcher web app"]
    mob["Technician mobile app"]
    idp["Managed identity service"]
    lb["CDN and load balancer"]
    app["Application<br/>(modular monolith, 2+ instances)"]
    q["Managed queue"]
    wrk["Worker process"]
    db[("Managed PostgreSQL<br/>primary and standby")]
    obj["Object storage<br/>(photos, documents)"]
    ext["Third parties:<br/>SMS, maps, accounting"]
    web --> lb
    mob --> lb
    web -. "Sign in" .-> idp
    mob -. "Sign in" .-> idp
    lb --> app
    app --> db
    app --> q --> wrk
    wrk --> db
    wrk --> ext
    mob -- "Direct upload, signed URL" --> obj
```

Compute runs on a serverless container service across two zones, for the reasons worked through in the compute example in [decision making and trade-offs](../mindset/decision-making.md).

### Data design

- **One PostgreSQL database** on a managed service with a standby in a second zone and point-in-time recovery, which meets the five-minute RPO.
- **Tenant ID on every table,** as the leading column of primary keys and indexes, so each tenant's rows are stored and found together.
- **Row-level security** enforced by the database. The application sets the tenant for each transaction from the verified token, and connects as a role that cannot bypass policies.

```sql
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON jobs
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

- **Isolation tests in the pipeline:** for every API endpoint, an automated test authenticates as tenant A and attempts to read and modify tenant B's records. A single success fails the build.
- **Photos** go straight from the phone to object storage using short-lived signed URLs, under a per-tenant prefix. They never pass through the application servers.
- **Location updates** start in a table partitioned by day, so retention is a matter of dropping old partitions. This is good to a few hundred writes per second and is the first thing to be moved out.
- **Tenant lifecycle:** export and deletion of one tenant's data are built as tools early, because the first customer to leave will ask, and so will the SOC 2 auditor.

The wider trade-offs are in [data architecture](../fundamentals/data.md).

### Identity and enterprise single sign-on

Authentication is bought, not built: a managed identity service with each tenant modelled as an organization. Tokens carry the user, the tenant and the role (administrator, dispatcher, technician). Enterprise single sign-on over SAML or OpenID Connect is a configuration per tenant and is sold as a plan feature. Automated user provisioning follows when an enterprise customer needs it. Crewline staff access to tenant data goes through a time-limited, audited support role that the tenant can see in their own audit log.

### APIs, integration and the mobile app

- A versioned REST API serves the web and mobile clients and, later, customers' own integrations.
- **Idempotency keys** on every write from the mobile app. Phones retry on poor connections; the server must treat a repeated request as the same request. See [integration, APIs and messaging](../fundamentals/integration.md).
- **Offline first.** The app queues changes locally and synchronizes when it can. Conflicts on job status resolve to the latest technician action; conflicts on schedule changes are shown to the dispatcher rather than silently merged.
- **Per-tenant rate limits** at the edge, so one tenant's faulty integration cannot degrade the service for the others.
- **Outbound webhooks** are signed, delivered from the queue with retries and backoff, and parked in a dead-letter queue after repeated failure.
- **Accounting integrations** sit behind one internal interface with an adapter per package, so adding a package does not touch the jobs module.

### Asynchronous work

Anything slow or dependent on a third party leaves the request path: notifications, route optimization (up to a minute of computation), report generation, bulk imports and webhook delivery. Events are written to an outbox table in the same transaction as the business change and published from there, so a job cannot be saved without its notification being queued. Workers apply a per-tenant concurrency cap so that one tenant's 50,000-row import does not delay everyone else's appointment reminders.

### Observability and objectives

Every log line, metric and trace carries the tenant ID. Without that, "it is slow for one customer" is unanswerable.

| Service level indicator | Objective |
| --- | --- |
| Successful API requests (non-5xx) | 99.9% over 30 days |
| Schedule board load time | 95% under 400 ms |
| Mobile sync success | 99.5% of sync attempts |
| Notification delivery delay | 99% queued-to-sent within 60 s |

Error budgets and how to use them are in [reliability and disaster recovery](../fundamentals/reliability.md).

### Security and the path to SOC 2

SOC 2 Type I attests that controls are designed appropriately at a point in time. Type II attests that they operated effectively over a period, commonly several months. The cheapest way to pass is to make the controls ordinary engineering practice from the first day, so the audit observes what already happens:

- Staff access through single sign-on with multi-factor authentication; least privilege; quarterly access reviews.
- All infrastructure defined as code; every change through a reviewed pull request, which is the change-management evidence.
- Encryption in transit and at rest; secrets in a managed secret store.
- Centralized, tamper-resistant audit logs.
- Dependency and image vulnerability scanning in the pipeline.
- Backups restored on a schedule, with the result recorded.
- A written incident process that has been exercised.

The plan is Type I at around month nine and Type II observation running from then.

### Delivery pipeline

Trunk-based development with short-lived branches. On every merge: unit and module-boundary tests, the tenant isolation suite, a build of the container image, deployment to staging, and a rolling deployment to production behind health checks. Database changes follow the expand-then-contract pattern so that old and new application versions can run side by side. Feature flags are per tenant, which lets a feature be tried with three friendly customers before everyone gets it. More in [operations, observability and delivery](../fundamentals/operations.md).

## Unit economics

Pricing is 30 per technician per month, so an average tenant with 25 technicians pays 750 a month.

**Stage one, 20 tenants (monthly, illustrative).**

| Item | Cost |
| --- | --- |
| Compute | 500 |
| Database with standby | 600 |
| Identity service | 300 |
| Observability | 400 |
| Queue, storage, CDN, SMS, maps | 600 |
| **Total** | **2,400** |

That is 120 per tenant against 750 of revenue: 16 percent. It looks poor and does not matter. Most of it is a fixed floor (a highly available database costs the same for 20 tenants as for 200) and it falls quickly with growth. Optimizing it now would be wasted effort.

**Stage three, 2,000 tenants (monthly, illustrative).**

| Item | Cost |
| --- | --- |
| Compute | 12,000 |
| Databases, including replicas and dedicated enterprise instances | 9,000 |
| Object storage, CDN and data transfer | 4,500 |
| Observability | 6,000 |
| Identity service | 4,000 |
| Maps and routing API | 14,000 |
| Queue, cache, security tooling, build | 2,500 |
| **Infrastructure and platform subtotal** | **52,000** |
| SMS notifications | 88,000 |
| **Total** | **140,000** |

The SMS line: 250,000 jobs a day × 2 messages × 0.008 per message = 4,000 a day; × 22 working days = 88,000 a month.

Revenue is 2,000 × 750 = 1,500,000 a month. Total cost per tenant is 140,000 / 2,000 = 70, or 9.3 percent of revenue, inside the 12 percent target. Without SMS it is 26 per tenant, about 3.5 percent.

!!! note "What the arithmetic revealed"
    The largest cost in the system is not compute, storage or the database. It is text messages, followed by a maps API. Neither appears on an architecture diagram. Three decisions follow: appointment reminders default to push notification and email, with SMS as a metered add-on; route calculations are cached and batched; and every third-party call is tagged with the tenant ID so that cost per tenant can be reported. Finding this in a spreadsheet in month two is considerably cheaper than finding it on an invoice in year two. The method is in [cost and FinOps](../fundamentals/cost.md).

## Evolution roadmap

The architecture changes when a measured trigger fires, not when it feels dated.

| | Stage one: 20 to 200 tenants | Stage two: 200 to 800 | Stage three: 800 to 2,000 |
| --- | --- | --- | --- |
| Application | Modular monolith and worker | Same, autoscaled; location ingestion extracted | Scheduling optimizer and notifications extracted as services |
| Data | One PostgreSQL primary and standby | Read replica for reports; cache for the schedule board; location data to a stream and a time-series store | Dedicated databases for enterprise tenants through the catalog; analytics in a warehouse |
| Reliability | Two zones; RTO 4 hours | On-call rota; game days; RTO 2 hours | Warm standby in a second region; RTO 1 hour |
| Security | Controls in place; SOC 2 Type I | SOC 2 Type II; enterprise single sign-on | User provisioning; customer-managed keys if demanded |
| Team | 5 engineers, one team | 10 to 12, two teams | 25 or more, teams aligned to modules and services |
| Trigger to move on | Location writes above 300 per second sustained; reports slowing the board | A module's deployment cadence or scaling needs diverge from the rest; an enterprise contract requires separation | Tenants in a region with residency rules; a single database approaching its vertical limit |

```mermaid
flowchart TB
    clients["Web and mobile clients"]
    gw["Edge and API gateway<br/>(per-tenant rate limits)"]
    core["Core application<br/>(modular monolith, autoscaled)"]
    loc["Location ingestion service"]
    stream["Event stream"]
    ts[("Time-series store")]
    bus["Queue and event bus"]
    opt["Scheduling optimizer service"]
    notif["Notification service"]
    pooled[("Pooled PostgreSQL<br/>primary and read replicas")]
    ded[("Dedicated databases<br/>(enterprise tenants)")]
    obj["Object storage"]
    dwh["Analytics warehouse"]
    dr["Second region<br/>(warm standby)"]
    clients --> gw
    gw --> core
    gw --> loc --> stream --> ts
    core --> pooled
    core --> ded
    core --> bus
    bus --> opt
    bus --> notif
    clients --> obj
    pooled --> dwh
    pooled -. "Replication" .-> dr
```

Notice what did not change across three stages: the tenancy model, the core data model, the identity approach and the API contract. Those were the one-way doors, and they were chosen once. Everything that did change was extracted along a seam that existed from the start.

!!! quote "ADR-002: Start as a modular monolith; extract services on measured triggers"
    **Status:** Accepted.

    **Context.** Peak load at the three-year target is about 1,000 requests per second, within reach of a horizontally scaled stateless application. The team is five engineers with no platform specialists. Delivery speed is ranked second.

    **Decision.** We will build one deployable application with enforced module boundaries and a separate worker process, on a managed container service. A module is extracted into a service only when a documented trigger fires.

    **Options considered.** Microservices on Kubernetes from the start (operational load and coordination cost too high for the team; no current requirement needs it).

    **Consequences.** Positive: one pipeline, simple local development, fast delivery. Negative: all modules scale and deploy together; a severe fault in one module can affect all; discipline is needed to keep boundaries clean.

    **Review triggers.** As listed in the roadmap: location write rate, divergent scaling or deployment needs, team size above about twelve.

## Risks

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| Cross-tenant data exposure through a policy or code error | Low | Severe | Database-enforced policies; isolation test suite on every build; external penetration test before the enterprise launch |
| Noisy neighbour degrades the service for all | Medium | High | Per-tenant rate limits and worker caps; tenant-tagged telemetry; ability to move a tenant to a dedicated database |
| Module boundaries erode and extraction becomes a rewrite | Medium | Medium | Boundary checks in the build; each module owns its tables |
| Third-party costs grow faster than revenue | Medium | High | Metered SMS; caching; cost per tenant reported monthly |
| Migrating the 20 pilot tenants loses data or causes downtime | Medium | High | Migrate one friendly tenant first; dual-run and compare; move the rest out of hours in batches |
| SOC 2 slips and delays enterprise revenue | Medium | High | Controls from day one; evidence collected automatically; auditor engaged early |

## What would you have done differently?

- The enterprise prospect wanted "separate" data and got logical isolation with an upgrade path. Would you have built the dedicated-database option before signing them? What would it have cost the other 1,999 customers in delayed features?
- Location data started in the main database. Would you have separated it from the beginning, knowing it would have to move?
- If Crewline had fifty engineers on day one instead of five, which decisions change and which stay the same?

## Check yourself

??? question "Why did the schema-per-tenant prototype not simply carry forward?"
    It is the bridge model, and its operational cost grows linearly with tenants: every schema change runs once per tenant, connection pooling becomes strained, and the database catalog swells. It was already slowing deployments at 20 tenants. At 2,000 it would consume the team. Pooling removes that per-tenant overhead; the price is that isolation must be enforced by policy and proven by tests.

??? question "The tenant catalog points every tenant at the same database in stage one. Why build it at all?"
    Because it makes the tenancy decision reversible for individual tenants. With the indirection in place from the start, moving a large or sensitive tenant to a dedicated database later is a data move and a catalog update. Without it, tenant placement is assumed throughout the code and the change becomes a re-architecture. It is a small cost paid early to keep a door open.

??? question "What is the evidence that a modular monolith is sufficient at the three-year target?"
    The capacity estimate. Peak API load of about 1,000 requests per second is well within what a stateless application scaled horizontally can serve, and the relational data grows by only a few hundred gigabytes a year. The one stream that does not fit, location updates at around 1,700 per second, is identified in advance and has a planned extraction with a trigger.

??? question "Stage-one cost per tenant was 16 percent of revenue, above the 12 percent target. Why was that acceptable?"
    Because most of the cost at that scale is a fixed floor that does not grow with tenants: the highly available database, the baseline compute, the tooling. Spread across 200 tenants the same floor is under 2 percent. The target applies at scale. Spending engineering time to shave a 2,400 bill would cost far more than it saves.

??? question "Where should tenant isolation be enforced, and why not only in application code?"
    In the database, through row-level security driven by the verified tenant in the token, with the application connecting as a role that cannot bypass it. Application-level filtering relies on every query written by every developer including the tenant condition, forever. One omission is a breach. Database enforcement makes the safe behaviour the default, and the automated cross-tenant tests confirm it stays that way.

??? question "What turned SMS from an invisible cost into a product decision?"
    Doing the unit arithmetic at target scale before building: jobs per day, messages per job, price per message. That exposed a line larger than all infrastructure combined. Because it was found during design, the response could be a pricing and product choice (push by default, SMS as a metered add-on) instead of an emergency after the invoices arrived.

## Practice

Design the tenancy and cost model for a multi-tenant product of your choosing: a booking system, a learning platform, an invoicing tool.

1. Write the capacity estimate at 10 tenants and at 1,000, showing your working.
2. Compare silo, bridge and pool against three ranked drivers and write the ADR.
3. Build the monthly cost table at both scales, including at least two third-party services, and compute cost per tenant as a percentage of revenue.
4. Name the first component you expect to extract, the metric that would trigger it, and the seam you would build now to make it cheap.

## Go deeper

- Tod Golding, *Building Multi-Tenant SaaS Architectures*. A thorough treatment of tenancy models, isolation and tenant-aware operations.
- The SaaS guidance within each provider's well-architected material and architecture centre, particularly the sections on tenant isolation and noisy neighbours.
- Sam Newman, *Monolith to Microservices*. How and when to extract services, and the patterns for doing it incrementally.
- Martin Kleppmann, *Designing Data-Intensive Applications*. Partitioning, replication and stream processing, for when the triggers fire.
- Betsy Beyer and others (editors), *Site Reliability Engineering*. Service level objectives and error budgets.
- The AICPA Trust Services Criteria, which define what a SOC 2 examination assesses.

# Reliability and disaster recovery

<p class="ap-meta">Fundamentals · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Turn "it must always be up" into a measurable objective with an error budget, and do the arithmetic in your head.
    - Name the failure domains of a design and say what happens when each one fails.
    - Elicit a recovery time objective (RTO) and recovery point objective (RPO) from a business that has never heard the terms.
    - Choose a disaster recovery strategy from the four-step ladder and justify its cost.
    - Run a failure mode analysis on a design before anyone builds it.

## Why this matters

Every system you design will fail. Disks die, zones go dark, certificates expire, someone deploys on a Friday, a dependency you do not control slows to a crawl. The question a reviewer will ask you is never "can this fail?" but "what happens when it does, how do we know, and how long until it is back?"

Reliability is also where vague requirements do the most damage. "High availability" means a load balancer to one person and two continents to another, and the cost difference is a factor of ten. Your job is to replace the adjective with a number the business has agreed to pay for, then design to that number and no further.

This chapter gives you the vocabulary, the arithmetic and a design exercise you can run on any architecture. It builds on [system design fundamentals](system-design.md) and pairs with [operations, observability and delivery](operations.md).

## Four words people mix up

| Term | What it means | Typical measure |
| --- | --- | --- |
| **Availability** | The proportion of time (or requests) the system does its job | 99.9 percent of requests succeed |
| **Reliability** | The system does the right thing consistently over time, including correctness | Failure rate, mean time between failures |
| **Resilience** | The system keeps working, perhaps degraded, when parts of it fail, and recovers | Time to recover, behaviour under fault injection |
| **Durability** | Data that was stored is not lost | Probability of losing an object in a year |

They are independent. A storage service can be extremely durable and still unavailable for an hour: your data is safe, you just cannot reach it. A system can be available and unreliable: it answers every request, some of them wrongly. And durability says nothing about deletion; storage that never loses an object will faithfully keep the fact that you overwrote it. That is why backups exist.

## SLI, SLO, SLA and the error budget

- A **service level indicator (SLI)** is a measurement of something users care about: the proportion of requests that succeed, the proportion served in under 300 ms.
- A **service level objective (SLO)** is the target for that indicator over a window: 99.9 percent of requests succeed over 30 days.
- A **service level agreement (SLA)** is a contract with consequences, usually service credits. Set the SLA looser than the SLO so you have a margin before money changes hands.
- The **error budget** is what the SLO leaves over: 100 percent minus the objective. It is the amount of unreliability you are allowed to spend on releases, experiments and bad luck.

Learn the table. You will be asked for these figures in meetings.

| Objective | Allowed downtime per 30 days | Allowed downtime per year |
| --- | --- | --- |
| 99% | 7.2 hours | 3.65 days |
| 99.5% | 3.6 hours | 1.83 days |
| 99.9% | 43.2 minutes | 8.76 hours |
| 99.95% | 21.6 minutes | 4.38 hours |
| 99.99% | 4.3 minutes | 52.6 minutes |
| 99.999% | 26 seconds | 5.3 minutes |

The arithmetic: 30 days is 43,200 minutes, and 0.1 percent of that is 43.2 minutes. For request-based SLIs it is the same idea: at 10 million requests a month and 99.9 percent, 10,000 requests may fail.

Two things follow. Each extra nine cuts the budget by a factor of ten and typically costs several times more to achieve. And at 99.99 percent the budget is under five minutes a month, which is less time than it takes a human to be paged, wake up and log in. Four nines therefore means automated detection and automated recovery; nothing else fits in the budget.

### Setting an SLO with the business

1. **Pick the user journey**, not the server. "Customers can complete checkout" beats "the API is up."
2. **Choose one or two SLIs** for it, usually success rate and latency, measured as close to the user as you can.
3. **Look at history.** If the system has delivered 99.7 percent for a year and nobody complained, 99.99 percent is not a requirement, it is a wish.
4. **Ask what a breach costs** and what the next nine costs. Show both.
5. **Agree what happens when the budget is spent**: typically, feature releases pause and reliability work takes priority until the window recovers. Without this consequence the SLO is decoration.

!!! tip "A sentence to practise"
    "Three nines allows about 43 minutes of failure a month. Four nines allows about four. The second costs roughly this much more. Which one does this journey need?"

## The arithmetic of dependencies

Components in series multiply. If your service needs five dependencies to answer a request and each offers 99.9 percent, the best you can do is 0.999 to the fifth power: about 99.5 percent. Include your own 99.9 percent and you are at about 99.4 percent, or roughly 4.3 hours of failure in 30 days. You cannot promise more than your critical dependencies deliver.

Components in parallel help. Two independent instances at 99 percent each fail together 0.01 × 0.01 of the time, giving 99.99 percent. The important word is *independent*. Two instances on the same host, in the same zone, running the same bad release, or sharing one database are not independent, and the multiplication does not apply.

There are three ways to improve the series figure: remove dependencies from the critical path (make the call asynchronous), make them optional (degrade gracefully when they fail), or add redundancy behind them.

## Failure domains and failure modes

A failure domain is a group of things that fail together. Good designs know their failure domains and spread across them.

```mermaid
flowchart TB
    R["Region"] --> Z1["Zone A"]
    R --> Z2["Zone B"]
    Z1 --> H1["Hosts and instances"]
    Z2 --> H2["Hosts and instances"]
    R --> S["Shared regional services: control plane, DNS, identity"]
    D["Your deployment pipeline"] -. "can break everything at once" .-> R
```

| Domain | Example failure | Usual defence |
| --- | --- | --- |
| Instance or host | Process crash, hardware fault | Several instances, health checks, automatic replacement |
| Zone | Power or network loss in one data centre | Spread across two or three zones with spare capacity |
| Region | Regional service disruption, natural disaster | Disaster recovery in a second region |
| Dependency | A third-party API or internal service slows or fails | Timeouts, circuit breakers, fallbacks, queues |
| Deployment | A bad release or configuration change | Canary releases, fast rollback, feature flags |
| Human | Wrong command, deleted resource, expired certificate | Least privilege, automation, peer review, guardrails |
| Data | Corruption, accidental deletion, ransomware | Versioning, point-in-time recovery, immutable backups |

Notice the last three. Redundancy does nothing for them: a bad deployment reaches every instance, and replication copies corrupted data to every replica within seconds. Designs that only consider hardware failure are protected against the least common causes of outages.

## Designing for failure

These are the standard tools. A design review will expect you to have considered each.

- **Redundancy with spare capacity.** Across three zones, losing one moves its traffic to the other two, so each must run at no more than about two-thirds utilization in normal operation. Across two zones the ceiling is one-half.
- **Health checks that mean something.** A liveness check says the process is running. A readiness check says it can serve traffic. Be careful with deep checks that test dependencies: if the database blips and every instance reports unhealthy, the load balancer removes them all and a blip becomes an outage.
- **Statelessness.** Keep session and user state out of the instance (in a database, cache or token) so any instance can serve any request and any instance can be killed.
- **Timeouts, retries with backoff and jitter, circuit breakers.** Every network call needs a timeout. Retries need limits or they amplify an outage. Detail in [integration, APIs and messaging](integration.md).
- **Idempotency.** If an operation can safely be repeated, retries and failover are safe. If not, a retry may charge the customer twice.
- **Graceful degradation.** Decide in advance what the system does without each non-critical dependency: show cached recommendations, hide the reviews panel, accept the order and send the confirmation email later.
- **Load shedding and backpressure.** When overloaded, reject some requests quickly so the rest succeed, instead of serving everyone slowly until everything collapses.
- **Bulkheads.** Separate resource pools so one slow dependency cannot consume every thread or connection.

## High availability is not disaster recovery

**High availability** handles expected, frequent, small failures automatically, within a region: an instance, a disk, a zone. Recovery is measured in seconds to minutes and nobody declares anything.

**Disaster recovery** handles rare, large events: the loss of a region, a destroyed database, a ransomware attack. It usually involves a decision by a person, a plan, and recovery measured in minutes to hours.

You need both, and neither substitutes for the other. A multi-zone database with a deleted table is highly available and empty.

## RTO and RPO

- **Recovery time objective (RTO):** the maximum acceptable time from the disaster to the service working again.
- **Recovery point objective (RPO):** the maximum acceptable amount of data loss, measured as time. An RPO of 15 minutes means that after recovery you may have lost up to the last 15 minutes of data.

RTO drives how much infrastructure stands ready. RPO drives how data is replicated or backed up. They are set per system, not per company; the payroll system and the order system need different answers.

Business people rarely know their RTO. Do not ask for it. Ask about consequences.

### Worked example: eliciting RTO and RPO

The system is a warehouse management system for a logistics company. The details are illustrative.

<div class="ap-dialogue" markdown>

**You:** If the warehouse system went down at 10 a.m. on a Tuesday, what happens on the floor in the first ten minutes?

**Operations manager:** Pickers stop. The handhelds are useless without it. We could carry on packing what is already picked for maybe half an hour.

**You:** And after an hour?

**Operations manager:** We start missing the 2 p.m. carrier collection. That is about 3,000 parcels. Miss it and we pay penalties to two retail customers.

**You:** So somewhere between 30 minutes and an hour, it goes from annoying to expensive. If we got it back but the last five minutes of scans were missing, what would that mean?

**Operations manager:** Five minutes, we re-scan a few pallets. Annoying. An hour of scans, we would not know where anything is. We would have to stock-take the whole shed. That is a day.

**You:** Is there any time of year this gets worse?

**Operations manager:** November. Triple the volume and no slack at all.

</div>

From this you can write: RTO 30 minutes (60 at the outside), RPO 5 minutes, with peak-season sensitivity. You can also write the cost of a breach (a missed collection, penalties, a day of stock-taking), which is what will justify the spend. The manager never heard an acronym.

## The disaster recovery ladder

Four strategies, in increasing cost and decreasing recovery time. The figures are rough planning ranges, consistent with the worked example in [decision making and trade-offs](../mindset/decision-making.md).

| Strategy | How it works | Typical RTO | Typical RPO | Added cost (rough) |
| --- | --- | --- | --- | --- |
| **Backup and restore** | Backups copied to a second region; infrastructure rebuilt from code when needed | Many hours to a day | Hours | Small: storage only |
| **Pilot light** | Data replicated continuously; minimal or no compute running; scripted scale-up | About 1 to 2 hours | Minutes | About 10 to 20 percent |
| **Warm standby** | A scaled-down full copy always running, scaled up on failover | Tens of minutes | Seconds to minutes | About 30 to 50 percent |
| **Multi-site active-active** | Both regions serve live traffic | Near zero | Near zero, with conflict handling | About 80 to 100 percent, plus engineering |

How to choose: start from the RTO and RPO, pick the cheapest rung that meets them, then check the cost against the cost of the outage it prevents. Most business systems land on pilot light or warm standby. Active-active is justified when minutes of downtime cost more than a year of doubled infrastructure, and it brings a hard data problem: writes in two places must either be partitioned (each user has a home region) or reconciled.

Whatever the rung, an untested plan has an unknown RTO. The real recovery time includes detection, the decision to fail over, the execution, DNS and client behaviour, and validation. Rehearse at least once or twice a year and measure it.

## Backups

- **3-2-1:** three copies of the data, on two different kinds of storage, one of them offsite (another region or account).
- **Immutability and isolation.** Ransomware and compromised administrators go for backups first. Keep at least one copy that cannot be altered or deleted for a retention period, in a separate account with separate credentials.
- **Point-in-time recovery** for databases, so you can restore to the minute before the bad migration.
- **Restore testing.** A backup you have not restored is a hope. Schedule restores, time them, and check the data. The restore time is part of your RTO; restoring several terabytes can take hours.
- **Scope.** Back up configuration, secrets, infrastructure code and anything else needed to rebuild, not only the database.

## Replication and failover pitfalls

- **Replication lag.** Asynchronous replicas are behind the primary, by milliseconds normally and by minutes under load. That lag is your real RPO at the moment of failure. Monitor it.
- **Replication is not backup.** It copies deletions and corruption faithfully and quickly.
- **Split brain.** If two nodes both believe they are the primary, both accept writes and the data diverges. Use managed failover or a quorum-based mechanism rather than writing your own.
- **Failback.** Returning to the original region is a second migration with its own data synchronization. Plan and rehearse it.
- **Client behaviour.** DNS caches, connection pools and hard-coded endpoints can keep traffic pointed at the dead primary long after failover completes.
- **Capacity in the recovery region.** After a real regional outage every other customer is scaling up in the same place. Quotas, and sometimes reserved capacity, need arranging in advance.

## Worked example: failure mode analysis of a three-tier application

Failure mode and effects analysis (FMEA) sounds heavy and is not. List what can fail, what users would experience, how you would know, and what you will do about it. Score likelihood (L) and severity (S) from 1 to 5 and multiply. One hour with the team and a whiteboard is enough.

!!! example "Online store: load balancer, four stateless app instances across two zones, managed relational database with a standby in the second zone, an external payment provider (scores are illustrative)"
    | # | What fails | Effect on users | How we detect it | L | S | Score | Mitigation |
    | --- | --- | --- | --- | --- | --- | --- | --- |
    | 1 | An app instance crashes | A few in-flight requests fail; capacity drops by a quarter | Health check, instance count | 4 | 1 | 4 | Automatic replacement; stateless sessions; client retry |
    | 2 | A whole zone is lost | Half the capacity gone; database fails over | Health checks failing across one zone | 2 | 3 | 6 | Each zone sized to carry full load; managed database failover; tested twice a year |
    | 3 | Database primary fails | Writes fail for one to two minutes | Failover event, error-rate spike | 2 | 3 | 6 | Automatic failover; application retries with backoff; pool reconnects to the endpoint |
    | 4 | A migration or bug corrupts data | Wrong data served; standby has the same damage | Data checks, customer reports | 2 | 5 | 10 | Point-in-time recovery; migrations rehearsed on a copy; restore drill each quarter |
    | 5 | Payment provider slow or down | Checkout hangs; threads pile up; whole site slows | Dependency latency and error metrics | 3 | 4 | 12 | Three-second timeout; circuit breaker; separate connection pool; clear message and saved basket |
    | 6 | Bad release | Errors for every user | Error-budget burn alert, canary comparison | 4 | 4 | 16 | Canary to 5 percent of traffic; automated rollback; feature flags |
    | 7 | TLS certificate expires | Site unreachable for everyone | Expiry monitoring | 2 | 5 | 10 | Managed auto-renewing certificates; alert 30 days before expiry |
    | 8 | Traffic spike of five times normal | Latency climbs, then errors | Saturation metrics | 3 | 3 | 9 | Autoscaling with headroom; content delivery network; load shedding; load test before campaigns |
    | 9 | Region lost | Total outage | External synthetic check | 1 | 5 | 5 | Pilot light in a second region; RTO two hours; rehearsed |

    Read the scores. The top risks are the bad release (16) and the payment provider (12), not the hardware. The redundancy everyone draws first addresses rows 1 to 3, which were already among the lowest. The analysis has told you where the next unit of effort should go: release safety and dependency isolation.

## Proving it: game days and chaos engineering

A mitigation you have not exercised is a hypothesis. A **game day** is a scheduled rehearsal: pick a scenario from the failure mode table, break it on purpose (in a test environment first), and watch whether detection, alerting, runbooks and people behave as designed. **Chaos engineering** makes this continuous by injecting faults automatically, such as terminating instances, adding latency or blocking a dependency, starting with a stated hypothesis ("checkout success stays above 99 percent when the recommendations service is down") and a small blast radius. All three major cloud providers offer managed fault injection services; check their current documentation for names and scope.

## Capacity and autoscaling

Running out of capacity is a reliability failure. The basics:

- **Know the limiting resource** for each tier (CPU, memory, connections, IOPS) and scale on a metric that tracks it.
- **Autoscaling is not instant.** New instances take from seconds to several minutes to become useful. Keep headroom for the gap, and scale ahead of known events.
- **Scale out fast, scale in slowly** to avoid oscillation.
- **Something downstream does not scale.** Doubling app instances doubles database connections. Find the fixed component before the load test does.
- **Quotas are capacity too.** Account limits on instances, addresses or concurrent executions have stopped many scale-ups.

## Change is the leading cause of outages

Operations teams consistently report that most incidents are triggered by a change: code, configuration, infrastructure, data. The answer is not fewer changes, since large infrequent releases are riskier, but safer ones: small batches, automated tests, **progressive delivery** (canary or blue-green, so a bad release reaches few users), **feature flags** (so shipping code and enabling behaviour are separate steps), and a rollback that is rehearsed and fast. Configuration changes deserve the same pipeline as code. The mechanics are in [operations, observability and delivery](operations.md).

## Learning from failure

After any significant incident, write a **blameless postmortem**: timeline, impact (including error budget consumed), contributing causes, what went well, and a short list of owned actions with dates. Blameless does not mean nobody is accountable. It means you assume people acted reasonably with the information they had, and you fix the system that made the mistake easy. If the conclusion is "human error," keep asking why until you reach something you can change.

## Common mistakes

- **Accepting "five nines" or "always on" as a requirement** without pricing it. Turn it into RTO, RPO and an SLO first.
- **Promising an SLA higher than your dependencies provide.** Do the series arithmetic.
- **Treating replication as backup.** It is not, and corruption will prove it.
- **A disaster recovery plan that has never been run.** Its RTO is unknown and probably several times the document's claim.
- **Redundancy without spare capacity.** Two zones each at 80 percent utilization cannot survive losing one.
- **Deep health checks that fail together,** removing every instance when a shared dependency blips.
- **Designing only for infrastructure failure** and ignoring deployments, people and data, which cause more outages.
- **Unbounded retries,** which turn a slow dependency into a self-inflicted denial of service.

## Check yourself

??? question "A product owner asks for 99.99 percent availability for an internal reporting tool used in office hours. How do you respond?"
    Ask what happens if it is unavailable for an hour, and who notices. Four nines allows about four minutes a month and requires fully automated recovery across zones, which is costly. For an office-hours internal tool, 99.5 or 99.9 percent measured during business hours is likely enough. Show the downtime table and the rough cost difference and let them choose.

??? question "Your service calls four internal services synchronously, each with a 99.9 percent SLO. Your manager wants to publish 99.95 percent. Can you?"
    Not as designed. Four dependencies in series give about 99.6 percent before your own failures. To offer more you must take dependencies off the critical path, make them optional with graceful degradation, or cache their responses so you can answer without them.

??? question "The database has a synchronous standby in another zone. Why do you still need backups?"
    The standby protects against losing the primary. It does not protect against a bad migration, an accidental delete, application bugs that corrupt data, or ransomware, all of which are replicated immediately. Point-in-time recovery and isolated, immutable backups cover those.

??? question "The business states an RTO of one hour and an RPO of five minutes. Which rung of the ladder do you start from?"
    Pilot light: continuous data replication meets the RPO, and scripted scale-up can meet about an hour if it is automated and rehearsed. If rehearsals show the hour is tight, move to warm standby. Active-active is not justified by these numbers.

??? question "In the failure mode table, why did the bad release score higher than the loss of a region?"
    Score is likelihood times severity. Releases happen weekly and reach every user, so both numbers are high. A regional loss is severe but rare. The exercise exists to counter the instinct to spend most effort on the dramatic, unlikely event.

??? question "Your disaster recovery test took four hours against a two-hour RTO. What now?"
    That is the test working. Break the four hours down: detection, decision, execution, validation. Automate the longest manual steps, pre-provision what was slow to create, and retest. If it still cannot meet two hours, either move up a rung or take the measured figure to the business and renegotiate the RTO.

## Practice

Take a system you know and run the failure mode analysis:

1. Draw its components and dependencies on one page.
2. List at least ten failure modes, covering every row of the failure domains table, including deployment, human and data.
3. For each, write the user-visible effect, how it would be detected today, and score likelihood and severity.
4. Sort by score. For the top three, write the mitigation you would propose and what it would cost.
5. State the system's current RTO and RPO as you believe they are, then find out when recovery was last tested.

Bring it to the team that runs the system. Their corrections are the lesson.

## Go deeper

- Betsy Beyer and others (editors), *Site Reliability Engineering* and *The Site Reliability Workbook*. The origin of SLOs and error budgets, with worked alerting examples.
- Michael Nygard, *Release It!*. Stability patterns and antipatterns: timeouts, circuit breakers, bulkheads.
- Alex Hidalgo, *Implementing Service Level Objectives*. Practical guidance on choosing SLIs and negotiating SLOs.
- The reliability pillar of the AWS Well-Architected Framework, the Azure Well-Architected Framework and the Google Cloud Well-Architected Framework. Each includes disaster recovery guidance for that provider.
- Casey Rosenthal and Nora Jones, *Chaos Engineering*. Principles and practice of fault injection.
- Sidney Dekker, *The Field Guide to Understanding "Human Error"*. The thinking behind blameless reviews.

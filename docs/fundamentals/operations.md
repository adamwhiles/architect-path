# Operations, observability and delivery

<p class="ap-meta">Fundamentals · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Write the operability section of a design: signals, objectives, alerts, runbooks, deployment and rollback.
    - Choose what to measure using the golden signals, and alert on symptoms rather than causes.
    - Compare rolling, blue-green and canary deployments and feature flags, and pick one for a given risk.
    - Explain infrastructure as code, state, drift and policy as code well enough to set a standard for a team.
    - Adapt a design to who will actually operate it.

## Why this matters

You design it. Someone else runs it at 3 a.m. If the person holding the pager cannot tell what is broken, cannot find the runbook, and cannot roll back, your architecture has failed, however elegant the diagram.

Systems spend a few months being built and years being operated. Most of the lifetime cost and nearly all of the outages happen in the second phase. Yet operability is the section most often missing from a design document, because it feels like someone else's job. It is not. The decisions that make a system operable (what it emits, how it is deployed, how it is configured, how it fails) are architectural, and they are far cheaper to make at design time than to retrofit.

It is also a credibility test. Operations engineers decide within one meeting whether an architect has ever been on call. This chapter gives you what you need to pass that test honestly. It pairs with [reliability and disaster recovery](reliability.md).

## Observability: metrics, logs and traces

Monitoring tells you whether the system is working. Observability is the ability to ask why it is not, including questions you did not anticipate. It rests on three signals.

| Signal | What it is | Good for | Watch out for |
| --- | --- | --- | --- |
| **Metrics** | Numbers over time: request rate, error count, latency percentiles, queue depth | Dashboards, alerts, trends, cheap long retention | High-cardinality labels (user ID, request ID) explode cost |
| **Logs** | Timestamped records of discrete events | Detail about one specific thing that happened | Volume and ingestion cost; unstructured text is hard to query |
| **Traces** | The path of one request across services, as timed spans | Finding which hop is slow or failing in a distributed system | Needs context propagation everywhere; usually sampled |

Two further signals are worth knowing: **events** (deployments, configuration changes, scaling actions, failovers), which you overlay on dashboards because the first question in any incident is "what changed?", and **continuous profiling**, which shows where CPU and memory go inside a process.

### What to measure

Three short frameworks cover most cases.

- **The four golden signals** for anything user-facing: latency, traffic, errors, saturation.
- **RED** for request-driven services: rate, errors, duration. It is the golden signals without saturation.
- **USE** for resources such as hosts, disks and pools: utilization, saturation, errors.

Measure latency as percentiles, not averages. An average of 120 ms can hide one request in a hundred taking four seconds, and that one in a hundred is a real customer. Use p50 to describe the typical experience and p95 or p99 to describe the bad one.

### Structured logs and correlation IDs

Emit logs as structured records (JSON or key-value pairs) with consistent field names, not free text. "Find all errors for tenant 4411 in the payments service in the last hour" should be a query, not a regular expression.

Generate a **correlation ID** at the edge for every incoming request, pass it on every downstream call and message, and include it in every log line. It is the cheapest observability investment there is, and without it a support ticket cannot be matched to what happened.

Decide at design time what must never be logged: passwords, tokens, card numbers, personal data beyond what policy allows. Logs are copied widely and retained for a long time. See [security architecture](security.md).

### Tracing and OpenTelemetry

A trace follows one request through every service it touches. Each service records a span with a start time, duration and attributes, and passes a trace context header onward. In a system of more than a handful of services, traces are how you answer "where did the two seconds go?"

**OpenTelemetry** is the vendor-neutral open standard for generating and exporting metrics, logs and traces. Instrument with it and you can change observability back ends without re-instrumenting the code. For any new system it is the sensible default; every major cloud provider and commercial tool accepts it.

| Capability | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Metrics, logs, alerting | CloudWatch | Azure Monitor, Log Analytics | Cloud Monitoring, Cloud Logging |
| Tracing and application performance | X-Ray, CloudWatch application monitoring | Application Insights | Cloud Trace |
| Secrets | Secrets Manager, Parameter Store | Key Vault | Secret Manager |
| Native infrastructure as code | CloudFormation, CDK | Bicep, ARM templates | Infrastructure Manager (Terraform-based) |

Product names and bundling change often. Check the provider's current documentation before you put a name in a design.

### Dashboards and alerts

A dashboard answers a question. Build one per service that shows the golden signals and recent change events at a glance, and resist the wall of forty graphs nobody reads.

Alerting has one central rule: **alert on symptoms, not causes.** Page a human when users are affected or soon will be (error rate, latency, an error budget burning fast). Do not page for high CPU, a restarted container or a full queue on their own; those are causes, useful on a dashboard for diagnosis, and they often occur without any user impact.

Every alert that pages should be urgent, actionable and linked to a runbook. If the responder's correct action is to do nothing, delete the alert. **Alert fatigue**, where people learn to ignore the pager because it usually cries wolf, is how real incidents get missed.

## Incident management

You do not need to run incidents as an architect, but your design should assume a process exists.

- **Severity levels** defined in advance by user impact, each with a response expectation. For example: severity 1, critical journey down for most users, immediate response; severity 3, minor degradation, next business day.
- **Roles.** An incident commander coordinates and decides. Others investigate and fix. Someone handles communication to stakeholders. On small teams one person may hold two roles, but coordination and typing commands should be separated when possible.
- **Runbooks.** For each alert: what it means, how to confirm, first steps, how to roll back, who to escalate to. Written before the incident, by people who understand the system, which includes you.
- **On-call.** A rota with clear escalation, reasonable load, and authority to act.
- **Review.** A blameless postmortem afterwards, as described in [reliability and disaster recovery](reliability.md).

## DevOps and the DORA metrics

DevOps is a way of working in which the people who build software share responsibility for running it, supported by automation. It is not a team name or a tool.

The DORA research programme identified four measures that distinguish high-performing delivery organizations:

| Metric | What it measures |
| --- | --- |
| Deployment frequency | How often you release to production |
| Lead time for changes | Time from commit to running in production |
| Change failure rate | Proportion of releases that cause a failure needing remediation |
| Time to restore service | How quickly you recover from a failed change |

The first two measure speed, the last two stability, and the finding that matters to you is that they improve together. Teams that deploy small changes often are also more stable. The set has been refined in later reports, so check the current research for exact definitions. When a stakeholder argues that stability requires slower, bigger releases, this is your evidence to the contrary.

## The delivery pipeline

Continuous integration means every change is merged, built and tested automatically, many times a day. Continuous delivery means every change that passes is ready to release at the push of a button. Continuous deployment removes the button.

```mermaid
flowchart LR
    A["Commit"] --> B["Build and unit tests"]
    B --> C["Static analysis and security scans"]
    C --> D["Package versioned artifact"]
    D --> E["Deploy to test"]
    E --> F["Integration and acceptance tests"]
    F --> G["Deploy to staging"]
    G --> H["Approval or automated gate"]
    H --> I["Progressive production rollout"]
    I --> J["Verify and monitor"]
    J -. "fails checks" .-> K["Roll back"]
```

Principles worth stating in a design:

- **Build once, promote the same artifact.** The image tested in staging is the image that runs in production. Only configuration differs.
- **Keep environments alike.** Differences between staging and production are where surprises come from. Define all environments from the same code with different parameters.
- **Security checks belong in the pipeline:** dependency scanning, secret detection, image scanning, infrastructure policy checks.
- **Database changes are deployments too.** Use versioned migrations that are backward compatible, so the old and new application versions can both run during rollout (expand, migrate, then contract).

### Deployment strategies

| Strategy | How it works | Blast radius of a bad release | Rollback | Cost and complexity | Choose when |
| --- | --- | --- | --- | --- | --- |
| **Rolling** | Replace instances a few at a time | Grows as rollout proceeds | Roll forward or reverse the rollout; minutes | Low; the default on most platforms | Routine changes with good health checks |
| **Blue-green** | Stand up a full new environment, switch all traffic at once | Everyone, but only after pre-switch testing | Switch back; seconds | Double capacity during release | You need instant rollback and can afford the duplicate |
| **Canary** | Send a small share of traffic to the new version, compare, then widen | A few percent of users | Shift traffic back; seconds | Needs traffic splitting and good metrics | High-traffic services where real traffic is the only true test |
| **Feature flags** | Deploy code dark, enable per user or cohort at runtime | Whoever the flag targets | Turn the flag off; immediate | Flag management and cleanup discipline | Decoupling release from deployment; risky features |

These combine. A mature setup deploys by canary and releases features by flag. Whatever you choose, write down how rollback works and test it. A rollback that has never been run is a second untested deployment performed under stress.

## Infrastructure as code

Infrastructure as code (IaC) means environments are defined in version-controlled files and created by automation, not by clicking in a console. It gives you repeatability, review, an audit trail, and the ability to rebuild after a disaster.

| Tool | Approach | Notes |
| --- | --- | --- |
| Terraform, OpenTofu | Declarative, multi-provider | The common default across clouds; OpenTofu is the open-source fork |
| AWS CloudFormation and CDK | Declarative templates; CDK generates them from programming languages | AWS only |
| Azure Bicep | Declarative, compiles to ARM templates | Azure only |
| Pulumi | General-purpose programming languages, multi-provider | Suits teams that prefer code to configuration languages |

Concepts you need to be able to discuss:

- **State.** Tools such as Terraform record what they created in a state file. Store it remotely, lock it against concurrent runs, restrict access (it can contain secrets), and split it by environment and component so one mistake cannot affect everything.
- **Modules.** Reusable, versioned building blocks ("a standard service with load balancer, alarms and logging"). They are how a standard becomes the easy path.
- **Drift.** Someone changes a resource by hand and reality no longer matches the code. Detect it with scheduled plans, and reduce it by limiting console write access in production.
- **Policy as code.** Automated rules evaluated in the pipeline or by the platform: no public storage buckets, encryption required, only approved regions. This turns governance from a review meeting into a failing build.
- **GitOps.** The Git repository is the single source of truth, and an agent continuously reconciles the running environment to match it. Common for Kubernetes.
- **Immutable infrastructure.** Never patch a running server. Build a new image, replace the instance. It eliminates configuration drift and makes rollback a redeploy of the previous image.

### Configuration and secrets

Keep configuration out of the artifact and supply it per environment. Keep secrets out of code, out of IaC files and out of plain environment files: store them in a secrets manager, grant access by workload identity, rotate them, and audit access. Prefer short-lived credentials issued at runtime to long-lived keys.

## Platform engineering

As organizations grow, asking every product team to assemble its own pipeline, networking, observability and security controls becomes slow and inconsistent. **Platform engineering** treats those shared capabilities as an internal product: an **internal developer platform** offering **golden paths**, the supported, pre-approved ways to do common things ("create a new service with pipeline, dashboards and alerts in ten minutes"). The golden path should be the easiest route, not the only one. As an architect you will often be both a customer of the platform and a contributor to its standards.

**Site reliability engineering (SRE)** is a related discipline that applies software engineering to operations: SLOs and error budgets, reducing repetitive manual work, and automating recovery. You do not need an SRE team to use SRE practices.

## Who will operate it?

Ask this in discovery, because the answer changes the design.

| Operating model | What it implies for the design |
| --- | --- |
| **You build it, you run it** (the product team is on call) | More freedom of technology; operability gets built in because the builders feel the pain. Keep the on-call load humane. |
| **Central operations team** runs many systems | Conform to their standard tooling, monitoring and runbook format. Novel technology has a real cost. Plan a formal handover and readiness review. |
| **Managed service provider** under contract | Check what the contract covers. Expect strict change processes. Favour managed cloud services and thorough documentation. |
| **A very small team with no rota** | Minimize what needs operating at all: managed and serverless services, automated recovery, alerts only for what truly needs a human. |

The same requirement can have different right answers under different operating models. This was the deciding driver in the compute platform example in [decision making and trade-offs](../mindset/decision-making.md).

### Operational readiness review

Before go-live, walk through this with the people who will run the system.

- [ ] SLOs defined and dashboards show them
- [ ] Alerts are symptom-based, tested, routed to a rota, each with a runbook
- [ ] Logs are structured, carry correlation IDs, and contain no secrets or prohibited personal data
- [ ] Deployment is automated; rollback has been performed in a pre-production environment
- [ ] Backups are running and a restore has been tested and timed
- [ ] Capacity is load-tested to expected peak with headroom; quotas are checked
- [ ] Failure modes have been reviewed; a game day has been run for the top risks
- [ ] Secrets are in a secrets manager; access follows least privilege
- [ ] On-call rota, escalation path and support contacts for dependencies are documented
- [ ] Cost monitoring, budgets and resource tags are in place

## Worked example: the operability section of a design

!!! example "A quote service for an insurance customer portal (figures are illustrative)"
    The service takes a customer's details, calls an internal rating engine and an external address-lookup API, and returns a price. It runs as containers on a serverless container platform. A product team of seven builds it and will be on call.

    **Service level objectives (30-day window)**

    - Availability: 99.9 percent of quote requests return a successful response. Error budget: 43 minutes, or at 2 million requests a month, 2,000 failed requests.
    - Latency: 95 percent of quote requests complete in under 800 ms.

    **Signals**

    - Metrics: request rate, error rate and duration for each endpoint; duration and error rate for each dependency (rating engine, address lookup); container CPU and memory; instance count.
    - Logs: structured JSON, with correlation ID, tenant, endpoint, outcome and duration. No personal data beyond the customer reference.
    - Traces: OpenTelemetry instrumentation, 10 percent sampling, all errors retained.
    - Events: deployments and flag changes marked on the dashboard.

    **Alerts**

    | Alert | Condition | Action |
    | --- | --- | --- |
    | Fast burn (page) | Error budget burning at 14.4 times the sustainable rate over one hour, which is 2 percent of the monthly budget gone in that hour | Page on-call; runbook QS-1 |
    | Slow burn (ticket) | Burning at 6 times the rate over six hours, which is 5 percent of the budget | Ticket for next working day |
    | Latency (page) | p95 above 800 ms for 15 minutes | Page on-call; runbook QS-2 |
    | Address lookup degraded (no page) | Dependency error rate above 20 percent | Circuit opens; service falls back to manual address entry; dashboard annotation |

    The arithmetic behind the first row: a 30-day window has 720 hours, so one hour at 14.4 times the normal rate spends 14.4 ÷ 720 = 2 percent of the budget. CPU and memory are on the dashboard and do not page.

    **Runbook outline (QS-1, high error rate)**

    1. Confirm on the service dashboard. Is it all endpoints or one? All tenants or one?
    2. Check the event overlay: was there a deployment or flag change in the last 30 minutes? If yes, roll back first and investigate afterwards.
    3. Check dependency panels. If the rating engine is failing, contact its on-call (details in the runbook) and consider enabling the "quotes temporarily unavailable" page.
    4. Check platform health and instance count.
    5. Escalate to the engineering lead after 30 minutes without mitigation. Open an incident channel and post updates every 15 minutes.

    **Deployment and rollback**

    - Pipeline builds one image per commit and promotes the same image through test, staging and production.
    - Production rollout is a canary: 5 percent of traffic for 15 minutes, with automated comparison of error rate and p95 against the stable version, then 50 percent, then 100 percent.
    - Rollback is automatic if the canary breaches thresholds, and one command otherwise (shift traffic to the previous revision, which stays deployed for 24 hours). Target: under five minutes from decision to all traffic on the old version.
    - Database migrations are backward compatible and released separately, ahead of the code that depends on them.
    - New pricing logic ships behind a feature flag and is enabled for internal users first.

    That is about one page. It tells the on-call engineer what good looks like, what will wake them, what to do first, and how to undo a change. It also shows a reviewer that the 99.9 percent figure in the requirements has a mechanism behind it.

## Common mistakes

- **Leaving operability to the end,** then discovering the service emits nothing useful and cannot be rolled back.
- **Paging on causes.** High CPU is not an incident. Users failing to check out is.
- **Averages for latency.** Use percentiles.
- **No correlation ID,** so one customer complaint takes a day to trace across five services.
- **A rollback plan that has never been executed.**
- **Staging that does not resemble production,** in data volume, configuration or topology.
- **Manual changes in the console** "just this once," creating drift that the next IaC run reverts or collides with.
- **One giant IaC state** for the whole estate, where a small change risks everything and plans take twenty minutes.
- **Designing for an operations team you do not have.** A self-managed cluster of anything needs people who can run it at night.
- **Logging everything at full volume** and discovering that observability is now a top-three line on the cloud bill. See [cost and FinOps](cost.md).

## Check yourself

??? question "An engineer proposes paging the on-call whenever CPU on any instance exceeds 85 percent. What do you suggest instead?"
    Alert on user-facing symptoms: error rate, latency, or error budget burn. High CPU often has no user impact and autoscaling may already be handling it, so the page would usually require no action, which breeds alert fatigue. Keep CPU on the dashboard as a diagnostic, and let it drive autoscaling rather than a pager.

??? question "A team wants blue-green deployments for a service with a relational database. What is the main complication?"
    Both versions share the database, so schema changes must be compatible with the old and new code at the same time, or switching back is not possible. Use expand-and-contract migrations: add new structures first, deploy code that works with both, and remove old structures only after the old version is retired.

??? question "Why does the worked example use two burn-rate alerts instead of one threshold on error rate?"
    A fast-burn alert catches severe problems quickly and pages. A slow-burn alert catches low-level problems that would quietly consume the monthly budget, without waking anyone. A single static threshold is either too sensitive (noisy) or too slow to notice a serious outage.

??? question "A client's central operations team supports only virtual machines and one monitoring product. Your preferred design uses a managed Kubernetes service. What do you do?"
    Treat the operating model as a first-class driver. Either design within what the team can run, or make the cost of the alternative explicit: training, new tooling, new runbooks, and who is on call during the transition. A design the operators cannot support will be unreliable regardless of its technical merits.

??? question "What does 'build once, promote the same artifact' protect you from?"
    From testing one thing and releasing another. If each environment rebuilds from source, dependency versions, build tools or flags can differ, and production gets an artifact nobody tested. Promoting one immutable, versioned artifact with environment-specific configuration removes that class of failure.

??? question "Someone fixes a production firewall rule by hand during an incident. What should happen next?"
    The fix was reasonable under pressure. Afterwards, put the change into the infrastructure code and apply it through the pipeline so code and reality match again. Otherwise the next automated run may remove the fix or fail. Note it in the postmortem, and consider whether the pipeline needs a fast emergency path so the console is not the quickest option.

## Practice

Write the operability section for a service you work on or know well, on one page, using the worked example as a template:

1. Two SLOs with their error budgets worked out.
2. The metrics, log fields and traces the service should emit.
3. No more than four alerts, each with a condition, whether it pages, and a runbook reference.
4. A five-step runbook for the most likely alert.
5. The deployment strategy and the exact rollback procedure, with a target time.

Then compare it with what the service actually has today, and list the three gaps you would close first.

## Go deeper

- Nicole Forsgren, Jez Humble and Gene Kim, *Accelerate*. The research behind the DORA metrics.
- Gene Kim and others, *The DevOps Handbook*. Practices for flow, feedback and learning.
- Charity Majors, Liz Fong-Jones and George Miranda, *Observability Engineering*. Why and how to move beyond dashboards.
- Betsy Beyer and others (editors), *The Site Reliability Workbook*. The chapters on alerting on SLOs and on-call are directly usable.
- Kief Morris, *Infrastructure as Code*. Patterns for state, modules, pipelines and environments.
- The OpenTelemetry documentation, and the operational excellence pillar of each major provider's well-architected framework.
- Matthew Skelton and Manuel Pais, *Team Topologies*. The organizational model behind platform teams.

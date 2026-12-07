# Migration and modernization

<p class="ap-meta">Cloud · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Run a portfolio assessment and know what to collect about each application before deciding anything.
    - Assign a migration strategy (the 7 Rs) to each application and explain why.
    - Sequence a migration into waves by dependency and risk, with the landing zone first.
    - Estimate data transfer times and choose a cutover and rollback approach.
    - Present a migration plan and business case that is honest about costs, risks and what the saving really is.

## Why this matters

Migration is the most common reason an organization hires or appoints a cloud solutions architect. It is also where reputations are made and lost, because a migration touches every application, every team and the budget, on a deadline.

Organizations migrate for a handful of reasons: a data centre lease or hardware refresh is coming due; licensing terms on existing platforms have changed; the business wants to move faster than procurement cycles allow; resilience or security needs exceed what the current estate can deliver; or leadership wants access to services, increasingly AI and data platforms, that are impractical to build in-house.

Migrations fail for a different handful of reasons, almost none of them technical:

- Nobody knew what the applications depended on until they were moved.
- The business case assumed savings that required changes nobody funded (right-sizing, shutting down the old estate).
- The old and new environments ran in parallel for a year longer than planned.
- Everything was "lifted and shifted" with a promise to modernize later, and later never came.
- The operations team was handed a platform they had not been trained to run.

Your job is to make the unknowns visible early and to sequence the work so that each step lowers risk for the next.

## The migration lifecycle

All three major providers describe roughly the same phases, with different names.

```mermaid
flowchart LR
    A["Assess: inventory, dependencies, business case"] --> B["Mobilize: landing zone, skills, pilot"]
    B --> C["Migrate: waves of move groups"]
    C --> D["Modernize and optimize"]
    C -. "lessons per wave" .-> C
    D -. "next candidates" .-> A
```

- **Assess.** What do we have, what does it cost, what should happen to each application, and is it worth doing?
- **Mobilize.** Build the foundations: the landing zone, connectivity, the operating model, the team's skills, and a pilot migration that proves the process end to end.
- **Migrate.** Move applications in waves, learning from each.
- **Modernize and optimize.** Right-size, adopt managed services, and re-architect the applications where that pays back.

The usual mistake is to compress or skip the second phase. Mobilize feels like delay because no applications move. It is the phase that determines whether migration takes twelve months or thirty.

## Discovery and portfolio assessment

You cannot plan what you cannot see, and the configuration management database is never accurate. Combine three sources: existing inventories, automated discovery tooling that observes servers and their network connections for several weeks, and interviews with application owners. The interviews catch what tools cannot: the quarterly batch job, the spreadsheet that reads the database directly, the plan to retire the system next year.

Collect this for every application:

| Category | What to capture |
| --- | --- |
| Ownership | Business owner, technical owner, support team |
| Business context | Criticality, users, peak periods, planned retirement or replacement |
| Technology | Operating systems and versions, runtimes, databases, middleware, end-of-support dates |
| Infrastructure | Servers, CPU, memory and storage *allocated* and *actually used* at peak |
| Data | Volume, daily change rate, classification, residency constraints |
| Dependencies | Upstream and downstream systems, shared databases, file shares, hard-coded IP addresses, authentication sources |
| Non-functional | Availability target, RTO and RPO, latency sensitivity, maintenance windows |
| Commercial | Licences and their cloud terms, support contracts, vendor certification of cloud platforms |

Two items repay special attention. **Utilization**: on-premises servers are commonly sized for a peak that never arrives, and migrating allocated capacity rather than used capacity is the most common way a cloud bill disappoints. **Dependencies**: they determine what must move together. An application whose database sits 40 milliseconds away after a partial move will show you every chatty query it has.

## The 7 Rs

Each application gets one of seven strategies. The names come from the providers' migration guidance, building on an earlier five-item list from industry analysts.

| Strategy | What it means | Choose it when | Watch for |
| --- | --- | --- | --- |
| **Retire** | Switch it off | Nobody can name a user, or another system does the job | Hidden consumers; archive the data first |
| **Retain** | Leave it where it is, for now | Hard latency ties to physical equipment, unresolved compliance, recent investment, or it will be replaced soon | "Retain" becoming permanent by default; set a review date |
| **Rehost** | Move servers as they are ("lift and shift") | Deadline-driven exits; applications that work and are not changing | Carrying over-sizing and technical debt into a costlier home |
| **Relocate** | Move a whole virtualization estate to the same hypervisor running in the cloud | Very fast exits with minimal change; large estates of low-value servers | Paying a premium to keep an old operating model |
| **Replatform** | Move with targeted changes ("lift, tinker and shift"): managed database, containers, newer OS | The change is low-risk and removes real operational work | Scope creep turning it into a rewrite |
| **Repurchase** | Replace with a SaaS product | Commodity functions: email, HR, CRM, service desk | Data migration, integrations and lost customizations |
| **Refactor / re-architect** | Redesign for cloud-native services | The application is a differentiator and its current design blocks scale, speed or cost goals | The longest and riskiest path; needs a business sponsor |

A decision sequence that works in practice: Can it be retired? If not, is there a reason it must stay? If not, is it a commodity you can repurchase? If not, is it strategic enough to justify refactoring now? If not, replatform where a small change removes real pain, and rehost the rest.

### Worked classification: ten applications

!!! example "Illustrative portfolio for a mid-size manufacturer"

    | # | Application | Key facts | Strategy | Reasoning |
    | --- | --- | --- | --- | --- |
    | 1 | Legacy reporting tool | Three known users; data also exists in the warehouse | Retire | Export history, redirect the users |
    | 2 | Plant floor control system | Millisecond ties to factory equipment | Retain | Physics; revisit with edge options later |
    | 3 | Email and collaboration | On-premises mail servers | Repurchase | Commodity; SaaS is the default |
    | 4 | Corporate website | Two web servers and a small database | Rehost | Low risk; good pilot candidate |
    | 5 | Sixty utility virtual machines | Print, licence and monitoring servers on the virtualization cluster | Relocate | Low value per server; move the cluster wholesale and thin it out later |
    | 6 | ERP | Vendor package; vendor certifies specific platforms; proprietary database | Rehost | Stay within vendor support; confirm licence terms first |
    | 7 | Customer portal | Java application with PostgreSQL | Replatform | Containers plus a managed database remove patching and failover work |
    | 8 | File shares | 30 TB, departmental | Replatform | Managed file service; archive cold data to object storage |
    | 9 | Data warehouse | Appliance at end of life | Refactor | Hardware forces a change; a cloud data platform is a different architecture |
    | 10 | Order management | Core differentiator; monolith that struggles at peak | Rehost, then refactor | Exit the data centre on time, then modernize incrementally |

Note application 10. Combining strategies over time is normal and often wise: get out of the data centre first, then modernize with the deadline pressure removed. It is only a trap when the second phase has no owner and no budget, so write both into the plan.

## The business case

The detail of total cost of ownership is in [cost and FinOps](../fundamentals/cost.md). For migration, build the case from four parts:

1. **Current cost, fully loaded:** facilities and power, hardware depreciation and upcoming refreshes, software licences and support, the staff time spent on infrastructure, and disaster recovery sites.
2. **One-off migration cost:** partner fees and tooling, training, application remediation, and the **double-running period** when you pay for both estates.
3. **Future run cost:** right-sized, with commitment discounts where usage is stable, plus the operational tooling and support plan you will need.
4. **Benefits beyond infrastructure:** faster delivery, improved resilience, avoided incidents, new capabilities. These are real but harder to quantify, so state your assumptions.

Be honest about where the saving comes from. A like-for-like rehost with no right-sizing and no decommissioning often costs more than staying. The financial case usually depends on four things actually happening: right-sizing to measured usage, retiring what is not needed, switching off the old estate on schedule, and avoiding a hardware refresh. Put each of them in the plan with an owner.

## Wave planning

A **move group** is a set of servers and applications that must migrate together because they depend on each other closely. A **wave** is a set of move groups migrated in the same period.

Sequencing principles:

- **Wave 0 is the landing zone.** Accounts or subscriptions, identity, network, connectivity to on-premises, security baseline, logging, backup, monitoring and the deployment pipeline. Nothing migrates into an environment that is not ready to run production. See [Well-Architected, adoption frameworks and landing zones](frameworks.md).
- **Start with something real but low-risk.** The pilot should exercise the whole process, including cutover and operations handover, on an application where failure is survivable.
- **Move shared services early** (directory integration, DNS, monitoring), because everything else depends on them.
- **Group by dependency.** Tightly coupled systems move together or you accept, and test, the latency between them.
- **Put the hardest and most critical systems in the middle**, not first (the team is still learning) and not last (no schedule buffer remains).
- **Respect the business calendar.** No cutovers at month-end close, peak season or during another major change.

Once the process is proven, run it as a **migration factory**: a standard, repeatable pipeline (discover, design, build target, replicate, test, cut over, hand over, decommission) with defined roles and a weekly cadence. Rehost and relocate candidates suit the factory. Refactors do not; run those as projects alongside.

## Moving the data

Servers are easy to move. Data has mass.

| Approach | How it works | Suits |
| --- | --- | --- |
| Offline transfer | Copy to a provider-supplied storage appliance and ship it | Very large volumes, weak links, static or archival data |
| Online bulk copy | Managed transfer services over VPN or a dedicated link | Files and objects where the link can carry the volume in time |
| Database replication with change data capture (CDC) | Initial load, then continuous replication of changes until cutover | Databases that must stay live; near-zero downtime cutovers |
| Backup and restore | Restore a backup in the target; cut over in a window | Smaller databases that can tolerate hours of downtime |

Always do the arithmetic before promising a date.

!!! example "How long to move 50 TB over a 1 Gbps link?"
    50 TB is 50 trillion bytes, or 400 trillion bits. At a full 1 Gbps (one billion bits per second) that is 400,000 seconds: about 111 hours, or **4.6 days**.

    You will not get the full link. Allowing for protocol overhead and other traffic, assume 60 percent: 600 Mbps, or 75 MB per second. That gives about 667,000 seconds: 185 hours, or **7.7 days** of continuous transfer.

    If the link is shared with the business and you may only use it twelve hours a night, it becomes about **15 days**.

    Now check the change rate. If 2 percent of the data changes daily (1 TB), and the link moves 75 MB/s × 86,400 s = about 6.5 TB a day, replication can keep up with changes comfortably. If the daily change were 8 TB, it never would, and you would need a bigger link or an offline seed.

    The lesson: a two-minute calculation tells you whether the plan is days, weeks or impossible.

Provider offline appliance offerings change in availability and capacity; confirm what is currently offered in your region before designing around one.

## Cutover and rollback

| Strategy | Description | Risk profile |
| --- | --- | --- |
| Big bang | Everything switches in one window | Short dual running; high impact if it fails |
| Phased | Components or user groups move in stages | Lower blast radius; temporary integration between old and new |
| Parallel run | Both systems process live work and results are compared | Highest confidence for financial or regulated processing; costly and operationally heavy |
| Blue-green | New environment stands ready; traffic is switched and can be switched back | Fast rollback, as long as data stays in sync |

Every cutover plan needs a **rollback plan with a point of no return**. Before the new system accepts writes, rolling back is a DNS or routing change. After it does, rolling back means either replicating data back to the source (plan and test reverse replication in advance) or losing it. Agree in advance who makes the go or no-go call, at what times, on what criteria. Rehearse the cutover at least once, with timings. A cutover runbook that has never been executed is a hypothesis.

**Testing** before cutover covers function (does it work), performance (does it work at production load on cloud sizing), integration (does it reach everything it needs through the new network path), failover and restore (does the resilience design work), and operations (do monitoring, alerting and backups fire, and does the support team know what to do).

## Licensing traps

Licensing can erase a business case. Raise it in assessment, not at procurement.

- **Per-core licences** map awkwardly to virtual CPUs; the conversion rules are vendor-specific and matter enormously for commercial databases.
- **Bring-your-own-licence rights** may depend on active support agreements, on the destination cloud, or on using dedicated hosts. Some vendors apply different terms to different providers.
- **Licence-included pricing** from the cloud provider is simpler and can be dearer or cheaper than bringing your own, depending on what you already hold.
- **Vendor support** for a packaged application may be conditional on specific platforms, versions or sizes.
- **End-of-support operating systems and databases** may qualify for extended security updates in cloud on particular terms.

Terms change frequently. Get a licensing specialist or the vendor's written confirmation; do not rely on memory, including this guide's.

## Modernizing after the move

Rehosting is a start. The common next steps, in rough order of effort:

1. **Right-size and schedule.** Resize to measured use, turn off non-production out of hours, apply commitment discounts. Often the largest saving for the least work.
2. **Managed databases.** Hand backups, patching and failover to the provider.
3. **Containers.** Standardize packaging and deployment; see [compute, containers and serverless](compute.md).
4. **Managed and serverless building blocks.** Replace self-run queues, schedulers, file servers and batch hosts.
5. **Re-architecture with the strangler fig pattern.** Put a routing layer in front of the monolith, build new capabilities as separate services, and move functions out one at a time until the old system can be retired. It avoids the big-bang rewrite, which has a poor record.

**Mainframes and other legacy platforms** deserve their own plan. The options are to retain and integrate through APIs, rehost on an emulation platform, convert the code with automated tooling, or replace the function with a package. All are long, specialist and expensive, and the knowledge is often held by a few people near retirement. Do not schedule them first, and do not let them block everything else: treat the mainframe as an on-premises dependency reached over the hybrid link while the rest migrates.

## People and operating model

A migration changes jobs. Server administrators become platform engineers; change approval moves from weekly boards to pipelines; finance moves from capital budgets to monthly bills. Plan for it:

- Train before the wave that needs the skill, not after.
- Establish a small cloud platform team (often starting out as a cloud centre of excellence) that owns the landing zone and patterns.
- Pair the migration partner's engineers with your own so knowledge stays when the partner leaves.
- Agree the operating model, who is on call for what, before the first production cutover.

## Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Undiscovered dependencies break an application after cutover | High | High | Automated dependency discovery over a full business cycle; owner interviews; rehearsals |
| Dual-running period overruns | High | Medium | Decommissioning dates in the plan with owners; track double-run cost monthly |
| Cloud costs exceed the business case | Medium | High | Right-size from utilization data; budgets and alerts from day one; monthly cost review |
| Licence terms invalidate assumptions | Medium | High | Licensing review in the assess phase; written vendor confirmation |
| Connectivity not ready (circuit lead time) | Medium | High | Order circuits at project start; VPN as interim |
| Skills gap in operations | High | Medium | Training plan tied to waves; partner pairing; managed services where sensible |
| Cutover failure with no clean rollback | Low | Very high | Rehearsed runbooks; defined point of no return; tested reverse replication for critical data |
| Business change freeze collides with waves | Medium | Medium | Agree the calendar with business owners up front |

Provider tooling supports each phase: AWS Application Migration Service and AWS Transform (which has replaced Migration Hub for new customers), Azure Migrate, and Google Cloud Migration Center, each with companion database migration services. Names and scope change; check the provider's current documentation, and treat the tools as accelerators for a plan, not a substitute for one.

## Worked example: a migration plan on a page

!!! example "Scenario (figures are illustrative)"
    A manufacturer with 1,200 staff runs about 280 servers across two data centres. The lease on the primary data centre ends in 14 months, and 0.9 million of hardware is due for refresh this year. The portfolio is the ten-application list above plus smaller systems. The board wants a recommendation.

**Recommendation.** Migrate to a single cloud provider over 12 months, leaving a two-month buffer before lease end. Retain the plant control systems on-site in a small footprint.

**Strategy mix by server count (approximate).** Retire 30. Retain 15. Repurchase 25. Relocate 60. Rehost 110. Replatform 30. Refactor 10.

**Waves.**

| Wave | Months | Content |
| --- | --- | --- |
| 0 | 1 to 2 | Landing zone, VPN, dedicated circuits ordered, security baseline, team training |
| 1 | 3 | Pilot: corporate website and development and test environments |
| 2 | 4 to 5 | Shared services; utility servers relocated; email cutover to SaaS begins |
| 3 | 6 to 8 | Customer portal replatformed; file shares; order management rehosted |
| 4 | 9 to 10 | ERP, after month-end and outside peak season, with a full rehearsal |
| 5 | 11 to 12 | Data warehouse cutover; stragglers; decommissioning of the primary data centre |
| After | 13 onward | Order management refactoring; right-sizing and commitment purchases |

**Business case.**

| | Stay on-premises | Migrate |
| --- | --- | --- |
| One-off | 0.9M hardware refresh | 1.5M (partner and tooling 0.7M, double running 0.4M, training 0.1M, contingency 0.3M) |
| Year 1 run | 2.4M | 2.2M (mixed estate during migration) |
| Year 2 run | 2.4M | 1.7M |
| Year 3 run | 2.4M | 1.7M |
| **Three-year total** | **8.1M** | **7.1M** |

A saving of about 1.0 million over three years, roughly 12 percent. You present it plainly: "The financial saving is real but modest, and it depends on right-sizing and on closing the data centre on schedule. The stronger reasons are that we avoid signing a new multi-year lease and a hardware refresh for an estate we want to change, and that order management can finally be modernized."

**Top risks called out.** ERP licensing on cloud (vendor confirmation requested); dedicated circuit lead time (ordered in week one); dependency surprises (six weeks of automated discovery already running).

**The ask.** Approval for wave 0 and the pilot now, with a checkpoint after wave 1 where the board sees actual costs and timings before the larger waves are committed.

That final point matters. You are offering a reversible first step and a decision point, not asking for a leap of faith.

## Common mistakes

- **Planning from the CMDB** without discovery or owner interviews.
- **Sizing cloud resources from allocated rather than used capacity.**
- **Treating rehost as the end state** with no funded modernization backlog.
- **Migrating before the landing zone is ready**, then retrofitting security and networking around live workloads.
- **No decommissioning plan,** so the old estate lingers and both bills are paid.
- **Splitting chatty components across the hybrid link** and discovering the latency in production.
- **Leaving licensing to the end.**
- **Scheduling the most critical system first** to "get it out of the way."
- **A cutover with no rehearsed rollback** and no agreed point of no return.

## Check yourself

??? question "An application owner insists their system must be refactored to microservices as part of the migration. The data centre exit is ten months away. How do you respond?"
    Separate the two goals. Ask what problem refactoring would solve and whether it must be solved before the exit. Usually the safer path is to rehost or replatform to meet the deadline, then refactor incrementally with the strangler fig pattern, with the second phase explicitly funded and owned. Refactoring under a fixed exit date stacks delivery risk on schedule risk.

??? question "Discovery shows a server allocated 16 vCPUs and 64 GB of memory, peaking at 15 percent CPU and 20 GB used. What do you migrate?"
    Size to observed peak with headroom, perhaps 4 vCPUs and 32 GB, and confirm with the owner that the observation window included their busiest period. Migrating the allocated size would roughly triple the compute cost for no benefit. Resizing is easy in cloud if you guess slightly low.

??? question "You need to move 200 TB of archive data and the site has a 500 Mbps link that is busy during the day. What is your reasoning?"
    200 TB is 1,600 trillion bits. At a realistic 300 Mbps usable for twelve hours a night, that is roughly 5.3 million seconds of transfer, about 123 nights. Too slow for most plans. Archive data is static, so an offline transfer appliance for the bulk is the obvious choice, with the link reserved for live data.

??? question "What is the point of no return in a cutover, and why does it matter?"
    The moment the new system starts accepting writes that the old system does not have. Before it, rollback is a routing change. After it, rollback requires moving data back or accepting loss. The plan must state when that moment is, who decides to pass it, and what the fallback is afterwards.

??? question "Why is 'retain' a legitimate strategy and when does it become a problem?"
    Some systems should not move yet: physical latency constraints, pending replacement, unresolved compliance. Retaining them avoids wasted effort. It becomes a problem when it has no review date, because the retained systems then anchor a data centre footprint, a hybrid link and a skill set indefinitely. Every retained system gets an owner and a date to revisit.

??? question "The CFO asks why the migration saves only 12 percent when a vendor presentation promised 40. What do you say?"
    That headline figures usually assume aggressive right-sizing, full decommissioning, commitment discounts and often modernization, all realized immediately. Your figure includes the one-off costs and double running, and counts only savings with a named owner in the plan. Offer to show which additional actions would close the gap and what each would cost. An honest modest number survives; an inflated one becomes your problem in year two.

## Practice

Choose five applications you know reasonably well.

1. Fill in the discovery table for each, marking what you do not know.
2. Assign each one of the 7 Rs with one sentence of reasoning.
3. Draw their dependencies and group them into move groups.
4. Pick the largest data set and calculate the transfer time over a link you specify, at 60 percent utilization.
5. For the most critical application, write a half-page cutover outline: strategy, point of no return, rollback, and go or no-go criteria.

The unknowns you marked in step 1 are your discovery question list. Compare it with the [discovery question bank](../reference/question-bank.md).

## Go deeper

- The providers' migration guidance: AWS Prescriptive Guidance on migration strategy and the AWS Cloud Adoption Framework; the Microsoft Cloud Adoption Framework for Azure (Migrate methodology); and the Google Cloud "Migrate to Google Cloud" series.
- Sam Newman, *Monolith to Microservices*. The best treatment of incremental modernization and the strangler fig pattern.
- Martin Fowler's writing on "StranglerFigApplication" and on why big-bang rewrites fail.
- Gregor Hohpe, *Cloud Strategy*. On the organizational side of migration and why "lift and shift" is neither good nor bad in itself.
- The [migration case study](../practice/case-study-migration.md) in this guide, which follows one migration from discovery to handover.

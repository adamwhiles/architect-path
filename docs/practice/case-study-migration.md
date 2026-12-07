# Case study: migrating a legacy platform

<p class="ap-meta">Practice · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Follow a data-centre exit from a one-line brief to a steering committee decision and a cutover weekend.
    - Turn a vague instruction ("lift and shift everything") into ranked requirements with numbers.
    - Choose a migration strategy per component rather than one label for the whole estate.
    - Build a three-year cost comparison that finance will accept.
    - Recognize the problems that reliably appear during migrations, and plan for them.

## How to read this chapter

This is a worked engagement, start to finish. The company, people and figures are fictional and illustrative, but every problem in it is one that real migrations hit. Read it once straight through. Then read it again and stop at each decision to ask what you would have done. The theory behind each step is in [migration and modernization](../cloud/migration.md) and [the engagement lifecycle](engagement-lifecycle.md); this chapter shows it applied.

## The brief as received

Northlane Freight is a regional logistics company with about 1,400 employees and 14 depots. Its core system, TrackHub, manages shipments from booking to proof of delivery. You are the solution architect. In the first week of January this arrives from the IT director, Priya Raman:

> "Our data-centre contract ends on 30 November and the board does not want to renew. We need TrackHub in the cloud before then. It should be a straightforward lift and shift. Can you have a plan and a cost by the end of the month?"

Three things are already in that message: a deadline, a proposed solution, and an assumption that it is simple. Only the first is a fact.

## Discovery

You book interviews with Priya, the infrastructure lead Tomasz Zielinski, the finance director Helen Brooks, the depot operations manager and the integration lead, and you ask for the hardware inventory, the contract, the last two years of incident reports and the current costs.

<div class="ap-dialogue" markdown>

**You:** The contract ends on 30 November. Is that the date we have to be out by, or the date we have to be live by?

**Priya:** Out by. Equipment removed, cages handed back.

**You:** And when is your busiest period?

**Priya:** Mid-October to Christmas. We freeze all changes from 10 October.

**You:** So if we are not live and stable before the freeze, we either cut over during peak or we miss the exit date.

**Priya:** ...Yes. I hadn't put those two together. We need to be done by the end of September.

**You:** What happens if we miss it?

**Priya:** The provider will extend, but only on a new three-year term. And the storage array and half the servers are due for replacement next year. That is about 450,000 I do not want to spend.

</div>

The real deadline has just moved two months closer, and you have learned what do-nothing costs.

<div class="ap-dialogue" markdown>

**You:** If TrackHub went down at 9 a.m. on a Tuesday, what happens in the depots?

**Depot operations manager:** Drivers can't get manifests. After about an hour we're writing them by hand. After four hours, trucks are leaving late and we start missing delivery windows, which means penalties.

**You:** And if we got it back but had lost the last hour of scans and bookings?

**Depot operations manager:** An hour would be a nightmare, re-scanning everything on the dock. Fifteen minutes we could cope with.

**You:** Tomasz, when did we last test recovery?

**Tomasz:** We ship tapes offsite weekly. We've never restored the whole thing. Honestly? It would take days.

</div>

You now have a recovery requirement from the business (four hours, fifteen minutes) and a current capability far short of it. That gap will matter when you present the cost.

## What discovery found

**Current state.**

```mermaid
flowchart LR
    users["900 staff in 14 depots<br/>4,000 customer portal users"]
    web["2 web servers<br/>(reverse proxy)"]
    app["4 Java application servers"]
    db[("Oracle database<br/>1.2 TB, primary and local standby")]
    nas["NAS file shares<br/>6 TB delivery scans"]
    batch["Batch host<br/>40 scheduled jobs"]
    sftp["SFTP server"]
    partners["35 partners (SFTP)"]
    vpn["4 major customers<br/>(site-to-site VPN)"]
    users --> web --> app --> db
    app --> nas
    batch --> db
    batch --> nas
    partners --> sftp --> nas
    vpn --> app
```

**Numbers and facts captured.**

| Area | Finding |
| --- | --- |
| Load | About 60,000 shipments a day; peak 350 concurrent sessions; nightly invoicing batch runs 01:00 to 04:30 |
| Application | Java, on a runtime two major versions behind; no automated tests; deployed by hand from a shared drive |
| Database | 1.2 TB, growing 150 GB a year; about 600 stored procedures and packages; out-of-support release; licensed for 32 cores |
| Files | 6 TB, growing 1 TB a year; only the most recent 12 months (about 1 TB) are accessed regularly |
| Integrations | 35 partners push and pull files over SFTP to a fixed IP address; 4 customers call APIs over VPN tunnels |
| Batch | 40 jobs in cron and shell scripts on one host; several write to local paths |
| People | Infrastructure team of four; no cloud experience beyond a sandbox; one database administrator |
| Current run cost | 580,000 a year (table below) |

**Requirements and constraints, ranked with the sponsor.**

| Rank | Requirement | Measure |
| --- | --- | --- |
| 1 | Live and stable before the peak freeze | Cutover complete by 31 August, leaving September as buffer |
| 2 | No disruption to depots | Cutover outside operating hours (depots open 06:00 Monday); rollback possible |
| 3 | Recoverable | RTO 4 hours, RPO 15 minutes for loss of a data-centre-equivalent; tested |
| 4 | Run cost no higher than today | At or below 580,000 a year |
| 5 | Less operational toil | No hardware, fewer manual patches and backups |
| 6 | Not a dead end | Leaves a sensible path to modernize later |
| Constraint | One-off budget | 600,000 |
| Constraint | Partners cannot be forced to change on our schedule | Their firewall changes take weeks |

Notice that modernization is ranked sixth. Priya would like a modern platform. She needs to be out of the building.

## Options

You compare four approaches for the estate as a whole. The vocabulary (rehost, replatform, refactor) is explained in [migration and modernization](../cloud/migration.md).

| Driver | Renew the contract | A: Rehost everything | B: Replatform selectively | C: Refactor to cloud-native |
| --- | --- | --- | --- | --- |
| Deadline | Not at risk | Achievable; least change | Achievable if scope is disciplined | Not achievable; 18 months or more with no test suite |
| Disruption risk | None now; ageing hardware later | Low; same software | Low to moderate; database and file services change | High; everything changes |
| Recovery (RTO/RPO) | Still unmet | Must be built by hand on VMs | Largely provided by managed database and storage | Met by design |
| Run cost | 580,000 plus 450,000 refresh | Similar to today; full database licensing persists | Lower | Lowest eventually |
| Operational toil | Unchanged | Hardware gone; all patching and backup work remains | Database, file, SFTP and load balancing become managed | Lowest |
| Future path | None | Neutral | Good; managed data services are the hard part done | Best |

Option C fails the top-ranked driver and is out. Renewing fails the board's direction and buys nothing. The real choice is between A and B, and the answer is not one label. You decide **per component**, asking of each: does a managed service remove real toil or meet a requirement, at low risk, within the deadline?

| Component | Strategy | Reasoning |
| --- | --- | --- |
| Web servers | Retire | Replaced by a managed load balancer; nothing to migrate |
| Application servers | Rehost | Same runtime on virtual machines across two zones. Changing the runtime with no tests is the riskiest thing we could do before peak |
| Database | Replatform | Same engine on a managed service with a standby in a second zone. Meets the RPO and removes backup and patching work |
| File shares | Replatform | Active year on a managed file share; older scans to object storage with lifecycle tiering |
| SFTP server | Replatform | Managed SFTP service backed by object storage; no server to patch |
| Batch host | Rehost | Moved as-is to one VM. Recorded as technical debt |
| Monitoring and backup tools | Replace | Provider-native services |

## Target architecture

```mermaid
flowchart TB
    users["Depots and customers"]
    partners["Partners"]
    subgraph region["Primary region"]
        lb["Managed load balancer"]
        subgraph za["Zone A"]
            app1["App VMs"]
            dbp[("Managed database<br/>primary")]
            batch["Batch VM"]
        end
        subgraph zb["Zone B"]
            app2["App VMs"]
            dbs[("Managed database<br/>standby")]
        end
        files["Managed file share<br/>(active year)"]
        obj["Object storage<br/>(archive, SFTP landing)"]
        msftp["Managed SFTP endpoint"]
    end
    dr["Second region<br/>(backup copies)"]
    users -- "Private link and VPN" --> lb
    lb --> app1
    lb --> app2
    app1 --> dbp
    app2 --> dbp
    dbp -- "Synchronous replication" --> dbs
    app1 --> files
    batch --> dbp
    partners --> msftp --> obj
    obj -- "Replicated" --> dr
    dbp -- "Backups copied" --> dr
```

The design is provider-neutral. The mapping looks like this; check current documentation, because service names and capabilities change, and the managed options for a commercial database engine differ more between providers than almost anything else in this design.

=== "AWS"

    | Need | Service |
    | --- | --- |
    | Load balancing | Application Load Balancer |
    | Application tier | EC2 in an Auto Scaling group across two Availability Zones |
    | Managed Oracle | Amazon RDS for Oracle, Multi-AZ |
    | File share / archive | Amazon FSx or EFS / Amazon S3 with lifecycle rules |
    | Managed SFTP | AWS Transfer Family |
    | Connectivity | Site-to-Site VPN, Direct Connect |
    | Data migration | AWS Database Migration Service, DataSync |

=== "Azure"

    | Need | Service |
    | --- | --- |
    | Load balancing | Application Gateway |
    | Application tier | Virtual Machine Scale Sets across availability zones |
    | Managed Oracle | Oracle Database@Azure, or Oracle on Azure VMs (self-managed) |
    | File share / archive | Azure Files / Blob Storage with lifecycle management |
    | Managed SFTP | SFTP support for Azure Blob Storage |
    | Connectivity | VPN Gateway, ExpressRoute |
    | Data migration | Oracle-native replication tooling, Azure Storage Mover |

=== "Google Cloud"

    | Need | Service |
    | --- | --- |
    | Load balancing | Cloud Load Balancing |
    | Application tier | Managed instance groups across zones |
    | Managed Oracle | Oracle Database@Google Cloud, or Oracle on Compute Engine (self-managed) |
    | File share / archive | Filestore / Cloud Storage with lifecycle rules |
    | Managed SFTP | No first-party equivalent; an SFTP gateway on a VM or a marketplace product |
    | Connectivity | Cloud VPN, Cloud Interconnect |
    | Data migration | Oracle-native replication tooling, Storage Transfer Service |

**Network and security in brief.** The details follow the patterns in [cloud networking and hybrid connectivity](../cloud/networking.md) and [cloud identity, security and governance](../cloud/security-governance.md).

- A small landing zone: separate accounts or subscriptions for production, non-production and shared services, with central logging and guardrails applied from day one.
- One virtual network per environment with public, application and data subnets in two zones. Only the load balancer and the SFTP endpoint are reachable from the internet.
- A dedicated private circuit from the head office, with VPN as backup; depots reach TrackHub through the existing wide-area network. Customer VPN tunnels terminate on a managed VPN gateway.
- Administrator access through corporate single sign-on with multi-factor authentication. No shared accounts and no long-lived keys. Encryption at rest everywhere with provider-managed keys; TLS in transit.
- **Recovery.** Loss of a zone: the database fails over to its standby automatically and the application tier already runs in both zones. That meets four hours and fifteen minutes comfortably. Loss of the whole region: restore from cross-region backups, estimated at 24 hours with up to one hour of data loss. You put this second tier to the sponsor explicitly, with the price of improving it, and she accepts it. It goes in the requirements catalogue so it is a decision and not an oversight.

## Two decisions on record

!!! quote "ADR-001: Replatform selectively; do not refactor before the exit"
    **Status:** Accepted, 2 February. **Deciders:** IT director, infrastructure lead, solution architect.

    **Context.** TrackHub must be live in the cloud and stable before the 10 October peak freeze. The application has no automated tests and runs on an old runtime. The team has little cloud experience. Recovery targets of RTO 4 hours and RPO 15 minutes are unmet today.

    **Decision.** We will rehost the application and batch tiers unchanged on virtual machines, and replatform the database, file storage, SFTP and load balancing onto managed services. We will not change application code or the runtime version as part of the migration.

    **Options considered.** Rehost everything (leaves recovery, backup and patching work to a team of four). Refactor (cannot meet the date). Renew the data-centre contract (commits three more years and 450,000 of hardware).

    **Consequences.** Positive: deadline achievable; recovery targets met by managed services; operational load falls. Negative: the application remains on an old runtime; the batch host remains a single point of failure (TD-01); run cost is higher than a fully modernized design would be.

    **Review triggers.** Revisit modernization after peak season, starting with an automated test suite.

!!! quote "ADR-002: Keep the Oracle engine on a managed service; defer conversion to an open-source database"
    **Status:** Accepted, 9 February.

    **Context.** Oracle licence support costs 140,000 a year. Converting to PostgreSQL would remove it. The database contains about 600 stored procedures and packages, and assessment tooling estimates 30 percent need manual rewriting. There is no regression test suite.

    **Decision.** We will migrate to the same database engine on a managed service, right-size from 32 to 16 licensed cores, and defer any engine conversion.

    **Options considered.** Convert during migration (largest saving, but adds months of rewriting and testing to the critical path with no safety net). Self-managed Oracle on virtual machines (no conversion risk, but keeps all the operational work and builds recovery by hand).

    **Consequences.** Positive: lowest-risk path for the largest component; licence cost falls with the core count. Negative: licence dependency continues; managed service imposes version and feature constraints that must be verified.

    **Review triggers.** Reassess conversion once a regression suite covers the invoicing and manifest functions.

## Migration plan

The plan works back from the freeze. Week 1 is the first week of February, after approval.

| Wave | Weeks | Scope | Exit criterion |
| --- | --- | --- | --- |
| 0. Foundation | 1 to 8 | Landing zone, networks, private circuit ordered in week 1, identity, logging, infrastructure code and pipelines | Team can deploy a test VM through the pipeline; circuit live |
| 1. Non-production and files | 6 to 14 | Dev and test environments built from code; bulk copy of 6 TB of files; application validated; performance baseline | Test environment passes functional checks and matches on-premises response times |
| 2. Partner connectivity | 8 to 26 | New SFTP endpoint; partners moved in batches of six; customer VPN tunnels re-terminated | All 35 partners and 4 customers exchanging traffic with the new endpoints |
| 3. Production cutover | 20 to 28 | Continuous database replication; rehearsals in weeks 22 and 25; cutover in week 28 (mid-August) | Go-live signed off; two fallback weekends in reserve |
| 4. Stabilize and exit | 28 to 40 | Four weeks of heightened support; decommissioning; certified data destruction | Data centre vacated by early November |

Wave 2 starts early and runs long on purpose. It is the only wave whose pace is set by other companies.

**Cutover weekend.** The database is replicated continuously to the target for weeks beforehand using change data capture, so the weekend involves only the final synchronization.

| Time | Step |
| --- | --- |
| Sat 20:00 | Depots closed. Application set to read-only; batch jobs held |
| Sat 20:30 | Final replication drains; row counts and checksums compared for the 40 largest tables |
| Sat 22:00 | Final file synchronization completes |
| Sat 23:00 | Application started in the cloud; smoke tests by the team |
| Sun 08:00 | Business testers run 60 scripted scenarios, including printing a manifest in two depots |
| Sun 12:00 | Invoicing batch run against a copy to confirm timing |
| Sun 14:00 | **Go or no-go.** Criteria: all critical scenarios pass, data checks clean, batch within its window, no severity-one defects |
| Sun 14:30 | DNS switched; partners' traffic already points at the new endpoints |
| Mon 05:00 | Support room staffed before depots open at 06:00 |

**Rollback.** Before 14:00 on Sunday, rollback is trivial: the old system has been read-only and untouched, so it is switched back to read-write. After go-live, change capture runs in the reverse direction for 72 hours so the old database stays current and a fallback remains possible. After 72 hours the path is forward only, and everyone has agreed that in advance.

## Cost

All figures are illustrative annual amounts.

| Current run cost | | Target run cost | |
| --- | --- | --- | --- |
| Data-centre space, power, hardware lease | 310,000 | Compute, with a one-year commitment | 78,000 |
| Database licence support (32 cores) | 140,000 | Managed database, two zones, including licence support for 16 cores | 165,000 |
| Backup, tapes, offsite storage | 40,000 | Storage: file share, object, backups | 22,000 |
| Operations staff time attributed | 90,000 | Network: circuit, load balancer, data transfer | 36,000 |
| | | Managed SFTP | 9,000 |
| | | Monitoring and security tooling | 18,000 |
| | | Cross-region backup copies | 12,000 |
| | | Provider support plan | 30,000 |
| | | Operations staff time (unchanged, redirected) | 90,000 |
| **Total** | **580,000** | **Total** | **460,000** |

Cloud services come to 370,000; with staff, 460,000. That is 120,000 a year, about 21 percent, below today.

**One-off cost.** Migration partner and internal effort: 520,000. Cloud spend before cutover, while the data centre is still being paid for: about four months at an average of half the run rate, 4 × 30,800 × 0.5, roughly 62,000. Total 582,000 against a budget of 600,000. You flag that this leaves 18,000 of headroom and ask for a separate contingency rather than pretending the margin is comfortable.

**Three-year view, which is what finance asked for.**

| | Stay | Move |
| --- | --- | --- |
| Run cost, three years | 1,740,000 | 1,380,000 |
| Hardware refresh | 450,000 | 0 |
| Migration | 0 | 582,000 |
| **Total** | **2,190,000** | **1,962,000** |

Moving is 228,000 cheaper over three years. Helen Brooks's reaction is that this is a modest saving for a large project, and she is right. So you do not sell it on cost. The case is: roughly cost-neutral, avoids a three-year lock-in, and delivers a tested recovery capability the company does not have today.

## Risks

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| Partners slow to change firewall rules for the new SFTP address | High | High | Start in week 8; batches; old address kept as a forwarding proxy until the last partner moves |
| Undocumented dependencies (hard-coded addresses, local paths) | High | Medium | Network flow capture for four weeks; two full rehearsals |
| Batch runs slower in the cloud and overruns its window | Medium | High | Baseline in wave 1; batch test in each rehearsal |
| Private circuit delivered late | Medium | High | Ordered in week 1; VPN designed as a usable fallback |
| Database licence terms differ in the cloud | Medium | Medium | Written confirmation from the vendor before sizing is final |
| Team skills | Medium | Medium | Partner pairs with staff; training in wave 0; team builds non-production themselves |
| Cutover fails | Low | High | Rehearsals; clear go or no-go criteria; two reserve weekends |

## What the steering committee saw

Five slides, following the outline in [deliverables and templates](deliverables.md):

1. **The ask.** Approve 582,000 plus 60,000 contingency to move TrackHub to the cloud by the end of August.
2. **Why now.** Staying means a three-year contract and 450,000 of hardware, with recovery still untested. The effective deadline is the October freeze, not November.
3. **What we will do.** Move the application unchanged; put the database, files and partner file transfer onto managed services. Recovery from a site failure goes from days to under four hours.
4. **Cost.** Run cost falls from 580,000 to 460,000. Three-year total is 228,000 lower. Modernizing the application is a separate, later decision.
5. **Risks and the decision.** Partner changes are the main schedule risk and start immediately. Two rehearsals precede cutover. Decision needed today to order the circuit.

It was approved in twenty minutes, with the contingency. The preparation that made that possible was three one-to-one conversations the week before.

## What went wrong

**Partners took longer than anyone believed.** By week 22, nine of the 35 partners had still not changed their firewall rules. Two had outsourced IT with a six-week change lead time. The forwarding proxy at the old address, which had felt like over-engineering in the design review, carried those nine through cutover. The last partner moved in week 34. Without the proxy, the cutover date would have been set by a third party's change calendar.

**Rehearsal one found two things discovery had missed.** A label-printing server in the largest depot was addressed by a hard-coded IP in an application properties file. And three batch jobs wrote temporary files to a local path that did not exist on the new host. Neither appeared in any document. Both were found because the rehearsal included a real person printing a real label. The fixes took two days.

**The invoicing batch ran three times slower.** In rehearsal one the nightly run took over ten hours against a window of three and a half. The batch issues millions of small queries, and it was running in a different zone from the database primary on storage with lower input/output performance than the old array. Placing the batch VM in the primary's zone and moving the database to provisioned high-performance storage brought it to three hours ten minutes. The storage change added about 14,000 a year, taken from contingency and added to the run cost.

**The licence right-sizing was nearly wrong.** The plan assumed 16 cores of licences would cover the target instance. The vendor's rules for counting virtual CPUs in the cloud differ from the on-premises rules, and the instance first chosen would have required more. You caught it because the risk was on the log with an owner; the instance type was changed before anything was purchased.

**Cutover itself was uneventful.** Go was called at 13:40 on Sunday. One severity-two defect (a report with the wrong time zone) was fixed on Monday.

## Lessons

- The deadline in the brief was not the real deadline. One question about the busy season moved it by two months.
- Deciding per component beat arguing about one label. "Lift and shift" and "modernize" were both right, for different boxes.
- External parties set the pace of their own changes. Anything that depends on them starts first and gets a fallback.
- Rehearsals find what documents cannot. Budget two, and make the tests physical: print the label, scan the parcel.
- Performance is not preserved by copying. Chatty workloads are sensitive to latency and storage, and must be measured.
- Recording a debt (the batch host) made it acceptable. Hiding it would have made it a finding.

## What would you have done differently?

Before the questions below, consider these. There are no single right answers.

- The team kept the old application runtime. Would you have upgraded it during the move, given there were no automated tests? What would you need to see to say yes?
- The regional recovery tier was accepted at 24 hours. At what size of business would you challenge that, and what would you propose?
- Finance called the saving modest. Would you have pushed harder for the database conversion to improve the case?

## Check yourself

??? question "Why was 'lift and shift everything' rejected even though it was the lowest-change option?"
    Because it left the third-ranked requirement unmet without significant extra work. Rehosting the database and file servers onto VMs would have required the four-person team to build and operate replication, failover, backup and patching themselves. The managed services met the recovery targets and removed that toil at acceptable risk. The application tier, where change was risky and a managed alternative offered little, was rehosted.

??? question "The three-year saving was only 228,000. Why was the project still approved?"
    Because the case did not rest on savings. Staying required a three-year commitment and a 450,000 hardware refresh, and left recovery untested. Moving was roughly cost-neutral, avoided the lock-in, and delivered a recovery capability the business had said it needed. Presenting it honestly as cost-neutral with risk reduction was more credible than inflating the savings.

??? question "What made rollback simple before the go decision and hard after it?"
    Before go-live the old system was read-only and unchanged, so reverting meant switching it back on. After go-live, new transactions exist only in the new system. Falling back then requires those changes to be replicated in reverse, which was kept running for 72 hours as insurance. Beyond that, data would diverge too far and the only path is to fix forward. Agreeing that boundary in advance prevents an argument at 3 a.m.

??? question "Which wave was started early relative to its dependencies, and why?"
    Partner connectivity. Its duration is governed by 39 external organizations' change processes, not by the project's effort. It began as soon as a new endpoint existed, ran in parallel with everything else, and had a forwarding proxy as a fallback so stragglers could not block cutover.

??? question "The batch slowdown was a known risk. What turned it from a go-live failure into a two-week fix?"
    Measuring early and rehearsing. A baseline was taken in wave 1 and the batch was run in each rehearsal, so the problem appeared in week 22 with six weeks to diagnose and fix it, and contingency existed to pay for faster storage. Discovered on cutover night, the same problem would have forced a rollback.

??? question "ADR-002 deferred the database conversion. What would have to be true for you to recommend doing it during the migration instead?"
    A regression test suite covering the critical functions, a longer runway to the deadline (or no hard deadline), assessment results showing a small manual rewrite, and people with conversion experience. With those, combining the two saves a second migration. Without them, it stacks the two riskiest changes on the same weekend.

## Practice

Write the migration strategy for a system you know.

1. List its components (compute tiers, data stores, file storage, integrations, scheduled jobs, supporting tools).
2. For each, choose retire, rehost, replatform or refactor, with one sentence of reasoning tied to a ranked requirement.
3. Identify every dependency on a party outside your team's control, and write the fallback for each.
4. Draft the cutover timeline with a go or no-go point, explicit criteria, and the rollback boundary.
5. List the five things you would physically test in a rehearsal.

## Go deeper

- [Migration and modernization](../cloud/migration.md), for the strategy vocabulary, assessment methods and wave planning in general form.
- [Reliability and disaster recovery](../fundamentals/reliability.md), for recovery objectives and the patterns that meet them.
- Each major provider's migration guidance within its cloud adoption framework. Read one end to end and skim the others for differences.
- Each provider's documentation on licensing third-party database software in its cloud, alongside the database vendor's own policy. Always confirm in writing.
- Gregor Hohpe, *Cloud Strategy*. Why a migration is an organizational change as much as a technical one.
- Michael Nygard, *Release It!* For the production failure modes that rehearsals are designed to expose.

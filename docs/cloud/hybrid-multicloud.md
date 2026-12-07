# Hybrid, multi-cloud and edge

<p class="ap-meta">Cloud · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Define hybrid, multi-cloud and their relatives precisely, and tell deliberate strategy from accumulated accident.
    - Weigh the real reasons for using more than one cloud against the real costs.
    - Assess lock-in as a switching cost to be managed, not a sin to be avoided.
    - Choose a hybrid pattern for a given constraint and sketch an edge or IoT architecture.
    - Write an exit plan, and respond to "we need to be multi-cloud" with priced options.

## Why this matters

Few topics generate as much confident opinion and as little arithmetic as multi-cloud. Executives hear that it avoids lock-in. Vendors of portability tools agree enthusiastically. Engineers who have operated two clouds tend to go quiet. As the architect you will be asked for a position, often in a meeting, often by someone senior who already has one.

Meanwhile, hybrid is simply the reality of most organizations: some systems are in a data centre, a factory or a branch and will be for years. You need a vocabulary, a set of patterns and a way to put numbers on the trade-offs. The method is the one from [decision making and trade-offs](../mindset/decision-making.md): turn the proposed solution back into a requirement, price the risk and the remedy, and present a ladder of options.

## Definitions, done honestly

| Term | What it means | Honest note |
| --- | --- | --- |
| **Hybrid cloud** | Workloads span private infrastructure (data centre, colocation, factory) and public cloud, connected and operated together | The normal state of most enterprises |
| **Multi-cloud** | Using more than one public cloud provider | Covers very different situations; see below |
| **Poly-cloud** | Deliberately choosing different providers for different workloads based on each one's strengths | Multi-cloud with a reason per workload |
| **Distributed cloud** | A provider's services running on hardware outside its regions (your site, a telco edge) but managed by the provider | Hybrid, with the provider's control plane |
| **Sovereign cloud** | Cloud services operated under legal, operational and sometimes ownership constraints of a particular jurisdiction | Definitions vary by country and vendor; always ask which constraints are actually met |

"Multi-cloud" hides at least four situations, and the first step in any conversation is finding out which one is on the table:

1. **By accident.** An acquisition brought a second provider; a department bought something on a credit card; the data team preferred another platform. Nearly every large organization is here.
2. **By workload.** Different applications on different clouds, each wholly on one. Poly-cloud.
3. **By portability.** Each application is built to run on any cloud, though it runs on one at a time.
4. **By distribution.** A single application runs across two clouds simultaneously, for resilience.

Effort and cost rise steeply from 1 to 4. Most of the benefits people cite belong to 2. Most of the costs people fear belong to 3 and 4.

## Why organizations use more than one cloud

Legitimate reasons:

- **Mergers and acquisitions.** You inherit another estate. Consolidating may be right eventually, but it is a migration with a business case, not a tidy-up.
- **Best-of-breed services.** One provider's analytics or AI platform, another's productivity and identity integration, a third's presence in a particular country.
- **Regulation and data residency.** A required jurisdiction where your primary provider has no region, or a sovereign-cloud requirement.
- **Customer requirements.** If you sell software to enterprises, some will require deployment on their cloud of choice.
- **Commercial leverage.** A credible alternative can improve negotiating position, though committed-spend discounts pull the other way: volume concentrated on one provider earns better rates.
- **Concentration risk.** Regulators in some sectors require firms to manage dependence on any single critical supplier.

## What it costs

- **Skills dilution.** Depth in one cloud takes years. Two clouds means either two teams or one team that is shallow in both, and incidents find the shallow parts.
- **Lowest-common-denominator design.** To stay portable you avoid each provider's distinctive managed services and end up running your own databases, queues and identity on virtual machines: doing the provider's job, worse.
- **Data gravity and egress.** Data is expensive and slow to move, and applications need to be near it. Splitting an application from its data across clouds adds latency to every call and a per-GB charge to every response.
- **Duplicated foundations.** Two landing zones, two identity integrations, two network designs, two sets of security policies, two cost tools, or third-party products to span them. See [cloud identity, security and governance](security-governance.md).
- **Harder operations.** Two consoles, two monitoring models, two support contracts, and failure modes at the seam that neither provider owns.
- **Weaker discounts.** Spend split across providers reaches lower commitment tiers on each.

None of this says "never." It says that every additional cloud needs a reason that outweighs these, per workload.

## Lock-in, assessed rationally

Lock-in is not binary and it is not unique to cloud. You are locked in to your programming language, your database engine, your ERP vendor and your data centre lease. The useful question is: **what would it cost to switch, how likely is it that we will need to, and what are we getting in return for accepting that cost?**

| Kind of lock-in | What it looks like | How to reduce the exit cost |
| --- | --- | --- |
| **Data** | Large volumes in a proprietary format or a service with no bulk export | Open formats (Parquet, CSV, standard SQL dumps); tested exports; know your egress cost and time |
| **API and service** | Code written against proprietary services (a specific serverless runtime, queue or database API) | Isolate provider SDKs behind your own interfaces; prefer services with open-protocol compatibility where the trade is small |
| **Skills** | The team knows one platform deeply | Mostly unavoidable and mostly a benefit; document designs in neutral terms |
| **Contract** | Multi-year spend commitments, termination terms | Negotiate terms deliberately: commitment length, data retrieval period, termination assistance |

The managed services that create lock-in are also where most of cloud's value is. Refusing them to stay portable means paying a certain cost every day (more engineering, more operations) to avoid an uncertain cost that may never arrive. The better goal is **a known, acceptable exit cost**: use the managed services, isolate them behind clean boundaries, keep the data exportable, and write down what leaving would take.

## Portability layers and their limits

| Layer | What it gives you | What it does not |
| --- | --- | --- |
| Containers and Kubernetes | A common packaging and deployment API on every provider and on-premises | Portable load balancers, storage classes, identity or networking; each provider's managed Kubernetes differs at the edges, and you take on running Kubernetes |
| Infrastructure as code (Terraform, OpenTofu) | One language and workflow across providers | Portable definitions; an AWS network module and an Azure one are different code |
| Open data formats and engines | Data that can be read elsewhere; PostgreSQL- or MySQL-compatible services on every provider | Identical behaviour, performance and extensions |
| Open telemetry standards (OpenTelemetry) | Instrumentation that is not tied to a monitoring vendor | A single place to look, unless you build or buy one |
| Your own interfaces (ports and adapters) | Business logic that does not import a provider SDK | Free; someone must write and maintain a second adapter when you actually switch |

Portability layers lower exit cost. They do not make it zero, and each has a running cost. Kubernetes in particular is often adopted "for portability" by teams that would be better served by a simpler compute option, a trade-off covered in [compute, containers and serverless](compute.md).

## Hybrid patterns

| Pattern | What it is | Use it when | Key design concern |
| --- | --- | --- | --- |
| **Extend** | Cloud is an extension of the data centre network; new workloads in cloud call systems of record on-premises | Mid-migration, or systems that will stay for years | Latency and bandwidth on the link; the on-premises system's availability caps the cloud workload's |
| **Tiered** | Front ends and APIs in cloud, back-end data on-premises | Modernizing customer-facing layers ahead of core systems | Caching and asynchronous integration so the back end is not hammered |
| **Burst** | Steady load on-premises, overflow to cloud | Batch, rendering, simulation and other parallel compute with portable jobs | Data must be reachable from both sides; rarely works for stateful transactional systems |
| **DR to cloud** | Production on-premises, recovery environment in cloud | Replacing a second data centre | Regular failover tests; failback is the hard part |
| **Residency split** | Regulated data stays in a country or facility; processing that does not need it runs in cloud | Legal requirement to keep specific data local | A clear classification of what may leave, enforced technically |

Connectivity for all of these is covered in [cloud networking and hybrid connectivity](networking.md). The recurring rule: a hybrid application is as available as the least available thing on its critical path, and that is often the link.

**Hybrid platforms.** Each provider will put its hardware or its control plane in your location:

=== "AWS"

    AWS Outposts (provider-owned racks and servers on your premises running a subset of services), Local Zones (provider-run sites near large cities), and options for running the managed Kubernetes control plane against your own nodes.

=== "Azure"

    Azure Arc (projects servers, Kubernetes clusters and data services running anywhere into the Azure control plane for policy, inventory and management) and Azure Local (formerly Azure Stack HCI; Azure-managed infrastructure on validated hardware in your site).

=== "Google Cloud"

    Google Distributed Cloud (connected and air-gapped variants on your premises) and fleet management for Kubernetes clusters wherever they run, which grew out of the product formerly branded Anthos.

This area is renamed and repackaged often. Check each provider's current documentation for names, supported services and minimum commitments before proposing one. Ask the awkward questions early: which services actually run locally, what happens when the link to the parent region is down, and who replaces a failed disk.

## Edge and IoT in brief

Edge computing means processing data near where it is produced, because of latency, bandwidth, intermittent connectivity or data locality. A typical industrial or retail architecture has five layers.

```mermaid
flowchart LR
    D["Devices and sensors"] --> G["Gateway: protocol translation, buffering"]
    G --> E["Edge compute: filtering, local control, inference"]
    E -- "Intermittent link, store and forward" --> I["Cloud ingestion: message broker, device registry"]
    I --> P["Stream processing and storage"]
    P --> A["Analytics, dashboards, model training"]
    A -. "Configuration, models, updates" .-> E
```

What to get right:

- **Assume the connection will drop.** The edge must keep operating and buffer data (store and forward), and the cloud must tolerate late, duplicated and out-of-order messages.
- **Decide what runs where.** Anything safety-critical or needing a response in milliseconds stays local. Aggregation, fleet-wide analytics and model training belong in the cloud. A useful question: what must still work if the site is offline for a day?
- **Device identity and updates.** Each device needs its own credential (usually a certificate), a registry, a way to revoke it and a secure over-the-air update mechanism. A fleet you cannot patch is a liability with a power supply.
- **Reduce at the edge.** Sending every raw reading is expensive. Filter, aggregate or sample locally and send what has value.
- **Lightweight protocols.** MQTT is the common choice for device messaging; industrial equipment often speaks OPC UA and needs a gateway to translate.

AWS and Azure offer managed IoT ingestion and edge runtimes. Google Cloud retired its own IoT ingestion service and points customers to partners, a useful reminder that service portfolios change and exit plans are not only for whole providers.

## Operating across environments

If you do run more than one environment, decide for each cross-cutting concern whether to **unify** it or **federate** it.

- **Identity: unify.** One corporate identity provider, federated into every cloud. Never separate user directories per cloud.
- **Network: connect deliberately.** Cross-cloud traffic goes over private interconnects at a colocation hub or provider-to-provider links, not ad hoc VPNs, with one address plan covering everything.
- **Observability: unify the view.** Either a third-party platform or one provider's tooling fed from the others, using open instrumentation standards. During an incident nobody should be comparing two dashboards.
- **Security and governance: one policy, several implementations.** Write controls in neutral terms ("no public storage," "audit logs immutable for a year") and implement each natively per cloud. Cross-cloud posture tools can report against the common set.
- **Cost: one report.** A common tagging standard and a single place where finance sees total spend.

## Exit plans and concentration risk

In regulated sectors, especially financial services, rules on outsourcing and operational resilience (for example the EU's Digital Operational Resilience Act and the UK regulators' equivalent expectations) require firms to manage dependence on critical third parties, including cloud providers. Read the actual text with your compliance team; the common thread is that for important functions you need a **documented and credible exit strategy**. These rules are frequently summarized as "regulators require multi-cloud." Generally they do not. They require that you understand the dependency and could leave in an orderly way.

An exit plan worth the name contains:

1. **Scope.** Which services and business functions it covers.
2. **Triggers.** A planned exit (commercial, strategic) and a stressed exit (provider failure, sanctions, sustained outage, regulatory instruction).
3. **Target.** Where each workload would go: another provider, on-premises, or a SaaS alternative.
4. **Dependency inventory.** Every proprietary service in use, with its replacement and the rework involved.
5. **Data extraction.** Volumes, formats, export method, transfer time and egress cost.
6. **Time and cost estimate.** In months and money, per workload.
7. **Contract terms.** Data retrieval period after termination, assistance obligations, commitment penalties.
8. **Testing and ownership.** What has been rehearsed (typically a data export and a rebuild of one representative service elsewhere), how often, and who owns the plan.

A tested exit plan for a single-cloud estate is usually stronger evidence of resilience than an untested claim of portability.

## Worked example: "we need to be multi-cloud to avoid lock-in"

!!! example "Scenario (figures are illustrative)"
    A software company with 40 engineers runs everything on one cloud provider, spending 3 million a year. After a board discussion, the CEO tells you: "We need to be multi-cloud. I don't want one vendor able to hold us hostage." Engineering costs about 6 million a year (40 engineers at a loaded 150,000).

Do not say yes, and do not say no. Find the requirement and price the options.

**What is the fear, specifically?** You ask, and it resolves into three:

1. The provider raises prices sharply and we cannot leave.
2. The provider has a major outage and we are down.
3. A large customer or regulator asks about concentration risk and we have no answer.

**What is each risk worth?**

- *Price.* A 20 percent increase on 3 million is 600,000 a year. Unwelcome, not existential. Cloud list prices have historically been competitive, and the company's commitment contract fixes its rates for the term. The realistic protection is a credible ability to leave, which is leverage at renewal.
- *Outage.* A regional outage is addressed by multi-region design on the same provider (see worked example 2 in [decision making and trade-offs](../mindset/decision-making.md)). A simultaneous failure of every region of a provider is far rarer, and surviving it requires option 4 below.
- *Concentration.* The answer customers and regulators look for is a documented exit plan.

**What would leaving cost today?** A rough estimate: 12 to 18 months of work for a substantial part of the team, perhaps 2.5 million. If the chance of being forced to exit in any given year is taken as 1 in 20, the expected annual cost of that risk is about 125,000.

**The options.**

| Option | What it is | One-off cost | Ongoing cost | What it buys |
| --- | --- | --- | --- | --- |
| 1. Single cloud, managed exit cost | Infrastructure as code, containers, open data formats, provider SDKs behind interfaces, a written exit plan tested annually | About 120,000 (0.8 engineer-years) | About 45,000 a year (0.3 engineer-years) | A credible, costed exit; leverage at renewal; an answer for customers and regulators |
| 2. Selective second cloud | Option 1, plus specific workloads on a second provider where it is clearly better | About 250,000 for a second landing zone, identity and security integration | About 300,000 a year (two engineers) plus cross-cloud data transfer | Best-of-breed services; real second-provider experience |
| 3. Portable everything | Every workload deployable on two clouds; proprietary managed services avoided | Large re-engineering | About 1.2 million a year: 15 percent of engineering capacity (900,000) plus the second platform (300,000), plus weaker discounts | Fast exit; no provider-specific features |
| 4. Active on two clouds | Production runs on both simultaneously | Very large | Roughly double infrastructure (about 3 million a year more) plus the cost of option 3 and cross-cloud data replication | Survives total loss of one provider |

**The comparison.** Option 3 costs around 1.2 million a year to reduce a risk whose expected cost is in the low hundreds of thousands, and it gives up the managed services that let 40 engineers run the platform at all. Option 4 costs more than the entire current cloud bill to protect against an event the business could survive. Option 1 addresses all three stated fears for under 5 percent of option 3's annual cost.

**The recommendation**, in the CEO's terms: "I agree we should never be in a position where a vendor can hold us hostage. The way to get there is to make leaving a known quantity. For about 120,000 this year and 45,000 a year after, we can have a tested exit plan that says exactly how long it would take and what it would cost, and we design so that number goes down over time. That gives us leverage at renewal and a clear answer for customers. Running everything on two clouds would cost over a million a year and slow product delivery, to insure against something that plan already covers. If we later find a workload that is clearly better on another provider, we add it deliberately, and I will bring you the case."

**Review triggers.** Revisit if a customer contract or regulator explicitly requires a second provider, if an acquisition brings one, or if the estimated exit cost rises above an agreed threshold.

!!! note "What made this work"
    The same three moves as before. The stated solution (multi-cloud) became requirements (pricing leverage, outage survival, a concentration-risk answer). Each risk and each remedy got an order-of-magnitude price. And the options were presented as a ladder, with the first rung as a stepping stone to the others, so the CEO is choosing rather than being refused.

## Common mistakes

- **Answering "should we be multi-cloud?" without asking which kind** and for which workload.
- **Treating accidental multi-cloud as a strategy** and never deciding whether to consolidate or invest properly in the second estate.
- **Building to the lowest common denominator** and losing the reason for being in the cloud.
- **Splitting an application from its data across clouds** and paying in latency and egress on every request.
- **Adopting Kubernetes solely for portability** without the team to run it.
- **Claiming portability that has never been tested.** If nobody has deployed it elsewhere, it is not portable, it is hopeful.
- **Designing hybrid systems as if the link never fails.**
- **Ignoring device lifecycle at the edge**: identity, patching and decommissioning.
- **Telling a regulator you are multi-cloud when you mean you have two bills.**

## Check yourself

??? question "A colleague says the company is already multi-cloud because marketing uses one provider and engineering another. Is that a strategy?"
    It is multi-cloud by accident. It may be perfectly fine, but it carries the costs (two sets of foundations, skills and security controls) without anyone having chosen them. The architect's move is to make it deliberate: either consolidate, with a business case, or govern the second estate properly under common identity, policy and cost reporting.

??? question "How would you reduce API lock-in to a provider's proprietary queue service without giving it up?"
    Keep using it, but put it behind an interface the application owns, so business code depends on "publish message" and "consume message" rather than the provider's SDK. Document the semantics you rely on (ordering, delivery guarantees, limits). Switching then means writing one new adapter and re-testing, which you can estimate and put in the exit plan.

??? question "When is cloud bursting a realistic pattern?"
    When the workload is parallel, stateless or loosely coupled to data (batch simulation, rendering, some analytics), packaged portably, and the data it needs is reachable from the cloud without excessive transfer. It is rarely realistic for transactional systems whose state lives in an on-premises database.

??? question "A factory's edge system must keep production running if the internet link fails for eight hours. What does that imply for the design?"
    Control logic and anything safety- or production-critical runs locally with no cloud dependency. Telemetry is buffered at the gateway or edge node with enough storage for well over eight hours and forwarded when the link returns. The cloud side must handle late and duplicate data. Device authentication must not depend on a live cloud call for local operation.

??? question "A regulator asks how you manage concentration risk on your single cloud provider. What do you show them?"
    A documented exit plan: scope, triggers for planned and stressed exits, target alternatives, inventory of provider-specific dependencies and their replacements, data extraction method and timings, cost and time estimates, relevant contract terms, and evidence that parts of it have been tested. Plus the resilience design within the provider (multi-zone, multi-region) for outages.

??? question "Why can splitting spend across two providers increase total cost even if list prices are identical?"
    Committed-spend and volume discounts are tiered, so half the spend on each earns a lower discount on both. You also pay for duplicated foundations and tooling, cross-cloud data transfer, and the engineering time to maintain two platforms. Infrastructure list price is usually the smallest part of the difference.

## Practice

Write a two-page exit plan for one system you know that runs on a public cloud:

1. List every provider-specific service it uses. For each, name the replacement elsewhere and rate the rework as small, medium or large.
2. Quantify the data: volume, format, how you would export it, how long the transfer would take and roughly what egress would cost.
3. Estimate the total exit in engineer-months, and state your confidence.
4. Identify the single change that would most reduce that estimate, and what it would cost to make now.
5. Write the three review triggers that should cause someone to reopen the plan.

Then answer honestly: given that estimate, is the lock-in you have accepted a good trade?

## Go deeper

- Gregor Hohpe, *Cloud Strategy*. The clearest treatment of multi-cloud options, lock-in as a cost to be weighed, and how to discuss both with executives.
- Gregor Hohpe's essay "Don't get locked up into avoiding lock-in," published on Martin Fowler's site.
- The hybrid and multi-cloud sections of each provider's architecture guidance: AWS Prescriptive Guidance on hybrid, the Azure Cloud Adoption Framework hybrid and multicloud scenario, and the Google Cloud hybrid and multicloud architecture patterns.
- The text of the operational resilience and outsourcing rules that apply to your sector, read with your compliance team, not a vendor summary of them.
- The Cloud Native Computing Foundation's documentation for Kubernetes and OpenTelemetry, for what the portability layers do and do not standardize.
- [Migration and modernization](migration.md) in this guide, since an exit is a migration you hope never to run.

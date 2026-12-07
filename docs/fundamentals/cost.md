# Cost and FinOps

<p class="ap-meta">Fundamentals · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Build a monthly cost estimate for a workload from its components, with a range instead of a single number.
    - Explain the cloud pricing models and say when each one fits.
    - Work out unit economics: what one customer or one transaction costs to serve.
    - Name the main cost levers and the hidden traps before they reach the bill.
    - Put a basic business case together: total cost of ownership, payback period, return on investment and net present value.

## Why this matters

Cost is a quality attribute, like performance or availability. An architecture that meets every technical requirement and costs twice what the business can afford is a failed design.

In the cloud, engineers make spending decisions every day. Choosing an instance size, a storage class, a replication setting or a logging level is a purchase. Nobody signs a purchase order, so nobody notices until the invoice arrives. As the architect you make the largest of these decisions, and you will be asked "what will this cost?" in almost every engagement, usually before you have enough information to answer.

You do not need to be an accountant. You need to produce an honest estimate with its assumptions visible, know which design choices move the number, and speak to finance people in terms they recognize. That combination is rarer than it should be, and it earns a great deal of trust.

## CapEx and OpEx

**Capital expenditure (CapEx)** is money spent up front on assets that last years: servers, storage arrays, a data centre fit-out. It is approved in advance and depreciated over time. **Operating expenditure (OpEx)** is ongoing spending: salaries, rent, subscriptions, and cloud bills.

Moving to the cloud shifts infrastructure from CapEx to OpEx. Finance teams care about this for reasons that have nothing to do with technology: budgeting cycles, tax treatment, how profit is reported. Some organizations prefer OpEx for flexibility; others have capital budgets they can spend more easily than operating ones. Ask which applies before assuming "no upfront cost" is a selling point.

The practical difference for you: on-premises capacity is bought for the peak and paid for whether used or not. Cloud capacity is paid for as consumed, which rewards designs that scale down and punishes ones that sit idle.

## How cloud pricing works

Almost every service is priced on some combination of these dimensions.

| Dimension | Unit | Examples |
| --- | --- | --- |
| Compute time | Per instance-hour or second; per vCPU and GB of memory; per function invocation and duration | Virtual machines, containers, functions |
| Storage | Per GB-month, varying by tier | Disks, object storage, database storage, backups, snapshots |
| Requests and operations | Per thousand or million | API calls, object reads and writes, queue messages, database read and write units |
| Data transfer | Per GB | Egress to the internet, between regions, often between zones |
| Provisioned performance | Per unit provisioned | IOPS, throughput, reserved capacity |
| Licences | Per core or user, or bundled into the hourly rate | Commercial operating systems and databases |
| Support | A percentage of spend or a flat fee | Provider support plans |

The one that surprises people is **data transfer**. Sending data into a cloud is generally free. Sending it out to the internet, to another region, and frequently to another zone in the same region, is charged per gigabyte. Architectures that move a lot of data pay for the movement.

### Pricing models for compute

| Model | What it is | Typical saving against on-demand | Choose when | Avoid when |
| --- | --- | --- | --- | --- |
| **On-demand** | Pay by the second or hour, no commitment | None; this is the baseline | New, unpredictable, short-lived or spiky workloads | Steady load that runs all year |
| **Commitment** (reserved instances, savings plans, committed use discounts) | Commit to an amount of usage for one or three years | Substantial; larger for longer terms and upfront payment | A stable baseline you are confident will exist for the term | Usage may shrink, or you may re-architect within the term |
| **Spot or preemptible** | Spare capacity the provider can reclaim at short notice | The deepest, and variable | Fault-tolerant work: batch, CI builds, stateless workers, some analytics | Anything that cannot tolerate interruption |

Discount levels vary by provider, service, region and term, and they change. Check current pricing pages. The sound general pattern is: cover the steady baseline with commitments, the variable layer with on-demand, and interruptible work with spot.

A useful break-even: a one-year commitment at a 30 percent discount pays off if the resource would otherwise run more than 70 percent of the time. Below that, on-demand with scheduling is cheaper.

=== "AWS"
    Savings Plans and Reserved Instances for commitments; Spot Instances for interruptible capacity; the AWS Pricing Calculator for estimates; Cost Explorer and Budgets for tracking.

=== "Azure"
    Reservations and savings plans for commitments; Spot Virtual Machines; Azure Hybrid Benefit for reusing existing licences; the Azure Pricing Calculator; Cost Management for tracking.

=== "Google Cloud"
    Committed use discounts, plus sustained use discounts applied automatically on some services; Spot VMs; the Google Cloud Pricing Calculator; Cloud Billing reports and budgets.

## Total cost of ownership

Total cost of ownership (TCO) is everything it costs to have a system over its life, not just the infrastructure bill. Comparisons go wrong when one side counts everything and the other counts only servers.

What people forget:

- **People.** Engineers to build, operate and be on call. Usually the largest cost of all, and the main thing managed services save.
- **Migration.** The project itself, plus partner fees and tooling.
- **Dual running.** During a migration you pay for the old and new environments at once, often for months.
- **Training and hiring** for the new skills.
- **Data transfer,** including the one-off cost of getting data out of where it is now.
- **Support plans** from the provider and from software vendors.
- **Licences,** including changes in licensing terms when software moves to cloud infrastructure.
- **Non-production environments.** Development, test and staging often add 30 to 60 percent on top of production.
- **Security and compliance tooling,** and observability, which is frequently a top-five line item.
- **On-premises costs that are easy to miss in the comparison:** power, cooling, floor space, hardware refresh every few years, maintenance contracts, and the spare capacity bought for peaks.

## Building an estimate, step by step

1. **List the components** from the architecture diagram. Every box and every arrow that crosses a boundary.
2. **Identify the pricing dimensions** for each (hours, GB, requests, transfer).
3. **Estimate the quantities** from requirements: users, requests per second, data volumes, growth. Write down each assumption.
4. **Apply unit prices** from the provider's pricing calculator for the right region.
5. **Add what the diagram does not show:** non-production, data transfer, logging, backups, support.
6. **Produce a range:** low, expected and high, by varying the two or three assumptions you trust least.
7. **State the top cost drivers** and what would change them.

### Worked example: a three-tier web application

!!! example "A mid-size business application (every unit price here is illustrative; use the provider's pricing calculator for real figures)"
    Stateless application servers behind a load balancer, a managed relational database with a standby in a second zone, a cache, object storage for documents, and outbound internet traffic. A month is taken as 730 hours.

    | Component | Quantity and assumption | Illustrative unit price | Monthly |
    | --- | --- | --- | --- |
    | Application servers | Autoscaling 4 to 10, average 6 instances (4 vCPU, 16 GB) | 0.20 per hour | 6 × 730 × 0.20 = 876 |
    | Database instances | Primary plus standby (8 vCPU, 64 GB) | 1.00 per hour each | 2 × 730 × 1.00 = 1,460 |
    | Database storage | 500 GB, multi-zone | 0.25 per GB-month | 125 |
    | Database backups | 500 GB beyond the included allowance | 0.10 per GB-month | 50 |
    | Cache | 2 nodes | 0.15 per hour | 2 × 730 × 0.15 = 219 |
    | Load balancer | Hourly charge plus usage | Flat estimate | 40 |
    | Object storage | 2,000 GB | 0.023 per GB-month | 46 |
    | Internet egress | 3,000 GB | 0.09 per GB | 270 |
    | NAT gateways | 2 gateways plus 1,000 GB processed | 0.045 per hour; 0.045 per GB | 66 + 45 = 111 |
    | Logs and monitoring | 300 GB ingested | 0.50 per GB | 150 |
    | **Production subtotal** | | | **3,347** |
    | Non-production | Development and staging at 40 percent of production | | 1,339 |
    | Support plan | 10 percent of the above | | 469 |
    | **Expected monthly total** | | | **about 5,150** |

    That is roughly 62,000 a year.

    **Sensitivity.** The three assumptions you trust least are average instance count, egress volume and whether commitments are bought.

    | Scenario | What changes | Monthly total |
    | --- | --- | --- |
    | Low | Average 4 app instances; 2,000 GB egress; one-year commitment giving 30 percent off app and database instance hours | about 3,600 |
    | Expected | As in the table | about 5,150 |
    | High | Average 9 app instances; 6,000 GB egress; 600 GB of logs | about 6,500 |

    Checking the low case: application servers 4 × 730 × 0.20 × 0.7 = 409; database instances 1,460 × 0.7 = 1,022; egress 2,000 × 0.09 = 180; everything else unchanged at 741. Production is 2,352. Add 40 percent for non-production (941) and 10 percent support (329) for a total of about 3,620.

    **What to say with it.** "Expect about 5,000 a month, in a range of 3,600 to 6,500. The database is the largest item, close to half of production cost once its storage and backups are included, and it is fixed regardless of traffic. Traffic-dependent costs are the application servers and egress. A one-year commitment on the database is the first optimization once the size is confirmed. Network and logging together are about 16 percent of production, which nobody would have guessed from the diagram."

Notice what the example teaches. The items people remember (application servers) are about a quarter of production cost. The managed database, which does not scale down at night, dominates. And the items nobody draws (egress, NAT, logging, non-production, support) add up to more than the application tier.

## Unit economics

A total bill tells you little. Whether 5,000 a month is good depends on what it buys. Unit economics expresses cost per unit of business value: per customer, per order, per active user, per report generated.

!!! example "A SaaS product (illustrative)"
    The platform above serves 400 business customers who each pay 300 a month, and processes 1.2 million transactions a month.

    - Cost per customer: 5,150 ÷ 400 = about 12.90 a month, which is 4.3 percent of that customer's revenue.
    - Cost per transaction: 5,150 ÷ 1,200,000 = about 0.0043.

    Now split fixed from variable. The database, cache, non-production and their share of support are largely fixed; application servers, egress and logs grow with usage. If doubling customers would add about 1,500 a month, the **marginal** cost of a customer is about 1,500 ÷ 400 = 3.75, far below the average of 12.90. The product becomes more profitable as it grows.

    Tagging by tenant then shows that the largest customer drives 30 percent of the bill, about 1,550 a month, while paying the same 300 as everyone else. That is a pricing conversation the business could not have had without the architecture exposing the data.

Two uses for this. First, it turns cost growth from an alarm into a judgment: a bill that rises 40 percent while transactions rise 60 percent is good news. Second, it makes trade-offs concrete: "this feature adds 0.002 per transaction" is something a product manager can decide on.

## The main cost levers

Roughly in the order to pull them.

1. **Turn off what is not used.** Idle instances, unattached disks, old snapshots, forgotten test environments, load balancers pointing at nothing.
2. **Rightsize.** Most instances are over-provisioned. Look at actual CPU and memory over a few weeks and step down. Do this before buying commitments, or you commit to waste.
3. **Schedule.** A development environment needed 12 hours a day on weekdays runs 60 of 168 hours. Switching it off outside those hours saves about 64 percent of its compute.
4. **Autoscale** to follow demand instead of provisioning for peak.
5. **Tier storage and set lifecycle rules.** Move infrequently read data to cheaper classes and delete what has expired. Check retrieval fees and minimum storage durations on archive tiers.
6. **Buy commitments** for the stable baseline that remains.
7. **Use spot capacity** for interruptible work.
8. **Change the architecture.** Cache to shrink the database. Put a content delivery network in front of static content to cut origin load and egress. Move spiky, low-volume workloads to serverless so idle time costs nothing. Replace self-managed software with a managed service when the saved engineering time outweighs the price premium. Use more efficient processor families where the software supports them.
9. **Design data transfer deliberately.** Keep chatty components in the same zone or region, use private endpoints to reach provider services, compress, and avoid moving data you could process in place.

Levers 1 to 7 are operational and reversible. Lever 8 is where the largest savings usually are, and it is the architect's.

## Hidden cost traps

- **NAT gateways.** An hourly charge per gateway plus a per-gigabyte processing charge on everything that passes through. Container image pulls and traffic to the provider's own storage service through a NAT are a classic source of large surprise bills; private endpoints avoid it.
- **Cross-zone and cross-region transfer.** Replication, chatty microservices spread across zones, and multi-region designs all pay per gigabyte.
- **Idle and orphaned resources.** Stopped instances still pay for their disks. Snapshots outlive the volumes they came from. Reserved IP addresses not attached to anything are charged.
- **Log ingestion.** Debug-level logging at production volume, priced per gigabyte ingested and again for retention. Sample, filter, and set retention by need.
- **Over-provisioned performance.** Provisioned IOPS or throughput set high "to be safe" and never revisited.
- **Per-request pricing at scale.** Serverless and per-operation database pricing is cheap at low volume and can exceed provisioned capacity at sustained high volume. Find the crossover point for your workload.
- **Managed service minimums.** Some services have a meaningful fixed monthly floor per cluster or per environment, multiplied by every environment you create.
- **Licensing.** Commercial database and operating system licences can exceed the infrastructure cost they run on.

## FinOps

FinOps is the practice of bringing engineering, finance and business together to manage cloud spending, on the principle that the people who make the spending decisions should see and own the result. The FinOps Foundation describes three phases that repeat continuously.

```mermaid
flowchart LR
    A["Inform: visibility, allocation, budgets, forecasts"] --> B["Optimize: rightsizing, commitments, architecture changes"]
    B --> C["Operate: policies, automation, regular reviews"]
    C --> A
```

What you need in place as an architect:

- **Tagging and allocation.** Every resource carries tags for at least owner, application, environment and cost centre, enforced by policy at creation. Separate accounts, subscriptions or projects per workload and environment make allocation far easier than tags alone. Untagged spend is unowned spend.
- **Showback and chargeback.** Showback reports each team's costs to them. Chargeback bills them internally. Start with showback; visibility alone changes behaviour.
- **Budgets and anomaly alerts.** A budget per workload with alerts at, say, 50, 80 and 100 percent of the forecast, plus anomaly detection for sudden changes. A runaway process should be noticed in hours, not at month end.
- **A regular review.** Monthly, with engineering present, looking at unit costs and the top movers.

## Building a business case

Sooner or later you will need to justify a spend to someone who thinks in financial terms. Four ideas cover most conversations.

- **TCO comparison:** the full multi-year cost of each option, side by side.
- **Payback period:** how long until cumulative savings equal the upfront investment.
- **Return on investment (ROI):** net benefit divided by cost, over a stated period.
- **Net present value (NPV):** the value of future savings in today's money, minus the investment. Money next year is worth less than money now, so future amounts are discounted at a rate the finance team will give you. Positive NPV means the investment creates value.

!!! example "A migration business case (illustrative)"
    Running a platform on-premises costs 520,000 a year, counting hardware refresh, data centre, licences and staff time. In the cloud it is estimated at 370,000 a year. The one-off cost of moving (project, dual running, training) is 400,000.

    - Annual saving: 520,000 − 370,000 = 150,000.
    - Payback period: 400,000 ÷ 150,000 = 2.67 years, or about two years and eight months.
    - Five-year ROI: total savings 750,000, less the 400,000 investment, gives a net benefit of 350,000. 350,000 ÷ 400,000 = 87.5 percent.
    - NPV at an 8 percent discount rate: five annual savings of 150,000 are worth about 599,000 today (150,000 × 3.993). Subtract the 400,000 investment: about 199,000 positive.

    Then show the sensitivity. If the cloud run cost comes in 20 percent higher, at 444,000, the annual saving falls to 76,000, payback stretches beyond five years, and NPV at 8 percent turns negative (76,000 × 3.993 is about 303,000, less than the 400,000 invested). The case depends heavily on the run-cost estimate, so that is the number to firm up before anyone signs.

Cost is rarely the whole case, and often not the strongest part. Speed of delivery, risk reduction (hardware at end of support, a data centre lease expiring) and new capability usually matter more. Put numbers on those where you can and state them plainly where you cannot.

## Talking about cost

- **Lead with the range and the drivers,** not a single figure. A single figure will be remembered as a promise.
- **Speak in business units.** "About 13 per customer per month" lands better than a list of instance types.
- **Separate one-off from recurring,** and fixed from variable.
- **Never say "the cloud is cheaper."** It can be cheaper, the same, or more expensive, depending on the workload and how well it is run. Say what this workload will cost and why.
- **Show the trade.** "The second region adds about 15 percent and buys a one-hour recovery time" lets an executive decide. Cost trades against availability, performance, security and delivery speed, and making those trades visible is your job. The worked example in [decision making and trade-offs](../mindset/decision-making.md) shows the pattern, and [reliability and disaster recovery](reliability.md) explains the options being priced.
- **Do not optimize too early.** Engineer time costs more than most resources. Saving 200 a month with a week of work is a loss.

## Common mistakes

- **Estimating only the boxes on the diagram** and omitting transfer, logging, backups, non-production and support.
- **Giving a single number** with no range and no stated assumptions.
- **Comparing cloud infrastructure cost to on-premises hardware cost** and leaving out people, facilities and refresh cycles on one side or the other.
- **Lifting and shifting peak-sized servers** unchanged, then concluding the cloud is expensive.
- **Buying commitments before rightsizing,** or for workloads about to be re-architected.
- **No tagging or account structure,** so nobody can say which system the money went to.
- **Treating cost as a one-time exercise** at design, rather than something reviewed monthly.
- **Cutting cost by quietly cutting resilience,** for example removing the standby database, without the business agreeing to the new risk.

## Check yourself

??? question "A stakeholder asks for a cost before the requirements are settled. What do you give them?"
    A rough range with the assumptions written down, and the two or three assumptions that drive it most. For example: "between 4,000 and 9,000 a month, depending mainly on data volume and whether we need a second region; I can narrow it once those are known." Refusing to estimate is unhelpful; a single precise number is misleading.

??? question "A workload runs eight hours a day on weekdays. Should you buy a one-year commitment at a 30 percent discount?"
    No. It runs 40 of 168 hours, about 24 percent of the time. A commitment bills for every hour, so you would pay 70 percent of the full-time price for something you could run on-demand at 24 percent. Schedule it and stay on-demand.

??? question "The monthly bill went from 20,000 to 26,000. Is that a problem?"
    It depends on the unit cost. If transactions grew 50 percent while cost grew 30 percent, cost per transaction fell and the system is scaling efficiently. If usage was flat, something changed: find the top movers by service and tag. A total without a denominator cannot be judged.

??? question "In the worked estimate, what is the first optimization you would look at and why?"
    The database. It is the largest line, close to half of production cost including storage and backups, and it runs constantly, so it is the natural candidate for a commitment once sizing is confirmed from real utilization. Rightsize first, then commit. After that, look at whether non-production needs the same database class and whether it can be stopped out of hours.

??? question "A team's private subnets send all traffic to the provider's object storage through NAT gateways, and the bill is high. What do you change?"
    Add a private endpoint for the storage service so that traffic stays on the provider's network and bypasses the NAT gateway's per-gigabyte processing charge. Then check what else flows through the NAT, such as image pulls and package downloads, and apply the same approach or caching.

??? question "A migration shows a payback period of four years. Is it a bad investment?"
    Not necessarily. Payback measures only how fast the cash returns. If the current hardware is at end of support, the data centre lease is ending, or the business cannot deliver features on the old platform, those risks and opportunities belong in the case. State them alongside the financial figures, and check whether the organization has a required payback threshold.

## Practice

Estimate a workload you know, or use this one: an internal application with 2,000 users, three application servers, a managed database with a standby, 1 TB of object storage growing by 50 GB a month, and 500 GB of internet egress a month.

1. List every component, including the ones not on the diagram.
2. Use a provider's pricing calculator to price it for one region. Record each assumption.
3. Produce low, expected and high monthly figures by varying your two least certain assumptions.
4. Work out the cost per user per month.
5. Name the top three cost drivers and one architectural change that would reduce each.
6. Write the three sentences you would say to a finance director.

If you can get the real bill for a comparable system, compare it with your estimate line by line. The lines you missed are your personal checklist for next time.

## Go deeper

- J.R. Storment and Mike Fuller, *Cloud FinOps*. The standard text on the practice.
- The FinOps Foundation's FinOps Framework. Phases, capabilities and maturity model.
- The cost optimization pillar of the AWS Well-Architected Framework, the Azure Well-Architected Framework and the Google Cloud Well-Architected Framework.
- Each provider's pricing calculator and its documentation on data transfer pricing. Read the data transfer pages closely; they repay the effort.
- Gregor Hohpe, *Cloud Strategy*. Clear chapters on cloud economics and why savings depend on how you use the platform.
- Any introductory corporate finance text for payback, ROI and NPV; a single chapter is enough.

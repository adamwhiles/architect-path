# Well-Architected, adoption frameworks and landing zones

<p class="ap-meta">Cloud · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Use the Well-Architected frameworks of AWS, Azure and Google Cloud as a structured way to find risk, not as a list to recite.
    - Plan and run a well-architected review, and turn its findings into a prioritised plan a team will actually carry out.
    - Explain what a Cloud Adoption Framework is for and which parts a solution architect uses.
    - Describe the components of a landing zone and sketch a reference layout on any of the three providers.
    - Use reference architectures and enterprise architecture frameworks as inputs without copying them blindly.

## Why this matters

Sooner or later someone will ask you, "Is this well-architected?" or "Does this follow the framework?" The question sounds like a request for a certificate. It is really a request for assurance: have we thought about the things that hurt later?

The provider frameworks are useful because they are other people's scar tissue, organised. Each one is a long list of questions that experienced architects wish someone had asked earlier. You do not need to memorise them. You need to know how they are structured, how to run a review with them, and how to keep the result from becoming a 90-item spreadsheet that nobody acts on.

Landing zones are the other half of this chapter. They are where the framework's advice about identity, networking, logging and guardrails gets built once so that every workload inherits it. A solution architect who understands the landing zone designs workloads that fit it. One who does not ends up arguing with the platform team in week six.

## The Well-Architected frameworks

All three providers publish a framework with the same shape: a small number of **pillars**, each with **design principles** and a set of **questions** with recommended practices. The pillars are the quality attributes from [requirements and quality attributes](../mindset/requirements.md), grouped the way cloud operations teams think about them.

| Concern | AWS Well-Architected Framework | Azure Well-Architected Framework | Google Cloud Well-Architected Framework |
| --- | --- | --- | --- |
| Running and changing the system | Operational Excellence | Operational Excellence | Operational excellence |
| Protecting systems and data | Security | Security | Security, privacy and compliance |
| Staying up and recovering | Reliability | Reliability | Reliability |
| Using resources effectively | Performance Efficiency | Performance Efficiency | Performance optimization |
| Spending deliberately | Cost Optimization | Cost Optimization | Cost optimization |
| Environmental impact | Sustainability | Addressed through guidance rather than a separate pillar | Sustainability, a more recent addition |

AWS and Google Cloud have six pillars and Azure has five. Google Cloud's framework was previously called the Architecture Framework and has been reorganised more than once. Pillar names and counts shift over time, so check each provider's current documentation before you quote them in a deliverable.

### What each pillar is really asking

Strip away the provider vocabulary and each pillar comes down to a few questions.

**Operational excellence.** Can you deploy a change safely on an ordinary afternoon? Is the infrastructure defined in code? When something breaks, how do you find out, who responds, and what do you learn afterwards? See [operations, observability and delivery](../fundamentals/operations.md).

**Security.** Who and what can access each resource, and is that the minimum needed? Is data encrypted at rest and in transit, and who holds the keys? What is exposed to the internet? Would you detect misuse, and how fast? See [security architecture](../fundamentals/security.md) and [cloud identity, security and governance](security-governance.md).

**Reliability.** What are the availability and recovery targets, and does the design meet them by arithmetic rather than hope? What happens when a zone, a dependency or a deployment fails? Have the backups been restored and the failover exercised? See [reliability and disaster recovery](../fundamentals/reliability.md).

**Performance.** Are the resource types right for the workload? How does the system behave at peak and beyond it? What do you measure, and what do you do when it degrades?

**Cost.** Who owns the bill for this workload? Is spend attributed, forecast and reviewed? Are you paying for capacity nobody uses? Are pricing models matched to usage patterns? See [cost and FinOps](../fundamentals/cost.md).

**Sustainability.** Is the workload using the fewest resources that meet the need, in regions and at times that reduce its footprint? In practice most sustainability improvements are also cost improvements.

### Lenses, workload guides and perspectives

Each provider extends the base framework for particular kinds of system. AWS calls these **lenses** (serverless, SaaS, machine learning, generative AI and many industry lenses). Azure publishes **workload guidance** (mission-critical, SaaS, AI and others). Google Cloud publishes **perspectives** (for example AI and machine learning, and financial services). When you review a workload of one of those types, use the matching extension. It asks sharper questions than the general framework.

### The pillars conflict, and that is the point

The frameworks are not a list of things to maximise. Improving one pillar usually costs another:

- A second region improves reliability and can roughly double cost.
- Encrypting with customer-managed keys in a hardware module improves the security posture and adds operational work and a new way to lose access to data.
- Aggressive rightsizing cuts cost and removes the headroom that protected performance.

A review does not conclude "all pillars satisfied". It concludes "given what this workload is for, these are the trade-offs we have made on purpose and these are the risks we have not yet addressed". That is the same [trade-off thinking](../mindset/decision-making.md) as everywhere else in this guide, applied with a checklist to make sure nothing is forgotten.

!!! warning "Reciting the pillars is not architecture"
    In interviews and client meetings, naming every pillar proves you have read a web page. What demonstrates competence is using one of them: "On reliability, the target is 99.9 percent, but the database is in a single zone, so a zone failure is a multi-hour outage. That is the first thing I would fix."

## Running a well-architected review

A review is a structured conversation with the people who build and run a workload, followed by a prioritised list of improvements. Providers offer tooling for it: the AWS Well-Architected Tool, the Azure Well-Architected Review assessment and review guidance in Google Cloud's framework documentation. The tooling records answers. The value comes from the conversation.

### When

- Before a significant launch, with enough time left to act on findings: weeks, not days.
- After a serious incident, alongside the incident review.
- Periodically for important workloads. Annually is common.
- Before a major change in scale, such as a new market or a large customer.

### Who and how long

| Role | Why they are needed |
| --- | --- |
| Facilitator (you) | Asks the questions, keeps it moving, stays neutral |
| Technical lead or lead developer | Knows how it really works |
| Operations or site reliability engineer | Knows how it really fails |
| Security representative | Knows the policies and the exceptions |
| Product or business owner | Decides which risks matter; can say what an hour of downtime costs |

Allow three to four hours for one workload, split into two sessions. A full day for a single workload means you are going too deep; fifteen workloads in a day means you are filling in a form.

### How to conduct it

1. **Scope one workload.** "The booking service", not "our cloud". Collect the architecture diagram, the targets and the last few incident reports beforehand.
2. **Establish the business context first.** What is it for, who uses it, what are the availability and recovery targets, what would a bad day look like? Without this you cannot judge whether a finding matters.
3. **Walk the pillars as open questions.** Ask "walk me through what happens when you deploy" rather than "do you have automated deployments, yes or no". The gap between the answer and the diagram is where the findings are.
4. **Make it blameless.** You are reviewing a system, not people. If the team feels audited, they will give you the answers that end the meeting.
5. **Record findings as risks, not as missing practices.** "No multi-zone database" is a practice gap. "A zone failure causes an outage of several hours and possible loss of the last five minutes of bookings" is a risk the business owner can weigh.

### Prioritising

A review of a typical workload produces 20 to 40 findings. Presenting them all with equal weight guarantees that nothing happens. Score each on two dimensions, **risk** (likelihood and impact, judged against the business context) and **effort**, then sort:

| | Low effort | High effort |
| --- | --- | --- |
| **High risk** | Do now | Plan, fund and schedule |
| **Low risk** | Do when convenient | Consciously accept and record |

The bottom-right box matters as much as the top-left. Explicitly accepting a risk, with the business owner's name next to it, is a legitimate outcome and far better than an ignored backlog item.

## Worked example: reviewing a booking service

!!! example "Scenario (illustrative)"
    A group of 40 medical clinics runs an online appointment booking service. It was built quickly two years ago by three developers, who also operate it. It handles about 9,000 bookings a day, almost all between 07:00 and 19:00. The stated target is 99.9 percent availability during opening hours. Monthly cloud spend is about 14,000. A new contract will triple the number of clinics in six months, and the head of digital asks you for a review.

After two sessions you have 27 findings. These are the ones that matter:

| # | Pillar | Finding, stated as a risk | Risk | Effort |
| --- | --- | --- | --- | --- |
| 1 | Reliability | Database runs in a single zone. A zone failure stops all bookings for hours, against a target that allows only about four opening hours of downtime a year. | High | Low |
| 2 | Reliability | Backups run nightly but have never been restored. Recovery time and whether the backups work are unknown. | High | Low |
| 3 | Security | All three developers share one administrator login to the cloud console, without multi-factor authentication. A leaked password is full compromise, with no audit trail of who did what. | High | Low |
| 4 | Security | The database accepts connections from any internet address, protected only by a password. | High | Low |
| 5 | Operations | Deployments are done by hand from a laptop. Two of the last four incidents were deployment errors. | High | Medium |
| 6 | Operations | The only alert is on CPU. The last outage was reported by a clinic receptionist. | Medium | Low |
| 7 | Performance | No load test has ever been run. Behaviour at three times current volume is unknown. | High, given the contract | Medium |
| 8 | Cost | Application servers are sized for peak and run around the clock, although traffic is near zero for twelve hours a day. | Low | Medium |
| 9 | Reliability | The service runs in one region. A regional outage means a full outage. | Low | High |

Check on finding 1: opening hours are 12 hours a day, about 4,380 hours a year. A 99.9 percent target allows 0.1 percent of that, about 4.4 hours; if clinics are closed on Sundays the budget is nearer 3.8 hours. Either way, a single zone incident consumes the whole year's allowance.

**The remediation plan** you present has three horizons and one explicit acceptance.

*Within two weeks, no funding needed.* Individual identities with multi-factor authentication for every person (3). Restrict database network access to the application subnet (4). Enable the multi-zone option on the managed database, a configuration change with a short maintenance window (1). Restore last night's backup into a scratch environment and time it (2). Add alerts on error rate and on a synthetic booking made every five minutes (6).

*Within the quarter, before the new clinics arrive.* Build a deployment pipeline with an automated rollback (5). Run a load test at three and five times current volume and fix what it finds (7). These two need about six weeks of one developer's time, so they need the head of digital to protect that time.

*After the growth lands.* Introduce autoscaling and a schedule that scales in overnight (8). At 14,000 a month, of which compute is perhaps 5,000, the saving might be 1,500 to 2,000 a month. It is worthwhile, and it is not urgent.

*Accepted.* Single region (9). A second region would add roughly 30 to 50 percent to the bill and significant engineering for a risk that is rare. The business owner accepts it, with a review trigger: revisit if a contract requires it or if the service starts handling clinical data rather than appointments.

The remaining 18 findings go in an appendix. The head of digital sees one page: five things this fortnight, two this quarter, one later, one accepted. That is a review people act on.

## Cloud Adoption Frameworks

Where Well-Architected looks at one workload, a **Cloud Adoption Framework (CAF)** looks at the whole organization's move to cloud: strategy, people, governance and platform.

| Framework | How it is organised |
| --- | --- |
| AWS Cloud Adoption Framework | Six perspectives: Business, People, Governance, Platform, Security, Operations |
| Microsoft Cloud Adoption Framework for Azure | A sequence of methodologies: Strategy, Plan, Ready, Adopt, Govern, Secure, Manage |
| Google Cloud adoption framework | Four themes (Learn, Lead, Scale, Secure) assessed against three maturity phases (tactical, strategic, transformational) |

You will rarely apply a CAF end to end; that is a transformation programme run over years. As a solution architect you use them in three ways:

- **As a checklist of what else has to be true** for your design to succeed. A technically sound migration fails if nobody has been trained to operate the target, finance cannot read the bill, or there is no agreed way to grant access. The CAFs name those dependencies.
- **As a shared vocabulary with the client.** If their programme is organised around a CAF, map your deliverables to its stages.
- **As the source of landing zone guidance.** In all three, the platform or "ready" section is where landing zones are defined.

## Landing zones

A **landing zone** is a pre-built, governed cloud environment that workloads are deployed into. It answers, once and for everyone, the questions every workload would otherwise answer separately and inconsistently: where does this live in the hierarchy, how do people sign in, how does it connect to the network, where do its logs go, and what is it not allowed to do?

### The components

| Component | What it settles |
| --- | --- |
| Resource hierarchy | The account, subscription or project structure; how production is separated from non-production; where new workloads are placed (see [cloud foundations](foundations.md)) |
| Identity and access | Federation with the corporate directory, role definitions, privileged access process, break-glass accounts |
| Network topology | Address plan, hub-and-spoke or equivalent, connectivity to on premises, central egress and inspection, DNS (see [cloud networking](networking.md)) |
| Security baseline | Preventive guardrails, encryption defaults, threat detection, vulnerability scanning |
| Logging and monitoring | Central, tamper-resistant audit logs; a place for security and platform telemetry |
| Guardrails as policy | Rules enforced in code: allowed regions, no public storage, mandatory tags |
| Cost management | Budgets, alerts, tagging standard, attribution to owners |
| Workload vending | An automated way to create a new, compliant account, subscription or project in hours |

### A reference layout

The same shape appears on every provider, with different nouns.

```mermaid
flowchart TD
    ROOT["Organization root"] --> PLAT["Platform"]
    ROOT --> WORK["Workloads"]
    ROOT --> SAND["Sandbox"]
    PLAT --> IDEN["Identity"]
    PLAT --> LOGS["Log archive and security tooling"]
    PLAT --> CONN["Connectivity hub"]
    WORK --> PROD["Production"]
    WORK --> NONP["Non-production"]
    PROD --> A1["Workload A, prod"]
    NONP --> A2["Workload A, test"]
    CONN -. "private network" .-> A1
    CONN -. "private network" .-> A2
    CONN -. "dedicated link or VPN" .-> ONP["On-premises"]
```

Platform components are owned by a central team. Each workload gets its own container per environment, attached to the shared network and inheriting guardrails from above. The sandbox is where people experiment, with tight budgets and no connection to anything that matters.

=== "AWS"

    AWS Organizations supplies the hierarchy; **AWS Control Tower** sets up and governs a multi-account landing zone with a log archive account, an audit account, guardrails and an account factory. The Landing Zone Accelerator on AWS is a more configurable option often used in regulated sectors. Guardrails are service control policies plus detective rules; sign-in is through IAM Identity Center; the network hub is typically a transit gateway in a dedicated network account.

=== "Azure"

    **Azure landing zones** is the reference architecture in the Microsoft Cloud Adoption Framework. It separates a *platform landing zone* (identity, management, connectivity subscriptions) from *application landing zones*, arranged under management groups. Azure Policy enforces guardrails; accelerators in Bicep and Terraform deploy the structure; "subscription vending" is the term for automated workload onboarding. The network hub is a hub virtual network or Virtual WAN.

=== "Google Cloud"

    Google publishes landing zone design guidance and an **enterprise foundations blueprint** with Terraform that builds the organization, folders, projects, Shared VPC networking, centralised logging and organization policies. A project factory provides workload vending. Shared VPC host projects play the role of the connectivity hub.

Names and tooling in this area change frequently. Confirm the current recommended approach in the provider's documentation before you propose one.

### How much landing zone do you need?

A startup with one product does not need a twelve-account structure in week one. A bank cannot begin without one. Size it to the organization:

- **Minimum for anyone:** separate production from everything else at the hierarchy level; federated sign-in with multi-factor authentication; central audit logging that workload teams cannot delete; a budget alert; an address plan that will not collide with future networks.
- **Add as you grow:** workload vending, a network hub, policy as code, central security tooling.

The expensive mistake is not building too little at the start. It is building in a way that cannot be extended: overlapping IP ranges, workloads sharing one account, identities created locally instead of federated. Those are one-way doors.

!!! tip "As the solution architect for a workload"
    Ask for the landing zone documentation in your first week and find out four things: which guardrails will block parts of your design, how you obtain a new environment and how long it takes, what the network gives you by default (egress, DNS, on-premises routes), and who approves exceptions. Design inside those answers or raise the conflict early.

## Operating models: who runs the platform?

A landing zone needs an owner. Two patterns are common, and organizations often move from the first to the second.

A **Cloud Center of Excellence (CCoE)** is a cross-functional group that sets standards, builds the first landing zone and helps early teams. It works well at the start of adoption. Its failure mode is becoming a gate: a committee every team queues for, which produces documents rather than capability.

A **platform team** treats the cloud foundation as an internal product, with workload teams as customers. It provides paved roads: templates, pipelines and self-service that make the compliant way the easy way. Its failure mode is building a platform nobody asked for.

The question to ask a client: "If a team needs a new production environment, what happens and how long does it take?" The answer tells you which model they have and how well it works.

## Using reference architectures without cargo-culting

Every provider publishes hundreds of reference architectures. They are valuable starting points and dangerous finishing points, because a reference architecture is the answer to somebody else's requirements.

Use them like this:

1. **Find the stated assumptions.** What scale, availability target and team does this design presume? If it does not say, infer it from the components.
2. **Compare with your ranked drivers.** A reference design for global scale brings multi-region data replication that a regional business will pay for and never use.
3. **Remove what you cannot justify.** For each box, ask what requirement it serves. If there is none, take it out.
4. **Add what your context needs** and the reference omits. Most leave out the dull parts: identity integration, on-premises connectivity, operations, cost.
5. **Record what you changed and why.** That turns "we copied the vendor diagram" into a design.

## Where TOGAF and enterprise architecture fit

TOGAF is the best-known enterprise architecture framework. Its core is the Architecture Development Method, a cycle running from business architecture through information systems and technology architecture to migration planning and governance. Large organizations, particularly governments, banks and consultancies, use it or something derived from it, and some job adverts ask for the certification.

As a solution architect you do not need to practise TOGAF, and treating it as a design method will slow you down. What you need from enterprise architecture is narrower: know that the organization has principles, standards and a target state; find them before you design; show how your solution conforms or where it needs an exception; and be able to talk to an architecture review board in its own terms. If your employer or clients work that way, the foundation-level material is worth a few days. Otherwise, the habit of asking "what standards and roadmaps does this need to fit?" gives you most of the benefit.

## Common mistakes

- **Treating a review as an audit.** Teams hide problems from auditors and share them with colleagues.
- **Delivering every finding with equal weight,** so that none is acted on.
- **Reviewing without business context,** which makes it impossible to tell a critical risk from a theoretical one.
- **Chasing every pillar to the maximum** instead of choosing the trade-offs the workload warrants.
- **Building the landing zone after the workloads,** then retrofitting network ranges and identity under live systems.
- **Over-building the landing zone** for a team of ten, or under-building it for a regulated enterprise.
- **Copying a reference architecture** with components nobody can explain.
- **Designing a workload without reading the platform's guardrails,** and finding out in the deployment pipeline.

## Check yourself

??? question "A stakeholder asks, 'Is our system well-architected?' How do you answer usefully?"
    Reframe it: well-architected for what? Establish the workload's targets, then say you can run a structured review against the provider's framework that yields a prioritised list of risks, with a recommendation for each: fix now, plan, or accept. The outcome is a set of deliberate trade-offs, not a pass mark.

??? question "A review produces 35 findings. The team has capacity for about five this quarter. What do you do?"
    Score each on risk, judged against the business context, and on effort. Present the high-risk, low-effort items as the immediate plan, the high-risk, high-effort items as funded work with dates, and ask the business owner to explicitly accept the low-risk, high-effort ones. Put the rest in an appendix.

??? question "What is the difference between a Well-Architected framework and a Cloud Adoption Framework?"
    Well-Architected assesses a single workload's design against quality pillars. A Cloud Adoption Framework addresses the organization's whole move to cloud: strategy, skills, governance, platform and operations. One reviews a system; the other guides a programme.

??? question "Name four things a landing zone decides so that workload teams do not have to."
    Any four of: where the workload sits in the resource hierarchy, how people authenticate and what roles exist, how the workload connects to the network and to on premises, where audit logs go, which guardrails apply, how cost is tagged and attributed, and how a new environment is requested.

??? question "You find a provider reference architecture that closely matches your project. What do you do before adopting it?"
    Identify the scale and availability assumptions behind it, compare them with your ranked drivers, remove components no requirement justifies, add the omitted concerns such as identity integration and operations, and record the changes with reasons.

??? question "A client's cloud team reviews every infrastructure change in a weekly meeting and teams wait up to three weeks. What is the underlying problem and what would you suggest?"
    The central team has become a gate rather than an enabler. Suggest moving the rules into automated guardrails and pre-approved templates, so compliant changes need no meeting, and reserving human review for genuine exceptions. That is the shift from a committee to a platform product.

## Practice

Run a **lightweight review** of a workload you have access to. If you have none, use a public reference architecture and play the sceptic.

1. Write three sentences of business context, including an availability target and what an hour of downtime means.
2. For each pillar, write the two questions you think matter most for this workload and answer them honestly.
3. Record every gap as a risk statement: "if X happens, the consequence is Y".
4. Place each risk in the two-by-two of risk and effort.
5. Produce a one-page plan: do now, plan and fund, accept.

Then find out what landing zone, if any, the workload sits in, and list two guardrails it enforces. If you cannot find out, that is your first finding.

## Go deeper

- The AWS Well-Architected Framework, the Azure Well-Architected Framework and the Google Cloud Well-Architected Framework. Read one pillar in full from each rather than skimming all of them.
- The lens, workload or perspective that matches your current project, for example the serverless or SaaS guidance.
- The Microsoft Cloud Adoption Framework "Ready" methodology and Azure landing zone documentation; AWS Control Tower and AWS multi-account strategy guidance; the Google Cloud landing zone design guide and enterprise foundations blueprint.
- Matthew Skelton and Manuel Pais, *Team Topologies*. The clearest treatment of platform teams and why they succeed or fail.
- Gregor Hohpe, *Cloud Strategy*. On operating models and the organizational side of adoption.
- The TOGAF Standard, introduction and Architecture Development Method overview, if your organization uses it.

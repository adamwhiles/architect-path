# Certifications and study plan

<p class="ap-meta">Practice · About 40 minutes</p>

!!! abstract "What you will be able to do"
    - Explain honestly what a certification proves, what it does not, and how a hiring manager reads one.
    - Choose a sensible order of certifications for AWS, Azure or Google Cloud, and decide which vendor-neutral ones are worth your time.
    - Study in a way that builds usable skill, not just a pass mark.
    - Follow a twelve-week plan for an associate-level architect exam and a six-month plan that combines this guide, one certification and one portfolio project.
    - Run hands-on labs without an unpleasant bill.

## Why this matters

Certifications are the most visible credential in cloud architecture and the most misunderstood. Some people collect ten of them and cannot design a network. Others refuse to take any on principle and then lose interviews to candidates whose CVs passed the keyword filter. Both are avoidable.

Treat a certification as a tool with two specific uses. It forces you to cover a provider's whole surface area instead of only the corner your current job touches, and it gets your CV past a screen run by someone who cannot assess architecture skill directly. It does neither of the things people hope for: it does not make you an architect, and it does not make you feel like one. That comes from making decisions and defending them, which is what the rest of this guide is for.

## What a certification proves and what it does not

| A certification does show | A certification does not show |
| --- | --- |
| You have surveyed the provider's services and know roughly what each is for | You have run any of them in production |
| You can pick a reasonable service for a textbook scenario | You can find out what the real requirement is when nobody states it |
| You were disciplined enough to study for some weeks | You can explain a trade-off to an executive or a sceptical engineer |
| You know the provider's recommended practices | You know when to depart from them |

Exams reward recognition: given four options, spot the one the provider would recommend. The job rewards generation: given a blank page and a vague brief, produce options and choose. Studying for recognition alone leaves a gap you will feel the first time a customer asks "why not the other way?".

### How hiring managers read them

- **As a filter, not a verdict.** Recruiters and applicant tracking systems match on certification names. For a cloud architect role, having the provider's architect certification on the CV removes a reason to reject you early. It rarely decides the final round.
- **In context.** One architect-level certification next to real project experience reads as "serious and current". Eight certifications next to no project experience reads as "good at exams".
- **By recency.** Most provider certifications expire after one to three years. An expired one still counts for something, but a current one says you are keeping up.
- **By relevance to their stack.** A manager running Azure cares about the Azure architect certification far more than three from another provider. Skills transfer between clouds; keyword filters do not.
- **Partners and consultancies care more.** Providers require their partners to employ a minimum number of certified staff to hold a partner tier. If you are aiming at a consultancy, systems integrator or the provider's own field organization, certifications have direct commercial value to your employer and are often a condition of the job.

!!! tip "The honest positioning"
    In an interview, never lead with the certificate. Lead with something you designed or decided, and let the certification sit quietly on the CV as supporting evidence. If asked about it, say what studying for it changed in how you work.

## Which ones, in what order

!!! warning "Names and codes change"
    Providers revise exams every two to three years and sometimes rename or retire them. Several well-known exams were replaced or scheduled for retirement during 2026 alone. This chapter refers to certifications by name. Before you book anything, open the provider's certification page, download the **current exam guide** and check the version, the domains and any announced retirement date. Do not buy study material until you know which version it covers.

Pick the provider your current or target employer uses. If you have no constraint, pick the one you already have the most hands-on time with. One provider done properly is worth more than three done thinly; the second cloud takes a fraction of the effort once you understand the first.

=== "AWS"

    | Step | Certification | Who it is for |
    | --- | --- | --- |
    | Optional | Cloud Practitioner | People new to cloud, or in sales, finance and management roles. Skip it if you already work with AWS. |
    | 1 | Solutions Architect, Associate | The standard entry point for architects. Broad coverage of compute, storage, networking, databases, security and cost. |
    | 2 | Solutions Architect, Professional | Multi-account organizations, hybrid networking, migration, complex trade-offs. Hard, long, and respected. Attempt it after real project exposure. |
    | Depth | Security, Specialty | Architects in regulated industries or anyone who wants to be credible with security teams. |
    | Depth | Advanced Networking, Specialty | Hybrid and large-scale network design. AWS announced during 2026 that this exam is being retired, with no direct successor named, so confirm it can still be taken before you plan around it. |
    | AI | AI Practitioner, Machine Learning Engineer Associate, and the professional-level generative AI developer certification | Take the practitioner-level one for vocabulary; the others if AI solutions are a main part of your work. |

=== "Azure"

    | Step | Certification | Who it is for |
    | --- | --- | --- |
    | Optional | Azure Fundamentals (commonly known as AZ-900) | People new to cloud or to Azure. Skip it if you already work with Azure. |
    | 1 | Azure Administrator, Associate (exam AZ-104 at the time of writing) | The hands-on foundation: identity, networking, compute, storage, governance. It is the usual prerequisite for the architect certification; confirm the current prerequisite rules. |
    | 2 | Azure Solutions Architect, Expert (exam AZ-305 at the time of writing) | Design-level: identity and governance, data storage, business continuity, infrastructure. The flagship credential for Azure architects. |
    | Depth | The current Azure or Microsoft security engineer and security architect certifications | Regulated industries and security-heavy roles. Microsoft restructured its security exams in 2026, so check which are current. |
    | AI | Azure AI Fundamentals and the current associate-level AI developer certification | Both exams were replaced in 2026, the associate one with an exam focused on AI applications and agents; use the current ones. |

=== "Google Cloud"

    | Step | Certification | Who it is for |
    | --- | --- | --- |
    | Optional | Cloud Digital Leader | Non-technical and management roles. Skip it if you are hands-on. |
    | 1 | Associate Cloud Engineer | The hands-on foundation: projects, IAM, compute, networking, deployment and operations. |
    | 2 | Professional Cloud Architect | Scenario-driven design exam built around published case studies. Widely respected. |
    | Depth | Professional Cloud Security Engineer, Professional Cloud Network Engineer | Depth in the two areas architects are most often challenged on. |
    | AI | Generative AI Leader (business-level), Professional Machine Learning Engineer, and the newer Professional Agentic Architect | The leader-level one for vocabulary; the professional ones if you design AI systems on Google Cloud. |

### Vendor-neutral certifications

| Certification | What it covers | Take it if... | Skip it if... |
| --- | --- | --- | --- |
| TOGAF (Foundation and Practitioner levels) | An enterprise architecture method and vocabulary: architecture domains, governance, a development cycle | You are heading towards enterprise architecture, or work in government, banking or large consultancies where it appears in job descriptions | You are a hands-on solution architect in a product company; the method is rarely used there in full |
| Certified Kubernetes Administrator (CKA) | A hands-on, terminal-based exam on operating Kubernetes clusters | Your designs regularly land on Kubernetes and you want credibility with platform teams | Your organization uses serverless or managed container services and has no cluster |
| CISSP | Broad security management knowledge across eight domains; requires verified years of experience | You want to speak as a peer to security leadership, or aim at security architecture | You need cloud-specific security depth quickly; a provider security certification is more direct |
| CCSP | Cloud security architecture, data security, compliance, vendor-neutral | You work across several clouds in regulated industries | You work in one cloud; take that provider's security certification first |
| FinOps Certified Practitioner | The FinOps framework: cost allocation, optimization, the operating model between finance and engineering | Cost conversations are a regular part of your role, which for most architects they are | You only need the technical cost levers; [cost and FinOps](../fundamentals/cost.md) covers those |
| Provider AI certifications | See the tables above | AI features are appearing in your designs and you want structured coverage | You expect them to teach you AI architecture; they teach the provider's product set. Pair with the [AI module](../ai/fundamentals.md) |

A reasonable portfolio for a working cloud solutions architect is: one provider's architect certification at associate or professional level, one depth certification in security or networking, and nothing else until a specific job requires it.

## How to study so that it sticks

1. **Start from the official exam guide.** It lists the domains, their weightings and the services in scope. Print it and use it as your checklist. Everything else is someone's interpretation of this document.
2. **Do hands-on labs for every domain.** Build the thing, break it, fix it, delete it. Reading about a virtual network and peering two of them with overlapping address ranges by accident are different kinds of knowledge. Only the second one surfaces in interviews.
3. **Use practice exams diagnostically.** Take one early to find your weak domains, not at the end to feel good. For every question you get wrong, and every one you guessed right, write one sentence on why the correct answer is correct and why each wrong answer is wrong. That second half is where architecture judgment grows.
4. **Read the provider's Well-Architected material.** Exam scenarios are written by people steeped in it. See [Well-Architected, adoption frameworks and landing zones](../cloud/frameworks.md).
5. **Build one small real project.** Something with a user, a database, a network boundary, a deployment pipeline and a cost. Write its design document and ADRs. This is what you will talk about in interviews.
6. **Teach it back.** Explain a topic to a colleague, a study group or a blank page. If you cannot explain when you would choose one database service over another without notes, you do not know it yet.
7. **Avoid exam dumps.** Leaked question sets violate the exam agreement, can get a certification revoked, and teach you nothing you can use. An interviewer finds the gap within five minutes.

!!! note "Where an AI assistant helps"
    An AI assistant is a good study partner when used actively: ask it to quiz you on a domain, to argue for the option you rejected, or to generate scenario questions from the exam guide's objectives. Check anything it says about service limits, pricing or exam content against the provider's documentation, because those details change and models can be out of date. See [working with AI as an architect](../ai/working-with-ai.md).

## A twelve-week plan for an associate-level architect exam

This assumes six to eight hours a week: roughly two weekday evenings and one longer weekend session. Service names vary by provider; the structure does not. If you already work with the platform daily, compress it to eight weeks by merging weeks 2 and 3, and 9 and 10.

| Week | Study focus | Hands-on lab | Output |
| --- | --- | --- | --- |
| 1 | Exam guide, global infrastructure, shared responsibility, account or subscription structure | Create a sandbox account, enable multi-factor authentication, set budget alerts, create a non-admin user | A one-page map of the exam domains with your confidence per domain |
| 2 | Identity and access management: users, roles, policies, federation | Write a least-privilege policy; assume a role across two accounts or subscriptions | A diagram of who can do what in your sandbox |
| 3 | Networking I: virtual networks, subnets, routing, security groups and firewalls | Build a network with public and private subnets across two zones | A network diagram with CIDR ranges |
| 4 | Networking II: load balancing, DNS, private connectivity, hybrid options, content delivery | Put a load balancer in front of two instances; add a DNS record and health checks | Notes on when to use each connectivity option |
| 5 | Compute: virtual machines, autoscaling, containers, serverless functions | Deploy the same small app three ways: VM, container service, function | A trade-off table for the three, using the format in [decision making](../mindset/decision-making.md) |
| 6 | Storage: object, block, file; lifecycle, replication, encryption | Configure lifecycle rules and cross-region replication on an object store | A storage selection cheat sheet |
| 7 | Databases: relational, key-value, document, caching, analytics | Launch a managed relational database with a replica; force a failover | Notes on what happened during failover and how long it took |
| 8 | Reliability: multi-zone and multi-region patterns, backup, RTO and RPO | Restore a database from backup into a new environment | A recovery runbook for your lab |
| 9 | Security: encryption, key management, secrets, logging, threat detection | Enable audit logging; rotate a secret; find your own actions in the audit log | A security baseline checklist for a new account |
| 10 | Cost and operations: pricing models, monitoring, infrastructure as code | Recreate week 3 and 5 as infrastructure as code; set an alarm | A cost estimate for your lab at ten times the load |
| 11 | First full practice exam; review every wrong and guessed answer; revisit weak domains | Redo the lab for your weakest domain from memory | An error log: topic, why you were wrong, the rule you learned |
| 12 | Second and third practice exams under timed conditions; light review; book-keeping | Tear down everything; confirm the bill is zero | Sit the exam |

Book the exam at the end of week 2. A date in the calendar does more for consistency than motivation does.

## A six-month plan: guide, certification and project together

The risk with certification study is that it crowds out the judgment skills that actually decide whether you succeed in the role. This plan interleaves the three.

| Month | This guide | Certification | Portfolio project |
| --- | --- | --- | --- |
| 1 | Start and Mindset modules, including [decision making](../mindset/decision-making.md) and [asking the right questions](../mindset/asking-questions.md) | Weeks 1 to 4 of the plan above | Choose the project. Write the problem statement, the stakeholders (even if imaginary) and the requirements with measurable quality attributes |
| 2 | Fundamentals: system design, patterns, data, integration | Weeks 5 to 8 | Draft three options and a trade-off table. Write ADR-001 for the main platform choice |
| 3 | Fundamentals: networking, security, reliability, operations, cost | Weeks 9 to 12; sit the exam | Build a thin end-to-end slice with infrastructure as code. Draw context and container diagrams |
| 4 | Cloud module | Rest, or begin a depth certification outline | Add reliability and security: multi-zone, backups tested, least-privilege roles. Two more ADRs |
| 5 | AI module | Optional: provider AI fundamentals | Add one AI feature with an evaluation set and cost estimate, or write an assessment of why it does not belong |
| 6 | Practice module; complete the [capstone](capstone.md) | Optional: depth certification exam | Write the final design document, a cost model and a ten-minute walkthrough. Ask two people to review it |

At the end you have one current certification, a project you can present as an architecture story, and the capstone as a second sample of your thinking. That combination is far stronger in an interview than three certifications.

## Portfolio projects that show judgment

The code matters less than the reasoning around it. Every project should ship with a short design document, at least three ADRs, a diagram set, a cost estimate and a "what I would do differently" section. Reviewers read those first. See [deliverables and templates](deliverables.md) for formats.

| Project | What it demonstrates | Decisions to document |
| --- | --- | --- |
| A small multi-tenant booking service | Tenancy models, data isolation, identity | Shared versus separate databases per tenant; managed identity versus self-hosted |
| An event-driven order pipeline with a deliberate failure injected | Messaging, idempotency, retries, dead-letter handling | Queue versus stream; at-least-once handling; how duplicates are prevented |
| A landing zone in miniature: two environments, central logging, guardrails | Governance, account or subscription structure, policy as code | Network topology; what is enforced centrally and what teams control |
| A migration of a small legacy application you install deliberately on a VM | Assessment, the migration strategies, cutover planning | Rehost versus replatform; the cutover and rollback plan |
| A retrieval-based assistant over a public document set | AI solution patterns, evaluation, cost and safety | Retrieval approach; model choice; how answer quality is measured; guardrails |
| A disaster recovery exercise for any of the above | RTO and RPO thinking, tested recovery | Pilot light versus warm standby, with the cost of each and a measured recovery time |

One project taken to depth beats five shallow ones. An interviewer who asks "why did you choose that?" four times in a row should still be getting good answers on the fourth.

## Keeping lab costs under control

A surprise bill is the most common way a study plan ends. A few habits prevent it:

- **Use a dedicated sandbox account or subscription,** separate from anything at work and from anything you care about.
- **Set a budget alert on day one** at a low threshold, with a second alert at double that. Alerts notify; they do not stop spending, so still check.
- **Know what free tiers actually cover.** Free allowances have time limits, size limits and regional conditions that change. Read the current terms rather than assuming.
- **Watch the usual culprits:** NAT gateways, load balancers, managed Kubernetes control planes, managed databases left running, unattached disks and public IP addresses, GPU instances, and data transfer out. Most of these charge by the hour whether or not you use them.
- **Build with infrastructure as code** so that teardown is one command and rebuilding tomorrow is another.
- **Tear down at the end of every session,** then check the billing console the next day for anything still accruing.
- **Prefer the smallest sizes and a single region.** Nothing in an associate exam needs a large instance.
- **Never commit credentials to a repository.** Leaked keys are found and abused within minutes, and the resulting bill is yours to dispute.
- **Consider the provider's own sandbox or lab platforms,** which give temporary environments with nothing to clean up.

## Common mistakes

- **Collecting certifications instead of experience.** After the second one, the marginal value drops sharply unless a job requires it.
- **Studying only by video.** Passive watching feels productive and produces little you can use. At least half your hours should be hands-on or writing.
- **Memorizing answers to practice questions.** You learn the question bank, not the subject. If your practice score rises but you cannot explain the wrong options, you are doing this.
- **Booking the professional exam straight after the associate with no project exposure.** It is possible to pass, but you will not be able to back it up in conversation.
- **Using outdated material.** A course for the previous exam version covers retired services and misses new domains.
- **Leaving lab resources running.** See above.
- **Expecting the certificate to remove imposter feelings.** It will not. See [imposter syndrome and confidence](../mindset/imposter-syndrome.md) for what does.

## Check yourself

??? question "A colleague has five cloud certifications and no design experience. Another has one and has led two migrations. Who is the stronger architect candidate, and what should the first one do next?"
    The second, in almost every hiring process, because they can describe decisions they made and what happened. The first should stop taking exams and get design exposure: volunteer for an architecture task at work, write ADRs for an existing system, or build one portfolio project to depth with a design document.

??? question "You get a practice question right by guessing between two options. What should you do with it?"
    Treat it as wrong. Write down why the correct answer is correct and, more importantly, the specific reason each other option fails for that scenario. Guessed answers are where your understanding is thinnest.

??? question "Why should you download the current exam guide before buying a course?"
    Because exams are revised and sometimes replaced, and the guide is the only authoritative statement of what is in scope and in what proportion. It tells you which version to buy material for and where to spend your hours.

??? question "Your target employer is a consultancy that is a partner of one cloud provider. How does that change the value of certifications?"
    It raises it considerably. Partners must maintain a number of certified staff to keep their partner tier, so your certification has direct commercial value to them. Expect it to be required or strongly preferred, and expect them to fund further ones.

??? question "Which three resource types would you check first if a lab account showed an unexpected charge?"
    Things billed by the hour regardless of use: NAT gateways and load balancers, managed databases or Kubernetes control planes left running, and unattached disks or reserved public IP addresses. Then check data transfer and any GPU instances.

## Practice

Write your own one-page certification and study plan:

1. Name the provider and the single certification you will take next, with a one-sentence reason tied to a job you want.
2. Download its current exam guide and rate your confidence in each domain from 1 to 5.
3. Adapt the twelve-week table to your calendar, giving your two weakest domains an extra week each.
4. Choose one portfolio project from the table and write its problem statement in five sentences.
5. Set up the sandbox account with multi-factor authentication and a budget alert, and book the exam date.

Share the plan with one person who will ask you about it in a month.

## Go deeper

- The current exam guide and sample questions for your chosen certification, from the provider's certification site.
- The provider's Well-Architected framework documents and architecture center; exam scenarios lean heavily on them.
- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*, to balance exam-style recognition with trade-off reasoning.
- Martin Kleppmann, *Designing Data-Intensive Applications*, for the data and distributed-systems depth that exams skim.
- The FinOps Foundation's framework material, if cost conversations are part of your role.
- The [reading list](../reference/reading-list.md) for everything else, organized by module.

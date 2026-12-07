# What architects actually do

<p class="ap-meta">Start · About 30 minutes</p>

!!! abstract "What you will be able to do"
    - Explain what a Solution Architect and a Cloud Solutions Architect are responsible for, and how they differ from neighbouring roles.
    - Describe how the job changes between an in-house team, a consultancy and a cloud vendor.
    - Say where your own background gives you a head start and what you need to add.
    - Use the six competency areas this guide is built around to plan your learning.

## Why this matters

"Architect" is one of the least standardized titles in technology. In one company it means the most senior engineer on a team. In another it means someone who writes strategy documents and has not logged into a server in years. At a cloud vendor it is often a customer-facing sales role. People entering the field regularly prepare for one of these and land in another.

A good part of imposter syndrome in new architects comes from not being sure what the job is, and therefore not being able to tell whether they are doing it. This chapter gives you a clear picture so the rest of the guide has something to attach to.

## The short version

A **Solution Architect** designs the solution to a specific business problem, end to end, and stays accountable for that design through delivery. "End to end" means across applications, data, integration, infrastructure, security, operations and cost, and across the people involved. The solution architect is the person who can answer "how will this actually work, what will it cost, and what could go wrong?"

A **Cloud Solutions Architect** does the same job with a cloud platform as the primary building material. They bring deeper knowledge of one or more providers (AWS, Microsoft Azure, Google Cloud): the services, their limits and prices, the reference patterns, and how to adopt the platform safely at organizational scale. Many are customer-facing, working for a cloud provider, a partner or a consultancy.

The two overlap heavily. Almost every solution architect today designs for cloud, and every good cloud solutions architect is a solution architect first. This guide treats them as one path with a cloud specialization.

## The family of architect roles

| Role | Scope | Typical time horizon | Main outputs |
| --- | --- | --- | --- |
| **Enterprise Architect** | The whole organization: business capabilities, application portfolio, technology standards | 3 to 5 years | Strategy, roadmaps, principles, standards, portfolio decisions |
| **Solution Architect** | One business problem or programme, across all technology layers | Months to 2 years | Solution designs, options papers, ADRs, estimates, delivery guidance |
| **Cloud Solutions Architect** | As solution architect, centred on a cloud platform; often also landing zones and migration | Months to 2 years | Cloud designs, migration plans, cost models, well-architected reviews |
| **Software or Application Architect** | The internal structure of one application or product | Weeks to a year | Code structure, component design, technical standards for the team |
| **Data Architect** | Data models, flows, platforms and governance | 1 to 3 years | Data models, platform designs, governance policies |
| **Security Architect** | Threats, controls, identity and compliance across solutions | Ongoing | Security patterns, threat models, control frameworks, reviews |
| **Infrastructure or Platform Architect** | Compute, network, storage and the shared platform teams build on | 1 to 3 years | Platform designs, landing zones, automation standards |
| **Presales Solutions Architect / Solutions Engineer** | A customer's problem, during a sales cycle | Weeks to months | Discovery, demos, proofs of concept, proposals |

A useful way to place them: the enterprise architect decides which cities to build and where the roads go; the solution architect designs a building that fits the plot, the budget and the planning rules; the software architect designs the rooms. Specialists such as data, security and platform architects advise all of them. In smaller organizations one person does several of these at once.

## What a solution architect is responsible for

- **Understanding the problem.** Running discovery, clarifying outcomes, and capturing requirements, quality attributes and constraints.
- **Exploring options** and making the trade-offs explicit.
- **Designing the solution:** components, data, integrations, infrastructure, security, operations.
- **Making and recording decisions,** and bringing the right people into them.
- **Estimating** cost, effort and risk, with honest ranges.
- **Communicating** the design to executives, delivery teams, security, operations and vendors, each in their own terms.
- **Governing delivery:** staying close enough to the build to catch drift, resolve design questions and adapt when reality disagrees with the plan.
- **Assuring quality:** reviewing designs, checking that requirements are testable and tested.
- **Looking ahead:** operability, cost over time, evolution, exit.

Notice how few of those are "choose technologies". Technology selection is a small, visible part of a job that is mostly understanding, deciding and communicating.

## What a cloud solutions architect adds

- **Platform depth.** Knowing the provider's services, their limits and quotas, how they are priced, and how they fail.
- **Organizational foundations.** Account or subscription structure, identity, network topology, security baseline, guardrails: the landing zone.
- **Migration and modernization.** Assessing application portfolios, choosing a strategy for each workload, planning waves and cutovers.
- **Well-architected reviews.** Assessing workloads against the provider's framework and prioritizing improvements.
- **Cost modelling and FinOps.** Estimating, optimizing and explaining cloud spend.
- **Enablement.** Coaching teams and customers who are new to the platform.
- **Currency.** Tracking a platform that changes every week, and separating what matters from what does not.

In a vendor or partner role, add customer relationship skills, demonstrations, proofs of concept, and working alongside sales people with a target to meet.

## Where you work changes the job

| | In-house | Consultancy or integrator | Cloud vendor or partner (presales) |
| --- | --- | --- | --- |
| **You serve** | One organization, long term | A series of clients | Many prospects and customers |
| **You live with your decisions** | Yes, for years | Sometimes; you often leave after delivery | Rarely; the customer builds it |
| **Breadth of exposure** | Deep in one domain and landscape | Wide across industries | Very wide, usually shallow per customer |
| **Typical pressure** | Politics, legacy, limited budget | Utilization, deadlines, scope | Sales targets, speed, competition |
| **Success is** | Systems that work and can be changed | A delivered project and a satisfied client | Technical win and adoption |
| **Risk to watch** | Becoming inward-looking | Recommending what you will not have to run | Selling beyond what is wise |

None is better. Many architects move between them over a career, and each makes you better at the others.

## A week in the life

These are illustrative, not prescriptive. Real weeks are messier.

=== "In-house solution architect"

    - **Monday.** Discovery workshop with the claims department about replacing a document workflow. Afternoon: write up what you heard and the open questions.
    - **Tuesday.** Review a team's proposed design for a new API. Two hours prototyping an integration you are unsure about. Catch-up with the security architect.
    - **Wednesday.** Draft an options paper: three ways to meet the workflow need, with rough costs. Sit in on an incident review for a system you designed last year.
    - **Thursday.** Architecture review board: present one design, review two others. One-to-one with the engineering lead who disagrees with your approach to messaging.
    - **Friday.** Update diagrams and ADRs after the week's decisions. An hour of learning about a service the platform team is evaluating. Short written update to your sponsor.

=== "Presales cloud solutions architect"

    - **Monday.** Account planning with the sales lead. Prepare discovery questions for a retailer considering a data platform migration.
    - **Tuesday.** Discovery call with the retailer's head of data and two engineers. Afternoon: sketch a target architecture and a rough cost model.
    - **Wednesday.** Build a small proof of concept for a different customer to show that a workload meets their latency target. Internal call with a product specialist.
    - **Thursday.** Present the architecture and cost model to the retailer. Handle objections about lock-in and egress cost. Workshop with an existing customer on cost optimization.
    - **Friday.** Write up the proposal assumptions. Training on a newly launched service. Update your notes on each account.

Across a typical month, expect roughly a third of your time in conversations (discovery, reviews, stakeholder meetings), a quarter designing and writing, and the rest split between governance, hands-on prototyping, learning and unplanned problems. If you are spending nearly all of your time in meetings or nearly all of it alone with a diagramming tool, something is off.

## The six competency areas

This guide is organized around six areas. Together they describe what a capable solution or cloud solutions architect can do.

| Area | What good looks like | Where in this guide |
| --- | --- | --- |
| **1. Thinking and judgment** | Frames problems, reasons from evidence, makes and records trade-off decisions, is honest about uncertainty | [Mindset](../mindset/architect-mindset.md) |
| **2. Communication and influence** | Asks good questions, writes clearly, draws useful diagrams, presents to any audience, handles disagreement | [Mindset](../mindset/communication.md) |
| **3. Architecture fundamentals** | Reasons about scale, data, integration, networks, security, reliability, operations and cost, independent of vendor | [Fundamentals](../fundamentals/system-design.md) |
| **4. Cloud platform knowledge** | Maps needs to cloud services, designs landing zones, plans migrations, estimates and controls cost | [Cloud](../cloud/foundations.md) |
| **5. AI literacy** | Knows what AI can and cannot do, the solution patterns, the risks, the costs, and how to use it in their own work | [AI](../ai/fundamentals.md) |
| **6. Delivery practice** | Runs an engagement from discovery to handover and produces the standard deliverables | [Practice](../practice/engagement-lifecycle.md) |

Areas 1 and 2 come first in this guide on purpose. They are what distinguish an architect from an expert technician, they apply to every technology you will ever meet, and they are the areas most often left to chance.

## What you already bring

You are not starting from zero. Whatever your background, you already have part of this, and a predictable set of gaps.

| Coming from | You already have | You need to add |
| --- | --- | --- |
| **Software development** | Application design, APIs, data modelling, delivery practices | Infrastructure, networking, security, operations, cost; stepping back from code |
| **Systems or infrastructure administration** | Operations, reliability instincts, networking, automation | Application and data architecture, integration patterns, business framing |
| **Network engineering** | Deep connectivity, security zoning, troubleshooting method | Application, data and cloud-native services; the layers above transport |
| **Database administration or data engineering** | Data modelling, performance, backup and recovery | Application architecture, integration, wider infrastructure and security |
| **Security** | Threat thinking, controls, compliance | Building and delivery; designing for enablement as well as protection |
| **Support or service desk** | Knowledge of how systems really fail and what users experience | Design fundamentals across the board; this is a longer path with a real advantage in empathy |
| **Business analysis or project delivery** | Requirements, stakeholders, process, communication | Technical depth across all of the fundamentals |
| **Consulting or presales** | Discovery, presenting, commercial awareness | Technical depth; staying long enough to see consequences |

Find your row. The left column is your credibility while you build the right one. The [baseline self-assessment](self-assessment.md) makes this specific.

## Levels

Titles vary, but the progression is consistent.

- **Associate or junior architect.** Works on parts of a solution under guidance. Produces diagrams, estimates and documents that a senior architect reviews.
- **Solution architect.** Owns the design for a project or product end to end. Runs discovery and reviews. Trusted with one-way-door decisions within a programme.
- **Senior or lead architect.** Owns large or high-risk solutions, often several at once. Sets patterns others reuse. Mentors. Influences at director level.
- **Principal or chief architect.** Shapes technical direction across a business unit or company. Works with executives. Most of the work is through other architects.

What changes as you go up is mainly the size of the problem, the ambiguity of the brief, and how much of the work happens through others. The thinking skills are the same at every level, which is another reason to build them first.

## Myths

- **"Architects must know everything."** They must know how to find out, whom to ask and how to decide. See [imposter syndrome and confidence](../mindset/imposter-syndrome.md).
- **"Architects don't need to be technical."** They need enough depth to judge feasibility and enough hands-on contact to stay honest.
- **"Architects must still code every day."** Some do; it is not the test. Staying grounded through prototypes, labs and reviews is.
- **"Architecture is drawing diagrams."** Diagrams are a means of communication. The work is the thinking and the decisions behind them.
- **"A certification makes you an architect."** It gives you structured platform knowledge and gets you interviews. It does not teach judgment. See [certifications and study plan](../practice/certifications.md).
- **"It's a promotion out of real work."** It is a change to a different kind of real work, with consequences that are larger and slower to appear.

## Check yourself

??? question "In one or two sentences, what is a solution architect accountable for?"
    The end-to-end design of the solution to a specific business problem, across all the technology layers and through delivery: that it meets the requirements and quality attributes, at an acceptable cost and risk, and that the significant decisions were made deliberately and recorded.

??? question "What does a cloud solutions architect bring beyond that?"
    Depth in one or more cloud platforms (services, limits, pricing, failure behaviour), the ability to set up organizational foundations such as landing zones, experience with migration and modernization, cost modelling, and often customer-facing skills such as proofs of concept and enablement.

??? question "A friend is deciding between an in-house architect role and a presales role at a cloud provider. What is the main trade-off?"
    In-house, you see fewer environments in greater depth and you live with your decisions for years, which builds judgment about long-term consequences. In presales, you see many customers and industries quickly, which builds breadth and communication skill, but you rarely operate what you propose. Neither is better; it depends on which gap the person most needs to close.

??? question "Why does this guide put thinking and communication before technology?"
    Because they are what turn technical knowledge into architecture, they apply to every technology and every provider, they do not go out of date, and they are the skills most often left unlearned. Technical knowledge without them produces a strong engineer, not an architect.

## Practice

Write half a page answering these four questions.

1. Which of the roles in the table is closest to the one you want, and in which kind of organization?
2. Which row in "What you already bring" describes you? List three specific things from your experience that will be useful as an architect.
3. Which two of the six competency areas are your weakest today?
4. Who do you know who does this job well? What do they do that you would like to learn? Consider asking them for thirty minutes of their time.

Keep the page. You will revisit it at the [capstone](../practice/capstone.md).

## Go deeper

- Gregor Hohpe, *The Software Architect Elevator*. What the role is for and how it connects levels of an organization.
- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*. The opening chapters define the role and its expectations.
- Michael Keeling, *Design It! From Programmer to Software Architect*. On making the transition.
- The role descriptions and career frameworks that large technology companies publish for architect and solutions-architect positions. Reading several side by side shows what is common and what is local.

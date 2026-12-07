# Decision making and trade-offs

<p class="ap-meta">Mindset · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Classify a decision by how reversible and how costly it is, and spend effort accordingly.
    - Run a repeatable seven-step process that turns a vague "what should we use?" into a recommendation you can defend.
    - Build a trade-off table and a weighted decision matrix, and know when the matrix is lying to you.
    - Write an Architecture Decision Record (ADR) that a stranger can understand two years later.
    - Recommend with honest confidence when you do not have all the information, which is always.

## Why this matters

Architecture is the set of decisions that are expensive to change. That is the whole job in one sentence. Diagrams, documents and slide decks are just how decisions get communicated.

New architects usually believe they are being paid to know the right answer. They are not. They are paid to **make decisions well**: to frame the question properly, surface the options, make the trade-offs explicit, pick one, write down why, and notice when the world has changed enough to revisit it. A well-made decision that turns out wrong is recoverable, because everyone can see the reasoning and what changed. A lucky guess that turns out right teaches nobody anything and cannot be repeated.

This is also the most reliable cure for imposter syndrome you will find in this guide. You do not need to have used every technology. You need a process that works on technologies you have never used.

## The first rule: everything is a trade-off

There are no best practices in architecture, only trade-offs that fit a context. Every option you choose buys something and costs something:

| If you choose... | You gain... | You pay with... |
| --- | --- | --- |
| Microservices | Independent deployment and scaling per team | Distributed-system complexity, network failure modes, harder debugging |
| A managed database | Less operational work, built-in backups and failover | Higher unit cost, less tuning control, provider coupling |
| Strong consistency | Simple reasoning about data | Latency and reduced availability during partitions |
| Caching | Speed and lower load on the source | Stale data and invalidation logic |
| Multi-region active-active | Survives a regional outage | Roughly double the infrastructure, plus data conflict handling |
| Buying a product | Speed to value | Licence cost, limits on customization, vendor dependency |

If you cannot name what an option costs, you have not finished analysing it. When someone presents a choice as having no downside, either they have not looked or they are selling it.

!!! tip "A sentence to practise"
    "That would give us *X*. What it costs us is *Y*. Given that *Z* matters most here, I think that is the right trade." Saying this out loud, with real nouns in place of the letters, is most of what sounding like an architect consists of.

## Step zero: how big is this decision?

Not every decision deserves the same care. Sort them on two axes before you spend any effort.

| | Cheap to reverse | Expensive to reverse |
| --- | --- | --- |
| **Low impact** | Just decide. Delegate it. Example: which logging library. | Decide with a short written note. Example: naming and tagging conventions. |
| **High impact** | Decide quickly, measure, adjust. Example: instance sizes, cache TTLs, autoscaling thresholds. | Slow down. Prototype, get review, write an ADR. Example: primary database, cloud provider, tenancy model, identity provider, region strategy. |

Decisions that are cheap to reverse are often called two-way doors: you can walk back through. One-way doors are the ones where coming back costs months. Most decisions are two-way doors, and the most common failure of inexperienced architects is treating every door as one-way, which produces analysis paralysis and a reputation for slowing teams down. The second most common failure is the opposite: letting a one-way door get decided casually in a stand-up.

Two habits follow from this:

1. **Make one-way doors more reversible before you walk through them.** Put an interface in front of the vendor SDK. Keep data in an open format. Use infrastructure as code so an environment can be rebuilt elsewhere. You are not avoiding the decision, you are lowering the price of being wrong.
2. **Decide at the last responsible moment.** That is the point after which delaying starts to remove options or block people. Deciding earlier means deciding with less information than you could have had. Deciding later means the decision gets made for you by default.

## A seven-step process

Use this for anything in the bottom-right quadrant. With practice the whole thing takes a few hours for a medium-sized decision and a few days for a large one.

```mermaid
flowchart LR
    A["1. Frame the question"] --> B["2. Rank the drivers"]
    B --> C["3. Generate options"]
    C --> D["4. Compare trade-offs"]
    D --> E["5. Test assumptions"]
    E --> F["6. Decide and record"]
    F --> G["7. Communicate and set a review trigger"]
    E -. "new information" .-> C
```

### 1. Frame the question

Write the decision as a single question with its context and its deadline. "What database should we use?" is not framed. "Which data store should hold order records for the new portal, given 2 million orders a year, a reporting requirement, and a team that knows PostgreSQL, to be decided before sprint 3 starts?" is framed. A badly framed question produces an argument about technologies. A well-framed one produces a comparison.

Also ask who owns the decision. If it is not you, your job is to prepare the decision for the person who does.

### 2. Rank the drivers

Drivers are what the decision has to satisfy: the functional needs, the quality attributes (performance, availability, security, cost, operability and so on, covered in [requirements and quality attributes](requirements.md)), and the constraints (deadline, budget, skills, compliance, existing contracts).

The important word is *rank*. Everyone wants everything. Force an order by asking "if we could only have one of these, which?" until you have a top three. The ranking is the most valuable output of the whole process, because it is what you will point to when someone challenges the outcome.

### 3. Generate at least three real options

One option is not a decision, it is a foregone conclusion. Two options is usually a false dilemma. Aim for three or four, and always include:

- **The do-nothing option.** What happens if we keep what we have? Sometimes it wins. It always sets the baseline for cost and risk.
- **The boring option.** The well-understood technology the team already runs.
- **The option you personally like least.** Including it protects you from your own bias.

### 4. Compare the trade-offs

Put the options against the ranked drivers in a table. For each cell write a short factual note, not a score. Scores come later, if at all. Most decisions become obvious at this point, and if one does, stop and move to step 5.

When the table does not settle it, or when stakeholders disagree, use a **weighted decision matrix**: give each driver a weight that sums to 100 percent, score each option from 1 to 5 against each driver, multiply and add. There is a full example below.

!!! warning "The matrix is a thinking tool, not an oracle"
    A weighted matrix turns opinions into numbers, which makes them look more objective than they are. Use it to expose *where* people disagree (usually the weights, not the scores), and always run a sensitivity check: change the two most contested weights and see whether the winner changes. If a small change flips the result, the options are close and you should decide on reversibility or team preference instead. Never reverse-engineer the weights to justify a choice you already made. People can tell.

### 5. Test the assumptions that matter

List what you are assuming for the leading option to work. Then ask one question about each: **if this is wrong, does the decision change?** For those where the answer is yes, find the cheapest way to check.

- Read the documentation for the specific limit or quota you are relying on.
- Ask someone who has run it in production.
- Run a **spike**: a time-boxed experiment (one to five days) with a written question and a pass/fail criterion decided in advance. "Can the managed queue sustain 3,000 messages per second with our payload size at p99 under 200 ms? Two days."

Run a **pre-mortem** for one-way doors: gather the team, say "it is a year from now and this decision was a disaster; what happened?", and collect answers for ten minutes. It surfaces risks that people would not raise as objections.

### 6. Decide and record

Make the call, and write an ADR (template below). If you only adopt one practice from this chapter, adopt this one. An ADR takes twenty minutes and saves you from re-arguing the decision every time someone new joins.

### 7. Communicate and set a review trigger

Tell the people affected what was decided and why, in language suited to each audience (see [communication and stakeholders](communication.md)). Then name the condition under which the decision should be reopened: "revisit if monthly cost exceeds 8,000, if we exceed 500 requests per second sustained, or if we open a second engineering site." A review trigger turns "we got it wrong" into "the trigger fired, as planned."

## Worked example 1: choosing a compute platform

!!! example "Scenario (figures are illustrative)"
    A regional insurance company is building a new customer portal: a web API, a few background workers that generate PDF policy documents (some jobs run for 20 minutes), and a scheduled nightly reconciliation. Six developers, one operations engineer, nobody who has run Kubernetes in production. Peak load is estimated at 50 requests per second. Target availability is 99.9 percent. Go-live is in four months. The CTO has read that "everyone uses Kubernetes" and asks you to confirm it as the platform.

**Step 1, frame.** "Which compute platform should run the portal API and its background jobs, given a seven-person team with no Kubernetes experience, a four-month deadline and modest load, to be decided by the end of next week so the pipeline can be built?" Owner: you recommend, the CTO decides.

**Step 2, rank the drivers.** You interview the CTO, the operations engineer and the lead developer, and force a ranking:

1. Low operational burden. There is one operations engineer and no on-call rota yet.
2. Time to first production release. The date is tied to a regulatory change.
3. Fit for the workload, including the 20-minute jobs.
4. Cost at expected scale.
5. Portability, because the company may consolidate cloud providers after a pending merger.
6. Ability to hire and train for it.

**Step 3, options.** (A) Managed Kubernetes. (B) Serverless containers, meaning a service that runs your container images without you managing nodes. (C) Functions as a service. (D) Virtual machines in an autoscaling group. Do-nothing is not available because this is a new system, so (D) serves as the boring baseline: it is what the team runs today.

**Step 4, compare.**

| Driver | A: Managed Kubernetes | B: Serverless containers | C: Functions | D: VMs with autoscaling |
| --- | --- | --- | --- | --- |
| Operational burden | Cluster upgrades, add-ons, node pools, networking policies; needs platform skills the team lacks | Provider runs the hosts; team manages images and service config | Lowest; no servers or images to patch | OS patching, image baking, scaling config, all by one engineer |
| Time to release | Slowest; weeks of platform setup and learning | Fast; containerize and deploy | Fast for the API; rework needed for long jobs | Moderate; familiar but manual |
| Workload fit | Runs anything | API and workers fit well; long jobs fine | Execution time limits make 20-minute jobs awkward; cold starts on the API | Runs anything |
| Cost at 50 rps | Control plane fee plus nodes, plus idle headroom | Pay per running task; scales to low baseline | Cheapest at low volume | Always-on instances |
| Portability | High; standard API across providers | Good; standard container images, service definitions differ | Low; handler code and triggers are provider-specific | Good |
| Hiring and training | Scarce and expensive skills | Common skills (containers) | Common, but different programming model | Common |

Already the shape is visible: A is the most capable and the most expensive in the two drivers that matter most. The CTO is still attached to A, so you run the matrix to make the disagreement concrete.

| Driver | Weight | A | B | C | D |
| --- | --- | --- | --- | --- | --- |
| Operational burden | 30% | 2 | 4 | 5 | 2 |
| Time to release | 25% | 2 | 4 | 3 | 3 |
| Workload fit | 15% | 5 | 4 | 2 | 4 |
| Cost at expected scale | 10% | 3 | 4 | 4 | 3 |
| Portability | 10% | 5 | 4 | 2 | 4 |
| Hiring and training | 10% | 2 | 4 | 3 | 4 |
| **Weighted total** | | **2.85** | **4.00** | **3.45** | **3.05** |

To check one: option A is (0.30 × 2) + (0.25 × 2) + (0.15 × 5) + (0.10 × 3) + (0.10 × 5) + (0.10 × 2) = 2.85.

**Sensitivity check.** The CTO argues portability should count double because of the merger. You move portability to 20 percent and take the difference from time to release (now 15 percent). A rises to 3.15, B stays at 4.00. The winner does not change. That is worth saying explicitly: "Even if we weight portability twice as heavily, B still leads, because container images are portable anyway."

**Step 5, test assumptions.** Two assumptions would change the decision if wrong: that the serverless container service can run a 20-minute job without being terminated, and that it can reach the on-premises policy system over the private network link. You check the documented task duration limits (fine) and ask the operations engineer to run a one-day spike on private connectivity (works, with a specific subnet configuration that you note down).

**Step 6, decide.** Recommend B. Record it:

!!! quote "ADR-007: Run the customer portal on serverless containers"
    **Status:** Accepted, 14 March. **Deciders:** CTO, lead developer, operations engineer, solution architect.

    **Context.** The portal consists of an HTTP API (peak about 50 rps), PDF generation workers with jobs of up to 20 minutes, and a nightly batch. The team is six developers and one operations engineer with no production Kubernetes experience. Go-live is fixed four months out by a regulatory date. A merger may lead to cloud provider consolidation within two to three years.

    **Decision.** We will package all components as container images and run them on the provider's serverless container service. We will not operate a Kubernetes cluster for this system.

    **Options considered.** Managed Kubernetes (most flexible and portable, but operational burden and learning curve are incompatible with team size and deadline). Functions (lowest operations, but execution time limits and provider-specific code are a poor fit for the workers and for portability). VMs with autoscaling (familiar, but patching and scaling work falls on a single engineer).

    **Consequences.** Positive: no host management, fast path to production, standard container images keep a later move to Kubernetes or another provider feasible. Negative: less control over networking and scheduling than Kubernetes; service definitions are provider-specific and would need rewriting in a migration; per-unit compute price is higher than reserved VMs at sustained high load.

    **Review triggers.** Revisit if sustained load exceeds 500 rps, if more than five teams deploy to the platform, or if the merger results in a mandated platform.

**Step 7, communicate.** To the CTO: "Kubernetes is a good platform and we are keeping the door open to it by building on containers. For a team of seven on a four-month deadline it would consume the one operations engineer we have. This option gets us live on time and we lose very little if we move later." Notice that this does not tell the CTO they were wrong. It agrees with the value behind their preference (industry-standard, portable) and shows a cheaper way to get it.

## Worked example 2: pushing back with numbers

!!! example "Scenario (figures are illustrative)"
    After a widely reported cloud outage, the CEO of an online retailer tells your director: "I want us active in two regions so this never happens to us." The store takes about 20 million a year online. It currently runs in one region across three availability zones.

The instinct is to either say yes (and sign up for something the business cannot afford) or to say no (and look like an obstacle). Do neither. Turn the solution back into a requirement, then price the options.

**What is the actual requirement?** "Never go down" is not one. Ask: how long can the store be unavailable before the damage is serious, and how much recent data can we afford to lose? Those are the recovery time objective (RTO) and recovery point objective (RPO), covered in [reliability and disaster recovery](../fundamentals/reliability.md). After a conversation with the commercial director the answers are: an hour of downtime in a peak period is painful but survivable; four hours is a board-level incident; losing more than a few minutes of orders is unacceptable.

**What does downtime cost?** 20 million a year averages about 2,300 an hour. Trade is concentrated in evenings and promotions, so a peak hour is perhaps four times that: roughly 9,000 an hour. Add something for reputation and customer service load and call it 12,000 for a bad hour.

**How often does the thing we are protecting against happen?** Full-region outages of a major provider are rare. A reasonable planning assumption is one significant regional event every few years, lasting several hours. Say one six-hour event every three years, and assume the worst case that it lands on a peak period: 6 × 12,000 = 72,000 per event, or about 24,000 a year in expected loss.

**What do the options cost?**

| Option | Recovery time | Data loss | Added cost (rough) |
| --- | --- | --- | --- |
| Stay single-region, multi-zone, with tested backups copied to a second region | Many hours to a day | Hours | Small |
| Pilot light: data replicated continuously to a second region, minimal compute there, scripted scale-up | About 1 to 2 hours | Minutes | About 10 to 20 percent of current infrastructure spend |
| Warm standby: a scaled-down full copy always running | Tens of minutes | Seconds to minutes | About 30 to 50 percent |
| Active-active: both regions serve traffic | Near zero | Near zero, but requires conflict handling | About 80 to 100 percent, plus significant engineering for multi-region data |

If infrastructure costs 30,000 a month, active-active adds roughly 300,000 a year plus perhaps a year of engineering effort to make the order and inventory data safe to write in two places. That is more than ten times the expected annual loss it prevents. Pilot light adds roughly 36,000 to 72,000 a year and meets the stated RTO and RPO.

**The recommendation**, in the CEO's language: "We can protect the store from a regional outage. The option that fits our numbers gets us back within about an hour with at most a few minutes of orders to reconcile, for around 15 percent more infrastructure spend. Being live in two regions at once would roughly double the spend and add a year of engineering to eliminate that hour. If the business grows to the point where an hour costs us several times what it does today, we would revisit, and the first option is a stepping stone to the second."

You have not said no. You have given the decision maker a priced menu and a recommendation, and you have a review trigger. That is the job.

!!! note "What made this work"
    Three moves: convert the proposed solution into a measurable requirement; put a rough cost on both the risk and the remedy; present options on a ladder rather than a yes or no. You will use this pattern constantly. The numbers do not need to be precise. They need to be honest, shown, and the right order of magnitude.

## Worked example 3: build, buy or adopt

A recurring one-way door is whether to build a capability, buy it as a service, or adopt open source and run it yourself. Use the same process, with these drivers almost always in play:

- **Is it a differentiator?** If customers would never choose you because of it (authentication, payments processing, email delivery, search infrastructure), you should need a strong reason not to buy.
- **Total cost of ownership over three years**, not purchase price. Building has a visible cost (the project) and an invisible one (maintenance, security patching, on-call, the features you will need later). A common rule of thumb is that ongoing maintenance runs at 15 to 25 percent of the build cost every year.
- **Exit cost.** How hard is it to leave? Where does the data live and in what format?
- **Risk ownership.** If you build your own authentication and it is breached, that is entirely yours.

!!! example "Illustrative arithmetic: customer identity for a SaaS product with 40,000 users"
    **Build:** two engineers for four months (about 0.67 engineer-years; at a loaded cost of 150,000 per engineer-year, roughly 100,000), then 20 percent a year in maintenance (20,000) plus the security exposure. Three-year cost about 160,000, and you still lack multi-factor options, breach detection and enterprise single sign-on.

    **Buy a managed identity service:** priced per monthly active user. At an assumed 0.03 per user per month for 40,000 users that is 14,400 a year, about 43,000 over three years, plus two weeks of integration. Check how the price changes when you need enterprise features, because that is often where the bill jumps.

    **Adopt open source and self-host:** no licence fee, about three weeks to deploy properly, then roughly a fifth of an engineer to patch, upgrade and operate it (30,000 a year). Three-year cost about 100,000, with full control and data residency.

    For most teams, buying wins clearly here. Self-hosting wins when data residency or deep customization is a hard constraint. Building almost never does. The value of doing the arithmetic is that it replaces "I think we could build that in a sprint" with a comparison.

## The ADR template

Keep ADRs short, in the repository next to the code or infrastructure they govern, numbered, and immutable. When a decision changes, write a new ADR that supersedes the old one rather than editing history.

```markdown
# ADR-NNN: Short title stating the decision

Status: Proposed | Accepted | Superseded by ADR-NNN
Date: YYYY-MM-DD
Deciders: names or roles

## Context
The situation and the forces at play: requirements, constraints, what makes
this hard. Facts only. Someone with no background should understand why a
decision was needed.

## Decision
"We will ..." One or two sentences, active voice.

## Options considered
Each alternative in a line or two, with the main reason it was not chosen.

## Consequences
What becomes easier. What becomes harder. What we are now committed to.
New risks and how they are mitigated.

## Review triggers
The conditions under which this should be reopened.
```

The section people skip is *Consequences*, and it is the one that builds trust. Writing down the negatives of your own decision shows that you saw them and chose anyway.

## Deciding without enough information

You will never have all the information. Waiting for it is itself a decision, usually a poor one. What separates a professional recommendation from a guess is that the uncertainty is stated.

Use this structure when you have to commit under uncertainty:

> "My recommendation is **X**. My confidence is **moderate**. It rests on two assumptions: **A** and **B**. If **A** turns out to be false, I would switch to **Y**. We can find out by **doing Z, which takes three days**. Until then I suggest we proceed in a way that keeps **Y** open."

That paragraph does five things: it commits, it is honest about confidence, it exposes the assumptions, it names the fallback, and it proposes a cheap way to learn more. Nobody who talks like this gets called an imposter, including when they turn out to be wrong.

A related skill: **"I don't know yet"** is a complete and respectable answer when followed by how and when you will find out. "I don't know the throughput limit for that service off the top of my head. I'll confirm it against the documentation today and it will be in the design tomorrow."

## Deciding with other people

Most architectural decisions are made in groups, and the group dynamics matter as much as the analysis.

- **Agree who decides before you discuss what to decide.** One named decider, a small set of people who must be consulted, and a wider set who are informed. Without this, the loudest or most senior voice wins by default.
- **Circulate the options in writing before the meeting.** People who think slowly and carefully will contribute; meetings reward the quick and confident.
- **Separate the drivers conversation from the options conversation.** If people agree on the ranked drivers first, the option usually follows. If they are arguing about options, they almost always disagree about drivers without realizing it.
- **When a senior person has a favourite,** find the value behind it and show how your recommendation serves that value, as in the Kubernetes example. Attack the problem together, not their idea.
- **Disagree and commit.** Once decided, everyone supports the decision in public, including you when you lose. Record your dissent in the ADR if it matters, then make the chosen option succeed.
- **You do not need consensus.** You need everyone to have been heard and to understand the reasoning. Waiting for unanimous agreement produces the blandest option, late.

## Common mistakes

- **Starting from a solution.** "We should use Kafka" is an answer looking for a question. Go back to step 1.
- **Resume-driven design.** Choosing technology because it is interesting to learn. Ask honestly whether you would pick it if you had to be on call for it for three years.
- **Treating reversible decisions as permanent,** and holding up a team for a week over something that could be changed in an afternoon.
- **Comparing the best case of your favourite with the worst case of the alternative.** Compare like with like, and get someone who favours the alternative to write its column.
- **Ignoring the do-nothing option,** and with it the cost of change itself: migration, retraining, the dip in delivery while the team adjusts.
- **Deciding and not writing it down.** In six months nobody will remember why, including you.
- **Sunk-cost thinking.** "We have already spent four months on this" is a reason to feel bad, not a reason to continue. Only future costs and benefits count.
- **Confusing a vendor demo with evidence.** A demo shows the happy path chosen by someone paid to choose it. Ask for reference customers at your scale and run your own spike.

## Check yourself

??? question "A developer asks you which JSON library the team should standardize on. How much process does this deserve?"
    Very little. It is low impact and cheap to reverse. Ask whether anyone has a strong reason to prefer one, pick the one most of the team already knows, and move on. Spending architectural effort here costs you credibility for when you need to slow people down on a one-way door.

??? question "Your weighted matrix shows option A at 3.9 and option B at 3.8. What do you conclude?"
    That the matrix cannot separate them. A difference that small is inside the noise of the scoring. Run a sensitivity check; it will almost certainly flip. Decide on something the matrix does not capture well: which is easier to reverse, which the team would rather operate, which has the cheaper exit. Say plainly that the options are close.

??? question "The CEO asks for multi-region active-active. What are your first two questions?"
    How long can the service be unavailable before the damage is serious (RTO), and how much data can we afford to lose (RPO)? Those turn a proposed solution into a requirement you can price options against. A close third is what an hour of downtime costs.

??? question "Why should an ADR record the options you rejected?"
    Because the most common future question is "why didn't you just use X?". If the ADR shows X was considered and why it lost, the decision survives. If not, it gets reopened every time someone new arrives, and occasionally reversed for reasons that were already examined and dismissed.

??? question "You recommended a managed service; eight months later the bill is three times the estimate. What does a good response look like?"
    Treat it as a review trigger, not a personal failure. Find out which assumption was wrong (volume, usage pattern, a pricing dimension you missed). Re-run the comparison with real numbers. If the decision changes, write a superseding ADR that says what was learned. Then add the missing dimension to your estimating checklist so the same error does not recur.

??? question "What is the difference between a constraint and a driver you have ranked low?"
    A constraint is not negotiable: an option that violates it is out, however well it scores elsewhere (a data residency law, a fixed regulatory date). A low-ranked driver is something you would like but will trade away. Mixing them up leads to either eliminating good options unnecessarily or presenting an option that can never be approved.

## Practice

Pick a real decision that was made on a system you work with, ideally one you disagreed with or never understood. Write the ADR for it after the fact:

1. Frame the question as it would have looked at the time.
2. List and rank the drivers as you believe the deciders saw them.
3. Name at least two alternatives and why they presumably lost.
4. Write the consequences, including the negative ones you live with today.
5. Add the review trigger that should have been set. Has it fired?

Then show it to someone who was there. The gaps between your reconstruction and their memory are the most useful part: they show you which drivers are invisible from where you sit.

## Go deeper

- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*. The source of "everything is a trade-off" and a thorough treatment of architecture characteristics.
- Neal Ford, Mark Richards, Pramod Sadalage and Zhamak Dehghani, *Software Architecture: The Hard Parts*. Worked trade-off analyses for distributed systems.
- Michael Nygard, "Documenting Architecture Decisions". The short article that introduced the ADR format.
- Gregor Hohpe, *The Software Architect Elevator*. On selling options rather than answers, and moving between engineering and executive conversations.
- Annie Duke, *Thinking in Bets*. On separating decision quality from outcome quality.
- Daniel Kahneman, *Thinking, Fast and Slow*. The background on the biases named in this chapter and in [critical thinking](critical-thinking.md).

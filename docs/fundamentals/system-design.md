# System design fundamentals

<p class="ap-meta">Fundamentals · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Estimate requests per second, storage and bandwidth for a system from a handful of business numbers, in about ten minutes.
    - Read latency as percentiles and explain why an average hides the users who are suffering.
    - Calculate the availability of a design from the availability of its parts, and say what redundancy actually buys.
    - Explain CAP, PACELC and the common consistency models in terms of what a user would see.
    - Walk any design problem through a six-step method without freezing at the blank whiteboard.

## Why this matters

Every design conversation you will have rests on a small set of ideas: how load is spread, how fast things are, how often they fail, and what happens to data when they do. You do not need to derive these from first principles in a meeting. You need them at your fingertips, with rough numbers attached, so that when someone says "we will just add a cache" or "it needs five nines" you can tell within seconds whether that is sensible.

This is also where a lot of imposter feeling comes from. People assume experienced architects carry detailed knowledge of every system. Mostly they carry about thirty numbers and a method. This chapter gives you both. The numbers are orders of magnitude, not precise measurements. That is enough: architecture decisions rarely turn on whether something takes 80 milliseconds or 95, and often turn on whether it takes 1 millisecond or 100.

## Scalability: how a system grows

A system is scalable if adding resources increases capacity roughly in proportion. There are two ways to add resources.

| | Vertical (scale up) | Horizontal (scale out) |
| --- | --- | --- |
| What it is | A bigger machine: more CPU, memory, faster disk | More machines behind a load balancer |
| Gains | No code changes, no distributed-system problems | No hard ceiling, survives the loss of a machine, can follow demand up and down |
| Costs | A ceiling (the biggest machine available), a resize usually means a restart, and one machine is one point of failure | Requires the workload to be spread: load balancing, shared state moved out, more moving parts |
| Use it for | Databases first, and anything hard to distribute | Stateless web and API tiers, workers, most cloud workloads |

Scale up until it hurts, then scale out, is a perfectly respectable strategy. Modern cloud instances are very large. Many systems that were designed for horizontal database scaling would have run for a decade on one well-sized primary and a replica.

### Stateless and stateful

Horizontal scaling is easy when any instance can serve any request. That requires the instance to be **stateless**: it keeps nothing between requests that another instance would need. Session data, uploaded files, in-progress job state and local caches that must be consistent are all state.

The standard move is to push state out of the compute tier into something built to hold it: sessions into a shared cache or a signed token, files into object storage, job state into a database or queue. The compute tier becomes disposable, which is what makes autoscaling, rolling deployments and recovery from instance failure straightforward. The state has not gone away. You have concentrated it in fewer places, where you can protect it properly.

### Load balancing

A load balancer spreads requests across healthy instances. Three things to know:

- **Layer 4 or layer 7.** A layer 4 balancer forwards TCP or UDP connections without looking inside. It is fast and protocol-agnostic. A layer 7 balancer understands HTTP, so it can route by path or host, terminate TLS, and retry. Default to layer 7 for web traffic. See [networking](networking.md).
- **Algorithm.** Round robin is fine when requests are similar. Least-connections is better when request duration varies. Hash-based routing (by user or key) sends the same caller to the same instance, which helps local caches and hurts even distribution.
- **Health checks.** The balancer only helps if it knows an instance is unhealthy. A health check that returns "OK" while the instance cannot reach its database is worse than none. Decide deliberately what "healthy" means.

A typical baseline looks like this:

```mermaid
flowchart LR
    U["Users"] --> CDN["CDN"]
    CDN --> LB["Load balancer"]
    LB --> A1["App instance"]
    LB --> A2["App instance"]
    LB --> A3["App instance"]
    A1 --> C["Cache"]
    A2 --> C
    A3 --> C
    A1 --> DB["Primary database"]
    A2 --> DB
    A3 --> DB
    DB --> R["Read replica"]
    A1 --> Q["Queue"]
    Q --> W["Workers"]
```

Most systems you meet are a variation on that picture. Learn to draw it from memory and to say what each box is for.

## Latency, throughput and percentiles

**Latency** is how long one request takes. **Throughput** is how many requests are completed per unit of time. They are related but not the same: a batch pipeline can have excellent throughput and terrible latency, and that may be exactly right. Ask which one the business cares about before optimizing either.

### Why averages mislead

Suppose 100 requests arrive. Ninety-eight take 50 ms. Two hit a slow path and take 5,000 ms. The average is (98 × 50 + 2 × 5,000) ÷ 100 = 149 ms, a number that describes none of the requests. Ninety-eight users had a fast experience and two had a dreadful one.

Percentiles describe the distribution honestly:

- **p50** (the median): half of requests are faster than this. Here, 50 ms.
- **p95**: 95 percent are faster. Here, 50 ms.
- **p99**: 99 percent are faster. Here, 5,000 ms.

Always state latency requirements as a percentile at a load: "p99 under 300 ms at 500 requests per second." A requirement without a percentile cannot be tested.

The tail matters more than it appears, for two reasons. First, your heaviest users make the most requests, so they hit the tail most often. Second, tails compound. If rendering a page calls 20 backend services and each has a 1 percent chance of being slow, the chance that at least one is slow is 1 − 0.99²⁰, about 18 percent. Nearly one page view in five gets the slow experience, though every individual service looks fine at p99. This is a core reason deep call chains are expensive.

### Numbers worth remembering

These are orders of magnitude. Real values vary with hardware and distance.

| Operation | Rough time | Take-away |
| --- | --- | --- |
| Read from main memory | 100 nanoseconds | Effectively free |
| Random read from SSD | 100 microseconds | About a thousand times slower than memory |
| Round trip inside one data center or zone | 0.5 milliseconds | A network call costs more than any local work |
| Round trip between zones in a region | 1 to 2 milliseconds | Cheap enough to replicate synchronously |
| Read from an in-memory cache over the network | About 1 millisecond | Dominated by the network, not the cache |
| Simple indexed database query | 1 to 10 milliseconds | |
| Seek on a spinning disk | 10 milliseconds | |
| Round trip across a continent | 40 to 80 milliseconds | |
| Round trip between continents | 70 to 250 milliseconds | Too slow to replicate synchronously for most uses |
| New TLS connection | One to two extra round trips | Reuse connections |

Two human numbers to go with them: a response under about 100 ms feels instant, and after about one second a user's attention starts to drift.

What to do with the table: count network hops. A request that makes 30 sequential calls inside a zone has spent 15 ms on the network before doing any work. A design that needs a synchronous call to another continent on every request has a floor of a tenth to a quarter of a second, and no amount of tuning will remove it.

## Back-of-envelope estimation

Estimation is not about being right. It is about knowing which order of magnitude you are in, because the design changes at each one. Fifty requests per second and fifty thousand are different systems.

Useful conversions:

- A day has 86,400 seconds. Call it 100,000. So **1 million events per day is about 12 per second**.
- A month has about 2.6 million seconds; a year about 31.5 million.
- 1 KB × 1 million = 1 GB. 1 MB × 1 million = 1 TB.
- Peak load is typically two to five times the daily average for business and consumer systems. Ask; do not assume traffic is flat.

!!! example "Worked example: a photo-sharing feature (figures are illustrative)"
    A community app has 2 million daily active users. Product expects each user to view about 20 feed pages and create 2 posts a day. One post in ten includes a photo averaging 500 KB after compression. A post's text and metadata is about 1 KB. A feed page response averages 50 KB including thumbnails. Data must be kept for three years.

    **Requests.** Reads: 2,000,000 × 20 = 40 million a day. Writes: 2,000,000 × 2 = 4 million a day. Total 44 million a day, and 44 × 12 is roughly 500 requests per second on average (44,000,000 ÷ 86,400 = 509). Assume a peak of three times average: about **1,500 requests per second**. Writes alone: 4,000,000 ÷ 86,400 is about 46 per second average, about **140 per second at peak**.

    **Storage.** Metadata: 4 million × 1 KB = 4 GB a day, about 1.5 TB a year, about **4.4 TB over three years**. Photos: 400,000 × 500 KB = 200 GB a day, 73 TB a year, about **220 TB over three years**.

    **Bandwidth.** Outbound: 40 million × 50 KB = 2 TB a day. Averaged over the day that is about 23 MB per second, or 185 Mbit/s, and roughly **550 Mbit/s at peak**. Over a month it is about 60 TB of egress. Inbound photo uploads are 200 GB a day, about 18 Mbit/s on average, which is negligible by comparison.

    **Compute.** If load testing shows one application instance comfortably serves 200 requests per second (an assumption to verify), peak needs 1,500 ÷ 200 = 7.5, so 8 instances. Spread across three zones with enough spare capacity to lose a zone, plan for about 12.

    **What the numbers tell you.**

    - 1,500 requests per second is modest. A dozen stateless instances behind a load balancer. No exotic architecture is justified.
    - 140 writes per second is well within a single relational primary. Sharding would be solving a problem you do not have.
    - 220 TB of photos must go to object storage, not the database. Metadata at 4.4 TB is comfortable for a relational database with sensible partitioning.
    - The read-to-write ratio is 10 to 1. Caching and read replicas will pay off; write optimization will not.
    - 60 TB a month of egress is a real line on the bill. A CDN and right-sized thumbnails are a cost decision as much as a performance one.

    Ten minutes of arithmetic has ruled out half the technologies someone might have proposed.

State your assumptions out loud as you go. When one is challenged ("users will post far more than twice a day"), you change one number and re-run. That is the point of a model.

## Availability math

Availability is the fraction of time a system does what it should. It is quoted in "nines".

| Availability | Downtime per year | Downtime per month |
| --- | --- | --- |
| 99% | 3.65 days | 7.3 hours |
| 99.9% | 8.8 hours | 44 minutes |
| 99.95% | 4.4 hours | 22 minutes |
| 99.99% | 53 minutes | 4.4 minutes |
| 99.999% | 5.3 minutes | 26 seconds |

Each extra nine costs roughly an order of magnitude more effort and money than the last. At 99.9 percent a human can respond to an alert within the budget. At 99.99 percent they cannot: four minutes a month means recovery must be automatic. At 99.999 percent a single slow deployment consumes the year. Always ask what the business loses per hour of downtime before accepting a target; the method is in [decision making](../mindset/decision-making.md) and the engineering in [reliability](reliability.md).

### Components in series

If a request needs every component to work, multiply their availabilities.

A load balancer at 99.95 percent, an application tier at 99.9 percent and a database at 99.95 percent, all required:

0.9995 × 0.999 × 0.9995 = 0.9980, or **99.80 percent**. That is about 17.5 hours of downtime a year, worse than any single part.

Two consequences. A system is always less available than its weakest required dependency. And every dependency you add in the request path lowers the ceiling, which includes third-party APIs, identity providers and DNS.

### Components in parallel

If a request needs only one of several redundant components, multiply their *unavailabilities*.

Two instances, each 99 percent available, either of which can serve: 1 − (0.01 × 0.01) = **99.99 percent**. Two at 99.9 percent: 1 − (0.001 × 0.001) = 99.9999 percent.

Redundancy is powerful, with one large caveat: the formula assumes failures are independent. They often are not. Two instances running the same bad release fail together. Two zones sharing one misconfigured network path fail together. A failover mechanism that has never been tested is itself a component with unknown availability. Real-world redundancy delivers less than the arithmetic promises, and the gap is made of shared dependencies.

### Single points of failure

A single point of failure (SPOF) is any component whose loss takes the system down. To find them, trace a request from the user to the data and back, and at every box and every arrow ask: **what happens if this disappears right now?**

The obvious ones (one server, one database) are usually handled. The ones that cause real outages are less visible: a single NAT gateway or firewall, DNS with one provider, a certificate nobody is tracking the expiry of, a shared configuration service, the deployment pipeline itself, and the one person who knows how the failover works.

You do not have to remove every SPOF. You have to know where they are and decide, on cost and risk, which to accept.

## CAP, PACELC and consistency

Once data lives on more than one machine, copies can disagree. Two short frameworks describe your choices.

**CAP.** When a network partition stops replicas from talking to each other, each replica has two options: refuse requests until it can be sure of the latest data (choosing **consistency**), or answer with what it has, which may be stale or may conflict later (choosing **availability**). You cannot have both during the partition. Partitions are rare but not optional, so the practical question is: *when the copies cannot talk, should this operation fail or risk being wrong?*

**PACELC** adds the part that matters every day: if there is a **P**artition, choose **A**vailability or **C**onsistency; **E**lse, when everything is healthy, choose **L**atency or **C**onsistency. Waiting for a write to be confirmed by a replica in another region makes it safe and slow. Not waiting makes it fast and leaves a window where a failure loses the write.

The answer is per operation, not per system:

| Operation | Sensible choice | Why |
| --- | --- | --- |
| Debit an account, reserve the last seat | Consistency | A wrong answer costs more than a failed request |
| Add to basket, record a "like", update a profile photo | Availability | A stale read is harmless; a refusal loses the action |
| Product catalogue reads | Availability and low latency | Minutes of staleness is acceptable |

### Consistency models in plain terms

- **Strong consistency.** After a write completes, every reader sees it. Simple to reason about. Costs latency and, during partitions, availability.
- **Eventual consistency.** If writes stop, all copies converge. Until then readers may see old data. Fast and available. Costs you application logic to tolerate staleness.
- **Read-your-writes.** A user always sees their own changes, even if others see them slightly later. This removes the most visible symptom of eventual consistency (I saved it, refreshed, and it was gone) and is often all the business actually needs. Achieved by reading from the primary for a short time after a user writes, or by pinning the session.
- **Bounded staleness.** Readers may lag, but by no more than a stated time or number of versions.

When a stakeholder says "it must be consistent", ask what they would see if it were not, and for how long that would be tolerable. The answer usually turns "strong consistency everywhere" into "read-your-writes for the editor, a few seconds of lag for everyone else."

## Caching basics

A cache stores the result of expensive work close to where it is needed. It is the highest-leverage performance tool you have and a reliable source of subtle bugs.

Caches exist at every layer: the browser, the CDN at the network edge, a reverse proxy, an in-memory store beside the application, and inside the database. Use the outermost layer that can do the job, because a request answered at the edge never touches your infrastructure.

Before adding one, answer four questions:

1. **How stale can this data be?** Seconds, minutes, a day? This sets the expiry.
2. **What is the hit rate likely to be?** Caching helps when a small set of items takes most reads. If every request is unique, a cache is just extra latency.
3. **What happens when the cache is empty or down?** If the system only survives with a warm cache, the cache is now a critical dependency and a restart is an outage.
4. **How is it invalidated?** By time, by explicit removal on write, or both?

Strategies and failure modes such as stampedes are covered in [data architecture](data.md).

## A method for any design problem

Whether it is a client workshop, a design review or an [interview](../practice/interviews.md), use the same sequence. It keeps you from drawing boxes before you understand the problem.

```mermaid
flowchart LR
    A["1. Requirements"] --> B["2. Estimates"]
    B --> C["3. High-level design"]
    C --> D["4. Deep dives"]
    D --> E["5. Bottlenecks and failure"]
    E --> F["6. Trade-offs and evolution"]
    E -. "revise" .-> C
```

1. **Requirements.** What must it do (the three to five core use cases, not all of them)? What qualities matter, with numbers: users, latency percentile, availability, data retention, compliance? What is out of scope? See [requirements and quality attributes](../mindset/requirements.md).
2. **Estimates.** Requests per second at peak, read-to-write ratio, data size and growth, bandwidth. Ten minutes. The purpose is to find which order of magnitude you are designing for.
3. **High-level design.** Draw the request path for the most important use case: client, edge, compute, data, asynchronous work. Six to ten boxes. Name the API and the main data entities.
4. **Deep dives.** Pick the two or three hardest parts (usually the data model, the hot write path, and whatever the estimates flagged) and design those in detail. Leave the rest at box level.
5. **Bottlenecks and failure.** Walk the path asking what breaks first under ten times the load, and what happens when each component disappears. Fix or consciously accept each.
6. **Trade-offs and evolution.** Say what you chose, what it cost, what you would revisit at the next order of magnitude, and what you deliberately left simple.

Spend real time on steps 1 and 2. Weak designs nearly always trace back to a requirement nobody asked about.

## Common mistakes

- **Designing for scale you do not have.** Sharding, multi-region and microservices for 50 requests per second. Estimate first; let the numbers justify the complexity.
- **Quoting average latency.** It hides the tail. Ask for p95 and p99 and the load at which they were measured.
- **Accepting an availability target without pricing it.** "Five nines" is 5 minutes a year. Ask what an hour of downtime costs, then work back.
- **Multiplying availability and forgetting dependencies.** The identity provider, the payment gateway and DNS are in the request path too.
- **Assuming redundant components fail independently.** Same code, same configuration, same deployment: same failure.
- **Keeping state on application instances,** then discovering autoscaling logs users out and deployments lose uploads.
- **Treating the cache as optional when it is not.** If the database cannot survive a cold cache, plan for that explicitly.
- **Saying "CAP means pick two".** The real choice is what each operation does during a partition, and what it trades for latency the rest of the time.

## Check yourself

??? question "A service reports an average response time of 120 ms and the team says performance is fine. What do you ask?"
    For the p95 and p99, and the load they were measured under. An average of 120 ms is consistent with most requests at 40 ms and a few percent at several seconds. You also want to know whether the measurement is taken at the server or at the client, since queueing and network time are invisible from inside the service.

??? question "A system has 5 million daily active users who each make 10 requests a day. Roughly what is the peak request rate?"
    50 million requests a day. At about 12 per second per million a day, that is roughly 600 per second average (50,000,000 ÷ 86,400 = 579). With a peak factor of three, plan for about 1,800 per second, and say that the peak factor is an assumption to confirm.

??? question "An API depends on its own database (99.95%), an identity provider (99.9%) and a third-party pricing service (99.5%), all called on every request. What availability can it promise?"
    At best 0.9995 × 0.999 × 0.995 = 0.9935, about 99.35 percent, before counting the API's own compute. That is more than two days of downtime a year. The pricing service dominates. To promise more, take it out of the synchronous path: cache prices, or degrade gracefully with the last known price.

??? question "Two application servers each have 99.9% availability and sit behind a load balancer. Why is the real availability lower than the 99.9999% the parallel formula gives?"
    The formula assumes independent failures and a perfect load balancer. In practice both servers run the same release and configuration, share a database and network, and depend on the balancer and its health checks working. Correlated failures and the shared dependencies in series bring the real figure down to roughly that of the weakest shared component.

??? question "A product owner insists the whole system must be strongly consistent. How do you respond?"
    Ask what a user would actually see if a particular piece of data were a few seconds stale, and what it would cost the business. Usually a small set of operations (payments, stock reservation) needs strong consistency, most users need read-your-writes, and everything else tolerates brief staleness. Then explain what strong consistency everywhere would cost in latency and availability, so the choice is informed.

??? question "Your estimate says 120 writes per second at peak and 3 TB of data over five years. Someone proposes a sharded NoSQL cluster. What do you say?"
    That the numbers do not call for it. Both figures are comfortably within one well-sized relational primary with a replica. Sharding adds operational and application complexity to solve a scale problem that the estimate says is not coming. Start simple, and set a review trigger (for example, sustained writes above a few thousand per second) for revisiting.

## Practice

Pick a system you use at work or as a customer: a ticketing system, a booking site, an internal portal. Without looking anything up:

1. Write down five assumptions: daily active users, actions per user per day, read-to-write ratio, average payload size, retention period.
2. Estimate average and peak requests per second, storage after three years, and peak outbound bandwidth. Show the arithmetic.
3. Draw the high-level design in ten boxes or fewer.
4. List every component in the request path for the main use case, assign each a plausible availability, and compute the series availability.
5. Mark the single points of failure and say which you would accept and why.

Then find someone who knows the real numbers and compare. Being wrong by a factor of two is a success. Being wrong by a factor of a hundred tells you which assumption to learn more about.

## Go deeper

- Martin Kleppmann, *Designing Data-Intensive Applications*. The best single book on replication, partitioning and consistency.
- Alex Xu, *System Design Interview* (volumes 1 and 2). Many worked examples of the six-step method.
- Betsy Beyer and others (eds.), *Site Reliability Engineering*. The chapters on service level objectives and on handling overload.
- Jeff Dean and Luiz André Barroso, "The Tail at Scale". The paper behind the tail-latency argument in this chapter.
- Daniel Abadi, "Consistency Tradeoffs in Modern Distributed Database System Design". The paper that introduced PACELC.
- Your cloud provider's architecture centre and its published service level agreements, for the availability figures of specific services.

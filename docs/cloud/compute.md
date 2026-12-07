# Compute, containers and serverless

<p class="ap-meta">Cloud · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Place any workload on the compute spectrum, from virtual machines to functions, and name the equivalent service on AWS, Azure and Google Cloud.
    - Explain what Kubernetes gives a team and what it costs them, and say when not to use it.
    - Work out roughly where functions stop being cheaper than always-on compute.
    - Design autoscaling that reacts to the right signal, and spot the state that will break it.
    - Choose different compute for different workloads in one organization and defend each choice.

## Why this matters

"Where does the code run?" is the decision that draws the most opinion and the least analysis. Developers want what is interesting. Executives want what they have read about. Operations wants what they already know how to fix at night. Left unmanaged, the argument is settled by whoever is most senior or most stubborn.

Your job is to make it a comparison. The options form a spectrum that trades control for operational effort. No point on it is modern or outdated. Virtual machines are the right answer for some workloads in the same company where functions are the right answer for others. The skill is matching each workload to the point on the spectrum that fits its shape and the team that will run it, and noticing when one platform is being stretched over everything because it was chosen first.

The worked example in [decision making and trade-offs](../mindset/decision-making.md) walks through one such choice with a weighted matrix. This chapter gives you the technical knowledge to fill in that matrix yourself.

## The compute spectrum

Moving down this table, the provider operates more and you control less.

| Model | You manage | Provider manages | AWS | Azure | Google Cloud |
| --- | --- | --- | --- | --- | --- |
| Virtual machines | OS, patching, runtime, scaling rules, application | Hardware, hypervisor | EC2 | Virtual Machines | Compute Engine |
| Managed Kubernetes | Cluster configuration, add-ons, node pools (unless automated), workloads | Control plane | EKS | AKS | GKE |
| Serverless containers | Container image, service configuration | Hosts, orchestration, scaling | ECS on Fargate (ECS Express Mode) | Container Apps | Cloud Run |
| Application platform (PaaS) | Application code, configuration | Runtime, hosts, scaling | Elastic Beanstalk | App Service | App Engine |
| Functions | Function code, triggers | Everything else | Lambda | Azure Functions | Cloud Run functions |
| Batch | Job definition, container or script | Queueing, provisioning, retries | AWS Batch | Azure Batch | Batch |

Two things to notice. First, "serverless" does not mean functions only. It means you do not manage servers and you pay for use, which also describes serverless containers and several databases. Second, the boundaries move: managed Kubernetes now has modes where the provider also runs the nodes (EKS Auto Mode, AKS Automatic, GKE Autopilot), which shifts it towards serverless containers. Check current provider documentation for names and capabilities.

## A decision guide

Start with the workload's shape, then let the team's capacity break ties.

```mermaid
flowchart TD
    S["New workload"] --> Q1{"Needs OS control, special licensing,<br/>or software not built for containers?"}
    Q1 -- "Yes" --> VM["Virtual machines"]
    Q1 -- "No" --> Q2{"Run-to-completion job,<br/>minutes to hours?"}
    Q2 -- "Yes" --> BA["Batch service or container jobs,<br/>spot capacity if interruptible"]
    Q2 -- "No" --> Q3{"Short, event-triggered,<br/>spiky or low volume?"}
    Q3 -- "Yes" --> FN["Functions"]
    Q3 -- "No" --> Q4{"Platform team in place, and<br/>many services needing fine control?"}
    Q4 -- "Yes" --> K8["Managed Kubernetes"]
    Q4 -- "No" --> SC["Serverless containers"]
```

For a long-running service owned by a small team, the path usually ends at serverless containers. That is deliberate: it is the option with the fewest ways to hurt yourself, and the container image keeps the door open to Kubernetes later.

| | Virtual machines | Managed Kubernetes | Serverless containers | Functions |
| --- | --- | --- | --- | --- |
| Control | Full: OS, kernel, network | High: scheduling, networking, sidecars | Moderate: per-service settings | Low: code and configuration |
| Operational burden | High | High, even when managed | Low | Lowest |
| Scaling behaviour | Minutes; you define the rules | Seconds for pods, minutes for nodes | Seconds; request or event driven | Milliseconds to seconds, per event |
| Cold start | Not applicable (always on) | Not applicable unless scaled to zero | Possible if scaled to zero | Yes; varies by runtime and package |
| Cost shape | Pay for provisioned capacity | Nodes plus a control plane fee | Pay for running instances; can scale to zero | Pay per invocation and duration |
| Portability | High | High: standard API | Good: standard images | Low: provider-specific triggers and handlers |
| Typical limits | Quotas on vCPUs | Cluster and node limits | Per-instance CPU and memory caps, request timeouts | Maximum duration, memory, payload size, concurrency |

## Virtual machines: what an architect needs to know

VMs remain the right choice for commercial software licensed per host or per core, applications that need a specific operating system or kernel settings, stateful systems you have decided to self-manage, and anything being moved from a data centre without change.

**Families and sizing.** Every provider groups instance types into families: general purpose, compute optimised, memory optimised, storage optimised, accelerated (GPU) and burstable. Burstable types are cheap and accumulate CPU credits. They suit spiky, low-average workloads and behave badly under sustained load once the credits run out. Arm-based instances are available on all three providers and often give better price-performance for software that supports them. Size from measurements, not from the specification of the old physical server, which was bought for a peak that may never have come.

**Images.** Prefer immutable images: bake the operating system, agents and application into an image in a pipeline and replace instances instead of patching them in place. Instances that have been modified by hand for years are fragile and impossible to scale.

**Scaling groups.** An autoscaling group (Auto Scaling group, Virtual Machine Scale Set, managed instance group) keeps a desired number of identical instances running across zones, replaces unhealthy ones and adjusts the count by rule. Even a workload that never scales benefits from a group of fixed size, because it gives you self-healing.

**Placement.** Spread instances across availability zones for resilience. Use placement or proximity groups only for workloads that need very low latency between nodes. Dedicated hosts exist mainly for licensing and compliance requirements.

**Pricing models.** On-demand is the list price. Commitments of one or three years (savings plans, reserved instances, reservations, committed use discounts) give substantial discounts for steady baseline load. Spot capacity is spare capacity at a deep discount that the provider can reclaim at short notice, from seconds to a couple of minutes depending on provider. Use spot for anything interruptible: batch, stateless workers behind a queue, build agents. [Cost and FinOps](../fundamentals/cost.md) covers how to combine them.

## Containers and Kubernetes

A container image packages an application with its dependencies so that it runs the same on a laptop, in a pipeline and in production. That consistency, with fast start-up and dense packing, is why containers are the default packaging for new services. Choosing containers is not the same as choosing Kubernetes. The image is the portable part. The thing that runs it is a separate decision.

### What Kubernetes gives you

Kubernetes is an orchestrator: you declare the desired state and it works to maintain it. For an architect, a handful of concepts carry most conversations:

| Object | What it is |
| --- | --- |
| Pod | One or more containers scheduled together; the unit of scaling |
| Deployment | Keeps a set number of identical pods running and rolls out new versions |
| StatefulSet | The same, for pods that need stable identity and storage |
| Service | A stable address and load balancing in front of a set of pods |
| Ingress or Gateway | Routes external HTTP traffic to services |
| ConfigMap and Secret | Configuration and credentials injected into pods |
| Namespace | A logical partition for teams or environments, with its own quotas and permissions |
| Job and CronJob | Run-to-completion and scheduled work |
| Horizontal Pod Autoscaler | Adjusts pod count on a metric |
| Node and node pool | The machines pods run on, grouped by type |

The real benefits are a consistent deployment model for every kind of workload, a very large ecosystem of tools, fine-grained control over scheduling and networking, and an API that is the same on every provider and on premises.

### What Kubernetes costs you

A managed service runs the control plane. Everything else is still yours unless you use one of the automated modes:

- **Upgrades.** Kubernetes releases several minor versions a year and each is supported for a limited time. Staying current is recurring, non-optional work, and upgrades do break things.
- **Add-ons.** Ingress, certificates, DNS integration, secrets integration, policy enforcement, observability and autoscaling are separate components you select, install, configure and upgrade.
- **Security.** Role-based access, network policies, pod security settings, image scanning and admission control all default to more open than you want.
- **Cost visibility.** The bill shows nodes. Attributing them to teams needs extra tooling.
- **Skills.** People who can run it well are scarce and expensive, and a cluster that depends on one person is a risk.

!!! warning "The honest test for Kubernetes"
    Ask: "Who will upgrade the cluster, at what cadence, and who covers when they are on holiday?" If the answer is a named team with capacity, Kubernetes is a reasonable platform. If the answer is "the developers will pick it up", choose serverless containers and revisit when there are enough services and teams to justify a platform team.

Kubernetes earns its cost when there are many services and teams sharing one platform, when you need capabilities the simpler services lack (custom scheduling, service mesh, operators for stateful software, GPU sharing), when portability across providers or to on premises is a real requirement, or when the organization already runs it well.

### Topology questions to settle early

- **How many clusters?** One per environment is the minimum. Beyond that, fewer large clusters are cheaper and easier to operate; more small ones limit blast radius and simplify isolation.
- **How are tenants separated?** Namespaces with quotas and network policies are *soft* multi-tenancy, adequate between cooperating teams. Separate clusters, or separate accounts, are *hard* isolation for untrusted or regulated workloads.
- **Is it spread across zones?** A regional cluster with nodes in three zones should be the default for production.
- **How do upgrades happen?** In place with surge capacity, or by building a new cluster and shifting traffic. Decide before the first production workload.
- **Who owns what?** The line between the platform team and application teams should be written down.

## Serverless containers

Services such as ECS on Fargate, Azure Container Apps and Cloud Run run your container image with no hosts or cluster to manage. You state CPU, memory, minimum and maximum instances and a scaling signal. They suit HTTP APIs, background workers that read from a queue and scheduled jobs, which between them describe most business systems.

What you give up compared with Kubernetes: custom networking, daemon-style agents on every host, some stateful patterns, and the wider ecosystem. Check three things before committing: the request and job duration limits, how the service reaches private networks and on-premises systems, and whether instances can scale to zero (and whether you want them to, given the cold start).

## Functions

Functions run a piece of code in response to an event and bill for the time it runs. They are at their best as glue: something happens, a little code reacts.

**Common triggers:** an HTTP request, a message on a queue, an object written to storage, a schedule, a record on a stream, a change in a database.

**Limits that shape designs.** Every platform caps execution time (from a few minutes to an hour, depending on provider and plan), memory, payload size and concurrent executions. Read the current numbers for the platform and plan you intend to use. If a job might exceed the time limit on a bad day, it does not belong in a function.

**Cold starts.** When no warm instance exists the platform must start one, adding anything from tens of milliseconds to several seconds depending on the runtime, package size and network configuration. For asynchronous work this is irrelevant. For a user-facing API with a tight latency target, either pay to keep instances warm (provisioned concurrency, always-ready instances, minimum instances) or use a different model.

**Concurrency.** Functions scale by adding instances, quickly and by a lot. That is the feature and the hazard. A burst of 2,000 events can become 2,000 simultaneous connections to a database that accepts 200. Cap concurrency, put a queue in front, and use a connection pooler or proxy for relational databases.

**Delivery semantics.** Most event sources deliver at least once, so a function may run twice for the same event. Handlers must be idempotent, and failed events need a dead-letter destination (see [integration, APIs and messaging](../fundamentals/integration.md)).

### Where is the cost crossover?

Functions cost nothing when idle and more per unit of work when busy. Always-on compute is the reverse. The crossover is worth calculating once so you have a feel for it.

!!! example "Illustrative arithmetic (prices invented for round numbers; use the provider's calculator for real ones)"
    **Function:** 512 MB of memory, 100 ms average duration, priced at 0.20 per million requests plus 0.0000167 per GB-second.

    Per million requests: 1,000,000 × 0.5 GB × 0.1 s = 50,000 GB-seconds × 0.0000167 = 0.84, plus 0.20 request charge = **about 1.04 per million**.

    **Always-on:** two small serverless container instances (for zone redundancy) at 0.025 an hour each: 2 × 0.025 × 730 hours = **36.50 a month**, whatever the traffic.

    | Requests per month | Average rate | Functions | Always-on |
    | --- | --- | --- | --- |
    | 1 million | 0.4 per second | 1.04 | 36.50 |
    | 10 million | 3.8 per second | 10.35 | 36.50 |
    | 35 million | 13.3 per second | 36.23 | 36.50 |
    | 100 million | 38 per second | 103.50 | 36.50 |

    The crossover is about 35 million requests a month, an average of roughly 13 requests per second. If the function sits behind an HTTP gateway charging, say, 1.00 per million requests, the per-million cost roughly doubles to 2.04 and the crossover falls to about 18 million a month, around 7 per second.

The absolute numbers will be different on your provider. The shape will not: **functions win for low or spiky volume, and lose for steady load.** At small scale the difference is tens of currency units a month and should not drive the decision; operational simplicity matters more. At large steady scale it is a significant multiple.

## Autoscaling

Autoscaling is a control loop: measure a signal, compare with a target, add or remove capacity. Most problems come from the wrong signal or from ignoring how long capacity takes to arrive.

- **Choose a signal that leads demand.** For request-driven services, requests per instance or concurrency is better than CPU. For queue workers, scale on queue depth or message age. CPU is a fallback when nothing better is available.
- **Know your lead time.** New VMs take minutes; containers take tens of seconds, longer if a node must be added first; functions take milliseconds to seconds. If load can double faster than capacity arrives, keep headroom or scale on a schedule ahead of known peaks.
- **Scale out, not up.** Adding instances needs no downtime and has no ceiling short of the quota. Resizing an instance usually means a restart.
- **Set a maximum.** An upper bound protects downstream systems and the budget from a runaway loop or an attack.
- **Scale in slowly.** Remove capacity more cautiously than you add it, and drain connections before terminating.
- **Decide about zero.** Scaling to zero saves money in non-production and for rarely used services, at the price of a cold start for the first caller.
- **Test it.** An autoscaling policy that has never been exercised under load is a hypothesis.

## Stateless by design: where the state goes

Every model above assumes instances are interchangeable and disposable. Anything stored only on an instance disappears when it is replaced, and makes it impossible to route a user to a different one.

| State | Where it belongs |
| --- | --- |
| User sessions | A signed token held by the client, or a shared cache |
| Uploaded files | Object storage |
| Work in progress | A queue or a database record, so another worker can resume |
| Configuration and secrets | The platform's configuration and secret store |
| Caches | A shared cache service, or a local cache you can afford to lose |

Sticky sessions, where the load balancer pins a user to one instance, are a workaround that undermines scaling and resilience. Treat them as a temporary measure in a migration, with a plan to remove them.

## Batch, high-performance and GPU compute

**Batch** services queue jobs, provision capacity, run them and tear it down. They pair naturally with spot capacity, provided jobs checkpoint progress or are short enough to rerun. For modest jobs, a scheduled task on serverless containers or a function is simpler.

**High-performance computing** with tightly coupled nodes needs low-latency networking, placement groups and parallel file systems. It is a specialism; know that the building blocks exist and bring in someone who has done it.

**GPU compute** has its own economics of scarce capacity, regional quotas and high hourly cost. It is covered in [AI platforms, operations and cost](../ai/platforms-cost.md).

**Edge compute** runs code at CDN locations or on provider-managed hardware at your own sites. See [hybrid, multi-cloud and edge](hybrid-multicloud.md).

## Worked example: three workloads, one company

!!! example "Scenario (figures are illustrative)"
    A freight company is moving its systems to the cloud. Twelve developers and two operations engineers; nobody has run Kubernetes. The lead developer proposes "Kubernetes for everything, so we have one platform". You are asked to recommend compute for three workloads.

**Workload 1: shipment tracking API.** Five services behind one public API. Traffic is steady through the working day at about 150 requests per second and drops to 20 overnight. Target: 95th percentile latency under 200 ms, 99.95 percent availability.

*Reasoning.* Steady load well above the function crossover and a tight latency target rule out functions. The team's size and experience rule out Kubernetes for now. **Serverless containers:** each service runs a minimum of two instances across zones (three for the busiest), scaling on concurrent requests up to a ceiling of twenty. No scale to zero, because of the latency target.

**Workload 2: proof-of-delivery photos.** Drivers upload about 40,000 photos a day, concentrated at the end of shifts. Each needs resizing and text extraction, around three seconds of work. Nobody is waiting for the result.

*Reasoning.* Event-triggered, short, spiky and asynchronous is exactly what functions are for. **Functions,** triggered by a queue that receives storage upload events, with concurrency capped at 50 to protect the downstream database and a dead-letter queue for failures. Rough cost at the illustrative price above with 1 GB of memory: 40,000 × 30 = 1.2 million invocations × 3 GB-seconds = 3.6 million GB-seconds × 0.0000167 = about 60 a month, plus 0.24 in request charges. An always-on worker sized for the end-of-shift burst would cost more and sit idle most of the day.

**Workload 3: nightly route optimisation.** A CPU-bound solver that takes about two hours on 64 vCPUs and must finish by 05:00. It can checkpoint every few minutes.

*Reasoning.* Run-to-completion, heavy and interruptible. **A batch service on compute-optimised spot instances,** starting at 01:00, with automatic fallback to on-demand capacity if spot is reclaimed and the deadline is at risk. Rough cost at an illustrative 0.04 per vCPU-hour: 64 × 2 × 30 nights = 3,840 vCPU-hours, 154 a month on demand, about 46 with a 70 percent spot discount. The same capacity left running all month would be 64 × 730 × 0.04 = about 1,870.

| Workload | Shape | Choice | Main reason |
| --- | --- | --- | --- |
| Tracking API | Steady, latency-sensitive | Serverless containers | Low operations, no cold starts, portable images |
| Delivery photos | Spiky, short, asynchronous | Functions behind a queue | Pay per use, scales with bursts |
| Route optimisation | Scheduled, heavy, interruptible | Batch on spot | Capacity only when needed, deep discount |

**To the lead developer:** "One platform has real value and I would not rule Kubernetes out. Today it would take one of our two operations engineers full time. All three workloads are packaged as containers or small functions, so if we grow to the point where a platform team makes sense, the tracking services move with little rework." The review trigger goes in the decision record: revisit when there are more than about fifteen services or a dedicated platform team is funded.

A fourth system, the vendor-supplied warehouse management application licensed per Windows host, goes on **virtual machines** without debate. That is what they are for.

## Common mistakes

- **One platform for everything.** Forcing batch jobs into functions or a five-service product onto a self-run cluster.
- **Choosing Kubernetes without anyone to run it.**
- **Treating "serverless" as "no operations".** You still own configuration, permissions, observability, limits and cost.
- **Ignoring function concurrency** until a burst overwhelms the database behind it.
- **Scaling on CPU** when the bottleneck is connections, queue depth or a downstream dependency.
- **Never testing autoscaling,** or setting no maximum.
- **Keeping state on instances,** then finding that scaling or a routine replacement loses user sessions or uploaded files.
- **Sizing cloud VMs from the old server's specification** rather than from measured utilisation.
- **Using burstable instances for sustained load** and blaming the application when credits run out.

## Check yourself

??? question "A team of five wants to run three services on a managed Kubernetes cluster because it is the industry standard. What do you ask and what do you probably recommend?"
    Ask who will upgrade the cluster and maintain the add-ons, how often, and what they will stop doing to make time. For three services and five people the likely recommendation is serverless containers: the same images, far less to operate, and a clear path to Kubernetes later if the number of services and teams grows.

??? question "An API receives a steady 60 requests per second, all day. Would you choose functions on cost grounds?"
    No. Using the chapter's illustrative crossover of about 13 requests per second, or about 7 behind a paid gateway, steady load at 60 is well into the range where always-on capacity is cheaper per request. Functions might still be chosen for operational simplicity, but not for cost.

??? question "A queue-triggered function scales to 1,500 concurrent instances during a burst and the relational database starts refusing connections. Give two fixes."
    Cap the function's concurrency so it drains the queue at a rate the database can sustain; the queue absorbs the burst. Place a connection pooler or database proxy between the functions and the database. Batching several messages per invocation also reduces connection pressure.

??? question "Why is requests per instance usually a better autoscaling signal than CPU for a web service?"
    It measures demand directly and moves before the service is saturated. CPU is indirect: a service blocked on a slow dependency can be overloaded at low CPU, and by the time CPU is high, latency has usually already degraded.

??? question "A nightly job takes four hours and must not be interrupted because it cannot resume. Is spot capacity appropriate?"
    Not as it stands. A reclaim at hour three means starting again and probably missing the deadline. Either make the job checkpoint so that it can resume, then use spot with an on-demand fallback, or run it on on-demand capacity. The saving from spot is real, but only for work that tolerates interruption.

??? question "What makes a service 'stateless', and why does every compute model in this chapter care?"
    Any instance can handle any request because nothing needed between requests lives only on the instance. Sessions, files and work in progress are held in shared stores. All of these models add, remove and replace instances routinely, so local state would be lost or would prevent scaling.

## Practice

Take three workloads you know, ideally with different shapes: an API, a background or event-driven process, and a scheduled job.

1. For each, write its shape in one line: request-driven or event-driven, steady or spiky, typical and worst-case duration, latency sensitivity, state.
2. Walk each through the decision flowchart and note where it lands.
3. For the event-driven one, estimate monthly invocations and duration, and work out the function cost with your provider's current prices. Compare with the smallest always-on alternative and find the crossover.
4. For the API, write an autoscaling policy in words: signal, target, minimum, maximum, and what happens if load doubles in one minute.
5. Write a five-line decision record for whichever choice you expect to be most contested.

## Go deeper

- The compute decision guides published by each provider, such as Azure's "choose a compute service" decision tree and the AWS and Google Cloud equivalents.
- Brendan Burns, Joe Beda, Kelsey Hightower and Lachlan Evenson, *Kubernetes: Up and Running*. Enough depth for an architect to hold a credible conversation.
- The provider documentation on function quotas and limits, and on concurrency and scaling behaviour. Read these before any serverless design.
- Sam Newman, *Building Microservices*, the chapters on deployment. A balanced comparison of deployment options.
- The serverless lens or workload guidance in each provider's Well-Architected framework (see [Well-Architected, adoption frameworks and landing zones](frameworks.md)).
- Continue with [cloud storage and databases](storage-databases.md), where the state you just moved off the instances goes to live.

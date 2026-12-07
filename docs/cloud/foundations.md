# Cloud foundations and the service map

<p class="ap-meta">Cloud · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Explain what actually changes when you design for cloud rather than for a data centre, and what does not.
    - Draw the shared responsibility line for any service model and say who owns each layer.
    - Choose a region and a resource hierarchy on purpose instead of by default.
    - Translate a design between AWS, Azure and Google Cloud using a concept map, and learn a second provider in weeks rather than months.
    - Recommend a provider, and a managed or self-managed service, with reasons a client can check.

## Why this matters

You have used a cloud console. You can launch a virtual machine, create a bucket and probably wire up a database. That is operating in the cloud. Architecting for it is a different skill: knowing which of the provider's two hundred services deserve a place in the design, where the boundaries of responsibility and failure sit, and what the bill will look like in a year.

Most of the anxiety new cloud architects feel comes from the size of the catalogue. Nobody knows all of it, including the people who work at the providers. What experienced architects carry is a small set of concepts that every provider implements (isolation boundary, identity, network, compute, storage, messaging, observability) and a map from those concepts to product names. With the map, an unfamiliar service becomes "their version of X, with these differences", and a client asking about a provider you have not used becomes a translation exercise rather than an exposure.

This chapter gives you the concepts and the map. The rest of the Cloud module goes deep on each area.

## What changes when you design for cloud

Five things are different enough to change your designs. Everything else in [system design fundamentals](../fundamentals/system-design.md) still applies.

**Capacity is elastic, so you design for change rather than for peak.** On premises you size for the busiest day of the next three years and live with idle hardware. In cloud you size for today and automate the response to load. The design question moves from "how big?" to "what signal triggers scaling, how fast does it react, and what is the ceiling?"

**Everything is an API, so infrastructure is software.** Networks, firewalls, databases and permissions are created by API calls. That makes infrastructure as code the normal way of working (see [operations, observability and delivery](../fundamentals/operations.md)), and it means an environment you cannot rebuild from a repository is a liability, not an asset.

**Managed services move work to the provider.** You can rent a database with patching, backups and failover included. The trade is control and unit price for operational effort. For most teams it is the right trade, and the decision guide at the end of this chapter says when it is not.

**You pay for what you use, so architecture decisions are spending decisions.** A chatty design between regions, an oversized instance or logs kept forever show up as line items every month. Cost becomes a quality attribute you design for, not a procurement event (see [cost and FinOps](../fundamentals/cost.md)).

**Failure is normal and partly visible.** Instances are retired, zones have incidents, API calls are throttled. Providers publish this and give you the building blocks (multiple zones, health checks, retries) to design around it. A cloud design that assumes any single component stays up is unfinished.

!!! note "Cloud-hosted versus cloud-native"
    A system moved onto virtual machines unchanged is *cloud-hosted*: it has left the data centre but still scales by hand and fails like a server. A *cloud-native* system is built from stateless services, managed data stores and automation, and treats instance loss as routine. Cloud-hosted is a legitimate step, often the right first one (see [migration and modernization](migration.md)). Just do not promise cloud-native benefits, such as elasticity and lower operational effort, from a cloud-hosted design.

### The twelve-factor principles, briefly

The twelve-factor app is an old checklist that still describes what makes an application easy to run on elastic infrastructure. The factors an architect uses most in design reviews are:

- **Config in the environment.** Nothing environment-specific is baked into the build. The same artifact runs in test and production.
- **Backing services as attached resources.** Databases, queues and caches are reached by a URL and credentials, so a local instance can be swapped for a managed one.
- **Stateless processes.** Any instance can serve any request. State lives in a data store, not in memory or on local disk.
- **Disposability.** Processes start fast and shut down cleanly, because the platform will start and stop them constantly.
- **Logs as event streams.** The application writes to standard output and the platform collects.
- **Dev and prod parity.** Keep environments as similar as possible so that problems appear early.

When someone asks whether an application is "ready for containers" or "ready for autoscaling", these six are the test.

## Service models and shared responsibility

The service model decides how much of the stack you operate. The shared responsibility model says who is accountable for securing and operating each layer. Clients routinely believe the provider handles more than it does.

| Layer | IaaS (virtual machines) | PaaS and managed containers | FaaS (functions) | SaaS |
| --- | --- | --- | --- | --- |
| Facilities, hardware, hypervisor | Provider | Provider | Provider | Provider |
| Operating system patching | **You** | Provider | Provider | Provider |
| Runtime and middleware | **You** | Provider (you pick versions) | Provider | Provider |
| Scaling and availability configuration | **You** | Shared: you set the rules | Mostly provider | Provider |
| Application code and dependencies | **You** | **You** | **You** | Provider |
| Network exposure (what is reachable from where) | **You** | **You** | **You** | Shared |
| Identity and access configuration | **You** | **You** | **You** | **You** |
| Data: classification, encryption choices, backup and retention settings | **You** | **You** | **You** | **You** |

Two rows never move. **Identity and data are always yours.** The provider supplies encryption, backup and access tools; whether they are switched on and configured correctly is your responsibility on every service model. The large majority of cloud breaches and data losses trace back to customer configuration, typically an over-permissive identity or a publicly exposed store, not to a provider failure.

A useful sentence for clients: "The provider is responsible for security *of* the cloud. We are responsible for security *in* it."

## Global infrastructure

All three major providers organise physical infrastructure the same way.

- A **region** is a geographic area containing multiple data centres. Regions are isolated from each other; most services and most data stay in the region you choose.
- An **availability zone** is one or more data centres within a region with independent power, cooling and networking, connected to the other zones by low-latency links. Most regions have three or more. Spreading across zones protects you from a data centre failure at little extra cost and is the default for any production workload. Not every region of every provider has zones, so check.
- **Edge locations** are smaller sites in many cities, used for content delivery, DNS and the entry point to the provider's network.

Every service has a **scope**: zonal (a virtual machine, a disk), regional (most managed databases, a load balancer) or global (identity, DNS, some CDN and networking services). Knowing the scope tells you what a zone or region failure takes out. Look it up for every service in a design.

### Choosing a region

Region choice is close to a one-way door because data gravity builds up quickly. Decide it with ranked drivers:

1. **Data residency and sovereignty.** A legal or contractual requirement that data stays in a country or bloc is a constraint. It eliminates regions before anything else is considered.
2. **Latency to users and to systems you integrate with.** Measure it; do not guess from a map.
3. **Service availability.** New services, specific instance families and GPU capacity arrive in some regions long before others. Check that every service in your design exists in the candidate region.
4. **Price.** The same resource can differ by tens of percent between regions.
5. **A sensible disaster recovery partner.** Is there a second region inside the same legal boundary, with the services you need and enough quota?
6. **Sustainability.** Regions differ in the carbon intensity of their electricity. Providers publish this, and it is increasingly a stated client driver.

## The resource hierarchy

Each provider gives you a tree for organising resources. The tree is where billing, permissions and policy attach, so getting it right early saves painful restructuring later.

=== "AWS"

    **Organization → organizational units (OUs) → accounts → resources.** The *account* is the hard isolation boundary for security, quotas and billing. The standard pattern is many accounts: one per workload per environment, plus shared accounts for logging, security tooling and networking. Service control policies attached to OUs set guardrails that no account administrator can override.

=== "Azure"

    **Microsoft Entra tenant → management groups → subscriptions → resource groups → resources.** The *subscription* is the unit of billing, quota and scale; the *resource group* is a lifecycle container for things deployed and deleted together. Role assignments and Azure Policy inherit down the tree. Identity lives in the tenant, which sits above everything.

=== "Google Cloud"

    **Organization → folders → projects → resources.** The *project* is the unit of billing attribution, quota and API enablement. IAM roles and organization policies inherit from organization to folder to project. Networks can be shared across projects (Shared VPC), which separates network ownership from workload ownership.

The question to ask of any hierarchy: **what is the blast radius of a compromised credential or a mistaken deletion?** Separate production from non-production at the account, subscription or project level, not with naming conventions. [Landing zones](frameworks.md) turn this into a repeatable structure.

### Quotas and limits are design inputs

Every service has quotas (adjustable ceilings such as vCPUs per region or concurrent function executions) and hard limits (fixed properties such as maximum item size or maximum execution time). They cause real outages: a scale-out that stops at the vCPU quota, a failover region where nobody raised the limits, a launch throttled by an API rate limit.

For every design: list the services, read the quotas page for each, compare with your peak estimate, and request increases well before go-live, including in the disaster recovery region. Treat hard limits as constraints when [comparing options](../mindset/decision-making.md).

## The service map

This is the translation table. Learn the left-hand column; look up the rest as needed. Names and product boundaries change often, so confirm against the provider's current documentation before a name goes into a deliverable.

| Capability | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Virtual machines | EC2 | Virtual Machines | Compute Engine |
| VM autoscaling group | Auto Scaling groups | Virtual Machine Scale Sets | Managed instance groups |
| Managed Kubernetes | EKS | AKS | GKE |
| Serverless containers | ECS on Fargate (ECS Express Mode) | Container Apps, Container Instances | Cloud Run |
| Functions | Lambda | Azure Functions | Cloud Run functions (formerly Cloud Functions) |
| Web app platform (PaaS) | Elastic Beanstalk, ECS Express Mode (App Runner is closed to new customers) | App Service | App Engine, Cloud Run |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Block storage | EBS | Managed Disks | Persistent Disk, Hyperdisk |
| File storage | EFS, FSx | Azure Files, NetApp Files | Filestore |
| Managed relational database | RDS, Aurora | Azure SQL Database, Azure Database for PostgreSQL and MySQL | Cloud SQL, AlloyDB, Spanner |
| NoSQL database | DynamoDB | Cosmos DB | Firestore, Bigtable |
| Data warehouse | Redshift | Microsoft Fabric (Synapse Analytics in existing estates) | BigQuery |
| In-memory cache | ElastiCache, MemoryDB | Azure Managed Redis (replaces Azure Cache for Redis, which is being retired) | Memorystore |
| Message queue and pub/sub | SQS, SNS | Service Bus | Pub/Sub, Cloud Tasks |
| Event routing | EventBridge | Event Grid | Eventarc |
| Event streaming | Kinesis Data Streams, MSK | Event Hubs | Pub/Sub, Managed Service for Apache Kafka |
| Workflow orchestration | Step Functions | Logic Apps, Durable Functions | Workflows |
| API management | API Gateway | API Management | Apigee, API Gateway |
| CDN | CloudFront | Front Door | Cloud CDN |
| DNS | Route 53 | Azure DNS, Traffic Manager | Cloud DNS |
| Load balancing | Elastic Load Balancing (Application, Network) | Load Balancer, Application Gateway, Front Door | Cloud Load Balancing |
| Virtual network | VPC | Virtual Network (VNet) | VPC |
| Dedicated private link to on-premises | Direct Connect | ExpressRoute | Cloud Interconnect |
| Site-to-site VPN | Site-to-Site VPN | VPN Gateway | Cloud VPN |
| Private access to managed services | PrivateLink | Private Link | Private Service Connect |
| Network hub | Transit Gateway | Virtual WAN, hub virtual network | Network Connectivity Center, Shared VPC |
| Workforce identity | IAM Identity Center | Microsoft Entra ID | Cloud Identity |
| Resource permissions | IAM | Azure RBAC | IAM |
| Secrets | Secrets Manager | Key Vault | Secret Manager |
| Key management | KMS | Key Vault, Managed HSM | Cloud KMS |
| Preventive guardrails | Service control policies | Azure Policy | Organization Policy |
| Metrics, logs, traces | CloudWatch, X-Ray | Azure Monitor, Application Insights | Cloud Monitoring, Cloud Logging, Cloud Trace |
| Audit log of API activity | CloudTrail | Activity Log | Cloud Audit Logs |
| Security posture and threat detection | Security Hub, GuardDuty | Defender for Cloud, Sentinel | Security Command Center |
| Native infrastructure as code | CloudFormation, CDK | Bicep, ARM templates | Infrastructure Manager |
| AI platform | Bedrock, SageMaker AI | Microsoft Foundry (formerly Azure AI Foundry), Azure Machine Learning | Gemini Enterprise Agent Platform (formerly Vertex AI) |

Terraform and its open fork OpenTofu work across all three and are the common choice when a client uses more than one provider. The AI row is the most volatile in the table; see [AI platforms, operations and cost](../ai/platforms-cost.md).

!!! warning "Equivalent does not mean identical"
    The map gets you to the right shelf. Before you commit a design, check the differences that matter: limits, consistency behaviour, how it scales, what it costs at your volume and how it fails. A queue on one provider may guarantee ordering where its counterpart does not. A function platform may cap execution time at minutes where another allows an hour.

## Where the providers genuinely differ

Feature lists converge. Philosophy does not, and it shapes what working with each provider feels like.

- **AWS** offers the broadest catalogue of primitive building blocks and expects you to assemble them. There are usually several ways to do anything. Isolation is by account, so a serious AWS estate has dozens or hundreds of accounts and the tooling to manage them. The network is regional: a VPC lives in one region and its subnets are zonal.
- **Azure** is built around the enterprise that already runs Microsoft. Entra ID (formerly Azure Active Directory) is the identity plane for both the cloud and the office suite, licences for Windows Server and SQL Server can be carried over, and governance through management groups and policy is a first-class feature. Hybrid operation is a stated priority.
- **Google Cloud** is more opinionated, with fewer services and stronger defaults. Its network is global (one VPC spans regions, with regional subnets), IAM inherits cleanly down the hierarchy, and its strengths are data analytics, Kubernetes and AI infrastructure.

None of these is better in general. They are different fits for different clients.

### Learning a second provider quickly

When you need to become credible on a provider you have not used, answer these six questions in order, then build one small reference system (web tier, managed database, queue, private network, pipeline) end to end:

1. What is the isolation and billing boundary, and how are boundaries grouped?
2. How does identity work: what is a principal, how are permissions expressed, and do they inherit?
3. What is the scope of a network and a subnet, and what is allowed by default?
4. How do services reach each other privately, and how does traffic get in from the internet?
5. What is the native infrastructure as code tool and how is state handled?
6. Where do audit logs go and how do you see the bill by workload?

Two to three weeks of evenings on this gets an experienced single-cloud architect to the point of holding a competent design conversation. Depth comes from the first real project.

## Worked example: recommending a provider

!!! example "Scenario (illustrative)"
    A manufacturer with 3,000 staff is leaving two ageing data centres. The estate is mostly Windows Server and SQL Server, identity is in Microsoft Entra ID with the Microsoft office suite, and the eight-person infrastructure team has no public cloud experience beyond a pilot. A small product team has built a customer-facing parts portal on AWS using containers. The data team is asking for Google BigQuery. The CIO asks: "Which cloud do we standardise on?"

**Frame.** "Which provider should be the default platform for the migrated estate and new internal systems, to be decided before the landing zone build starts next quarter?" The word *default* matters: the question is not whether other providers are banned.

**Ranked drivers,** after interviews with the CIO, the infrastructure lead and finance:

1. Fit with existing skills and identity, because eight people must run it.
2. Cost of the Windows and SQL Server estate, which is three quarters of the workload.
3. Data residency in the EU, a hard constraint that all three providers meet.
4. Support for the analytics ambitions.
5. Avoiding disruption to the working parts portal.

**Compare.**

| Driver | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Skills and identity | New identity model to learn; federation to Entra ID works but is another moving part | Same identity plane as today; administration concepts familiar to the team | New identity model; federation works |
| Windows and SQL Server cost | Supported; licence mobility more limited | Existing licences can be applied to reduce compute cost; managed SQL options closest to current engine | Supported; fewest native options for this estate |
| Analytics | Strong | Strong | The data team's stated preference |
| Parts portal | Already there | Would need a migration with no business benefit | Would need a migration |

**Recommendation.** Azure as the default platform, because the two top-ranked drivers point there clearly. The parts portal stays on AWS: it works, moving it buys nothing, and it is governed as a documented exception with the same security baseline. The BigQuery request is treated as its own decision with its own drivers. Most of the source data will sit in Azure, so the egress cost and the second set of skills must be weighed against what the data team actually needs. The likely outcome is the Azure-native analytics stack unless a specific capability gap is shown.

**Review trigger.** Revisit if an acquisition brings a large estate on another provider, or if exceptions grow beyond three workloads, at which point a deliberate [multi-cloud](hybrid-multicloud.md) operating model is needed.

Notice what did not drive the decision: which provider is "best", a benchmark, or anyone's personal preference.

## Managed or self-managed?

For any component that exists as a managed service, start from managed and require a reason to move off it.

| Choose the managed service when... | Consider running it yourself when... |
| --- | --- |
| The team is small or has no specialist for that technology | You need a version, extension or configuration the managed service does not offer |
| Availability, backups and patching matter more than tuning | Load is very large and steady, and the unit-price premium outweighs the staff cost of operating it |
| You want to be in production in weeks | A portability requirement rules out provider-specific services, and you have the platform team to back that up |
| The capability is not a differentiator | A regulator or contract demands control the managed service cannot evidence |

When you price the self-managed option, include the people: patching, upgrades, backup testing, failover drills and on-call. A managed database that looks 40 percent more expensive per hour is usually far cheaper than a fraction of an engineer.

## Common mistakes

- **Assuming the provider secures your configuration.** Identity and data settings are yours on every service model.
- **Separating environments by naming convention** inside one account, subscription or project. Use the hierarchy; that is what it is for.
- **Choosing a region by habit,** then discovering a required service or instance type is not available there, or that the disaster recovery region is outside the residency boundary.
- **Ignoring quotas until a launch or a failover hits one.**
- **Translating service names without checking behaviour.** Equivalent services differ in limits, ordering, consistency and price.
- **Lifting a design from on premises unchanged** and being surprised that it costs more and is no more resilient.
- **Picking the provider you know** and constructing the justification afterwards. Rank the client's drivers first.
- **Treating "multi-cloud" as a goal.** It is a cost you accept for a specific reason.

## Check yourself

??? question "A client runs a managed PostgreSQL service and says backups are the provider's job. What do you tell them?"
    The provider supplies the backup mechanism and runs it as configured. Whether backups are enabled, how long they are retained, whether they are copied to another region, who can delete them, and whether a restore has ever been tested are all the client's responsibility. Ask when they last restored one.

??? question "Why separate production and non-production into different accounts, subscriptions or projects rather than tagging them?"
    Because that level of the hierarchy is a real boundary for permissions, quotas, policy and billing. A tag does not stop a test credential from deleting a production resource or a load test from exhausting a shared quota. A separate container limits the blast radius of mistakes and compromises.

??? question "Your design uses a service that is regional in scope and a disk that is zonal. A zone fails. What happens to each?"
    The regional service continues, because the provider runs it across zones. The disk and anything depending solely on it are unavailable until the zone recovers or you restore from a snapshot elsewhere. This is why you look up the scope of every component.

??? question "You know AWS well and a client uses Google Cloud. What are the first three things you find out?"
    How the organization, folders and projects are laid out and where billing attaches; how IAM principals, roles and inheritance work; and how the network is scoped, since a global VPC with regional subnets and Shared VPC differs from the regional VPC model you are used to. Then map each service in your usual designs to its counterpart and check the differences.

??? question "When is self-managing a database on virtual machines a defensible recommendation?"
    When a hard requirement cannot be met by the managed service (a specific version or extension, a licensing arrangement, an evidenced control), or at a scale where the steady-state saving clearly exceeds the fully loaded cost of the people needed to operate it properly, and the client has those people. State the operational commitments explicitly in the decision record.

## Practice

Take a system you know well, on any provider or on premises, and produce a one-page **translation sheet**:

1. List every infrastructure component it uses (compute, storage, database, queue, network entry point, identity, secrets, monitoring).
2. For each, write the equivalent service on the two providers you know least, using the service map.
3. For three of them, read the documentation and note one behavioural difference that would change the design (a limit, a consistency guarantee, a scaling behaviour or a pricing dimension).
4. Sketch where the system would sit in each provider's resource hierarchy.

Keep the sheet. It is the start of your own service map, and the three differences are exactly the kind of detail that earns trust in a design review.

## Go deeper

- The shared responsibility model pages published by AWS, Microsoft Azure and Google Cloud. Short, and worth reading from each provider.
- Each provider's "for professionals from another cloud" comparison documentation, such as Microsoft's Azure for AWS professionals and Google Cloud's service comparison pages.
- Adam Wiggins, *The Twelve-Factor App*. The original, brief statement of the principles summarised above.
- Gregor Hohpe, *Cloud Strategy*. On what moving to cloud does and does not change for an organization.
- The service quotas and limits documentation for each provider. Read it for every service in your next design.
- Continue with [Well-Architected, adoption frameworks and landing zones](frameworks.md), then [compute, containers and serverless](compute.md).

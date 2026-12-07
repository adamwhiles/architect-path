# Glossary

Plain-language definitions of the terms an architect is expected to recognize and use correctly. Use it to check a word you heard in a meeting, or skim a letter at a time as a vocabulary test: cover the definition and say your own first. Definitions are deliberately short; the chapters carry the detail. Where a term has more than one common meaning, the one most relevant to architecture work is given.

## A

**ABAC (attribute-based access control)**
:   Authorization based on attributes of the user, the resource and the context (department, classification, time), as opposed to fixed roles.

**ACID**
:   Atomicity, consistency, isolation, durability: the guarantees of a traditional database transaction. Either all of it happens or none of it, and committed data survives failure.

**Active-active**
:   Two or more sites or regions serving live traffic at the same time. Gives the fastest recovery and the hardest data consistency problems.

**Active-passive**
:   One site serves traffic while another stands by to take over. Cheaper and simpler than active-active, with a longer recovery time.

**ADR (architecture decision record)**
:   A short document capturing one significant decision: its context, the options considered, the choice and its consequences.

**Agent (AI)**
:   A system in which a language model decides which steps to take and which tools to call, in a loop, to accomplish a goal.

**API (application programming interface)**
:   A defined contract through which one piece of software requests services or data from another.

**API gateway**
:   A component in front of APIs that handles cross-cutting concerns such as authentication, rate limiting, routing and logging.

**Architecture characteristics**
:   See *quality attributes*.

**Asynchronous**
:   Communication in which the sender does not wait for the receiver to finish. Usually implemented with queues or events.

**At-least-once delivery**
:   A messaging guarantee that every message arrives one or more times. Consumers must tolerate duplicates.

**Authentication**
:   Proving who someone or something is.

**Authorization**
:   Deciding what an authenticated identity is allowed to do.

**Autoscaling**
:   Automatically adding or removing capacity in response to load or a schedule.

**Availability**
:   The proportion of time a system is able to do its job, usually expressed as a percentage such as 99.9.

**Availability zone**
:   One or more physically separate data centres within a cloud region, with independent power and networking, close enough for low-latency replication.

## B

**Back-pressure**
:   A mechanism by which an overloaded component signals upstream senders to slow down instead of failing.

**Backoff**
:   Waiting progressively longer between retries, often with random jitter, to avoid overwhelming a recovering service.

**BASE**
:   Basically available, soft state, eventually consistent: the looser guarantees many distributed data stores offer in exchange for availability and scale.

**Bastion host**
:   A hardened server used as the single controlled entry point for administrative access to a private network. Increasingly replaced by managed session services.

**Blast radius**
:   How much is affected when something fails or is compromised. Good design keeps it small.

**Blue-green deployment**
:   Running the new version alongside the old in a separate environment and switching traffic over, with fast rollback by switching back.

**Bounded context**
:   A boundary within which a particular domain model and its terms have one consistent meaning. A concept from domain-driven design used to define service boundaries.

**Bulkhead**
:   Isolating resources so that failure or overload in one part cannot exhaust the capacity of others.

**Business continuity**
:   The organization's ability to keep operating through disruption. Disaster recovery of IT systems is one part of it.

## C

**C4 model**
:   A way of diagramming software at four levels of zoom: context, containers, components and code.

**Cache**
:   A fast store of copies of data kept to avoid repeating slower work. Trades freshness for speed.

**Canary release**
:   Sending a small share of traffic to a new version first and widening only if it behaves.

**CAP theorem**
:   When a network partition splits a distributed data system, it must choose between consistency and availability. It cannot keep both.

**CapEx and OpEx**
:   Capital expenditure (buying assets up front) and operating expenditure (paying as you go). Cloud shifts spending from the first to the second.

**CDC (change data capture)**
:   Detecting changes in a database and publishing them as a stream so other systems can react or stay in step.

**CDN (content delivery network)**
:   A distributed network of edge servers that caches content close to users to cut latency and origin load.

**Chaos engineering**
:   Deliberately injecting failures to check that the system and the team respond as designed.

**CI/CD**
:   Continuous integration and continuous delivery or deployment: automatically building, testing and releasing changes through a pipeline.

**CIDR**
:   Classless inter-domain routing: the notation for IP address ranges, such as 10.0.0.0/16, where the number after the slash is the count of fixed prefix bits.

**Circuit breaker**
:   A pattern that stops calling a failing dependency for a period so that it can recover and callers fail fast.

**Cloud-native**
:   Designed to exploit cloud characteristics: elastic, automated, built from managed services and resilient to component failure.

**Cold start**
:   The delay when a serverless function or container must be initialized before handling its first request.

**Compensating transaction**
:   An action that undoes the business effect of an earlier step when a multi-step process cannot complete.

**Consistency**
:   In distributed data, whether all readers see the same, latest value. Strong consistency guarantees it; eventual consistency does not, for a short time.

**Constraint**
:   A requirement that is not negotiable. An option that violates it is out, however good it is otherwise.

**Container**
:   A lightweight, isolated package of an application and its dependencies that runs the same way anywhere. In the C4 model the word means a deployable unit, a different sense.

**Context window**
:   The maximum amount of text, measured in tokens, that a language model can take into account in one request, including the prompt, any retrieved material and the response.

**Control plane and data plane**
:   The control plane configures and manages a system; the data plane carries the actual traffic or work. They fail and scale differently.

**CQRS (command query responsibility segregation)**
:   Using separate models, and often separate stores, for writing data and for reading it.

**CSPM (cloud security posture management)**
:   Tooling that continuously checks cloud configuration against security policies and flags drift.

## D

**Data gravity**
:   The tendency of applications and services to be pulled towards where large data sets already live, because moving the data is slow and costly.

**Data lake**
:   A store of raw data in its original formats, structured at the time it is read.

**Data residency**
:   The requirement that data be stored or processed within a particular country or region.

**Data sovereignty**
:   The principle that data is subject to the laws of the jurisdiction where it is held or whose people it concerns.

**Data warehouse**
:   A store of cleaned, structured data organized for analysis and reporting.

**DDoS (distributed denial of service)**
:   An attack that floods a system with traffic from many sources to make it unavailable.

**Dead-letter queue**
:   A holding place for messages that could not be processed after repeated attempts, so they can be inspected without blocking the rest.

**Defence in depth**
:   Layering several independent security controls so that one failing does not expose the system.

**DevOps**
:   A way of working in which development and operations share responsibility for delivering and running software, supported by automation.

**DevSecOps**
:   DevOps with security checks built into the delivery pipeline instead of applied at the end.

**Disaster recovery (DR)**
:   The plans and mechanisms for restoring IT services after a major failure such as the loss of a data centre or region.

**DMZ**
:   A network segment that sits between the internet and internal networks and hosts externally reachable services.

**DNS (domain name system)**
:   The service that translates names into IP addresses. Often used for traffic routing and failover.

**Domain-driven design (DDD)**
:   An approach to software design that models the business domain closely and uses its language to set boundaries.

**Drift**
:   The difference that accumulates between the declared configuration of infrastructure and what is actually deployed.

**Durability**
:   The likelihood that stored data is not lost. Distinct from availability: data can be safe but temporarily unreachable.

## E

**Edge computing**
:   Running computation close to users or devices instead of in a central region, for latency, bandwidth or autonomy.

**Egress**
:   Traffic leaving a network. In cloud, egress to the internet or between regions is often charged.

**Elasticity**
:   The ability to grow and shrink capacity quickly in line with demand.

**Embedding**
:   A list of numbers representing the meaning of a piece of text or other content, so that similar items are close together and can be found by similarity search.

**Encryption at rest and in transit**
:   Protecting stored data and data moving over a network, respectively, so it is unreadable without the key.

**Enterprise architecture**
:   The discipline of aligning an organization's business, data, application and technology landscape with its strategy. Wider in scope than solution architecture.

**Error budget**
:   The amount of unreliability a service level objective permits. When it is spent, reliability work takes priority over features.

**Evaluation (AI)**
:   Systematically measuring the quality of an AI system's outputs against a test set and defined criteria.

**Event**
:   A record that something happened. Producers publish events without knowing who will consume them.

**Event-driven architecture**
:   A style in which components communicate by publishing and reacting to events, giving loose coupling and asynchronous flow.

**Event sourcing**
:   Storing the sequence of changes to an entity as the source of truth and deriving current state from it.

**Eventual consistency**
:   A guarantee that, absent new updates, all copies of data will converge, with no promise of how soon.

**Exactly-once**
:   The effect of processing each message one time only. In practice achieved by at-least-once delivery combined with idempotent processing.

## F

**Failover**
:   Switching to a standby component or site when the primary fails. Failback is the return.

**Fault tolerance**
:   The ability to keep operating correctly when components fail.

**Feature flag**
:   A switch that turns functionality on or off at run time without deploying new code.

**Federation (identity)**
:   Trusting an external identity provider to authenticate users, so they sign in once with their home organization's credentials.

**Fine-tuning**
:   Further training a pre-trained model on specific examples to adjust its behaviour or style.

**FinOps**
:   The practice of bringing engineering, finance and business together to manage cloud spending and its value.

**Firewall**
:   A control that permits or blocks network traffic according to rules.

**Fitness function**
:   An automated check that an architecture still meets a stated characteristic, such as a performance threshold or a dependency rule.

**Foundation model**
:   A large model trained on broad data that can be adapted to many tasks.

**Functional requirement**
:   What a system must do, as opposed to how well it must do it.

## G

**GitOps**
:   Managing infrastructure and deployments by declaring the desired state in a version-controlled repository that automation continuously applies.

**Governance**
:   The policies, roles and controls that guide how technology is chosen, built and operated.

**GPU**
:   A processor designed for highly parallel arithmetic, used for training and running machine learning models.

**GraphQL**
:   An API query language that lets clients ask for exactly the fields they need in one request.

**Grounding**
:   Supplying a language model with authoritative source material and instructing it to base its answer on that.

**gRPC**
:   A high-performance remote procedure call framework using binary messages and strongly typed contracts.

**Guardrails**
:   Automated limits that keep teams or systems within safe bounds. In cloud governance, policies that prevent or detect non-compliant resources; in AI, checks on inputs and outputs.

## H

**Hallucination**
:   A language model producing fluent output that is false or unsupported by its sources.

**Health check**
:   A probe that reports whether a component is able to serve requests, used by load balancers and orchestrators.

**High availability (HA)**
:   Designing so that the failure of individual components does not interrupt service, usually through redundancy across failure domains.

**HLD and LLD**
:   High-level design and low-level design: the overall structure and the detailed specification, respectively.

**Horizontal and vertical scaling**
:   Adding more instances (out) versus making one instance larger (up).

**Hub and spoke**
:   A network topology in which shared services and connectivity sit in a central hub that workload networks connect to.

**Hybrid cloud**
:   Running workloads across on-premises infrastructure and public cloud as one connected environment.

**Hypervisor**
:   Software that lets several virtual machines share one physical host.

## I

**IaaS, PaaS and SaaS**
:   Infrastructure, platform and software as a service: three levels of what the provider manages, from raw virtual machines to complete applications.

**IAM (identity and access management)**
:   The systems and policies that define identities and what they are permitted to do.

**Idempotent**
:   An operation that has the same effect whether performed once or many times. Essential for safe retries.

**Identity provider (IdP)**
:   The service that authenticates users and issues tokens asserting who they are.

**Immutable infrastructure**
:   Servers or containers that are never changed after deployment. To change them you build and deploy a replacement.

**Inference**
:   Running a trained model to produce an output. Distinct from training.

**Infrastructure as code (IaC)**
:   Defining infrastructure in version-controlled files that tools apply, so that environments are repeatable and reviewable.

**Ingress**
:   Traffic entering a network or cluster, and the component that routes it.

## J

**JWT (JSON web token)**
:   A compact, signed token carrying claims about an identity, commonly used to pass authentication and authorization information between services.

## K

**KMS (key management service)**
:   A managed service for creating, storing, rotating and controlling the use of encryption keys.

**Kubernetes**
:   An open-source system for deploying, scaling and operating containers across a cluster of machines.

## L

**Landing zone**
:   A pre-configured, governed cloud environment (accounts, networking, identity, logging, guardrails) into which workloads are deployed.

**Latency**
:   The time taken to respond to a request. Usually quoted at a percentile, such as p99.

**Least privilege**
:   Granting each identity only the permissions it needs for its task, and no more.

**Lift and shift**
:   See *rehost* under *7 Rs*.

**LLM (large language model)**
:   A model trained on large amounts of text to predict the next token, capable of generating and transforming language.

**LLMOps**
:   The operational practices for running LLM-based applications: versioning prompts and models, evaluation, monitoring, and cost control.

**Load balancer**
:   A component that distributes requests across several instances and stops sending to unhealthy ones.

**Lock-in**
:   The cost and difficulty of moving away from a vendor, product or design choice.

## M

**Managed service**
:   A service the provider operates for you, including patching, scaling and failover, in return for less control and a higher unit price.

**MCP (Model Context Protocol)**
:   An open protocol for connecting AI assistants and agents to external tools and data sources in a standard way.

**Message queue**
:   A buffer that holds messages between a sender and a receiver so they need not be available at the same time.

**MFA (multi-factor authentication)**
:   Requiring two or more independent proofs of identity, such as a password and a device.

**Microsegmentation**
:   Dividing a network into very small zones, down to individual workloads, with explicit rules for what may communicate.

**Microservices**
:   An architectural style of small, independently deployable services, each owning its data and aligned to a business capability.

**Modular monolith**
:   A single deployable application with well-enforced internal module boundaries.

**Monolith**
:   An application built and deployed as one unit.

**MTBF and MTTR**
:   Mean time between failures and mean time to recovery: how often things break and how quickly they are restored.

**mTLS (mutual TLS)**
:   TLS in which both client and server present certificates, so each proves its identity to the other.

**Multi-cloud**
:   Using more than one public cloud provider, by design or by accumulation.

**Multi-tenancy**
:   Serving several customers from shared infrastructure while keeping their data and performance isolated.

## N

**NAT (network address translation)**
:   Rewriting addresses so that resources with private addresses can reach other networks through a shared public address.

**Nines**
:   Shorthand for availability percentages. Three nines is 99.9 percent, about 8.8 hours of downtime a year; four nines is 99.99 percent, about 53 minutes.

**Non-functional requirement (NFR)**
:   See *quality attributes*.

**NoSQL**
:   A broad family of non-relational databases (key-value, document, wide-column, graph) that trade some relational features for scale or flexibility.

## O

**OAuth 2.0**
:   A standard for delegated authorization: letting an application act on a user's or service's behalf with a scoped access token.

**Object storage**
:   Storage of data as objects with metadata in a flat namespace, accessed over an API. Highly durable and inexpensive for large volumes.

**Observability**
:   The ability to understand a system's internal state from its outputs: logs, metrics and traces.

**OIDC (OpenID Connect)**
:   An identity layer on top of OAuth 2.0 that lets applications verify who a user is and obtain basic profile information.

**OLTP and OLAP**
:   Online transaction processing (many small reads and writes) and online analytical processing (large aggregating queries). They favour different database designs.

**Orchestration and choreography**
:   Two ways of coordinating a multi-service process: a central coordinator directing each step, or services reacting to each other's events with no coordinator.

**Outbox pattern**
:   Writing an event to a table in the same database transaction as the business change, then publishing it from there, so the two cannot diverge.

## P

**PACELC**
:   An extension of CAP: during a partition choose availability or consistency; else, in normal operation, choose latency or consistency.

**Partitioning**
:   Splitting data across multiple nodes or tables by a key so that it can scale. Also called sharding.

**Percentile (p50, p95, p99)**
:   The value below which that percentage of measurements fall. p99 latency is the threshold that the slowest one percent of requests exceed.

**PII (personally identifiable information)**
:   Data that identifies, or can be used to identify, an individual.

**Pilot light**
:   A disaster recovery pattern in which data is replicated to a second site with minimal compute, scaled up only when needed.

**Platform engineering**
:   Building an internal platform of self-service tools and paved paths so that product teams can deliver without deep infrastructure expertise.

**Policy as code**
:   Expressing governance and security rules in machine-readable form so they are enforced and tested automatically.

**Private endpoint**
:   A private network address for reaching a managed service without traversing the public internet.

**Prompt**
:   The instructions and context given to a language model for a request.

**Prompt injection**
:   An attack in which text supplied by a user or found in retrieved content manipulates a language model into ignoring its instructions or misusing its tools.

**Proof of concept (PoC)**
:   A small, time-limited build to test whether an approach is feasible. See also *spike*.

**Publish-subscribe**
:   A messaging pattern in which publishers send to a topic and any number of subscribers each receive a copy.

## Q

**Quality attributes**
:   The measurable properties that describe how well a system does its job: performance, availability, security, scalability, operability, cost and others. Also called non-functional requirements or architecture characteristics.

**Quota**
:   A provider-imposed limit on how much of a resource an account may use. Often adjustable on request.

## R

**RACI**
:   A matrix assigning who is responsible, accountable, consulted and informed for each activity or decision.

**RAG (retrieval-augmented generation)**
:   Retrieving relevant material from a knowledge source at request time and giving it to a language model to ground its answer.

**Rate limiting**
:   Restricting how many requests a client may make in a period, to protect capacity and fairness.

**RBAC (role-based access control)**
:   Authorization in which permissions are attached to roles and identities are assigned roles.

**Read replica**
:   A copy of a database that serves read queries, reducing load on the primary. Usually slightly behind it.

**Reference architecture**
:   A proven template design for a class of problem, to be adapted, not copied.

**Region**
:   A geographic area in which a cloud provider operates a group of data centres.

**Replication**
:   Keeping copies of data on several nodes or sites, synchronously (no loss, slower) or asynchronously (faster, small potential loss).

**Reserved capacity and savings plans**
:   Committing to a level of usage for one to three years in return for a lower price.

**Resilience**
:   The ability to absorb failures and recover, degrading gracefully instead of collapsing.

**REST**
:   An architectural style for APIs based on resources addressed by URLs and manipulated with standard HTTP methods.

**Reverse proxy**
:   A server that receives requests on behalf of back-end services and forwards them, often adding TLS termination, caching or routing.

**RPO (recovery point objective)**
:   The maximum acceptable amount of data loss, measured as time before the failure.

**RTO (recovery time objective)**
:   The maximum acceptable time to restore service after a failure.

**Runbook**
:   Step-by-step instructions for carrying out an operational task or responding to a specific alert.

## S

**Saga**
:   A way of managing a business transaction that spans several services as a sequence of local transactions with compensating actions on failure.

**SAML**
:   An older XML-based standard for exchanging authentication assertions between an identity provider and applications, still common for enterprise single sign-on.

**Scalability**
:   The ability to handle more load by adding resources, ideally in proportion.

**Secret**
:   A credential such as a password, API key or certificate. Belongs in a secrets manager, never in code.

**Serverless**
:   A model in which the provider runs and scales the infrastructure entirely and you pay per use. Servers exist; you do not manage them.

**Service mesh**
:   Infrastructure that handles service-to-service communication (encryption, retries, routing, telemetry) outside application code.

**Shared responsibility model**
:   The division of security and operational duties between a cloud provider (security of the cloud) and the customer (security in the cloud).

**SIEM**
:   Security information and event management: a system that collects and correlates security logs to detect and investigate threats.

**Single point of failure (SPOF)**
:   A component whose failure alone stops the whole system.

**SLA (service level agreement)**
:   A contractual commitment on service performance, usually with penalties.

**SLI (service level indicator)**
:   A measurement of some aspect of service quality, such as the proportion of successful requests.

**SLO (service level objective)**
:   An internal target for an SLI over a period, such as 99.9 percent of requests succeeding in a month.

**Solution architecture**
:   The design of a specific solution to a specific business problem, spanning applications, data, infrastructure and integration.

**Spike**
:   A short, time-boxed experiment to answer one technical question before committing to a decision.

**Spot instances**
:   Spare cloud capacity sold at a deep discount that the provider can reclaim at short notice.

**SSO (single sign-on)**
:   Signing in once and gaining access to many applications without re-entering credentials.

**Stakeholder**
:   Anyone who affects or is affected by the solution, including those who can block it.

**Stateless**
:   Holding no client-specific data between requests, so any instance can serve any request.

**Strangler fig pattern**
:   Replacing a legacy system gradually by routing functions one at a time to new implementations until the old one can be retired.

**STRIDE**
:   A threat modelling checklist: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.

**Subnet**
:   A subdivision of a network's address range, typically used to group resources with the same routing and exposure.

**Synchronous**
:   Communication in which the caller waits for the response before continuing.

## T

**Tagging**
:   Attaching key-value labels to cloud resources for cost allocation, ownership and automation.

**TCO (total cost of ownership)**
:   The full cost of a solution over its life: build, run, support, people, licences and exit.

**Technical debt**
:   The accumulated cost of shortcuts and ageing decisions, paid as slower or riskier future change.

**Temperature**
:   A model setting that controls how much randomness is applied when choosing output tokens.

**Tenant**
:   One customer or organizational unit in a shared system. Also the top-level identity boundary in some clouds.

**Threat model**
:   A structured analysis of what could go wrong from a security point of view, who might cause it, and what controls address it.

**Throughput**
:   The amount of work completed per unit of time, such as requests per second.

**TLS (transport layer security)**
:   The protocol that encrypts and authenticates network connections. The "S" in HTTPS.

**TOGAF**
:   A widely used enterprise architecture framework and method from The Open Group.

**Token (AI)**
:   The unit of text a language model reads and writes, roughly a word fragment. Model limits and prices are expressed in tokens.

**Token (security)**
:   A credential issued after authentication that a client presents to prove identity or permission.

**Trade-off**
:   What you give up to get something else. Every architectural choice has one.

**Transit gateway**
:   A managed network hub that connects many virtual networks and on-premises links through one routing point.

## U

**Unit economics**
:   Cost and revenue expressed per unit of business value, such as per customer or per transaction.

## V

**Vector database**
:   A data store optimized for finding items whose embeddings are closest to a query embedding.

**Virtual machine (VM)**
:   A software-defined computer running its own operating system on shared physical hardware.

**Virtual network (VPC, VNet)**
:   A logically isolated private network in a cloud, in which you define address ranges, subnets and routing.

**VPN (virtual private network)**
:   An encrypted tunnel over a public network, used to connect sites or users to a private network.

## W

**WAF (web application firewall)**
:   A filter that inspects HTTP traffic and blocks common web attacks.

**Warm standby**
:   A disaster recovery pattern in which a scaled-down but fully functional copy of the system runs continuously at a second site.

**Webhook**
:   An HTTP call one system makes to another to notify it of an event.

**Well-Architected framework**
:   A cloud provider's structured set of design principles and review questions, organized into pillars such as reliability, security, cost and operations.

## Z

**Zero trust**
:   A security model that grants no implicit trust based on network location. Every request is authenticated, authorized and encrypted.

**Zonal and regional services**
:   A zonal resource lives in one availability zone and fails with it; a regional service is spread across zones by the provider.

## Numbers

**7 Rs of migration**
:   The common strategies for each application in a migration: rehost (move as is, also called lift and shift), replatform (move with minor optimization), refactor or re-architect (redesign for the cloud), repurchase (replace with a SaaS product), relocate (move the virtualization platform wholesale), retain (leave where it is) and retire (switch off).

**12-factor app**
:   A set of twelve practices for building applications that deploy cleanly to cloud platforms, such as keeping configuration in the environment and treating processes as stateless.

# Design review checklists

Checklists for the points in architecture work where things are most often missed. Use them on your own designs before anyone else sees them, and as a structure when reviewing someone else's. Every item is phrased as a question you can answer yes or no with evidence. A "no" is not a failure; it is either a gap to close or a risk to accept in writing. Copy the ones you use into your own templates and adjust them to your organization. The reasoning behind the items is in the chapters linked from each section.

!!! note "How to use a checklist well"
    A checklist catches omissions; it does not produce a good design. Run it after you have done the thinking, not instead of it. When reviewing a colleague's work, pick the two or three checklists that fit and turn "no" answers into questions, not verdicts.

## Before you start a design

See [asking the right questions](../mindset/asking-questions.md) and [the engagement lifecycle](../practice/engagement-lifecycle.md).

- [ ] Can I state the business problem and the desired outcome in two sentences, in the sponsor's words?
- [ ] Do I know who decides, who must be consulted and who can veto?
- [ ] Is there a deadline, and do I know what it is tied to?
- [ ] Do I know the budget, or who will tell me whether an option is affordable?
- [ ] Have I spoken to the people who will operate the solution, not only those who will build it?
- [ ] Have I spoken to security before drawing anything?
- [ ] Do I understand the current state well enough to draw it and have it confirmed?
- [ ] Have I listed what is explicitly out of scope?
- [ ] Have I written down my assumptions and which ones I still need to confirm?
- [ ] Do I know which standards, principles or reference architectures apply?
- [ ] Have I agreed what I will deliver, in what form, and by when?

## Requirements completeness

See [requirements and quality attributes](../mindset/requirements.md).

- [ ] Are the main functional capabilities listed and prioritized into must, should and later?
- [ ] Does every quality attribute requirement have a number and a way to measure it?
- [ ] Are the quality attributes ranked, with the top three agreed by the sponsor?
- [ ] Are availability, RTO and RPO stated for each main function?
- [ ] Are peak load, data volume and growth quantified, with the source of each figure noted?
- [ ] Are response time targets stated with a percentile?
- [ ] Are data classification, residency and retention requirements stated?
- [ ] Are the applicable regulations and contractual obligations listed?
- [ ] Are constraints (non-negotiable) separated from preferences (tradeable)?
- [ ] Are operational requirements included: support hours, monitoring, release frequency?
- [ ] Is each requirement traceable to a stakeholder who asked for it?
- [ ] Have conflicts between requirements been identified and resolved or escalated?
- [ ] Have the stakeholders confirmed the written requirements?

## Architecture design review

Work through the quality attributes that matter for this system. Not every section applies to every design.

### Reliability

See [reliability and disaster recovery](../fundamentals/reliability.md).

- [ ] Is every single point of failure identified, and either removed or accepted in writing?
- [ ] Does the design span enough failure domains (zones, regions) to meet the availability target?
- [ ] Is the composite availability of the dependency chain calculated and compatible with the target?
- [ ] Do calls to dependencies have timeouts, bounded retries with backoff, and circuit breaking where needed?
- [ ] Is there a defined behaviour for each dependency being unavailable: degrade, queue or fail?
- [ ] Are operations that may be retried idempotent?
- [ ] Does the disaster recovery approach meet the stated RTO and RPO, and is its cost justified?
- [ ] Are backups automated, isolated from the primary environment, and restore-tested on a schedule?
- [ ] Can the system shed load or apply back-pressure when demand exceeds capacity?
- [ ] Are health checks meaningful, testing real readiness and not just a running process?
- [ ] Is there a plan to test failure, such as game days or fault injection?

### Security

See [security architecture](../fundamentals/security.md) and [cloud identity, security and governance](../cloud/security-governance.md).

- [ ] Has a threat model been produced and reviewed with security?
- [ ] Is every entry point authenticated, and is authorization enforced on the server side for every request?
- [ ] Do human and machine identities follow least privilege, with no shared or long-lived credentials?
- [ ] Is administrative access separately controlled, time-limited where possible, and logged?
- [ ] Is data encrypted in transit everywhere, and at rest where classification requires it?
- [ ] Are keys and secrets held in a managed service, rotated, and absent from code and configuration files?
- [ ] Is the network segmented so that a compromise in one tier does not expose the others?
- [ ] Is internet exposure limited to what is necessary and protected appropriately?
- [ ] Are security-relevant events logged centrally, retained as required, and protected from tampering?
- [ ] Is tenant or customer data isolated, and is that isolation tested?
- [ ] Are dependencies, images and infrastructure definitions scanned for vulnerabilities in the pipeline?
- [ ] Does each compliance requirement map to a specific control in the design?
- [ ] Is there a defined response for a suspected breach?

### Performance and scalability

See [system design fundamentals](../fundamentals/system-design.md).

- [ ] Is there a capacity estimate based on stated load figures?
- [ ] Is the expected bottleneck identified, and is it known how it scales?
- [ ] Are stateless components able to scale horizontally, and is state held in a deliberate place?
- [ ] Is caching used where it helps, with a defined invalidation approach and tolerable staleness?
- [ ] Are slow or bursty operations handled asynchronously?
- [ ] Are data access patterns supported by the data model, indexes and partitioning?
- [ ] Are autoscaling triggers, limits and warm-up times defined?
- [ ] Are provider quotas and service limits checked against peak requirements?
- [ ] Is there a load test plan with realistic data and pass criteria?
- [ ] Is latency to users and between components acceptable given their locations?

### Cost

See [cost and FinOps](../fundamentals/cost.md).

- [ ] Is there a cost estimate with stated assumptions, presented as a range?
- [ ] Are the top five cost drivers identified?
- [ ] Are data transfer, logging and other commonly forgotten charges included?
- [ ] Are non-production environments sized and scheduled appropriately?
- [ ] Is the pricing model matched to the usage pattern: on-demand, committed, spot, serverless?
- [ ] Is there a unit cost, such as per customer or per transaction, and does it fall as volume grows?
- [ ] Are resources tagged so costs can be allocated?
- [ ] Are budgets and alerts defined, with an owner who will act on them?
- [ ] Have one-off costs been included: migration, dual running, training, licences?
- [ ] Is there a known cheaper option, and is the reason for not choosing it recorded?

### Operability

See [operations, observability and delivery](../fundamentals/operations.md).

- [ ] Is there a named team that will operate this, and have they reviewed the design?
- [ ] Are service level indicators and objectives defined for the main user journeys?
- [ ] Do logs, metrics and traces allow a failing request to be followed across components?
- [ ] Do alerts point to user impact and link to a runbook?
- [ ] Is all infrastructure defined as code and deployable through a pipeline?
- [ ] Can a release be rolled back or disabled quickly, and has that been tried?
- [ ] Can the system be deployed without downtime if the availability target requires it?
- [ ] Are configuration and secrets managed separately from code, per environment?
- [ ] Is patching and upgrading of every component someone's defined responsibility?
- [ ] Is there an on-call arrangement appropriate to the support hours?

### Maintainability and evolvability

See [architecture styles and patterns](../fundamentals/architecture-patterns.md).

- [ ] Are component boundaries aligned with business capabilities and team ownership?
- [ ] Can one component be changed and deployed without coordinating changes to others?
- [ ] Are interfaces between components explicit, documented and versioned?
- [ ] Is the technology within the team's ability to build and support, or is there a funded plan to get there?
- [ ] Is the complexity justified by a stated requirement, not by anticipated future needs?
- [ ] Are the significant decisions recorded as ADRs with consequences and review triggers?
- [ ] Are one-way-door choices identified, and has their reversibility been improved where cheap?
- [ ] Is there an automated test strategy covering the integration points?
- [ ] Is the exit cost from each major vendor or service understood?

### Data

See [data architecture](../fundamentals/data.md).

- [ ] Is the source of truth for each main entity identified?
- [ ] Does each data store fit its access pattern and consistency need?
- [ ] Is the data model reviewed for the queries and reports that will actually be run?
- [ ] Is data classified, and are handling rules applied per classification?
- [ ] Are retention and deletion implemented, including in backups and derived copies?
- [ ] Is data lineage clear for anything used in reporting or regulated processes?
- [ ] Is schema change managed in a way compatible with zero-downtime releases?
- [ ] Are data flows across boundaries (regions, providers, third parties) identified and permitted?
- [ ] Is data migration planned, with validation and reconciliation?
- [ ] Is growth in data volume accounted for in cost and performance?

## Cloud landing zone readiness

See [Well-Architected, adoption frameworks and landing zones](../cloud/frameworks.md).

- [ ] Is there an account, subscription or project structure that separates environments and workloads?
- [ ] Is identity federated from the corporate directory, with multi-factor authentication enforced?
- [ ] Are break-glass administrative accounts defined, secured and monitored?
- [ ] Is there an IP address plan that avoids overlap with on-premises and between environments?
- [ ] Is the network topology (for example hub and spoke) defined, with controlled routes to the internet and on-premises?
- [ ] Are audit logs from every account collected centrally in a store that workload teams cannot alter?
- [ ] Are preventive guardrails in place: permitted regions, no public storage by default, required encryption?
- [ ] Is there a security baseline with threat detection enabled everywhere?
- [ ] Are tagging standards, budgets and cost alerts applied automatically to new accounts?
- [ ] Can a team obtain a new, compliant environment through automation in hours, not weeks?
- [ ] Is the landing zone itself defined as code and owned by a named team?
- [ ] Is there a defined process for exceptions to guardrails?

## Production readiness review

See [operations, observability and delivery](../fundamentals/operations.md).

- [ ] Have load and performance tests passed against the agreed targets?
- [ ] Has a failover or recovery test been carried out and timed against RTO and RPO?
- [ ] Has a backup been restored successfully into a clean environment?
- [ ] Have security testing findings been closed or formally accepted?
- [ ] Are dashboards and alerts live, and has each alert been triggered in a test?
- [ ] Do runbooks exist for the likely failure modes, and has the on-call team walked through them?
- [ ] Is the on-call rota staffed, with escalation paths and contact details current?
- [ ] Has the rollback procedure been rehearsed?
- [ ] Are capacity headroom and scaling limits confirmed for launch-day load?
- [ ] Are provider quotas raised where needed and support plans in place?
- [ ] Are dependencies' owners aware of the launch and their expected load?
- [ ] Is user-facing communication prepared for both success and failure?
- [ ] Is documentation handed over and accepted by the operating team?
- [ ] Is there a go or no-go meeting with named decision makers and criteria?

## Migration cutover readiness

See [migration and modernization](../cloud/migration.md).

- [ ] Is there a written, step-by-step cutover plan with owners and expected durations?
- [ ] Has the plan been rehearsed at least once in a production-like environment?
- [ ] Is the rollback plan written, rehearsed, and is the point of no return defined?
- [ ] Are go or no-go criteria and decision makers agreed in advance?
- [ ] Has data migration been tested with full volume, and is the duration within the window?
- [ ] Is there a reconciliation method to prove data arrived complete and correct?
- [ ] Have DNS time-to-live values been lowered ahead of the change?
- [ ] Are all integrations, firewall rules, certificates and credentials updated and tested for the new environment?
- [ ] Is there a change freeze on the source system?
- [ ] Have users, customers and support teams been told what will happen and when?
- [ ] Is extra support in place for the period immediately after cutover?
- [ ] Are success checks defined: smoke tests, business validation, monitoring thresholds?
- [ ] Is the decommissioning of the old environment planned, including when its costs stop?

## AI solution review

See [generative AI solution patterns](../ai/solution-patterns.md) and [AI risk, security and evaluation](../ai/security-governance.md).

- [ ] Is there a defined user problem and a measurable success criterion?
- [ ] Has a simpler non-AI approach been considered and the reason for not using it recorded?
- [ ] Is there an evaluation set with expected outcomes, and a baseline score?
- [ ] Is the cost of a wrong output understood, and is human review applied where that cost is high?
- [ ] Is the data used for retrieval, prompts or training permitted for this purpose and appropriately classified?
- [ ] Are contractual terms with the model provider reviewed for data use, retention and residency?
- [ ] Are retrieval results filtered by the requesting user's permissions?
- [ ] Are inputs and retrieved content treated as untrusted, with defences against prompt injection?
- [ ] Are the actions an agent or tool-using model can take limited by least privilege, with confirmation for irreversible ones?
- [ ] Are outputs validated or filtered before reaching users or downstream systems?
- [ ] Is cost per request estimated, monitored and capped, with limits per user or tenant?
- [ ] Are prompts, model versions and configurations versioned, and is there a regression test before changing them?
- [ ] Are quality, latency, cost and safety signals monitored in production, with user feedback captured?
- [ ] Is there a fallback when the model or provider is slow, unavailable or changes behaviour?
- [ ] Are users told they are interacting with AI, and can they reach a human?

## Document quality check before sending

See [communication and stakeholders](../mindset/communication.md) and [deliverables and templates](../practice/deliverables.md).

- [ ] Does the first page state the recommendation and the decision being asked for?
- [ ] Could the intended reader understand the summary without reading the rest?
- [ ] Is every diagram titled, with a key, and consistent with the text and with other diagrams?
- [ ] Are options and trade-offs shown, not only the chosen design?
- [ ] Are assumptions, risks and open questions listed with owners?
- [ ] Are figures sourced or marked as estimates, with ranges where uncertain?
- [ ] Are acronyms defined at first use?
- [ ] Is anything confidential or customer-identifying that should not be there removed?
- [ ] Has someone else read it for sense, and have I read it aloud once?
- [ ] Are version, date, author and status on the document?
- [ ] Have I said what happens next and by when?

## Pre-presentation check

See [communication and stakeholders](../mindset/communication.md).

- [ ] Do I know who will be in the room and what each of them cares about?
- [ ] Can I state my recommendation and my ask in thirty seconds if the meeting is cut short?
- [ ] Have I spoken beforehand to anyone likely to object?
- [ ] Have I prepared answers to the five hardest questions I can think of?
- [ ] Do I know which numbers I will be asked for: cost, timeline, risk?
- [ ] Do I have backup detail ready but out of the main flow?
- [ ] Have I rehearsed aloud within the time allowed, leaving a third of it for questions?
- [ ] Is the material readable on the screen or in the format it will actually be shown?
- [ ] Have I tested the technology: screen sharing, whiteboard, demo environment?
- [ ] Do I know what I will say when I do not know an answer?
- [ ] Have I planned how to record decisions and actions, and who sends the follow-up?

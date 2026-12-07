# Cloud identity, security and governance

<p class="ap-meta">Cloud · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Explain how identity and access management works on AWS, Azure and Google Cloud, and translate a requirement between them.
    - Design access so that workloads and people use short-lived credentials, with a break-glass path that auditors accept.
    - Use accounts, subscriptions and projects as security boundaries, and place preventive, detective and corrective guardrails on them.
    - Decide where customer-managed keys are worth their operational cost.
    - Define a security baseline for a landing zone and say what evidence proves each control.

## Why this matters

In a data centre, the network was the perimeter. In the cloud, **identity is the perimeter**. Every action, whether creating a server, reading an object or deleting a database, is an API call that is allowed or denied based on who is asking. A design with flawless network segmentation and a build pipeline holding administrator keys is not secure.

Most serious cloud incidents do not involve anyone defeating the provider's security. They involve a customer's configuration: storage left public, a key committed to a repository, a role that could do far more than it needed. These are design problems, which means they are yours. The principles are in [security architecture](../fundamentals/security.md). This chapter is about how they are implemented on the three major platforms and how you govern an estate so that the secure configuration is the default one.

## Shared responsibility, applied

The provider secures the facilities, hardware, hypervisor and the managed services themselves. You secure what you configure and what you put in. The line moves with the service model:

| You are responsible for | Virtual machines | Managed containers and databases | Serverless and SaaS-style services |
| --- | --- | --- | --- |
| Data classification and access | Yes | Yes | Yes |
| Identity and permissions | Yes | Yes | Yes |
| Network exposure settings | Yes | Yes | Mostly |
| Application code | Yes | Yes | Yes |
| Guest OS patching | Yes | No | No |
| Runtime and engine patching | Yes | Shared (you choose versions and windows) | No |
| Physical and host security | No | No | No |

The first two rows never move, and the third barely does. No service model takes identity, data or exposure decisions off your hands. When someone says "it's a managed service, the provider handles security," this table is your answer.

## How IAM differs across providers

All three answer the same question (may this principal perform this action on this resource?) with different machinery.

| Concept | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Workforce identities | IAM Identity Center, federated to your identity provider | Microsoft Entra ID | Cloud Identity or Google Workspace, usually federated |
| Unit of isolation | Account | Subscription | Project |
| Grouping | Organizations and organizational units | Management groups | Organization and folders |
| How access is granted | Policy documents attached to roles, users or resources | Role assignment: principal plus role plus scope | Allow policy binding: principal plus role on a resource |
| Inheritance of grants | None between accounts; each account is a hard boundary | Down the scope hierarchy | Down organization, folder, project |
| Workload identity | IAM roles assumed by compute | Managed identities | Service accounts attached to resources |
| Organization guardrails | Service control policies and resource control policies | Azure Policy | Organization Policy constraints and deny policies |
| Just-in-time elevation | Temporary elevated access through Identity Center and partner tooling | Privileged Identity Management | Privileged Access Manager |
| Federation for external workloads | OIDC and SAML identity providers, IAM Roles Anywhere | Workload identity federation | Workload Identity Federation |

Product names and capabilities in this area evolve; confirm them in current documentation before quoting them in a design.

The mental models worth carrying:

- **AWS** evaluates policy documents. Everything is denied by default, an explicit deny always wins, and for cross-account access both sides must allow. Service control policies set the maximum any identity in an account can do; they grant nothing by themselves. The account is the strongest boundary available, which is why AWS designs use many accounts.
- **Azure** separates the directory (Entra ID: who you are, sign-in conditions) from Azure RBAC (what you can do to resources). Role assignments are additive and inherit down management group, subscription, resource group, resource. Azure Policy is a different tool for a different question: not "who may act" but "what configurations are allowed to exist."
- **Google Cloud** binds principals to roles at a level of the resource hierarchy, and bindings inherit downward. Because inheritance is additive, a broad role granted at the organization or folder level is very hard to claw back lower down. Grant at the lowest level that works.

!!! tip "Translating between clouds"
    When a requirement arrives in one provider's vocabulary, restate it neutrally before mapping it. "We need an SCP for that" becomes "we need a preventive control at the organization level that no workload team can override," which maps to Azure Policy with a deny effect or a Google Cloud organization policy constraint.

## Identities for workloads, not keys

A long-lived access key is a password that never expires, sits in a file and works from anywhere. Leaked keys are one of the most common causes of cloud compromise. The design goal is that **no workload and no pipeline holds a long-lived credential**.

- **Workloads running in the cloud** get an identity from the platform: an IAM role on AWS, a managed identity on Azure, an attached service account on Google Cloud. The platform issues short-lived tokens automatically. Nothing to store, nothing to rotate.
- **Kubernetes workloads** map a Kubernetes service account to a cloud identity so each pod gets only its own permissions, not the node's.
- **CI/CD pipelines and workloads outside the cloud** use workload identity federation: the external system presents a signed token (typically OIDC) and exchanges it for short-lived cloud credentials. Scope the trust tightly, to a specific repository and branch, not to "anything from our CI provider."
- **People** sign in through the corporate identity provider with multi-factor authentication and receive temporary sessions. Disable or remove a person in one place and their cloud access is gone.

Where a long-lived secret is unavoidable (a third-party API key, a legacy database password), store it in the platform's secrets manager, grant read access to exactly one workload identity, rotate it automatically, and alert on access from anything else.

## Least privilege in practice

Least privilege fails when it is treated as a state to be achieved on day one. Nobody knows the exact permissions a new system needs. Treat it as a loop:

1. **Start from a job-shaped role**, not from administrator and not from a blank page. Use a provider-managed role close to the need as a draft.
2. **Scope by resource**, not just by action. "Read objects in this bucket" rather than "read objects."
3. **Observe.** All three providers can report which permissions an identity actually used. After a few weeks, remove what was never exercised.
4. **Cap the damage with boundaries.** Permission boundaries (AWS), scoped assignments and deny effects in policy (Azure) and deny policies or principal access boundaries (Google Cloud) let you delegate role creation to teams while guaranteeing they cannot grant themselves more than a ceiling.

**Privileged access** deserves its own design:

- No standing administrator rights for humans. Elevation is requested, time-limited (hours), approved or at least justified, and logged.
- **Break-glass accounts** exist for the day the identity provider is down or a policy locks everyone out. Two accounts, not federated, strong credentials split or sealed, hardware multi-factor, excluded from the conditional rules that could block them, and an alert that fires to the security team whenever one is used. Test them twice a year.
- The root user (AWS) and equivalent top-level owners are used for the handful of tasks that require them and nothing else.

## Accounts, subscriptions and projects as boundaries

The resource hierarchy is a security tool before it is an organizational one. A separate account, subscription or project gives you a blast-radius boundary, a billing boundary and a quota boundary in one move.

A layout that works for most organizations:

```mermaid
flowchart TB
    Org["Organization root"] --> Sec["Security"]
    Org --> Infra["Shared infrastructure"]
    Org --> Work["Workloads"]
    Org --> Sandbox["Sandboxes"]
    Sec --> Log["Log archive"]
    Sec --> Tools["Security tooling"]
    Infra --> Net["Network hub"]
    Infra --> Shared["Shared services"]
    Work --> Prod["Production: one unit per application"]
    Work --> NonProd["Non-production: one unit per application"]
```

The points to insist on:

- **Production and non-production are separated at this level**, not by naming conventions inside one account.
- **The log archive is its own unit** that workload administrators cannot write to or delete from. An attacker who gains control of a workload account should not be able to erase the evidence.
- **Guardrails attach to the groupings**, so a new workload unit inherits the right controls the moment it is created. This is the heart of a landing zone, covered in [Well-Architected, adoption frameworks and landing zones](frameworks.md).

## Guardrails: preventive, detective, corrective

| Type | What it does | Examples | Trade-off |
| --- | --- | --- | --- |
| Preventive | Blocks the action | Organization policy denying public storage, resources outside approved regions, or disabling of audit logging | Strongest; can block legitimate work if too broad |
| Detective | Allows the action, raises a finding | Configuration rules and posture scans flagging unencrypted volumes or open management ports | Low friction; only useful if someone acts on findings |
| Corrective | Detects and automatically fixes | Automation that removes a public grant or re-enables logging | Fast; risky if it "fixes" something intentional |

Use preventive guardrails for the short list of things that must never happen, detective guardrails for everything you want to know about, and corrective ones only where the correct state is unambiguous. Write all of them as **policy as code**, versioned and reviewed like any other code, and test them in a sandbox grouping before they reach production. A preventive policy applied to the organization root without testing is one of the few ways to cause an outage across every team at once.

Network controls remain part of defence in depth: no direct internet path to data tiers, management ports never open to the world, administrative access through a managed session service or bastion, a web application firewall in front of public endpoints. The designs are in [cloud networking and hybrid connectivity](networking.md).

## Protecting data

**Encryption at rest** is on by default for most services with provider-managed keys. The decision you actually face is whether to use **customer-managed keys** (CMKs) in the provider's key management service (AWS KMS, Azure Key Vault, Google Cloud KMS).

| | Provider-managed keys | Customer-managed keys | Externally held keys |
| --- | --- | --- | --- |
| Effort | None | Key policies, rotation settings, per-request cost | High; you run or contract a key system |
| Control over who can decrypt | Via resource permissions only | A second, independent permission on the key | You can cut off the provider entirely |
| Audit of key use | Limited | Every use logged | Every use logged on your side |
| Risk you add | None | Delete or lock the key and the data is gone | Your key system's availability becomes the data's availability |

Choose customer-managed keys when a regulation or customer contract requires them, when you need separation of duties (the storage administrator cannot read data without also holding key permission), or when you need the ability to revoke access to data in one action. Do not apply them everywhere by reflex: each one is something that can be misconfigured or deleted. Protect keys with deletion waiting periods and restrict who can schedule deletion.

Around encryption you also need:

- **Classification.** A small scheme (public, internal, confidential, restricted) applied as tags or labels, so policies can act on it: "restricted data must use a customer-managed key and private endpoints."
- **Secrets management** in the platform's secrets service, never in code, images or environment files.
- **Data loss prevention and discovery.** Each provider offers a service that scans storage for personal or financial data. Use it to find the sensitive data nobody declared.
- **Encryption in transit** everywhere, including between internal services.

## Logging, detection and the acronyms

You cannot investigate what you did not record.

- **Audit trails** record control-plane activity: AWS CloudTrail, the Azure Activity Log together with Entra ID sign-in and audit logs, and Google Cloud Audit Logs. Enable them organization-wide, send them to the log archive, and make them immutable for the retention period. Data-access logging (who read which object) is usually opt-in and can be voluminous; enable it for sensitive stores.
- **Posture and threat detection** services assess configuration and watch for suspicious behaviour: Security Hub and GuardDuty on AWS, Microsoft Defender for Cloud and Microsoft Sentinel on Azure, Security Command Center on Google Cloud. Know the names; check current documentation for what each tier includes.

The vendor vocabulary you will hear:

| Acronym | Meaning | In plain terms |
| --- | --- | --- |
| CSPM | Cloud security posture management | Scans configuration against rules: "is anything public or unencrypted?" |
| CWPP | Cloud workload protection platform | Protects running workloads: vulnerabilities, malware, runtime behaviour |
| CIEM | Cloud infrastructure entitlement management | Finds excessive and unused permissions |
| CNAPP | Cloud-native application protection platform | A product bundling the three above, often with pipeline scanning |
| SIEM | Security information and event management | Central log collection, correlation and alerting |
| SOAR | Security orchestration, automation and response | Automated playbooks triggered by alerts |

A detection capability with no owner is decoration. For every finding type, the design should say who receives it and what they are expected to do.

## Compliance, residency and governance

**Compliance is shared like everything else.** The provider's audit reports (SOC 2, ISO 27001, PCI DSS and others, available through each provider's compliance portal) prove their part. They do not make your workload compliant. You inherit the physical and platform controls and must evidence your own: access reviews, change control, encryption, logging, incident response.

**Residency** is where data is stored and processed; you control it with region restrictions enforced by policy. **Sovereignty** is who can be compelled to access it and under whose law; that is a legal question involving the provider's corporate structure, support access and key custody. Do not let "we chose an in-country region" be presented as the answer to a sovereignty requirement without the legal team agreeing.

**Evidence** should come from the platform, not from screenshots. Policy compliance reports, configuration history and audit logs, exported on a schedule, are stronger and cheaper than manual collection before each audit.

Day-to-day governance comes down to a few standards, enforced by policy rather than by a wiki page:

- **Tagging:** owner, application, environment, cost centre, data classification. Deny or flag untagged resources.
- **Naming** that encodes environment and region consistently.
- **Budgets and quotas** per account, subscription or project, with alerts to the owner. Quotas double as a control against runaway automation and stolen credentials used for mining.
- **An exceptions process.** Some team will have a legitimate need to break a rule. A documented exception with an owner, a reason, compensating controls and an expiry date is governance. A policy that is silently disabled is not.

## What actually goes wrong

| Common cause | How it happens | Design controls that prevent it |
| --- | --- | --- |
| Publicly exposed storage | A bucket or container made public for convenience, or by a misunderstood setting | Organization-level block on public access; exceptions only in a dedicated, reviewed account; discovery scans |
| Leaked long-lived keys | Keys committed to source control, baked into images, left on laptops | Workload identities and federation instead of keys; policy denying key creation; secret scanning in repositories |
| Over-permissive roles | Administrator granted "temporarily"; wildcard policies; a compromised workload inherits it all | Permission ceilings; usage-based right-sizing; no standing admin; separate accounts to limit blast radius |
| Exposed management ports | SSH, RDP or database ports open to 0.0.0.0/0 | Preventive policy on such rules; managed session access; private-only data tiers |
| Unpatched public workloads | A forgotten VM running an old framework | Inventory and vulnerability scanning; prefer managed services; ownership tags |
| Disabled or missing logs | Nobody notices an intrusion for months | Organization-wide trails to an immutable archive; alert on any attempt to disable logging |

## Worked example: a landing zone security baseline

!!! example "Scenario (illustrative)"
    A consumer lending company, regulated in the EU and holding personal and financial data, is setting up its cloud landing zone before migrating twelve applications. The security lead asks you for a baseline: the minimum every workload gets, enforced from day one. The company has a corporate identity provider, a five-person security team and no cloud detection tooling yet.

**Frame it.** The baseline has to be small enough to enforce everywhere and strong enough to satisfy the regulator and block the common failures in the table above. Controls that only some workloads need (tokenization, dedicated key stores) are added on top, per workload.

**Structure.** The hierarchy shown earlier: security (log archive, tooling), shared infrastructure, workloads split into production and non-production, sandboxes. One account, subscription or project per application per environment.

**The baseline.**

| # | Control | Type | Evidence |
| --- | --- | --- | --- |
| 1 | All human access through the corporate identity provider with phishing-resistant MFA; no local users | Preventive | Identity configuration; sign-in logs |
| 2 | No standing administrator access; elevation is time-limited and logged | Preventive | Elevation request logs |
| 3 | Two tested break-glass accounts with alerting on use | Detective | Alert rule; six-monthly test record |
| 4 | Creation of long-lived access keys denied; pipelines use federation | Preventive | Organization policy; pipeline configuration |
| 5 | Resources limited to two approved EU regions | Preventive | Organization policy compliance report |
| 6 | Public access to storage blocked organization-wide | Preventive | Organization policy compliance report |
| 7 | Databases cannot have public addresses; data subnets have no internet route | Preventive and detective | Policy report; configuration rule; flow logs |
| 8 | Encryption at rest on everything; customer-managed keys for stores classified restricted | Preventive | Policy report; key usage logs |
| 9 | Audit trails enabled in every unit, delivered to an immutable log archive, retained per the regulator's period | Preventive | Trail configuration; archive retention lock |
| 10 | Disabling logging or detection services denied to workload teams | Preventive | Organization policy |
| 11 | Posture management and threat detection enabled everywhere, findings routed to the security team's queue with severity-based response times | Detective | Findings dashboard; ticket history |
| 12 | Mandatory tags (owner, application, environment, classification) | Preventive | Policy report |
| 13 | Budget alerts and conservative quotas per unit | Detective | Budget configuration |

**The decisions behind it.**

- *Customer-managed keys only for restricted data* (control 8). The security lead initially wanted them everywhere. You lay out the trade-off: around 40 keys to govern instead of several hundred, with the same regulatory coverage, and fewer chances of an outage through a mis-set key policy. Agreed, with a review trigger if a customer contract demands more.
- *Preventive where the answer is never; detective elsewhere.* Controls 4 to 7, 9 and 10 are things that should never legitimately happen in a workload account, so they are denied outright. Vulnerability findings and permission right-sizing are detective because blocking deployments on them from day one would stall the migration.
- *Operating capacity.* Five people cannot triage every low-severity finding across twelve applications. Findings are routed by tag to the owning team, and the security team handles only high severity and anything touching restricted data.
- *Exceptions.* One application needs a public storage bucket for downloadable documents. It gets a dedicated account outside the public-access block, containing only that bucket, with a documented exception reviewed annually.

**Rollout.** Policies are applied to a sandbox grouping first, then non-production, then production, each as code through review. Detective controls are switched on two weeks before preventive ones so that existing violations surface as findings rather than as broken deployments.

**What you tell the regulator-facing risk committee.** "Every workload inherits thirteen controls automatically when its environment is created. Ten of them are enforced by the platform and cannot be turned off by the teams they apply to. For each one we can produce evidence on demand from the platform's own reports."

## Common mistakes

- **Treating network isolation as the security design** and leaving identity as an afterthought.
- **Granting administrator "for now."** Temporary broad access is the most permanent thing in cloud.
- **Granting roles high in the hierarchy** on Azure or Google Cloud, where they inherit everywhere beneath.
- **Putting everything in one account or subscription** and trying to separate teams with naming and tags.
- **Turning on every detection service with nobody assigned to read the output.**
- **Customer-managed keys everywhere**, then losing data or availability to a key policy mistake.
- **Applying preventive policies to production untested.**
- **Confusing the provider's compliance certificates with your own compliance.**
- **No exceptions process**, so teams work around controls instead of declaring where they cannot meet them.

## Check yourself

??? question "A team asks for an access key so their CI pipeline can deploy. What do you propose instead, and why?"
    Workload identity federation: the pipeline presents its own signed identity token and exchanges it for short-lived cloud credentials, with the trust scoped to that repository and branch. There is no stored secret to leak or rotate, and access can be revoked by changing the trust rather than hunting for copies of a key.

??? question "What is the difference between an AWS service control policy and an IAM policy attached to a role?"
    An IAM policy grants permissions to an identity. A service control policy grants nothing; it sets the maximum permissions available to any identity in the accounts it applies to. An action must be allowed by both. That makes SCPs suited to guardrails that workload administrators cannot override. The Azure and Google Cloud equivalents in intent are Azure Policy with deny effects and organization policy constraints.

??? question "Why should the log archive live in its own account, subscription or project?"
    So that someone who compromises or administers a workload environment cannot alter or delete the record of what they did. Separation plus immutability protects the evidence, and it lets you grant auditors and the security team read access without access to workloads.

??? question "The security lead wants customer-managed keys on every resource. What do you ask?"
    What requirement is driving it: a regulation, a contract, separation of duties, or the ability to revoke access? Then lay out the cost: more keys and policies to manage, per-request charges, and the risk of data loss or outage from a deleted or mis-permissioned key. Usually the outcome is CMKs for the highest classification and provider-managed keys elsewhere, with the rule driven by classification tags.

??? question "You want to block public storage across the organization but one team has a legitimate public website bucket. How do you handle it?"
    Keep the preventive control. Give that use case a dedicated unit outside the control's scope that contains only the public content, with a documented, time-limited exception, an owner and detective monitoring. The rule stays simple everywhere else and the exception is visible.

??? question "A service is running in an in-country region. Does that satisfy a data sovereignty requirement?"
    Not necessarily. It satisfies residency: where the data sits. Sovereignty concerns who can be legally compelled to provide access and who operates the service, which depends on the provider's legal structure, support access model and who holds the keys. Take it to legal and compliance rather than answering from the architecture alone.

## Practice

Write a one-page security baseline for a cloud environment you know:

1. Draw the account, subscription or project hierarchy as it is today, and as you think it should be.
2. List ten controls. Mark each as preventive, detective or corrective, and write what evidence would prove it is working.
3. Find one identity (a person, a role or a service account) with more access than it needs, and describe the steps to reduce it safely.
4. Describe how break-glass access works today. If the answer is "it doesn't" or "I don't know," that is your first finding.
5. Write one exception the baseline would need, with an owner, a compensating control and an expiry date.

## Go deeper

- The providers' own reference designs: the AWS Security Reference Architecture, the Microsoft cloud security benchmark and Azure landing zone security guidance, and the Google Cloud enterprise foundations blueprint.
- The CIS Benchmarks for AWS, Azure and Google Cloud. Concrete, checkable configuration baselines.
- The Cloud Security Alliance Cloud Controls Matrix, for mapping cloud controls to regulatory frameworks.
- NIST SP 800-207, *Zero Trust Architecture*, and NIST SP 800-53 for a control catalogue auditors recognize.
- Each provider's published shared responsibility model and their IAM best-practice documentation.
- [Security architecture](../fundamentals/security.md) in this guide for threat modeling and the underlying principles.

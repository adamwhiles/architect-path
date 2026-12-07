# Security architecture

<p class="ap-meta">Fundamentals · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Treat security as a quality attribute you design in, and explain a design's security posture in terms of a few principles.
    - Describe how OAuth 2.0 and OpenID Connect work well enough to choose the right flow and spot a wrong one.
    - Decide where encryption, key management and secrets management belong in a design.
    - Run a STRIDE threat model on a system and turn the output into design changes and recorded risks.
    - Translate the main compliance regimes into design implications, and work productively with a security team.

## Why this matters

You are not the security specialist, and nobody expects you to be. But you are the person who decides where the trust boundaries are, which component holds which data, how identities flow between services and what is exposed to the internet. Those decisions determine most of a system's security before a single control is configured. A security team reviewing your design late can add a firewall rule. They cannot cheaply change the fact that every service shares one database credential.

Security is a quality attribute like availability or performance (see [requirements and quality attributes](../mindset/requirements.md)): it has requirements, it competes with other attributes, and it costs money. The mindset to adopt is not "make it secure", which has no end, but "what are we protecting, from whom, and how much is it worth spending to do so?"

This chapter is vendor-neutral. The provider-specific services, account structures and guardrails are in [cloud identity, security and governance](../cloud/security-governance.md).

## Five principles that explain most controls

**The CIA triad.** Security protects three properties. *Confidentiality:* only authorized parties can read the data. *Integrity:* data and systems are not altered without authorization. *Availability:* the system is usable when needed. Different systems weight them differently. A public price list needs integrity and availability and no confidentiality. A medical record needs all three. Asking "which of the three matters most here?" is a quick way to focus a design conversation.

**Defense in depth.** No single control is trusted to hold. Layer independent controls (edge filtering, network segmentation, authentication, authorization, encryption, monitoring) so that one failure or misconfiguration does not expose everything. The test: for each control, ask "if this fails silently, what stops the attacker next?"

**Least privilege.** Every user, service and process gets the minimum access needed, for the minimum time. It limits the damage when (not if) a credential is compromised. In practice: no shared accounts, no wildcard permissions in production, separate identities per service, and elevated access granted temporarily rather than permanently.

**Zero trust.** Do not grant trust based on network location. The older model treated the corporate network as a safe interior behind a perimeter; once inside, an attacker could move freely. Zero trust has three working rules: verify every request explicitly (identity, device, context); grant least-privilege access per resource, not per network; and assume breach, designing so that a compromised component can reach as little as possible. It is a direction, not a product.

**Secure by default.** The easy path should be the safe one: encryption on unless disabled, endpoints private unless exposed, access denied unless granted. Designs that depend on everyone remembering to do the secure thing fail at the first deadline.

## Identity is the perimeter

With users working from anywhere and services spread across clouds and SaaS, the network edge no longer defines who is "inside". Identity does. Most serious breaches involve a stolen or misused credential rather than a broken cipher.

**Authentication** establishes who you are. **Authorization** establishes what you may do. They are separate decisions, often made by separate systems, and confusing them causes real bugs: an application that checks a user is logged in but not whether *this* user may see *this* record has authentication without authorization.

**Multi-factor authentication (MFA)** combines two or more of: something you know, something you have and something you are. It defeats the bulk of password-based attacks. Factors are not equal: SMS codes can be intercepted or redirected; authenticator apps are better; phishing-resistant methods (hardware security keys, passkeys based on FIDO2/WebAuthn) are best because the credential is bound to the genuine site.

**Single sign-on (SSO)** lets users authenticate once with a central **identity provider (IdP)** and access many applications. The security benefit is central control: one place to enforce MFA, one place to disable a leaver. **Federation** extends this across organizational boundaries: your application trusts the customer's IdP to authenticate their staff, so you never hold their passwords.

### OAuth 2.0 and OpenID Connect

These two standards are behind almost every modern login and API call, and they are widely misunderstood.

**OAuth 2.0 is about delegated authorization.** It lets an application obtain limited access to an API on a user's behalf without seeing the user's password. It defines four roles:

| Role | What it is | Example |
| --- | --- | --- |
| Resource owner | The user who owns the data | A person with a calendar |
| Client | The application wanting access | A scheduling app |
| Authorization server | Authenticates the user, obtains consent, issues tokens | The identity provider |
| Resource server | The API holding the data; validates tokens | The calendar API |

**OpenID Connect (OIDC) adds authentication on top.** OAuth alone says "this token may read the calendar"; it does not tell the client who the user is. OIDC adds an **ID token** and a standard way to get user profile information.

Three kinds of token appear:

- **Access token:** presented to the API. Short-lived (minutes to an hour). Carries **scopes**, which are named permissions such as `calendar.read`. Often a signed JSON Web Token (JWT) that the API validates locally.
- **Refresh token:** used by the client to obtain new access tokens without bothering the user. Longer-lived, highly sensitive, and should be rotated on use.
- **ID token (OIDC):** tells the *client* who logged in. It is not for calling APIs.

**Authorization code flow with PKCE** is the flow for anything involving a user: web applications, single-page apps and mobile apps.

```mermaid
sequenceDiagram
    participant U as User browser
    participant C as Client app
    participant A as Authorization server
    participant R as Resource API
    C->>U: Redirect to login with code challenge
    U->>A: Authenticate and consent
    A->>U: Redirect back with authorization code
    U->>C: Deliver authorization code
    C->>A: Exchange code plus code verifier
    A->>C: Access token, ID token, refresh token
    C->>R: Call API with access token
    R->>C: Protected data
```

The user's credentials go only to the authorization server. The client receives a one-time code and exchanges it for tokens over a back channel. **PKCE** (Proof Key for Code Exchange) protects the code: the client invents a random secret, sends a hash of it (the challenge) at the start, and must present the original (the verifier) when redeeming the code. An attacker who intercepts the code cannot use it.

**Client credentials flow** is for service-to-service calls with no user involved: the service authenticates as itself and receives an access token.

Flows you should steer teams away from: the *implicit* flow (tokens returned in the browser URL) and the *resource owner password* flow (the application collects the user's password directly). Both are deprecated in current guidance.

What a resource server must check on every request: the token's signature, issuer, expiry, **audience** (was this token issued for *me*?) and scopes. Skipping the audience check lets a token issued for one API be replayed against another.

**SAML** is the older, XML-based federation standard. It remains common for enterprise SSO into SaaS applications. If you sell to enterprises, expect to support both SAML and OIDC, usually through an identity service rather than your own code.

### Authorization models

- **Role-based access control (RBAC):** permissions attach to roles, users get roles. Simple to reason about and audit. It strains when rules depend on attributes of the data ("managers may approve expenses for their own department under 5,000") and leads to role explosion.
- **Attribute-based access control (ABAC):** decisions evaluate attributes of the user, resource and context against policies. Expressive, and harder to audit and test.

Most systems use RBAC for coarse permissions and add attribute or ownership checks for record-level decisions. Whatever the model, enforce authorization on the server for every request and every object. Hiding a button is not access control.

### Service identity and secrets

Services need identities too. The goal is **no long-lived static credentials**.

- Prefer **platform workload identity**, where the platform attaches a verifiable identity to a running workload and issues short-lived credentials automatically: IAM roles on AWS, managed identities on Azure, service accounts with workload identity on Google Cloud.
- Between services, use **mTLS** (often through a service mesh) or short-lived tokens from the client credentials flow.
- Where a secret is unavoidable (a third-party API key, a legacy database password), keep it in a **secrets manager** such as AWS Secrets Manager, Azure Key Vault, Google Secret Manager or HashiCorp Vault. Applications fetch it at runtime using their workload identity. Rotate it automatically, audit every read, and scan repositories and pipelines for anything that has leaked.

A secret in source code, a container image, an environment file in a repository or a chat message should be treated as compromised and rotated.

## Protecting data

**In transit:** TLS 1.2 or later everywhere, including between internal services. See [networking](networking.md) for where to terminate it.

**At rest:** encrypt storage, databases and backups. On cloud platforms this is close to free and frequently the default. Be clear about what it does: it protects against stolen disks and some classes of provider-side access. It does not protect against an attacker who has obtained valid application credentials, because the platform decrypts for them. Sensitive fields may need additional application-level encryption for that reason.

**Key management.** Encryption moves the problem from protecting data to protecting keys. A **key management service (KMS)** stores keys, performs cryptographic operations without revealing the key, enforces who may use it and logs every use. A **hardware security module (HSM)** is tamper-resistant hardware that does the same with stronger guarantees, required by some regulations.

**Envelope encryption** is the pattern that makes this scale. Data is encrypted with a *data key*. The data key is itself encrypted with a *key encryption key* that never leaves the KMS, and the encrypted data key is stored next to the data. To read, the application asks the KMS to decrypt the data key (subject to access policy), then decrypts the data locally. The bulk data never travels to the KMS, each object can have its own key, and rotating the master key means re-wrapping small data keys rather than re-encrypting everything.

The decision you will be asked about is who controls the keys: provider-managed (simplest), customer-managed in the provider's KMS (you control policy and rotation, and can revoke access), or held outside the provider altogether (maximum control, real operational burden and availability risk). Choose the simplest option that satisfies the actual requirement.

**Hashing, encryption and tokenization** are different tools:

| | Reversible? | Use for |
| --- | --- | --- |
| Hashing | No | Verifying integrity; storing passwords, using a deliberately slow, salted algorithm such as Argon2id or bcrypt, never a fast general-purpose hash |
| Encryption | Yes, with the key | Protecting data that must be read again |
| Tokenization | Only via a lookup in a secured vault | Replacing a sensitive value (a card number) with a meaningless stand-in so that most systems never handle the real one |

The cheapest data to protect is data you do not hold. Data minimization, short retention and tokenization remove risk in a way no control can.

## Threat modeling with STRIDE

Threat modeling is structured thinking about what could go wrong, done while the design is still cheap to change. It answers four questions: What are we building? What can go wrong? What are we going to do about it? Did we do a good job?

**STRIDE** is a mnemonic for the "what can go wrong" step. Each category is the violation of a property you want.

| Threat | Violates | Typical mitigations |
| --- | --- | --- |
| **S**poofing | Authenticity | Strong authentication, MFA, mTLS, signed tokens |
| **T**ampering | Integrity | TLS, signatures, input validation, least-privilege write access |
| **R**epudiation | Accountability | Tamper-resistant audit logs tied to identity |
| **I**nformation disclosure | Confidentiality | Encryption, authorization checks, data minimization, careful error messages |
| **D**enial of service | Availability | Rate limiting, autoscaling, quotas, caching, timeouts |
| **E**levation of privilege | Authorization | Least privilege, server-side authorization, patching, isolation |

The method: draw a data flow diagram with the components, data stores, flows and **trust boundaries** (lines where the level of trust changes, such as internet to edge, or application to database). Then walk each element and each boundary crossing through the six categories. Threats cluster where data crosses a boundary.

### Worked example: a clinic booking application

!!! example "Scenario (illustrative)"
    A chain of physiotherapy clinics is building an online booking system. Patients sign in, book appointments and upload referral letters (PDFs). Clinic staff view schedules and patient details. The system is a single-page web application, an API, a relational database, object storage for the uploaded documents, an external identity provider and an external email service for reminders. The data includes names, contact details and health information.

```mermaid
flowchart LR
    P["Patient browser"] -->|"HTTPS"| E["CDN and WAF"]
    S["Staff browser"] -->|"HTTPS"| E
    E --> A["Booking API"]
    P -.->|"login"| I["Identity provider"]
    A -->|"validate tokens"| I
    A --> D[("Database")]
    A --> O[("Document storage")]
    A -->|"reminders"| M["Email service"]
```

Trust boundaries: internet to edge; edge to API; API to data stores; your system to each third party (identity provider, email service).

**Walk the elements.** A selection of what the session produced:

| # | Element | STRIDE | Threat | Mitigation | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Patient login | S | Credential stuffing with passwords leaked elsewhere | Delegate to the IdP; MFA offered to patients and mandatory for staff; rate limiting and breached-password detection at the IdP | Mitigate |
| 2 | Booking API | E / I | Patient changes the ID in `/patients/1042/appointments` and reads another patient's records | Server-side check on every request that the record belongs to the caller; automated tests for it; non-guessable IDs as a second layer, not the fix | Mitigate |
| 3 | Booking API | E | Patient account calls staff-only endpoints | Role claim validated from the token on the server; staff and patient routes separated; deny by default | Mitigate |
| 4 | Document upload | T / E | Malicious file uploaded, later opened by staff | Restrict type and size; malware scan before the file is made available; store outside the web root; serve with download headers from a separate domain | Mitigate |
| 5 | Document storage | I | Storage misconfigured as public, or links shared | Private storage with public access blocked by policy; access only through short-lived signed URLs issued after an authorization check | Mitigate |
| 6 | Database | I | Stolen API credentials or injection exposes all patient data | Parameterized queries; database reachable only from the API subnet; workload identity instead of a static password; encryption at rest; health notes additionally encrypted at field level | Mitigate |
| 7 | All staff actions | R | A staff member views a record without a reason and later denies it | Audit log of every read and write of patient data, with user, time and record, shipped to append-only storage that staff cannot alter | Mitigate |
| 8 | Email reminders | I | Health details leak through email content or the provider | Reminders contain date, time and clinic only, never the reason for the appointment; data processing agreement with the provider | Mitigate |
| 9 | Booking API | D | Automated mass booking exhausts appointment slots | Rate limits per account and per address at the WAF; bookings require a verified account; anomaly alerting on booking volume | Mitigate |
| 10 | Identity provider | D | IdP outage prevents all logins | Existing sessions continue until token expiry; clinics keep a phone booking procedure. No second IdP. | **Accept** |
| 11 | Staff workstation | S / I | Malware on a clinic PC rides an authenticated staff session | Short staff sessions, re-authentication for bulk export, managed devices. Cannot be eliminated by the application. | **Partly mitigate; residual risk recorded** |

**What changed in the design as a result.** Three things that would have been expensive to retrofit: document downloads go through signed URLs rather than a public bucket path; an audit log component and its protected storage were added to the architecture; and sensitive clinical notes get field-level encryption with a separate key, so that a database-level compromise alone does not reveal them.

**Residual risk.** Items 10 and 11 are not solved, and that is normal. The output of a threat model is not "the system is secure". It is a list of threats with a decision against each: mitigate, accept, transfer (insurance, a contract) or avoid (do not build the feature). Accepted risks are written down and signed off by the person who owns the business risk. That person is not you. Your job is to make sure they are deciding with clear information.

The whole exercise took a two-hour workshop with a developer, the product owner and someone from security. Do it again whenever a trust boundary changes.

## What goes wrong in applications

The **OWASP Top 10** is the standard awareness list of web application risks, revised every few years; check the current edition. Its recurring themes are stable, and an architect should recognize each and know where it is addressed in the design:

- **Broken access control**, consistently at or near the top: missing or inconsistent server-side authorization. Addressed by a central, tested authorization layer.
- **Security misconfiguration:** default credentials, open storage, verbose errors. Addressed by infrastructure as code, hardened baselines and policy checks.
- **Vulnerable components and supply chain failures:** known flaws in dependencies, or compromised build inputs. Addressed in the pipeline, below.
- **Cryptographic failures:** weak or absent encryption, poor key handling.
- **Injection:** untrusted input interpreted as code or query. Addressed by parameterized queries, validation and output encoding.
- **Insecure design:** flaws no implementation can fix. Addressed by threat modeling.
- **Authentication failures:** addressed by delegating to a proven identity provider.
- **Logging and monitoring failures:** attacks that nobody notices.

## Building it securely

**Secure development lifecycle.** Security activities belong at each stage, automated in the pipeline wherever possible (see [operations, observability and delivery](operations.md)):

- **Design:** threat modeling, as above.
- **Code:** static analysis (SAST) for insecure patterns; secret scanning on every commit.
- **Dependencies:** software composition analysis to flag known-vulnerable libraries and unacceptable licences; a **software bill of materials (SBOM)** listing what each release contains, so that when the next major library vulnerability is announced you can answer "are we affected?" in minutes.
- **Build:** hardened, isolated build systems; **signed artifacts** with verification at deploy time, so only what your pipeline produced can run.
- **Test:** dynamic analysis (DAST) against a running instance; periodic penetration tests for high-value systems.
- **Infrastructure:** scan infrastructure-as-code and container images; enforce policy as code so non-compliant resources cannot be deployed.

**Detection and response by design.** Prevention will fail at some point; the design decides whether you notice. Centralize logs from every layer into storage the workloads cannot modify. Log security-relevant events deliberately: authentication successes and failures, authorization denials, privilege changes, access to sensitive data. Keep clocks synchronized and carry correlation IDs. Decide which events raise alerts and who receives them. Have a way to contain an incident built in: revoke tokens, rotate keys, isolate a workload, restore from a clean backup. Then rehearse it.

## Compliance in plain language

Compliance regimes turn security and privacy expectations into obligations. You will meet these five most often.

| Regime | What it is | Who it applies to | What it means for a design |
| --- | --- | --- | --- |
| GDPR | EU regulation on personal data | Organizations processing personal data of people in the EU, wherever the organization is based | Know what personal data you hold and why; minimize it; support access, correction and deletion; control where data is stored and transferred; be able to detect and report a breach quickly |
| HIPAA | US law protecting health information | US healthcare providers, insurers and the businesses that handle health data for them | Access controls, audit trails, encryption, and a signed agreement with every provider that touches the data, including your cloud provider |
| PCI DSS | Industry standard for payment card data | Anyone who stores, processes or transmits cardholder data | Shrink the scope: use a hosted payment page or tokenization so card numbers never enter your systems; strictly segment whatever remains in scope |
| SOC 2 | An independent auditor's report on a service organization's controls | Service providers, especially SaaS vendors, whose customers ask for it | Controls must exist and produce evidence over time: change management, access reviews, logging, incident response. Automate evidence collection. |
| ISO/IEC 27001 | International standard for an information security management system | Any organization seeking certification | A risk-driven management process with documented controls; architecture decisions should trace to identified risks |

!!! warning "Design for compliance; do not give legal advice"
    Your role is to understand the obligations well enough to design a system that can meet them, and to raise the questions early. Whether a specific design *is* compliant is a determination for legal, compliance and audit professionals. Say "this design is intended to support the requirement; compliance should confirm", and do not let a project rely on your reading of a regulation. Note also that a compliant system is not necessarily a secure one, and that using a certified cloud provider covers the provider's part of the shared responsibility, not yours.

## Working with the security team

Security teams are outnumbered and usually see designs too late. Architects who make their work easier get faster approvals.

- **Involve them at the option stage,** when their input can change the design at no cost.
- **Arrive prepared:** a data flow diagram with trust boundaries, the classification of the data involved, the identities and how they authenticate, and what is exposed externally. This is most of what they would otherwise have to extract from you.
- **Ask for their patterns first.** Most organizations have approved ways to do ingress, secrets and logging. Using them is the fastest path.
- **Discuss objectives, not controls.** If a mandated control does not fit, ask what risk it addresses and propose another way to address the same risk (a compensating control). "We cannot run the agent on a serverless platform; here is how we get equivalent visibility" is a conversation. "We need an exception" is not.
- **Treat findings as requirements,** with owners and dates, not as criticism.
- **Never accept risk on the business's behalf.** Document it and get the risk owner's decision.

## Security is a trade-off too

Every control costs something. MFA and short sessions add friction; too much and users find workarounds that are worse than what you prevented. Private networking, dedicated HSMs and security tooling cost money. Review gates cost delivery speed. More layers mean more to operate and more to break.

Decide in proportion to risk, which is likelihood multiplied by impact. An internal lunch-menu application and a payments platform should not receive the same controls, and applying maximum security to everything usually means the things that matter get less attention than they need. Classify the data, identify the systems where compromise would be serious, and spend there. Record the reasoning as you would any other [architectural decision](../mindset/decision-making.md).

## Common mistakes

- **Bringing security in at the end** and treating the review as a gate to get through.
- **Authentication without authorization:** verifying who the user is and never checking whether this object is theirs.
- **Relying on the network perimeter:** "it is only reachable internally" as the sole control.
- **Long-lived static credentials** shared between services, stored in configuration and never rotated.
- **Building your own authentication, session handling or cryptography** when proven services and libraries exist.
- **Using an ID token to call an API,** or not validating audience and expiry on access tokens.
- **Believing encryption at rest solves confidentiality** when the application's own credentials decrypt everything.
- **Collecting logs that nobody reviews** and that an attacker with access could delete.
- **Equating compliance with security,** or assuming the cloud provider's certifications cover your workload.
- **Uniform controls regardless of data sensitivity,** which wastes effort on low-risk systems and under-protects critical ones.

## Check yourself

??? question "A team says their API is secure because all traffic uses TLS and all users must log in. What do you ask next?"
    How authorization works: on each request, does the server check that the authenticated user is permitted to perform this action on this specific object? TLS protects data in transit and login establishes identity; neither stops user A from requesting user B's record by changing an ID. Follow-up questions: what validates the token (signature, issuer, audience, expiry), how services authenticate to each other and to the database, and what is logged.

??? question "Which OAuth 2.0 flow would you use for (a) a mobile app where users sign in and (b) a nightly batch job calling an internal API?"
    (a) Authorization code flow with PKCE. The user authenticates at the authorization server, the app never sees the password, and PKCE protects the code on a device that cannot keep a client secret. (b) Client credentials flow. There is no user; the job authenticates as itself, ideally using a platform workload identity rather than a stored secret, and receives a short-lived access token with only the scopes it needs.

??? question "Explain envelope encryption and one reason it is preferred over encrypting data directly with a master key."
    Data is encrypted with a data key; the data key is encrypted by a key encryption key held in a KMS, and the wrapped data key is stored with the data. Reasons: bulk data never has to be sent to the KMS, so it performs well at any size; each object or tenant can have its own data key, limiting the damage of one key's exposure; and rotating the master key only requires re-wrapping the small data keys. The master key also never leaves the KMS, where its use is controlled and logged.

??? question "During a threat model you identify a risk that would cost far more to mitigate than the likely damage. What do you do?"
    Record it with its likelihood, impact and the mitigation options and their costs, recommend acceptance (or a cheaper partial mitigation or transfer), and take it to the person who owns the business risk for a decision. Document their decision and a condition for revisiting it. Accepting risk is legitimate; accepting it silently, or accepting it yourself on the business's behalf, is not.

??? question "A startup stores customer card numbers in its own database to enable one-click reordering. What do you advise?"
    Stop holding them. Use the payment provider's tokenization or vault so the application stores only a token that is useless outside that provider relationship, and use the provider's hosted fields or payment page so card numbers never pass through the startup's servers. This removes most systems from PCI DSS scope, removes the most attractive target in the database, and still supports one-click reordering.

??? question "Why is 'the service is only reachable from inside our network' a weak control by itself?"
    Because it trusts everything inside. A single compromised workstation, a vulnerable internal application or a misconfigured peering gives an attacker the same position as a legitimate caller, and they can then move laterally without further checks. Network restriction is a useful layer, but each service should still authenticate its callers, authorize each request and encrypt traffic, in line with defense in depth and zero trust.

## Practice

Run a STRIDE threat model on a system you work with, or on one you can describe well.

1. Draw a data flow diagram with no more than ten elements. Mark the trust boundaries.
2. List the three most sensitive kinds of data and where each is stored and transmitted.
3. For each boundary crossing, go through the six STRIDE categories and write down at least one credible threat where one exists. Aim for ten to fifteen in total.
4. Against each, write the existing or proposed mitigation and a status: mitigate, accept, transfer or avoid.
5. Identify the two findings that would be most expensive to fix after go-live, and write one paragraph for a non-technical sponsor explaining the residual risks you are asking them to accept.

If you can, do step 3 with one other person. Threat modeling alone finds the threats you already knew about.

## Go deeper

- Adam Shostack, *Threat Modeling: Designing for Security*. The standard text on STRIDE and running threat modeling in practice.
- Ross Anderson, *Security Engineering*. Broad and deep on how real systems fail.
- NIST Special Publication 800-207, *Zero Trust Architecture*. The reference definition, readable in an afternoon.
- The OWASP Top 10, the OWASP Application Security Verification Standard and the OWASP Cheat Sheet Series. Practical, current and free.
- The OAuth 2.0 Security Best Current Practice document from the IETF, and the OpenID Connect Core specification, for which flows to use and why.
- Your cloud provider's security pillar in its Well-Architected Framework, covered in [Well-Architected, adoption frameworks and landing zones](../cloud/frameworks.md).

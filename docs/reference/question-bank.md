# Discovery question bank

A working set of questions for discovery sessions, design kick-offs and customer conversations. Do not read them out in order. Pick the eight to twelve that matter for the conversation in front of you, phrase them in the other person's language, and follow up on the answers. Each group starts with why it matters and what a worrying answer sounds like. The technique of asking, including how to sequence questions, listen and play back, is in [asking the right questions](../mindset/asking-questions.md). For how the answers become requirements, see [requirements and quality attributes](../mindset/requirements.md).

!!! tip "Three follow-ups that work on almost any answer"
    "Can you give me an example?", "What happens today when that goes wrong?", and "How would we know it worked?"

## Business context and outcomes

**Why these matter:** every later trade-off is settled by what the business is trying to achieve. **Red flag:** "We just need to modernize," or a goal stated only as a technology.

1. What problem are we solving, and for whom?
2. What prompted this now? What changed?
3. What happens if we do nothing for a year?
4. How will you know, six months after go-live, that this was a success? What number moves?
5. What is the business model here: how does this system make or save money?
6. Which business strategy or objective does this support, and who set it?
7. Is there a deadline, and what is it tied to: a contract, a regulation, an event, a budget cycle?
8. What is the cost of being a month late? Three months?
9. What has been tried before, and why did it not work?
10. What does the roadmap for the next two to three years look like, as far as you know it?
11. Are there mergers, acquisitions, divestments or reorganizations planned that could affect this?
12. If you could only have one of the outcomes you have listed, which would it be?

## Stakeholders and decision process

**Why these matter:** designs fail in approval more often than in engineering. **Red flag:** "Everyone is aligned," or nobody can name who signs off.

1. Who is the sponsor, and what do they personally need from this?
2. Who makes the final decision? Who else must agree?
3. Who can say no: security, legal, finance, procurement, a works council, an architecture board?
4. Who will use the system day to day, and have they been consulted?
5. Who will run it after go-live? Are they in this conversation?
6. Who is sceptical about this initiative, and what is their concern?
7. What does the approval process look like, and how long does each step usually take?
8. Are there existing standards, principles or reference architectures we must follow?
9. How have similar decisions been made here before? What went well or badly?
10. Who should I talk to that I have not met yet?

## Users and usage

**Why these matter:** load, availability and experience requirements all derive from who uses the system and how. **Red flag:** "All our customers," with no numbers or segments.

1. Who are the users? Internal, external, partners, machines?
2. How many users are there in total, and how many are active at the same time at peak?
3. Where are they located geographically?
4. What devices and network conditions do they have?
5. What are the three most common things a user does? The most valuable?
6. When are the peaks: time of day, day of week, month-end, seasonal events, campaigns?
7. How does usage grow: steadily, in steps when a large customer joins, or unpredictably?
8. What do users complain about today?
9. Are there accessibility, language or localization requirements?
10. What response time do users experience now, and what would they consider unacceptable?
11. Are there different classes of user with different service expectations?

## Functional scope

**Why these matter:** unclear scope is the largest single source of overruns. **Red flag:** "Like the old system, but better," or a scope with no exclusions.

1. What must the system do on day one? What can wait for a later release?
2. What is explicitly out of scope?
3. Which business processes does it support end to end? Can someone walk me through one?
4. What are the business rules that people argue about?
5. What are the exceptions and edge cases that staff handle manually today?
6. Which reports, exports or regulatory submissions depend on it?
7. Is there a product or service we could buy that does most of this? Has it been evaluated?
8. Which capabilities are differentiating for the business, and which are commodity?
9. What workflows need human approval steps?
10. What needs to be configurable by the business without a developer?

## Current state

**Why these matter:** you cannot plan a route without knowing the starting point, and existing systems carry constraints nobody remembers to mention. **Red flag:** "It's all documented," followed by no document.

1. What exists today? Is there an up-to-date diagram or inventory?
2. What technologies, versions and platforms are in use?
3. What works well and should be kept?
4. What are the known pain points and their causes?
5. What incidents have occurred in the last year, and what were the root causes?
6. Where is the technical debt, and what does it block?
7. What is undocumented and lives in one person's head? Who is that person?
8. What contracts, licences or support agreements are in place, and when do they end?
9. What hardware or software is approaching end of life or end of support?
10. How is the system deployed and released today, and how often?
11. What environments exist, and how closely do they resemble production?
12. What has been customized so heavily that it will be hard to move?

## Data

**Why these matter:** data outlives applications, and data gravity, quality and regulation constrain architecture more than compute does. **Red flag:** "The data is fine," or no one owns it.

1. What data does the system create, read, change and delete?
2. Which system is the source of truth for each main entity?
3. How much data is there now, and how fast does it grow?
4. How is it classified: public, internal, confidential, personal, special category, regulated?
5. Where must it be stored and processed geographically?
6. How long must it be retained, and how must it be deleted?
7. What is the quality like? Where are the known problems: duplicates, gaps, inconsistent formats?
8. Who owns each data set and decides who may use it?
9. What consistency is needed: must every reader see the latest write immediately, or is a short delay acceptable? Where?
10. What reporting and analytics are needed, how fresh must they be, and who consumes them?
11. What questions will you want to ask of this data in a year that you cannot ask today?
12. Are there large objects such as documents, images or video? How large, how many?
13. How is data backed up today, and when was a restore last tested?
14. Does data need to be shared with third parties, and under what agreements?

## Integration

**Why these matter:** integrations are where projects slip and where production incidents start. **Red flag:** "It's just an API call," or an integration owned by a team nobody has spoken to.

1. Which systems does this need to exchange data with, inbound and outbound?
2. For each: who owns it, and is there a contact?
3. What interfaces exist: APIs, files, messages, database links, screen scraping?
4. Are the interfaces documented and versioned? How stable are they?
5. What volume and frequency does each integration carry?
6. Which must be real time, and which can be batch or eventually consistent?
7. What happens today when a dependent system is unavailable?
8. What are the rate limits, quotas or service levels of the systems we depend on?
9. Are there third-party or partner integrations with contractual terms?
10. Is there an integration platform, API gateway or event backbone we are expected to use?
11. Who will be affected downstream if we change a data format or timing?
12. Are there test environments for the systems we integrate with?

## Performance and scale

**Why these matter:** these numbers size the solution and determine whether a simple design is enough. **Red flag:** "It needs to be fast and scale infinitely."

1. What are the transaction volumes now: average and peak, per second or per day?
2. What growth do you expect over one and three years, and what is that based on?
3. What response time is required for the main user actions, at which percentile?
4. Are there batch jobs with a window they must finish in?
5. What is the largest single operation: file size, report, bulk import?
6. Are there known spikes, such as campaigns or deadlines, and how sharp are they?
7. What should happen when demand exceeds capacity: queue, degrade, reject?
8. Have there been performance problems before? Where was the bottleneck?
9. How will performance be tested, and with what data?
10. Are there latency-sensitive connections, such as on-site equipment or trading partners?

## Availability and recovery

**Why these matter:** availability targets drive cost more steeply than anything else, and are usually stated without their price. **Red flag:** "It can never go down," or "100 percent."

1. What hours must the system be available, and for whom?
2. What does an hour of downtime cost in peak hours? In quiet hours?
3. How long can it be unavailable before serious damage is done? (This is the recovery time objective.)
4. How much recent data can you afford to lose? (This is the recovery point objective.)
5. Are maintenance windows acceptable? When?
6. Are there contractual service levels with customers, and what are the penalties?
7. If part of the system fails, which functions must keep working?
8. What is the manual fallback if the system is down?
9. What disasters are in scope: a server, a data centre, a region, a provider, a cyberattack?
10. Has recovery ever been tested end to end? What happened?
11. Who declares a disaster and authorizes failover?

## Security and compliance

**Why these matter:** security requirements discovered late force redesign, and compliance requirements are constraints, not preferences. **Red flag:** "Security will review it at the end," or "we're not a target."

1. Which laws, regulations and standards apply: data protection, sector rules, payment, health, contractual security clauses?
2. What certifications or attestations does the organization hold or need?
3. What would be the worst thing that could happen to this system or its data? Who would want to cause it?
4. How do users authenticate today? Is there a corporate identity provider and single sign-on?
5. What roles exist, and who should be able to see or do what?
6. How is privileged and administrative access controlled and reviewed?
7. What are the encryption requirements at rest and in transit, and who manages the keys?
8. What must be logged for audit, how long kept, and who reviews it?
9. What security tooling and monitoring exists that this must integrate with?
10. What is the process and timescale for security review and penetration testing?
11. Have there been security incidents or audit findings relevant to this system?
12. Are there restrictions on where staff or suppliers who access the data may be located?
13. What are the requirements for handling data subject requests such as access and deletion?

## Operations and support

**Why these matter:** a system spends most of its life being operated, by people who were rarely in the design meetings. **Red flag:** "The project team will support it," with no plan after the project ends.

1. Who will operate and support this after go-live, and what skills do they have?
2. What support hours and response times are expected?
3. Is there an on-call rota? How are incidents managed and reviewed?
4. What monitoring, logging and alerting tools are standard here?
5. How are changes approved and released? Is there a change advisory process?
6. How often do you want to release, and how often can you today?
7. What is the patching and upgrade policy?
8. What runbooks and documentation do the operations team expect at handover?
9. How is capacity managed and by whom?
10. What does the operations team wish the last project had done differently?

## Cost and commercial

**Why these matter:** an architecture that cannot be paid for is not a solution, and how money is approved shapes what can be built. **Red flag:** "Budget isn't a concern," or no one knows the current cost.

1. What is the budget for building this, and for running it each year?
2. Is the budget approved, or does this work need to produce the business case?
3. What does the current solution cost to run, all in?
4. Is funding capital or operating expenditure, and does the organization have a preference?
5. How predictable must the monthly cost be? Who is alarmed by variation?
6. Are there existing enterprise agreements, committed spend or discounts with vendors or cloud providers?
7. How will costs be allocated: to a department, a product, a customer?
8. What is the procurement process and lead time for new suppliers or services?
9. What is the expected lifetime of this solution?
10. If the cost came in 30 percent over, what would you cut?

## Delivery constraints and team

**Why these matter:** the best design for a team that cannot build or run it is the wrong design. **Red flag:** "We'll hire for that," close to the start date.

1. Who will build this: in-house teams, a partner, a mix? How many people?
2. What are they experienced in, and what would be new to them?
3. What other work competes for their time?
4. How do teams work: methodology, release cadence, environments, tooling?
5. Which technologies are approved, preferred or prohibited?
6. What is fixed and what is negotiable among scope, date, cost and quality?
7. Are there dependencies on other projects or teams, and are their dates firm?
8. What training or enablement is planned or needed?
9. What has caused past projects here to be late?
10. How are architectural decisions recorded and communicated to delivery teams?

## Migration

**Why these matter:** moving a running system is riskier than building a new one, and the constraints are in the details. **Red flag:** "We'll just lift and shift it over a weekend."

1. What is driving the migration, and what is the hard date, if any?
2. Is there an inventory of applications, servers, databases and their dependencies? How current is it?
3. Which applications are business-critical, and which could be retired?
4. Which have dependencies that mean they must move together?
5. What downtime is acceptable for cutover, per application?
6. How much data must move, and over what network link?
7. Must old and new run in parallel? For how long, and how is data kept in step?
8. What is the rollback plan if cutover fails, and what is the point of no return?
9. Are there licences that change terms or cost when moved?
10. Which applications cannot move, and why: latency, hardware, licensing, regulation?
11. How will you verify that the migrated system behaves the same as the old one?
12. What happens to the old environment, and when do its costs stop?

## Cloud-specific

**Why these matter:** cloud outcomes depend on foundations and operating model as much as on service choices. **Red flag:** "The cloud team will sort out the landing zone later."

1. Which cloud providers are in use or approved, and why those?
2. Is there a landing zone: account or subscription structure, networking, identity, logging, guardrails?
3. Who owns the cloud platform, and how do teams request what they need?
4. Which regions are permitted, and are there data residency constraints?
5. How does the cloud connect to on-premises and to other clouds?
6. What is the tagging, cost allocation and budget alerting approach?
7. Is infrastructure as code used, and with which tools?
8. What is the position on managed services versus self-managed, and on provider lock-in?
9. Are there committed-use discounts or reservations in place that should influence service choices?
10. How mature is the organization's cloud experience: first workload, or hundredth?
11. What is the exit strategy expectation, if any, and who is asking for it?
12. Are there service quotas or limits that have caused problems before?

## AI-specific

**Why these matter:** AI features fail on data, evaluation, risk and cost far more often than on model choice. **Red flag:** "We need to use AI," with no user problem, or "the model will just know."

1. What user or business problem is the AI feature meant to solve? How is it handled today?
2. How would you measure whether it is doing a good job? What does a good answer look like?
3. What is the cost of a wrong answer: mild inconvenience, financial loss, harm to a person, legal exposure?
4. Will a human review outputs before they take effect? In which cases?
5. What data would it need, where does that data live, and are we permitted to use it for this purpose?
6. Does any of that data include personal, confidential or regulated information?
7. May data be sent to a third-party model provider? Under what contractual and residency conditions?
8. How current must its knowledge be, and how often does the underlying information change?
9. What should it refuse to do or talk about?
10. Who are the users, and could they be adversarial or try to manipulate it?
11. What volume of requests do you expect, and what response time is acceptable?
12. What is the budget per request or per user, and who pays?
13. Does the organization have an AI policy, a governance board or an approved list of models and tools?
14. Which regulations on AI apply in the markets you operate in?
15. What happens when the model or its provider changes behaviour, pricing or availability?
16. How will users be told they are interacting with AI, and how can they reach a person?
17. Would a simpler approach, such as search, rules or a form, solve most of the problem?

## Closing questions

**Why these matter:** the most important information often comes after the formal questions end. **Red flag:** "No, I think you've covered everything," said quickly.

1. What have I not asked that I should have?
2. What worries you most about this?
3. If this fails, what is the most likely reason?
4. What would make you personally consider this a success?
5. Is there anything you have been told not to change, or that is politically sensitive?
6. What decision do you need from me, and by when?
7. Who else should I speak to before I draw anything?
8. May I play back what I have heard, so you can correct me?
9. What is the best way to reach you with follow-up questions, and how quickly do you need a first view?

## Using the answers

After any discovery session, do three things within a day: write up what you heard and send it to the people you spoke to for correction; list what is still unknown, with an owner and a date for each; and record the assumptions you will proceed on in the meantime. The [design review checklists](checklists.md) include a requirements completeness check you can run against your notes, and [the engagement lifecycle](../practice/engagement-lifecycle.md) shows where discovery sits in the whole flow.

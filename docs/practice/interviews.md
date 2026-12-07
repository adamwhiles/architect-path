# Interviews

<p class="ap-meta">Practice · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Recognize each stage of a typical architect hiring loop and what it is scoring.
    - Run a 45-minute system design interview to a clock, from clarifying questions to trade-offs.
    - Handle a presales customer role-play without pitching too early.
    - Answer behavioural questions with complete, specific stories about architect competencies.
    - Say "I don't know" in a way that raises your score, and move into the role internally where no interview is involved.

## Why this matters

Architect interviews are not harder versions of engineering interviews. They test something different: whether you can take an ambiguous problem, find out what matters, propose something reasonable, and explain what it costs. Candidates with deep technical knowledge fail them regularly by jumping to a solution. Candidates with less knowledge and a good method pass.

That is encouraging, because method can be practised. Everything in the Mindset module is interview preparation: [asking the right questions](../mindset/asking-questions.md), [decision making](../mindset/decision-making.md) and [communication](../mindset/communication.md) are the behaviours being scored. This chapter shows how they appear in each interview format.

## How hiring loops are structured

Loops vary, but most contain some combination of these stages.

| Stage | Who | Typical length | What they are really checking |
| --- | --- | --- | --- |
| Recruiter screen | Recruiter | 20 to 30 minutes | Basic fit, communication, motivation, logistics, expectations on level and pay |
| Hiring manager | Your future manager | 45 to 60 minutes | Would I trust this person with a customer or a team? What have they actually done? |
| System design | One or two architects | 45 to 60 minutes | Structured thinking under ambiguity; breadth; trade-off reasoning |
| Technical deep dive | A specialist | 45 to 60 minutes | Is the depth real in at least one area? Do they know where their knowledge ends? |
| Behavioural | Manager or peer | 45 minutes | Influence, conflict, ownership, learning from failure |
| Presentation or whiteboard | A panel | 30 to 60 minutes | Can they structure and present a design, and handle challenge calmly? |
| Customer role-play (presales, consulting, provider field roles) | Interviewers acting as a customer | 30 to 45 minutes | Discovery before solution; business language; handling objections |

Ask the recruiter exactly which stages you will face and in what format. They want you to do well and will usually tell you.

### What interviewers score

Across formats, the scoring sheet tends to reduce to six things:

1. **Clarification.** Did you find out what the problem is before solving it?
2. **Structure.** Did you move through the problem in an order someone could follow?
3. **Breadth.** Did you cover data, security, failure, operations and cost, not only the request path?
4. **Depth.** When pushed on one area, did you have real substance?
5. **Trade-offs.** Did you name what each choice costs, unprompted?
6. **Collaboration.** Did you treat the interviewer as a colleague, take hints, and stay calm when challenged?

Nobody is scoring whether you arrive at the "correct" architecture. There is not one.

## The system design interview

### A method with timings

For a 45-minute slot. Tell the interviewer your plan at the start; it shows structure and lets them redirect you.

| Minutes | Step | What you do |
| --- | --- | --- |
| 0 to 6 | Clarify | Users, core use cases, what is out of scope, scale, quality attributes, constraints. Write the answers down where both of you can see them. |
| 6 to 10 | Estimate | Rough numbers: requests per second, data volume, growth. State assumptions aloud. Round aggressively. |
| 10 to 20 | High-level design | Main components and data flows for the two or three core use cases. Boxes and arrows, named by responsibility. |
| 20 to 33 | Deep dive | One or two areas chosen by the interviewer or proposed by you: usually the data model, the hardest consistency problem, or the scaling bottleneck. |
| 33 to 41 | Failure, security, operations, cost | What breaks and what happens then; who can access what; how you would know it is healthy; the main cost drivers. |
| 41 to 45 | Wrap up | Summarize the design in four sentences, name the top trade-offs and what you would do with more time. |

Two rules matter more than the timings. **Talk continuously about why,** because the interviewer can only score reasoning they hear. And **check in every few minutes** ("Shall I go deeper here or move on?"), because a design interview is a conversation, not a presentation.

### Worked example: design a document-signing service

The commentary after each stage explains why the move scores. Figures are illustrative.

**Clarify (minutes 0 to 6)**

<div class="ap-dialogue" markdown>

**Interviewer:** Design a service that lets businesses send documents out to be signed electronically.

**You:** Happy to. I'd like to spend the first five minutes on questions, then estimate scale, sketch a high-level design, and go deep wherever you prefer. Does that work?

**Interviewer:** Fine.

**You:** Who are the users? I'm assuming businesses that send documents, and signers who may not have an account.

**Interviewer:** Correct. Senders are business customers, mostly through our API. Signers get an email link.

**You:** Core flow: upload a document, define signers and order, each signer views and signs, everyone gets a sealed final copy. Is anything else in scope, like templates, payments or identity verification by passport?

**Interviewer:** Keep to the core flow. Multiple signers in sequence, yes.

**You:** Scale: how many documents a month, and how large?

**Interviewer:** Say 200,000 a month now, growing. PDFs, typically 2 MB, up to 25 MB.

**You:** What matters most among availability, latency and integrity? My assumption is that integrity and auditability outrank everything, since a signed document is evidence. Then availability for signers. Latency is secondary.

**Interviewer:** Agreed. It has to stand up in a dispute.

**You:** Last ones: retention period, any data residency rules, and do senders need to be notified programmatically?

**Interviewer:** Seven years. Customers in two jurisdictions who each want data kept locally. Webhooks, yes.

</div>

!!! note "Why this scores"
    You announced a structure. You proposed assumptions rather than asking open questions, which is faster and shows experience. You asked the interviewer to **rank** the quality attributes, and the answer (integrity first) will drive every later choice. You uncovered two constraints, retention and residency, that would have invalidated a design later.

**Estimate (minutes 6 to 10)**

"200,000 documents a month is about 6,700 a day, well under one per second on average. Business-hours peaks might be ten or twenty times that, so one or two per second. This is not a high-throughput problem, so I will not design for extreme write scale. Storage: 200,000 times 2 MB is 400 GB a month, roughly 5 TB a year, about 35 TB over seven years before growth. That is comfortably object storage territory. Each document generates maybe twenty audit events, so four million small records a month, which a relational database handles easily."

!!! note "Why this scores"
    The estimate produced a conclusion: scale is modest, so complexity should be spent on integrity, not throughput. Estimating without drawing a conclusion is arithmetic for show. Saying what you will *not* design for is a senior signal.

**High-level design (minutes 10 to 20)**

```mermaid
flowchart LR
    S["Sender systems"] --> G["API gateway"]
    R["Signer browser"] --> G
    G --> D["Document service"]
    D --> O["Object storage with immutability"]
    D --> M["Relational database: envelopes, signers, state"]
    D --> Q["Queue"]
    Q --> W["Sealing workers"]
    W --> K["Key management service"]
    W --> O
    D --> A["Append-only audit log"]
    Q --> N["Notification and webhook service"]
```

You narrate: "Senders call an API behind a gateway that handles authentication and rate limits. The document service stores the original in object storage, records an envelope with its signers and state in a relational database, and writes an audit event. Signers receive a single-use, expiring link. When a signer signs, we record the event with timestamp, IP address and a hash of the document they saw. When the last signer completes, a worker takes a message from the queue, applies the signatures, seals the PDF with a digital signature using a key held in a key management service, and writes the final copy to immutable storage. Notifications and webhooks are sent asynchronously from the queue with retries. I chose a relational database because the envelope workflow is transactional and the volume is small. For residency, I would deploy this stack per jurisdiction with tenant routing at the edge, not one global deployment."

!!! note "Why this scores"
    Components are named by responsibility, not product. Each choice has a one-clause justification tied to something from the clarification. The residency constraint is addressed at the top level instead of being forgotten.

**Deep dive (minutes 20 to 33)**

<div class="ap-dialogue" markdown>

**Interviewer:** How do you prove, three years later, that nobody altered a document or its audit trail?

**You:** Three layers. First, the document: we compute a cryptographic hash at upload and at every signing event, and the final PDF is sealed with a digital signature, so any change to the file invalidates the seal. Second, storage: final documents go into object storage with a write-once retention lock for seven years, so even our own administrators cannot overwrite them. Third, the audit trail: each event record includes the hash of the previous event for that envelope, forming a chain. Tampering with one event breaks every hash after it. Periodically we anchor the latest chain hash somewhere outside the system's own control, for example a separate account with different administrators.

**Interviewer:** What if the sealing worker crashes halfway?

**You:** The envelope state machine moves to "sealing" before the message is queued, and the worker is idempotent: it derives the output object name from the envelope ID, so a retry overwrites an incomplete temporary object and only then writes the locked final copy. If it fails repeatedly the message goes to a dead-letter queue and raises an alert. The signer has already seen "signed", so the user-facing step is not blocked by sealing.

**Interviewer:** Why not seal synchronously so the signer gets the final copy immediately?

**You:** We could, and it is simpler to reason about. It couples signer latency to PDF processing and the key service, and a 25 MB document could take seconds. Given integrity ranks above latency but signer experience still matters, I'd keep it asynchronous and show "your copy is on its way". If you told me documents were all small, I'd reconsider.

</div>

!!! note "Why this scores"
    Depth is real and layered. Failure handling uses precise ideas, idempotency and dead-letter queues, covered in [integration, APIs and messaging](../fundamentals/integration.md). The last answer names both sides of a trade-off, makes a choice tied to the ranked drivers, and states what would change it.

**Failure, security, operations, cost (minutes 33 to 41)**

Cover each in two or three sentences. Failure: multi-zone deployment, database with a standby, queue absorbs worker outages; state your recovery targets. Security: signer links are single-use and short-lived, tenant isolation is enforced in the service and the data model, keys never leave the key service, access to stored documents is logged. Operations: track envelopes stuck in each state, sealing lag, webhook failure rate. Cost: storage dominates over seven years, so move sealed documents to colder tiers after ninety days.

**Wrap up (minutes 41 to 45)**

"To summarize: a modest-scale transactional workflow where I spent the complexity budget on integrity, with hashing, sealed documents, immutable storage and a chained audit log. Per-jurisdiction deployments handle residency. The main trade-offs are asynchronous sealing for signer responsiveness, and separate regional stacks, which cost more to operate than one global system. With more time I would look at signer identity assurance and key rotation over a seven-year horizon."

### When the interviewer pushes back

Pushback is usually a test of collaboration, or a hint. Do not defend by reflex and do not collapse by reflex. Say "Let me think about that," restate their concern, and either adjust ("You're right that this is a single point of failure; I'd add...") or hold with reasons ("I'd still keep it, because..., but here is what would change my mind").

## The presales role-play

Provider field roles, consultancies and software vendors often replace or supplement system design with a customer conversation. The interviewers play customer stakeholders. The trap is the same every time: they hand you an opening to pitch, and the candidates who take it fail.

!!! example "Scenario"
    "You are meeting the CIO and the head of infrastructure of a logistics company. Their data centre lease ends in 14 months and they want to talk about moving to the cloud. You have 30 minutes."

<div class="ap-dialogue" markdown>

**CIO (interviewer):** So, tell us why we should move to your cloud.

**You:** I'd like to earn that answer. Could I ask a few questions first so I talk about what matters to you and not what's on our slides?

**CIO:** Go ahead.

**You:** You mentioned the lease ends in 14 months. Is that the main driver, or is there something the business wants that the current environment makes hard?

**CIO:** The lease forces the timing. But the board keeps asking why new depots take four months to bring online.

**You:** So speed of opening depots matters to the board. What takes the four months today?

**Head of infrastructure (interviewer):** Hardware procurement and network circuits, mostly. And I'll be honest, my team is worried about their jobs.

**You:** That's a fair concern and I'd rather address it than avoid it. In most migrations I've seen, infrastructure teams stay just as busy; the work shifts from hardware to automation and governance, and the plan should include training for that. How many people, and what are they strongest in today?

</div>

The conversation continues through the application estate, anything that cannot move (warehouse control systems needing low latency on site), compliance, budget model, and who decides. You close by summarizing and proposing a next step, not a solution:

"Let me play back what I heard. The lease gives a hard date in 14 months. The business outcome the board cares about is opening depots faster. About 120 applications, some of which must stay close to the warehouses. Your team needs a credible skills path. Decision by the CIO with the CFO, who prefers predictable spend. I'd suggest a two-week assessment of the estate that gives you a grouped migration plan and a cost model, and I'd bring a networking specialist for the depot question. Does that match your priorities?"

!!! note "What the panel is scoring"
    You deferred the pitch and asked permission to do discovery. You found the business outcome behind the technical trigger. You handled an emotional objection directly and with respect. You identified the decision makers and the commercial preference. You closed with a summary and a concrete, small next step. The [discovery question bank](../reference/question-bank.md) has more questions for every area you touched.

## Behavioural questions

Use the STAR shape: **S**ituation, **T**ask, **A**ction, **R**esult. Spend most of the time on action, use "I" not "we" for what you did, give a result with a number if you have one, and add what you learned. Two minutes each. Prepare six to eight stories that between them cover influence, conflict, failure, ambiguity, technical depth and mentoring; most questions can be answered from that set.

!!! example "Influencing without authority"
    **Question:** Tell me about a time you had to get a team to change direction without being their manager.

    **Situation.** I was the infrastructure lead on a programme where three product teams were each building their own deployment pipelines. **Task.** I thought a shared pipeline would cut duplicated effort and audit findings, but I had no authority over the teams and one lead was openly against it. **Action.** I did not propose a standard. I asked each lead what was painful about releases and wrote down their words. Two said audit evidence took days per release. I built a small shared template that generated the audit evidence automatically, offered it to the most receptive team as an option, and helped them adopt it over two sprints. I then asked that lead, not me, to demo it at the engineering forum. For the lead who objected, I asked what would have to be true for it to work for them; the answer was support for their test framework, which I added. **Result.** All three teams adopted it within a quarter by choice, and audit preparation dropped from about three days to a few hours per release. **Learned.** People adopt what solves their own stated problem and what a peer recommends. I now start with their pain, not my standard.

!!! example "A decision that went wrong"
    **Question:** Tell me about an architectural decision you got wrong.

    **Situation.** I recommended a managed NoSQL database for a customer-activity service because the access pattern looked like simple key lookups. **Task.** I owned the recommendation and the cost estimate. **Action.** Six months in, the product team needed ad hoc reporting across customers, which that database handled badly, and we were paying for a second system to work around it. I ran a short review instead of defending the choice: I listed the assumptions in the original decision record and marked which had failed. The failed one was "no cross-customer queries", which I had assumed and never confirmed with product. I re-ran the comparison with real query patterns, recommended moving to a relational database, planned a dual-write migration, and wrote a superseding decision record explaining what changed. **Result.** The migration took five weeks, removed the workaround system and reduced running cost by roughly a third. **Learned.** I now ask "what questions will you want to ask of this data in a year?" in discovery, and I write review triggers into every decision record.

!!! example "A difficult stakeholder"
    **Question:** Describe a time you dealt with a difficult stakeholder.

    **Situation.** A security manager rejected my design for an internet-facing API two weeks before a deadline, in a meeting, in front of the delivery team. **Task.** I needed approval without weakening security or missing the date. **Action.** I asked for a one-to-one the same day and started by asking what incident or risk was behind the concern. It turned out a previous project had exposed an admin endpoint and it had landed on them personally. Their objection was not to my design but to not having been consulted early. I walked through the threat model with them, accepted two of their three changes outright, and for the third showed data on why the alternative control gave equivalent protection. I also proposed that security review designs at the outline stage from then on. **Result.** The design was approved four days later with their name on the review, we hit the date, and early security review became normal practice on that programme. **Learned.** Hostility in a review often means someone was excluded earlier. I involve security at the first sketch now.

### "What would you do in your first 90 days?"

Give a three-part answer: first month learning (people, systems, how decisions get made, incident history); second month contributing something contained and visible; third month owning a design and establishing a lightweight habit such as decision records. Say explicitly that you would not arrive with mandates. The full plan is in [your first 90 days](first-90-days.md).

## When you do not know

You will be asked something you cannot answer. This is often deliberate: interviewers push until they find the edge of your knowledge to see how you behave there. Bluffing is the only wrong response, because architects who bluff to customers are dangerous.

Use three steps: say what you do know, reason towards an answer, and say how you would confirm it.

> "I haven't used that service in production, so I'll tell you how I'd reason about it. It's a managed stream, so I'd expect ordering per partition and at-least-once delivery, which means consumers need to be idempotent. What I'd verify before committing is the throughput limit per partition and the retention options. I'd check the documentation and run a short test."

That answer scores higher than a confident wrong one, and often higher than a correct one-word answer, because it shows the method you would use on the job.

## Presenting a past project as an architecture story

Whether in the hiring manager round or a formal presentation, structure a project this way, in about eight minutes:

1. **Context and stakes.** The business problem, who cared, what happened if it failed.
2. **Constraints and ranked drivers.** Deadline, budget, skills, compliance, and the top three quality attributes.
3. **Options.** Two or three you considered, including the boring one.
4. **The decision and its trade-offs.** What you chose and what you knowingly gave up.
5. **What happened.** Outcome with numbers. What went wrong.
6. **What you would do differently.**

Most candidates narrate what was built. Narrate what was decided. If you were not the architect, describe the decisions you influenced and the ones you would have made differently, clearly labelled. Do not disclose confidential details of employers or customers; describe the shape and anonymize the rest.

## Questions to ask them

Ask things that reveal how architecture actually works there:

- How are architectural decisions made and recorded here? Who can overrule one?
- Can you tell me about a recent decision that was contentious and how it was resolved?
- How do architects spend a typical week: design, review, customer time, hands-on work?
- Who do architects report to, and how is their work evaluated?
- What does the relationship between architects and engineering teams look like on a bad day?
- What would success look like for this role after six months?
- What is the thing you most want this hire to fix?

The answers also tell you whether the role has real influence or is a title attached to documentation work.

## Level and pay conversations

This guide does not quote figures, which vary widely by country, sector and employer and go stale quickly. Some general guidance:

- **Research the level first.** "Solution Architect" covers several seniority bands. Ask the recruiter which internal level the role maps to and what distinguishes it from the one above. Level determines the pay band more than negotiation does.
- **Use current market data** from several sources for your location and sector, and treat any single figure sceptically.
- **Let them state a range first if you can,** and if asked for expectations, give a researched range and say it depends on the whole package.
- **Consider total compensation:** base, bonus, equity, on-call or travel expectations, training budget and certification funding.
- **Negotiate once, politely, with reasons,** after an offer exists. Evidence of scope from your interviews is your best argument.

## The final two weeks

- [ ] Confirm the format and interviewers for every stage with the recruiter.
- [ ] Practise four system design problems aloud, timed, with a friend or by recording yourself. Review the recordings for long silences and missing trade-offs.
- [ ] Rehearse a 45-minute clock until the timings are habit.
- [ ] Write out six to eight STAR stories and say each one aloud twice.
- [ ] Prepare one past project as an eight-minute architecture story with one diagram.
- [ ] Review your weakest fundamentals area from this guide, usually networking or security.
- [ ] Read the company's engineering blog, product documentation and recent news; note two things to ask about.
- [ ] For provider or partner roles, review that provider's Well-Architected pillars and main service families.
- [ ] Prepare your questions for them.
- [ ] Test your whiteboard or diagramming tool, camera and microphone the day before.
- [ ] Sleep. Fluent thinking matters more than one more evening of cramming.

## Moving into the role without an interview

Many architects never interview for the title. They start doing the work where they are, and the title follows. If you are an engineer, administrator or consultant today:

- **Write the ADR nobody wrote.** Pick a decision your team is making and document the options and trade-offs. See [decision making](../mindset/decision-making.md).
- **Draw the diagram that does not exist.** A current, accurate context diagram of your system is useful to everyone and makes you the person who understands the whole.
- **Volunteer for the cross-team problem.** Integration issues, migrations and incident reviews are architecture work without the name.
- **Ask to shadow an architect** in discovery sessions and design reviews, then offer to draft sections of their documents.
- **Tell your manager what you want** and ask what evidence would support the move. Then produce that evidence.

Six months of this gives you both an internal case for the role and a set of real stories for external interviews.

## Common mistakes

- **Designing before clarifying.** The most common reason for a failed system design round.
- **Reciting a memorized architecture.** Interviewers change one requirement to see whether you adapt. If you do not, they know.
- **Name-dropping products instead of explaining responsibilities and reasons.**
- **Going silent while thinking.** Narrate, or say "give me thirty seconds to think".
- **Ignoring hints.** When the interviewer asks "are you sure about that?", reconsider aloud.
- **Saying "we" throughout behavioural answers,** leaving the interviewer unable to tell what you did.
- **Bluffing.** Covered above.
- **Pitching in a presales role-play before asking a single question.**
- **Having no questions for them.**

## Check yourself

??? question "You are given 'design a URL shortener' and 45 minutes. What do you do in the first five?"
    State your plan, then clarify: who uses it, expected volume of creations and redirects, whether links expire, custom aliases, analytics, and which quality attribute matters most (probably redirect latency and availability). Propose assumptions where the interviewer has no preference, and write the answers down before drawing anything.

??? question "Your capacity estimate shows ten requests per second. What should you say next?"
    Draw the conclusion: this is small, so a simple design with a single well-chosen database and a cache is appropriate, and you will not add sharding or complex scaling machinery. Then say what number would make you revisit that.

??? question "In a role-play the 'customer' opens with 'so what does your product cost?'. How do you respond?"
    Acknowledge the question and commit to answering it, then ask permission to understand their situation first, because the cost depends on what they need. Ask two or three targeted questions, then give a range or a way of estimating. Dodging the question entirely loses trust; answering it blind loses the deal.

??? question "The interviewer says your design has a single point of failure. You think they are wrong. What do you do?"
    Do not argue first. Ask which component they have in mind and restate the concern. Walk through what happens when that component fails. If they are right, fix it and thank them. If your design does handle it, explain how, and acknowledge any remaining weakness.

??? question "Why is 'what I would do differently' a required part of a project story?"
    Because it shows you evaluate your own decisions honestly, which is the behaviour that makes an architect trustworthy. A project presented as flawless reads as either lack of insight or lack of candour.

??? question "You have no architect title on your CV. What evidence can you bring?"
    Decision records you wrote, diagrams you produced, cross-team problems you led, design reviews you contributed to, a portfolio project with a design document, and stories told in STAR form about decisions and influence. Evidence of the work outweighs the title.

## Practice

Run one complete mock interview this week:

1. Choose a prompt you have not practised (for example: a restaurant reservation system, a notification service for delivery status, or a metrics ingestion platform).
2. Set a 45-minute timer. Ask a colleague to play interviewer, or record yourself and play both sides of the clarification.
3. Follow the timed method exactly.
4. Afterwards, score yourself from 1 to 4 on each of the six scoring dimensions listed earlier.
5. Write down the two weakest and repeat with a different prompt in three days, focusing only on those.

Then write one STAR story for each of the three behavioural themes above, using your own experience.

## Go deeper

- Alex Xu, *System Design Interview*. Worked problems in the standard interview format; use it for practice prompts, not for answers to memorize.
- Martin Kleppmann, *Designing Data-Intensive Applications*. The depth behind most deep-dive questions.
- Gregor Hohpe, *The Software Architect Elevator*. How to talk about architecture at different levels of the organization.
- John Care, *Mastering Technical Sales*. The standard text for presales and customer-facing technical roles.
- Michael Watkins, *The First 90 Days*. Background for the 90-day question.
- [Capstone and readiness check](capstone.md), which doubles as a presentation you can adapt for a panel interview.

# Communication and stakeholders

<p class="ap-meta">Mindset · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Shape the same message for executives, engineers, operations, security and finance.
    - Write and speak conclusion-first, so busy people get the point in the first ten seconds.
    - Draw diagrams that explain rather than decorate, at the right level for the audience.
    - Present a design, and its 30-second, 3-minute and 30-minute versions.
    - Map stakeholders, handle disagreement, say "no" as "yes, if", and say "I don't know" without losing credibility.

## Why this matters

An architecture has no effect until other people understand it, believe it and act on it. A correct design that the steering group does not fund, that the security team blocks, or that the delivery team quietly ignores is worth exactly as much as no design.

Experienced architects estimate that well over half of the job is communication: listening, writing, drawing, presenting, persuading and mediating. It is also the half that technical people are least likely to have been trained in and most likely to consider somehow less real than the technical half. It is not less real. It is where designs succeed or fail, and it is entirely learnable.

## Start with the audience

Before you write or say anything, answer three questions: who is this for, what do they care about, and what do I need them to do afterwards?

| Audience | They care about | They want from you | Avoid |
| --- | --- | --- | --- |
| **Executives and sponsors** | Outcomes, money, risk, time, reputation | A recommendation, the cost, the risk, and what you need from them | Technology names, detail, hedging |
| **Product and business owners** | Features, customers, dates, scope | What they get and when, what changes for users, the trade-offs they must choose between | Internal mechanics |
| **Engineers** | How it works, whether it is sound, what they have to build | Rationale, boundaries, constraints, room to make their own decisions | Hand-waving, mandates without reasons |
| **Operations and support** | Stability, diagnosability, workload, on-call | How it is deployed, monitored, recovered and supported | Assuming "the platform handles it" |
| **Security and compliance** | Data, access, threats, evidence | Data flows, trust boundaries, controls, how you meet each obligation | Arriving late and asking for a signature |
| **Finance and procurement** | Cost now and later, commitments, predictability | Build cost, run cost, assumptions, contract implications | Unexplained ranges, surprises |
| **Vendors and partners** | Scope, responsibilities, interfaces | Clear requirements and boundaries | Ambiguity about who does what |

One design therefore needs several tellings. That is not spin. It is choosing which true things to say first.

## Lead with the conclusion

Technical people are trained to present like a proof: background, analysis, alternatives and finally, at the end, the conclusion. Busy readers stop long before the end. Reverse it. Put the answer first, then the reasons, then the evidence for anyone who wants to check. Consultants call this the pyramid principle; the military calls it "bottom line up front".

!!! example "The same message, two ways"
    **Proof order (what most people write):**

    > "As you know, we've been looking at the reporting database. Over the past few weeks we have analysed query patterns and found that month-end reports cause significant contention. We looked at several approaches including read replicas, a data warehouse, and query optimization. Each has pros and cons. Read replicas are simpler but... [three more paragraphs] ...so on balance we think a read replica is the best option and would need about 1,400 a month."

    **Conclusion first:**

    > "**Recommendation:** add a read replica for reporting. **Cost:** about 1,400 a month and two weeks of work. **Why:** month-end reports currently slow the order system for everyone; this separates the two. **Alternatives considered:** a data warehouse (better long term, four months and five times the cost) and query tuning alone (cheap, but only buys about six months). **Decision needed from you:** approval of the monthly cost by Friday so it is in place before next month-end. Detail below."

The second version can be acted on by someone who reads only the first two lines. Everything else is support.

A test for any message: if the reader stops after the first sentence, do they know what you want?

## Writing

Writing is the highest-leverage communication skill an architect has. A meeting reaches the people in the room once. A clear document reaches everyone, repeatedly, including people who join next year. It also forces you to think: gaps that survive a conversation rarely survive being written down.

Working rules:

- **One document, one purpose.** A decision request, a design description and a status update are three documents.
- **Short sentences, plain words, active voice.** "The gateway rejects requests without a valid token" beats "requests lacking valid tokens will be subject to rejection at the gateway layer."
- **Define every term and acronym on first use.** Your readers include people from other disciplines.
- **Use numbers.** "Significant cost" tells nobody anything; "about 4,000 a month" does.
- **One idea per paragraph,** with the idea in the first sentence.
- **Apply the "so what?" test** to every paragraph. If you cannot say why the reader needs it, cut it.
- **Make the ask explicit.** What decision, from whom, by when.
- **Get a cold reader.** Someone who was not in the discussions will find what is unclear in five minutes.

The standard documents and their templates are in [deliverables and templates](../practice/deliverables.md).

## Diagrams

A diagram is an argument about what matters in a system. A good one lets someone understand in thirty seconds what would take three pages of text. A bad one, the typical wall of forty vendor icons joined by unlabelled lines, communicates only that the system is complicated.

### Choose the level

The C4 model, created by Simon Brown, gives you a small set of zoom levels with a clear audience for each. You will mostly need the first two.

| Level | Shows | Audience |
| --- | --- | --- |
| **1. System context** | Your system as one box, the people who use it, and the other systems it talks to | Everyone, including non-technical stakeholders |
| **2. Container** | The deployable parts inside your system (web app, API, database, queue) and how they communicate | Engineers, operations, security |
| **3. Component** | The major building blocks inside one container | The team building that container |
| **4. Code** | Classes and functions | Rarely worth drawing by hand |

Alongside these you will often want a **deployment diagram** (what runs where: regions, networks, zones) and a **sequence diagram** for any interaction that is hard to follow in a static picture.

A context diagram for the clinic booking system from the [requirements](requirements.md) chapter:

```mermaid
flowchart LR
    P["Patient"] -->|"books and manages appointments"| S["Clinic Booking System"]
    R["Clinic receptionist"] -->|"manages clinic schedule"| S
    S -->|"appointment updates, HL7 FHIR API"| E["Patient Record System"]
    S -->|"reminders"| M["SMS and email provider"]
    S -->|"sign-in via OpenID Connect"| I["Identity provider"]
```

And one level down, the containers:

```mermaid
flowchart TB
    U["Patients and staff"] -->|"HTTPS"| W["Web application"]
    W -->|"HTTPS / JSON"| A["Booking API"]
    A -->|"SQL over TLS"| D[("Booking database")]
    A -->|"publishes booking events"| Q["Message queue"]
    Q --> N["Notification worker"]
    Q --> Y["Record sync worker"]
    N -->|"API"| M["SMS and email provider"]
    Y -->|"FHIR API"| E["Patient Record System"]
    A -->|"writes"| L[("Audit log store")]
```

### Rules for diagrams that work

- **Give it a title** that says what it shows and at what level: "Clinic Booking System: containers".
- **Label every arrow** with what flows and how: a verb, and the protocol where it matters. An unlabelled line means nothing.
- **Include a legend** if you use more than one shape, colour or line style.
- **One idea per diagram.** Do not mix logical structure, network layout and deployment pipeline in one picture.
- **Limit it to about a dozen elements.** If you need more, you need two diagrams.
- **Show boundaries** that matter: trust zones, networks, regions, team ownership.
- **Name things by what they do** first, technology second: "Booking database (PostgreSQL)", not just a vendor icon.
- **Keep direction consistent:** users at the top or left, data stores at the bottom or right.
- **Keep diagrams as code or in a shared tool** next to the design, so they can be updated when the system changes. An out-of-date diagram is worse than none.

### At the whiteboard

Much of your real work happens drawing live while people talk. A method that keeps you from freezing:

1. Start with the users and what they are trying to do, on the left.
2. Draw the happy path of one important request, left to right, narrating as you go.
3. Ask "what have I got wrong?" early. An imperfect drawing invites correction; a polished one discourages it.
4. Add the data: where it lives and which copy is the truth.
5. Then the unhappy paths: point at each arrow and ask what happens when it fails.
6. Mark unknowns with a question mark instead of guessing. The marks become your action list.

## Presenting a design

A structure that works for a 20 to 30 minute design presentation to a mixed audience:

1. **The goal** (1 minute). What outcome this serves, in business terms.
2. **Drivers and constraints** (3 minutes). The ranked quality attributes and the fixed points. This is the frame for everything that follows.
3. **Options considered** (4 minutes). Two or three, with the trade-offs, so the audience can see that the recommendation was a choice.
4. **The recommended design** (8 minutes). Context diagram first, then containers. Walk one request through it.
5. **Trade-offs and risks** (4 minutes). What this design is not good at; what could go wrong; mitigations.
6. **Cost and timeline** (3 minutes). Ranges, with assumptions.
7. **What you need** (2 minutes). The decisions or approvals you are asking for.

Leave at least a third of the slot for questions. Put detail in an appendix so you can pull it up when asked without having marched everyone through it.

**Pre-wire the room.** Never let a decision meeting be the first time a key stakeholder sees your proposal. Talk to the important people individually beforehand: the sponsor, the security lead, the most skeptical senior engineer. Ask for their concerns and address them in the material. By the time the meeting happens, it should confirm a consensus you have already built. This is the single most effective technique in stakeholder management, and beginners almost never do it because it feels like politics. It is not. It is respect for people's need to think before they commit.

### Three lengths of the same message

You will be asked for the short version constantly, often in a corridor. Prepare three.

!!! example "Recommending the clinic booking platform design"
    **30 seconds (the elevator):** "We recommend building the booking service on managed cloud services in-country. It meets the patient data rules, handles the Monday morning rush automatically, and runs at about 15,000 a month. We need approval for a four-month build with a team of six."

    **3 minutes (the corridor or the opening of the meeting):** the 30 seconds, plus: the three drivers (patient data protection, never double-booking, the Monday spike); the two alternatives you rejected and the one-line reason for each; the main risk (integration with the patient record system) and how you will reduce it (a prototype in the first three weeks); and the decision you need.

    **30 minutes:** the full structure above.

If you cannot produce the 30-second version, you are not yet clear about what you are recommending.

### Speaking to executives

- Lead with the ask and the recommendation.
- Speak in money, risk, time and customers.
- Offer options with a recommendation, not a single take-it-or-leave-it answer and not an open question.
- Three slides are better than thirty. Be ready to go deeper on any point if asked.
- Expect to be interrupted in the first minute. That is engagement, not rudeness. Answer the question asked, briefly, then offer to continue.
- State uncertainty plainly: "The estimate is 300,000 to 380,000. The range comes from the integration work, which we will know more about in three weeks."

## Stakeholders

A stakeholder is anyone who can affect your design or is affected by it. Forgetting one is a classic cause of late surprises, such as the operations team that learns about a new platform the week before go-live.

**Map them early.** List everyone, then place each on two axes: how much power they have over the outcome, and how much interest they have in it.

| | Low interest | High interest |
| --- | --- | --- |
| **High power** | Keep satisfied: brief, periodic, no surprises (for example the finance director) | Manage closely: involve in shaping the solution (sponsor, head of security, lead engineer) |
| **Low power** | Monitor: keep informed in general updates | Keep informed and listen: often your best source of ground truth (support staff, end users) |

For each person in the high-power row, know three things: what they want, what they fear, and what they need from you to say yes.

**Be clear who decides.** For each significant decision, name who is responsible for the work, the single person accountable for the decision, who must be consulted beforehand and who is informed afterwards. This is the RACI model. The most important letter is A, and there should be exactly one.

**No surprises.** Bad news travels to the affected stakeholders from you, early, with what you propose to do about it. People forgive problems. They do not forgive finding out last.

**Build relationships before you need them.** Twenty minutes with the security lead in week one, asking how they like to be involved, is worth more than any amount of persuasion in week ten.

## Disagreement

Disagreement about a design is healthy and is information. What matters is how you handle it.

1. **Understand before you respond.** Restate their position until they say "yes, exactly". Often the disagreement shrinks or moves at this step.
2. **Find the shared goal.** You both want the system to succeed. Say so.
3. **Locate the real difference.** It is usually about which driver matters more, or about a factual assumption, not about the technology.
4. **Bring evidence or propose an experiment.** "Could we settle this with a two-day spike?"
5. **If it cannot be resolved, escalate together and fairly.** Write both positions in a way each side agrees is accurate, and take it to the decision owner jointly.
6. **Once decided, commit,** whichever way it went.

### Worked example: a senior engineer objects in a design review

The design for the clinic booking system sends appointment updates to the patient record system through a queue. In the review, a respected senior engineer pushes back.

<div class="ap-dialogue" markdown>

**Engineer:** This queue-based design is over-engineered. We should just call the patient record system directly. It's one API call.

**You:** Let me check I've understood. Your concern is that the queue and the worker add moving parts we then have to run and debug, for what is functionally a single call. Is that it?

**Engineer:** Yes. And every asynchronous thing we've built here has been a nightmare to troubleshoot.

**You:** That's fair, and I've seen the same. I'm with you on wanting fewer moving parts. Here is what I'm worried about with the direct call: the record system has had four outages this year, the longest about three hours. With a direct call, patients can't book while it is down. Is there a way to get what you want without that?

**Engineer:** We could retry in the background if the call fails.

**You:** We could. That's a queue we've written ourselves, though, and we'd own the retry and ordering logic. What if we keep the managed queue but I take your point about troubleshooting seriously: one worker, a dead-letter queue with an alert, and a correlation ID on every message so we can trace a booking end to end? Would that deal with the debugging problem?

**Engineer:** If the tracing is really there from day one, not "later". I've heard "later" before.

**You:** Agreed. I'll make it an acceptance criterion in the design, and I'd like you to review that section.

</div>

What happened: you restated their concern accurately, agreed with the legitimate part, introduced a fact (the outage history) rather than an opinion, invited them to solve the problem with you, adjusted the design to address the real objection, and gave them ownership of the part they care about. The design is better and you have an ally.

## Useful scripts

**Saying no as "yes, if".** A flat no ends the conversation and casts you as the obstacle. State what it would take.

| Request | Instead of "no" |
| --- | --- |
| "Can we go live a month earlier?" | "Yes, if we defer the reseller API and the reporting module to a second release. Here is what that would look like." |
| "Can we skip the load test?" | "We can, if we accept the risk of finding the limit on the first Monday in front of patients. I'd recommend a reduced one-day test instead; here is what it would cover." |
| "Can it be 99.99 percent available?" | "Yes. It roughly doubles the infrastructure cost and adds about six weeks. Here are three levels and what each costs." |

**Saying "I don't know".**

- "I don't know. I'll find out and come back to you by tomorrow afternoon."
- "I haven't worked with that service in depth. Here is what I'd want to check before giving you an answer."
- "My instinct is X, but I'd be guessing. Let me verify."

Each one names a next step. That is what makes "I don't know" a professional answer. Bluffing, by contrast, is discovered sooner or later, and costs you the trust that everything else depends on.

**Being wrong in public.**

- "I was wrong about that. Thank you for catching it. Here is how it changes the design."

Say it quickly and without drama. People who correct themselves cleanly are trusted more afterwards, not less.

**Buying thinking time.**

- "That's a good question and I'd like to give you a considered answer. Can I come back to it at the end?"

## Running a meeting

Architects call and facilitate a lot of meetings. Make them worth attending.

- State the purpose and the desired outcome in the invitation: a decision, a list, a shared understanding.
- Send reading material beforehand and assume it has been skimmed at best.
- Start by restating the purpose. Timebox each topic.
- Draw out the quiet people: "Priya, you run this in production. What are we missing?"
- Park tangents visibly and return to them at the end.
- Finish five minutes early with a summary: decisions made, actions with owners and dates, open questions.
- Send that summary in writing the same day. If it is not written down, it was not decided.

## Common mistakes

- **One message for all audiences,** usually the engineering version.
- **Burying the recommendation** at the end of the document or the last slide.
- **Diagrams without labels, legends or a clear level.**
- **Surprising stakeholders in the meeting.** Pre-wire.
- **Hiding the downsides.** Someone will find them, and then they will wonder what else you left out.
- **Winning the argument and losing the person.** You need them next month.
- **Jargon as a shield.** If you cannot explain it plainly, examine whether you understand it.
- **Talking when you should be listening.** In discovery and in conflict, listen more than you speak.
- **Not following up in writing.** Memory is unreliable and selective.

## Check yourself

??? question "You have five minutes with the CFO to get a 200,000 platform investment approved. How do you structure it?"
    Conclusion first. One sentence on what you recommend and the amount. One on what the business gets (risk removed, cost avoided, revenue enabled) in figures. One on what happens if nothing is done. The alternatives you rejected in a sentence. The ask: the specific approval and the date. Then stop and take questions. Have the cost breakdown and assumptions ready as backup, not as the presentation.

??? question "What is wrong with a diagram showing 35 cloud service icons connected by unlabelled lines?"
    It has no stated level or audience, too many elements to take in, and lines that carry no meaning: the reader cannot tell what flows, in which direction, or by what protocol. It shows that the system is complex without explaining it. Split it into a context diagram and one or two container or deployment diagrams, label every arrow, and name elements by function.

??? question "Why should you meet key stakeholders individually before a decision meeting?"
    People rarely change position in public, and they need time to think. Individual conversations surface objections while you can still address them, let you adjust the proposal, and mean nobody is surprised in the room. The meeting then confirms an agreement rather than starting a negotiation.

??? question "A product manager asks whether a feature can be added before launch. Adding it would compromise the load test. What do you say?"
    Offer a "yes, if" with the trade-off visible: "We can add it if we move the launch by a week, or if we drop feature X to make room. If we add it without either, we skip load testing and risk finding our limits in front of customers on day one. Which matters most?" You are not refusing; you are making the trade-off theirs to choose with full information.

??? question "In a review someone asks about a failure mode you have not considered. What is a good response?"
    Acknowledge it directly: "I hadn't considered that. Let me think about it for a moment." If you can reason it through there, do so aloud. If not: "I don't have a good answer yet. I'll work through it and update the design by Thursday. Would you look at it then?" Then thank them. A review that finds a gap has done its job.

??? question "What does the 'A' in RACI stand for and why does it matter most?"
    Accountable: the one person who owns the decision and its outcome. It matters most because decisions without a single accountable owner are either never made or are made by whoever is loudest, and nobody is answerable for the result. There should be exactly one A per decision.

## Practice

Take a design or proposal you are involved with now.

1. Write the 30-second version. Read it aloud and time it.
2. Write a conclusion-first summary of no more than 150 words for an executive, ending with a specific ask.
3. Draw a C4 context diagram and a container diagram. Give them to someone outside the team and ask them to explain the system back to you. Fix whatever they got wrong.
4. Build a stakeholder map. For the two most powerful stakeholders, write what they want, what they fear and what they need from you.
5. Identify the person most likely to object, and have a conversation with them this week, before any formal review.

## Go deeper

- Barbara Minto, *The Pyramid Principle*. The source of conclusion-first structure.
- Simon Brown, *The C4 Model for Visualising Software Architecture*. The standard reference for architecture diagrams.
- Gregor Hohpe, *The Software Architect Elevator*. Especially the chapters on communicating with executives and on diagrams.
- Kerry Patterson and others, *Crucial Conversations*. Practical technique for high-stakes disagreement.
- Roger Fisher and William Ury, *Getting to Yes*. Interests versus positions, which underlies the disagreement method above.
- William Zinsser, *On Writing Well*. On clear, plain non-fiction prose.
- Jacqui Read, *Communication Patterns: A Guide for Developers and Architects*. Patterns and anti-patterns for diagrams, writing and remote collaboration.

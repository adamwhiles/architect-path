# Asking the right questions

<p class="ap-meta">Mindset · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Turn a vague request ("move it to the cloud and make it scalable") into a problem you can design for.
    - Choose the right kind of question for what you need to learn, and phrase it so people answer honestly.
    - Convert adjectives such as *fast*, *secure* and *real-time* into numbers.
    - Run a discovery session from preparation to written follow-up.
    - Keep moving when answers are missing, by recording assumptions instead of guessing silently.

## Why this matters

The quality of a design cannot exceed the quality of your understanding of the problem. Most architecture failures are not technical. They are a correct solution to the wrong problem, built because nobody asked what the request was really for.

There is a belief that senior people ask fewer questions because they already know. The opposite is true. Watch an experienced architect in a first meeting: they speak perhaps a fifth of the time, and most of that is questions. They have learned that the first description of a problem is almost never the problem, that the person asking usually arrives with a solution rather than a need, and that the constraint which will sink the project is the one nobody thought to mention.

This matters for confidence too. If you believe your value is in having answers, every meeting is an exam you might fail. If you understand that your value in the early stages is in **asking what nobody else asked**, you can walk into a room where you know the least about the business and still be the most useful person in it.

## What you are trying to find out

Every discovery, whatever the size, is a search for five things. Keep them in your head as a checklist.

| You need to know | The underlying question | Why |
| --- | --- | --- |
| **Outcome** | Why are we doing this? What changes for the business if it works? | It tells you what "good" means and what can be traded away |
| **Scope** | What is in, what is out, who uses it, what does it touch? | It tells you how big the problem is and where the edges are |
| **Qualities** | How fast, how available, how secure, how much load, how much growth? | These drive the architecture far more than features do |
| **Constraints** | What is fixed: date, budget, skills, technology, regulation, contracts? | They eliminate options before you waste time on them |
| **Context** | What exists today, what has been tried, who cares, who decides? | It tells you what will actually get approved and adopted |

If you leave a discovery without something written under each of those five headings, you are not ready to design.

## Kinds of question

Different questions do different jobs. Most people overuse closed technical questions and underuse everything else.

| Type | What it does | Example |
| --- | --- | --- |
| **Open** | Gets people talking; surfaces what you did not know to ask | "Walk me through what happens when an order comes in." |
| **Why-now** | Finds the trigger and the real urgency | "What has prompted this now, rather than a year ago?" |
| **Outcome** | Moves from a requested solution to the need behind it | "If we built exactly that, what would it give you?" |
| **Quantifying** | Turns an adjective into a number | "When you say fast, what response time would users notice as slow?" |
| **Extreme** | Finds the peaks and edge cases that break designs | "What does your busiest hour of the year look like?" |
| **Negative** | Finds the hard invariants | "What must never happen, even if everything else fails?" |
| **Priority-forcing** | Produces a ranking when everything is 'essential' | "If the deadline and the feature list collide, which gives?" |
| **Story** | Gets facts instead of opinions | "Tell me about the last time it went down." |
| **Hypothetical** | Tests a boundary without committing to it | "If reports were fifteen minutes behind live, who would notice?" |
| **Who-else** | Finds hidden stakeholders and dependencies | "Who would be unhappy if we changed this without telling them?" |
| **Playback** | Confirms understanding and invites correction | "Let me say back what I have heard and you tell me where I am wrong." |
| **Closing** | Catches what your questions missed | "What haven't I asked that I should have?" |

## Techniques that do most of the work

### From solution back to need

People bring solutions: "we need Kubernetes", "we need a data lake", "we need an app". Do not argue with the solution and do not accept it. Ask what it is for.

- "What would that give you that you don't have today?"
- "What problem were you looking at when that came up?"
- "How would we know, six months after go-live, that it had worked?"

Two or three of these in a row usually reaches the real need. Stop when you hear something a business person would care about: revenue, cost, risk, time, customers, regulation.

### Turn adjectives into numbers

An adjective is not a requirement. Each of these words should trigger a follow-up.

| They say | You ask |
| --- | --- |
| "Fast" | For which action? What is it today? What would users call slow? Is that for most requests or the worst case? |
| "Scalable" | From how many to how many, of what, by when? Is growth steady or in spikes? |
| "Highly available" | What does an hour of downtime cost? Is that the same at 3 a.m. Sunday as 10 a.m. Monday? Are planned maintenance windows acceptable? |
| "Secure" | What data is involved? Who must not see it? Which regulations or customer contracts apply? What happened in the last audit? |
| "Real-time" | Is that milliseconds, seconds or minutes? What decision gets made with the data, and how quickly? |
| "A lot of users" | How many registered, how many active on a normal day, how many at the same moment at peak? |
| "Big data" | How many records, how many gigabytes, growing how fast, kept for how long? |
| "Easy to maintain" | Who will maintain it? What do they know today? How often will it change? |
| "Cheap" | Compared with what? Is there a figure? Is that build cost, run cost or both? |
| "Soon" | Is there a date? What happens if we miss it? Who set it? |

A range is a perfectly good answer. "Somewhere between two and five thousand concurrent users" is something you can design for. "Lots" is not.

### Ask for stories, not opinions

"Is the system reliable?" gets you "mostly". "Tell me about the last three incidents" gets you facts: what failed, how long it took to notice, who fixed it, what it cost. People are poor at estimating and good at remembering specific events. Wherever you would ask for a judgment, ask for the most recent example instead.

### Ask about the past

Two questions that save months:

- "Has this been attempted before? What happened?" There is very often a failed previous project, and the reasons it failed are still present.
- "Why is it the way it is today?" The odd thing you are about to design away is frequently holding something up.

### Ask the naive question

When everyone in the room nods at an acronym or a piece of received wisdom, ask what it means. You are rarely the only person who does not know, and sometimes nobody does. Phrase it without apology:

- "I want to make sure I have this exactly right. When we say *settlement*, what happens step by step?"
- "I'm new to this domain, which is useful: explain it to me as you would to a new starter."

### Play it back

At the end of each topic, summarize in your own words: "So orders arrive from three channels, the warehouse system is the source of truth for stock, and the overnight batch is the only time finance data is updated. Is that right?" People correct summaries far more readily than they volunteer details. Playback is also the best listening discipline there is, because you cannot summarize what you did not hear.

### Be comfortable with silence

After you ask a hard question, stop talking. The pause feels long to you and normal to them. The most valuable answers often come after a few seconds of thought, and filling the silence with a second question or a suggested answer lets people off the hook.

## Who to ask what

The same question lands differently with different people. Plan who you need and what only they can tell you.

| Person | They know | Ask them about |
| --- | --- | --- |
| Executive sponsor | Why it matters, what success means, money and dates | Outcome, priority, budget envelope, what they fear |
| Product or business owner | What users do and need | Processes, volumes, peaks, what is in and out of scope |
| End users or support staff | What actually happens, as opposed to the process diagram | Workarounds, pain points, a normal day and the worst day |
| Developers | How it really works, where the bodies are buried | Dependencies, fragile parts, deployment, what they would change |
| Operations | How it behaves in production | Incidents, monitoring, backups, maintenance, on-call |
| Security and compliance | What is mandatory | Data classification, regulations, standards, the approval process |
| Finance or procurement | Commercial constraints | Existing contracts and commitments, licence terms, how cost is allocated |

Ask the same important question of more than one group. When the sponsor says availability is critical and operations tells you the system is switched off for four hours every Sunday without complaint, you have learned something neither would have told you alone.

## Worked example 1: "Move it to the cloud and make it scalable"

!!! example "Scenario (fictional company, illustrative figures)"
    Harbour Events sells tickets online for about forty venues. You are brought in as the solution architect. The brief, in full, is one line in an email from the Head of IT: *"We need to move our ticketing platform to the cloud and make it scalable."*

A weak response is to go away and design an autoscaling web tier in the cloud. Here is the first conversation instead, with a note after each exchange on what the question was doing.

<div class="ap-dialogue" markdown>

**You:** Before we get into the platform itself, help me understand what has prompted this now.

**Head of IT:** The on-sale for a big tour in March. The site was down for forty minutes. The promoter called our CEO directly.

</div>

*Why-now question.* The trigger is an incident, and the audience is the CEO. The real goal is "never have that morning again", which is not the same thing as "be in the cloud".

<div class="ap-dialogue" markdown>

**You:** Walk me through that morning as it happened.

**Head of IT:** Tickets went on sale at nine. On a normal morning we have a couple of hundred people on the site. That day about thirty thousand arrived in the first few minutes. The database server hit 100 percent CPU, the web servers started timing out, and the callbacks from the payment provider failed. We had customers who were charged and never got tickets. Support spent two weeks sorting that out.

</div>

*Story question.* Four facts in one answer: the load is a spike of roughly 150 times normal; the bottleneck was the database, not the web tier; there is a payment integrity problem that is worse than the downtime; and the cost included two weeks of support effort. An autoscaling web tier would not have fixed any of the first three.

<div class="ap-dialogue" markdown>

**You:** How often do you have an on-sale of that size?

**Head of IT:** Six to eight a year. We always know weeks in advance.

</div>

*Extreme and frequency.* The peaks are rare and predictable. That opens options a continuously busy site would not have: scaling up on a schedule, a queue in front of the site, rehearsals before each event. For the other 350 days the platform is small.

<div class="ap-dialogue" markdown>

**You:** When you say scalable, what would success look like at the next one?

**Head of IT:** The site stays up and people can buy tickets.

**You:** If thirty thousand people arrive for five thousand tickets, twenty-five thousand of them cannot buy, whatever we build. What would a good experience be for them?

**Head of IT:** ...That's fair. I suppose they should know where they stand. A fair queue. And nobody gets charged for a ticket they didn't get.

</div>

*Quantifying, then a hypothetical.* The requirement has changed shape. It is not "serve everyone instantly", which would be enormously expensive and pointless. It is "admit people fairly at a rate the system can handle, and tell the rest clearly". That points to a virtual waiting room, a well-understood pattern, rather than raw capacity.

<div class="ap-dialogue" markdown>

**You:** What must never happen, even on the worst day?

**Head of IT:** Selling the same seat twice. And taking money without issuing a ticket.

</div>

*Negative question.* These are the hard invariants. Seat allocation needs strong consistency, and the payment flow needs to be idempotent and reconcilable. They will constrain the data design more than anything else said today.

<div class="ap-dialogue" markdown>

**You:** What dates are we working toward?

**Head of IT:** The next major on-sale is 12 September. And our hosting contract renews in January; we have to give notice by the end of October.

</div>

*Constraint question.* Two deadlines, and they are different problems. September is five months away, which is tight for a full migration of a revenue-critical system by a team that has not done one. That suggests splitting the work: protect the September on-sale first, migrate afterwards.

<div class="ap-dialogue" markdown>

**You:** Tell me about the people who would build and run this.

**Head of IT:** Four developers and one systems administrator. It's .NET and SQL Server. An agency did the original build and we still use them occasionally. Nobody has cloud experience beyond the office suite.

</div>

*Context question.* Skills are a constraint. This favours managed services over anything the one administrator would have to operate, a provider and toolchain close to what the team knows, and a budget line for training or a partner.

<div class="ap-dialogue" markdown>

**You:** What does the platform cost to run today, and is there a figure in mind for this work?

**Head of IT:** About nine thousand a month in hosting. The CFO has approved two hundred and fifty thousand for the project, on the understanding that running costs do not go up much.

</div>

*The money question.* Many architects avoid it. Ask it every time. You now know the project envelope and that the run cost has an anchor of around nine thousand a month, which rules out sizing permanently for peak.

<div class="ap-dialogue" markdown>

**You:** What else is connected to this platform that we haven't talked about?

**Head of IT:** The scanners at the venue doors sync from it. Finance takes a nightly export. And two resellers use a partner API.

**You:** Who else should I speak to before I draw anything?

**Head of IT:** The box office manager, the lead developer at the agency, and someone from finance.

</div>

*Who-else and closing questions.* Three integrations that were not in the brief and would have surfaced during cutover, at the worst possible moment.

<div class="ap-dialogue" markdown>

**You:** Let me play this back. The goal is that major on-sales, six to eight a year, go smoothly: the site stays responsive, people are queued fairly, no seat is sold twice and nobody is charged without a ticket. September 12 is the first test. Separately, you want to be out of the current hosting by January if the numbers work. You have a team of five with .NET and SQL Server skills, 250,000 for the project, and run costs should stay near today's nine thousand a month. Door scanners, the finance export and the reseller API all need to keep working. What have I got wrong or missed?

**Head of IT:** That's it. Honestly, that's clearer than what I wrote.

</div>

### What changed

| | From the one-line brief | After forty minutes of questions |
| --- | --- | --- |
| Goal | Be in the cloud | Survive on-sales without downtime, unfairness or payment errors |
| Load | "Scalable" | Normal about 200 concurrent; peaks of about 30,000, six to eight times a year, known in advance |
| Bottleneck | Unknown | Database CPU; payment callback handling |
| Hard rules | None stated | No double-selling; no charge without a ticket |
| Deadlines | None stated | 12 September on-sale; hosting notice by end of October |
| Constraints | None stated | Five-person .NET team, no cloud skills; 250,000; run cost near 9,000 a month |
| Dependencies | None stated | Door scanners, finance export, reseller API |

And the shape of the solution changed with it. Instead of one large migration, a two-phase plan: before September, put a waiting room and a content delivery network in front of the existing platform and fix the payment flow so it is idempotent and reconcilable; then migrate to managed services by January with capacity scheduled up for known on-sales. That plan was not available from the brief. It came entirely from the answers.

## Worked example 2: "We need a real-time dashboard"

A shorter one, with an internal stakeholder. The Sales Director asks the data team for a real-time sales dashboard. The data engineer has started evaluating streaming platforms.

<div class="ap-dialogue" markdown>

**You:** What decision would you make with this dashboard that you can't make today?

**Sales Director:** During a promotion I want to see whether it's working, so we can adjust the discount or push more advertising.

**You:** How quickly could you act on what you saw? If the numbers told you at 10:05 that the promotion was underperforming, when would the change go live?

**Sales Director:** Marketing would need to agree it and update the campaign. An hour, maybe two.

**You:** So if the dashboard were fifteen minutes behind, would that change what you did?

**Sales Director:** No. Today I get yesterday's numbers tomorrow morning. Fifteen minutes would be transformative.

</div>

"Real-time" meant "much faster than a day". A fifteen-minute refresh from the existing database into the existing reporting tool takes a week or two of work. A streaming platform would have taken months and needed someone to run it. Three questions removed most of the project, and the Sales Director gets the dashboard sooner.

The general move: **ask what decision the information drives and how fast that decision can actually be executed.** The useful latency of data is set by the speed of the slowest human or process that acts on it.

## Worked example 3: questions for a system you are inheriting

When the subject is an existing system rather than a new requirement, you are interviewing engineers and operators. These questions reliably surface what the documentation does not.

1. "If you drew this system on a whiteboard for a new starter, what would you draw?" Then compare with the official diagram.
2. "What breaks most often? What do you do when it does?"
3. "Which part are people afraid to change, and why?"
4. "What happens during a deployment? How long does it take, and how do you roll back?"
5. "What is not in source control?" Configuration, scripts on a server, scheduled jobs, firewall rules.
6. "What does this depend on that it would not survive without? What depends on it?"
7. "Where does the data come from, where does it go, and which copy is the truth?"
8. "What runs on a schedule? What happens if a job is missed or runs twice?"
9. "What happens at month-end, year-end or your peak season that doesn't happen on a normal day?"
10. "If you had three months and no feature work, what would you fix first?"

Question 10 is the most valuable. The team already knows what is wrong. Your job is often to give their knowledge a structure and an audience.

## Running a discovery session

**Before.**

- Read everything available first: the brief, existing documents, the public website, last year's incident reports. Never spend a stakeholder's time on a question you could have answered yourself.
- Write down your hypotheses: what you think the problem is, and what you would expect the answers to be. You will listen better for surprises.
- Prepare a question list grouped under the five headings (outcome, scope, qualities, constraints, context), and mark the five you must get answered even if the meeting is cut short. The [discovery question bank](../reference/question-bank.md) is a starting point.
- Check who is attending and what each person alone can tell you.

**During.**

- Open with the purpose and the plan: "I'd like to understand the problem before I propose anything. I have about forty minutes of questions and I'll summarize at the end."
- Start broad and narrow down. Open questions first, numbers later.
- Take notes in their words, especially the phrases they repeat. Those are the real priorities.
- Do not design in the meeting. When someone asks "so what would you recommend?", say: "I have some early thoughts, but I'd rather check them against what I've heard and come back with options than guess now." Premature answers close down discovery, and people remember them as commitments.
- Keep a visible parking lot for topics that matter but would derail the session.
- Finish with a playback and the closing question.

**After.**

Within a day, send a short written summary. It is the single habit that most distinguishes a professional.

```markdown
Subject: Discovery summary - <topic> - <date>

What we are trying to achieve
- (the outcome, in the stakeholder's words)

What I heard
- (key facts and numbers, grouped: scope, qualities, constraints, context)

Assumptions I am making until told otherwise
- A1: ... (owner to confirm: name, by: date)

Open questions
- Q1: ... (who can answer)

Next steps
- (what you will do and by when; what you need from them)

Please correct anything I have misunderstood.
```

## When you cannot get an answer

Sometimes nobody knows, or the person who knows is unavailable, or the answer does not exist yet. Do not stall and do not guess silently. Write the assumption down, make it visible, and give it an owner.

| ID | Assumption | If wrong, the impact is | Owner | Validate by |
| --- | --- | --- | --- | --- |
| A1 | Peak concurrent users will not exceed 30,000 in the first year | Waiting room and database sizing need revisiting | Head of IT | 30 June |
| A2 | The reseller API is used by two partners only, with under 10 requests per second | API gateway tier and rate limits change | Agency lead developer | 15 June |
| A3 | Card data never touches our servers (hosted payment page) | Compliance scope expands significantly | Finance | 15 June |

An explicit assumption is a question that has been asked in writing. If it later proves wrong, the conversation is "assumption A3 did not hold, here is the impact", not "the architect got it wrong".

## Common mistakes

- **Leading questions.** "You'll want this to be highly available, won't you?" gets a yes and tells you nothing. Ask what downtime costs.
- **Interrogating.** Twenty closed questions in a row feels like an audit. Mix open questions and react to the answers like a person.
- **Accepting the first answer.** The first answer is the rehearsed one. The useful material is one or two follow-ups deeper.
- **Asking only technical people,** or only business people. Each has half the picture.
- **Not asking about money,** then presenting a design that costs three times what anyone had in mind.
- **Solving in the meeting.** The moment you propose a solution, discovery stops and negotiation begins.
- **Asking what you could have read.** It signals you did not prepare and wastes your best opportunity.
- **Not writing it down.** Unwritten discovery evaporates within a week, and you will be the one who is remembered as having misunderstood.
- **Treating "I don't know" as failure,** yours or theirs. An honest "we don't know our peak load" is a finding: it becomes an assumption to validate or a measurement to set up.

## Check yourself

??? question "A stakeholder says: 'We need a mobile app.' What do you ask first, and why?"
    Something that moves from the solution to the need, such as "What would the app let people do that they can't do today?" or "What prompted this?" You may discover the need is field staff capturing data offline (which does need an app), or customers checking an order status (which a responsive web page and a text message would satisfy far more cheaply). You cannot evaluate the solution until you know the problem.

??? question "You are told the system must be 'highly available'. Which three follow-up questions get you to something you can design for?"
    What does an hour of downtime cost, and does that vary by time of day or season? How long can it be down before the damage becomes serious (which leads to a recovery time objective)? Are planned maintenance windows acceptable? A fourth, if you have time: how available is it today, and is that a problem?

??? question "Why is 'tell me about the last time it failed' better than 'is it reliable?'"
    The first asks for a specific event, which people recall accurately and in detail: what broke, how it was detected, how long it took, what it cost. The second asks for a judgment, which gets a vague and socially comfortable answer. Stories give you facts and reveal failure modes; opinions give you adjectives.

??? question "In the Harbour Events example, which single answer changed the solution the most?"
    Arguably the answer to "what would a good experience be for the 25,000 who can't buy?", because it turned the requirement from unlimited capacity into fair admission at a controlled rate. A close second is the account of the incident, which showed the bottleneck was the database and that payment integrity was the more damaging failure. Either answer is defensible; the point is that neither fact was in the brief.

??? question "Halfway through discovery a senior stakeholder asks, 'So what are you going to recommend?' What do you say?"
    Decline to commit, without seeming evasive, and give a time: "I have some early ideas, and I'd be guessing if I gave them now. I want to test them against what I've heard today and from the two other people I'm meeting. I'll come back on Thursday with two or three options and a recommendation." Then keep that promise.

??? question "Nobody can tell you the expected data volume. What do you do?"
    Estimate it yourself from something that is known (customers, transactions per customer, record size), state the estimate and the reasoning as an explicit assumption with an owner and a date to validate it, and design so that the answer being wrong by a factor of a few does not invalidate the architecture. Then note what you would measure in production to replace the assumption with a fact.

## Practice

Take a request that is currently on your desk or your team's backlog, the vaguer the better.

1. Write down the request exactly as it was given to you.
2. Under the five headings (outcome, scope, qualities, constraints, context), write what you actually know. Mark each item as *fact*, *assumption* or *unknown*.
3. Write ten questions that would convert the most important unknowns and assumptions into facts. Use at least six different question types from the table above. Next to each, write who can answer it.
4. Ask them. Then write the one-page discovery summary using the template above and send it.

Notice how many of your "facts" in step 2 were assumptions. That number goes down with practice, but it never reaches zero.

## Go deeper

- The [discovery question bank](../reference/question-bank.md) in this guide: questions by topic, ready to adapt.
- Gerald Weinberg and Donald Gause, *Exploring Requirements: Quality Before Design*. The classic on finding out what people actually need.
- Chris Voss, *Never Split the Difference*. Written about negotiation, but the material on calibrated "what" and "how" questions and on labelling transfers directly to discovery.
- Rob Fitzpatrick, *The Mom Test*. Short and practical on asking about past behaviour rather than opinions.
- Edgar Schein, *Humble Inquiry*. On asking instead of telling, especially when you are the supposed expert.
- Neil Rackham, *SPIN Selling*. The situation, problem, implication, need-payoff sequence is useful for presales architects in particular.

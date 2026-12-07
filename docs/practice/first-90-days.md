# Your first 90 days

<p class="ap-meta">Practice · About 45 minutes</p>

!!! abstract "What you will be able to do"
    - Follow a concrete 30-60-90 plan: learn, then contribute, then lead.
    - Map stakeholders and run a listening tour that produces usable findings.
    - Build trust with engineers, security, product and executives, each of whom wants something different from you.
    - Handle the awkward situations: an inherited design you disagree with, your first design review, the moments imposter syndrome hits.
    - Adapt the plan if you are a consulting or presales architect starting with a new customer.

## Why this matters

The first three months set how people will treat your recommendations for the next three years. Architects have little formal authority. What they have is trust, and trust is built or lost early.

Two failure patterns are common. The first is arriving with answers: proposing a new platform in week two, before understanding why things are the way they are. The second is disappearing into reading and diagrams and producing nothing anyone notices until month four. The plan below avoids both. It front-loads learning, produces something small and visible in the second month, and has you leading a real design by the third.

It also helps with the feeling that you should already know everything. You should not. In the first month your job is to not know things, systematically.

## The plan at a glance

| | Days 1 to 30: Learn | Days 31 to 60: Contribute | Days 61 to 90: Lead |
| --- | --- | --- | --- |
| **Aim** | Understand people, systems and how decisions really get made | Solve one contained problem visibly and well | Own a design end to end and establish lasting habits |
| **Main activities** | Listening tour; read ADRs, incident reviews, roadmaps; draw the landscape | Pick a contained problem; write your first ADR; start a shared diagram set; fix one visible pain | Lead a design from discovery to approval; start a lightweight review habit; publish principles or a tech radar |
| **Deliverables** | Stakeholder map; system landscape diagram; findings summary shared with your manager | One ADR accepted; context and container diagrams for one system; one pain point fixed | One approved design document; a working review rhythm; a one-page set of principles |
| **What to avoid** | Proposing changes; criticizing past decisions | Taking on something that needs six teams | Introducing heavyweight governance |
| **Sign you are on track** | People start telling you things unprompted | An engineer asks your opinion before deciding something | A team brings you a design early, by choice |

## Days 1 to 30: learn

### Map the people

Before the systems, understand who you will depend on. Build a stakeholder map in your first two weeks and keep it private.

| Name and role | What they care about | What they need from architecture | Influence on decisions | Current view of architecture | How often to talk |
| --- | --- | --- | --- | --- | --- |
| Head of engineering | Delivery predictability | Fewer late surprises | High | Sceptical after a slow review process last year | Fortnightly |
| Security lead | Audit findings, incident risk | Early involvement in designs | High (can veto) | Neutral | Fortnightly |
| Product director | Roadmap dates | Honest feasibility and cost early | High | Positive | Monthly |
| Lead engineer, payments team | Not being slowed down | Practical help, not standards | Medium, but widely respected | Wary | Weekly, informally |
| Operations manager | On-call load | Designs that are operable | Medium | Positive | Fortnightly |

The examples are illustrative. Yours will include finance, a platform team, data, perhaps a vendor. Pay particular attention to people with informal influence: the engineer everyone asks before believing anything.

### Run a listening tour

Book 30 to 45 minutes with 12 to 20 people across engineering, operations, security, product and the business. Tell them you are new and want to understand before forming opinions. Ask the same core questions of everyone so you can compare answers.

1. What does your team do, and what are you proud of?
2. What slows you down most?
3. If you could change one thing about our systems, what would it be?
4. Which system worries you most, and why?
5. Tell me about the last incident that affected you. What happened afterwards?
6. How do technical decisions get made here in practice? Who has to agree?
7. What has architecture done here in the past that helped? That got in the way?
8. What should I definitely not change?
9. What would you want from me in the first six months?
10. Who else should I talk to?

Listen more than you speak, take notes, and do not propose solutions in the meeting. At the end, say back the two or three things you heard. Question 8 is the most valuable and the one new arrivals never ask. The technique is covered in [asking the right questions](../mindset/asking-questions.md).

### Read the record

- **Existing ADRs and design documents.** If there are none, that is a finding.
- **Incident reviews for the last 12 months.** Nothing shows where a system is fragile, and how the organization responds to failure, as quickly.
- **The roadmap and the budget.** What is the business about to ask for?
- **Cloud bills and cost reports.** Where does the money go? Is anyone watching?
- **Audit and penetration test findings.** What is already known and unfixed?
- **The backlog of technical debt,** if one is written down.
- **Architecture as built.** Read infrastructure code and pipeline definitions for one or two key systems. Diagrams lie; deployed configuration does not.

### Draw the landscape

Produce a single-page landscape diagram: the main systems, who uses them, how they connect, where the data lives, what is on-premises and what is in which cloud. Draw it yourself from interviews and reading, then show it to engineers and ask them to correct it. Being corrected is the point: every correction is knowledge you did not have, and people warm to someone who asks to be put right. Diagram conventions are in [communication and stakeholders](../mindset/communication.md).

### Share what you found

At day 30, give your manager a two-page summary: what you heard (themes, not names), the landscape diagram, the three risks that concern you most, and what you propose to work on next. Present these as observations and questions, not verdicts. "Four teams told me releases wait on a manual security review" is an observation. "The security process is broken" is a verdict that will reach the security lead by lunchtime.

## Days 31 to 60: contribute

### Pick one contained problem

Choose something that meets all of these:

- It came up repeatedly in the listening tour, in other people's words.
- It can show progress in four to six weeks.
- It needs cooperation from at most two teams.
- It is not somebody's pet project.

Good candidates: a recurring incident cause, a decision a team is stuck on, a missing shared diagram, an integration nobody owns, a cost item that is obviously wasteful. Poor candidates: "our microservices strategy", "the data platform".

### Write your first ADR here

Take a real pending decision, ideally one a team has asked for help with, and run the process in [decision making](../mindset/decision-making.md): frame it, rank the drivers with the team, compare options, record the outcome. Put the ADR in the team's repository. You are demonstrating a habit, not installing a process. If it helps, other teams will copy it.

### Start a shared diagram set

Turn your landscape diagram into a maintained artefact: a context diagram and a container diagram for one important system, stored as text or in a shared tool, linked from the team's documentation. Ask the team to own it with you.

### Fix one visible pain

Do something small that removes an irritation: get a firewall request path unblocked, write the missing runbook, automate one piece of audit evidence, obtain the sandbox environment a team has been waiting for. It costs you a few days and tells engineers that architecture can make their lives easier.

## Days 61 to 90: lead

### Own a design end to end

Take one initiative from the roadmap through the full cycle in [the engagement lifecycle](engagement-lifecycle.md): discovery, requirements with measurable quality attributes, options, a recommended design, review and approval. Keep it medium-sized. Produce the documents described in [deliverables and templates](deliverables.md). This is the piece of work people will associate with your name.

### Establish a lightweight review habit

Not a board with a monthly calendar and a forty-slide template. A habit: for example, a weekly 45-minute open session where any team can bring a one-page design for early feedback, with outcomes recorded as ADRs. The principles to hold to:

- Review early, when change is cheap, not at a gate before go-live.
- The team owns the design; reviewers ask questions and offer options.
- Every review ends with written outcomes and owners.
- It is optional at first. Make it useful enough that teams choose to come.

### Publish principles or a tech radar

By day 90 you know enough to write down, with the senior engineers, five to eight architecture principles the organization already half-follows, each with a reason and an implication. For example: "Prefer managed services over self-operated ones, because we have a small operations team; exceptions need a decision record." Or produce a simple tech radar: technologies sorted into adopt, trial, assess and hold. Either one makes implicit preferences explicit and gives teams something to cite. Co-write them. Principles issued by a new arrival alone are ignored.

## Building trust, group by group

**With engineers.** Do not arrive with mandates. Ask before you advise. Read their code and infrastructure before commenting on their design. Be useful in small ways: unblock, review when asked, write the tedious document. Give credit by name in public. Never say "you should have". Stay hands-on enough to be credible, whether that is a prototype, some infrastructure code or a spike, without taking work off the critical path.

**With security.** Go to them first, before your first design is drafted, and ask what they need to see and when. Bring them a threat model, not a finished design to approve. Security teams are used to being consulted last and blamed first; being consulted early is rare enough to earn real goodwill. See [security architecture](../fundamentals/security.md).

**With product.** Give honest feasibility and rough cost early, with ranges. Offer options at different price points instead of a yes or no. Learn the roadmap well enough to warn them when two items collide. Never surprise them in a steering meeting.

**With executives.** Speak in outcomes, risk and money. Be brief: recommendation first, then the reason, then the ask. Bring options with a recommendation. Tell them bad news early and yourself. An executive who hears about a risk from you before it happens will trust you with the next decision.

## Inheriting a design you disagree with

You will find decisions that look wrong. Some are. Many made sense under constraints you cannot see yet.

1. **Assume there was a reason and go and find it.** Ask the people who were there: "Help me understand what was going on when this was chosen." This is the fence principle: do not remove a fence until you know why it was put up.
2. **Separate "I would have done it differently" from "this is causing harm".** Only the second justifies action in your first 90 days.
3. **If it is causing harm, quantify it.** Incidents, cost, delivery time lost. "This design has caused four of the last ten incidents" opens a conversation; "this is not best practice" closes one.
4. **Propose the smallest change that removes the harm,** as an option with a cost, using the normal decision process.
5. **If it is merely not to your taste, leave it alone** and write down what would make you revisit it.

Never criticize a predecessor's work in public. The people who built it are probably in the room, and everyone else is noting how you will talk about their work later.

## Your first design reviews

### As reviewer

- Read the document properly beforehand. Turning up unprepared tells the team their work does not matter.
- Start with what is good, specifically.
- Ask questions before making statements: "What happens when the payment provider is down?" lets the team find the gap themselves.
- Sort your comments: must fix before production, should consider, and personal preference. Say which is which. Keep the first list short.
- Offer options, not instructions.
- Follow up in writing with the outcomes, and offer help on the hardest item.

The [design review checklists](../reference/checklists.md) give you a structure so you are not relying on memory.

### As presenter

- Send the document two or three days ahead with the specific decisions you want input on.
- Open with context, ranked drivers and the options you rejected, before the design itself.
- Show your own list of known weaknesses. It disarms the room and directs attention where you need help.
- When challenged, write the point down and thank the person. Decide later whether to accept it.
- When you do not know: "I don't know. I'll find out and update the document by Thursday."
- Close by restating the decisions made and the open items with owners.

## Set up your own knowledge system

You will absorb more information in these 90 days than you can remember. Decide in week one how you will keep it.

- **A daily log.** A few lines: who you spoke to, what you learned, what you committed to.
- **A people file.** The stakeholder map, plus notes from each conversation.
- **A systems file.** One page per system: purpose, owner, technology, dependencies, known problems, links.
- **A decisions list.** Decisions you have made or influenced, with links to ADRs.
- **A glossary of local jargon and acronyms.** Every organization has hundreds.
- **An open questions list.** Things you do not understand yet. Review it weekly; the stubborn ones are often important.

The tool matters much less than the habit. Plain text files work. An AI assistant can help summarize long documents and draft notes, provided you follow your organization's rules about what data may be put into which tools; see [working with AI as an architect](../ai/working-with-ai.md).

## When imposter syndrome hits

It tends to strike at predictable moments. Knowing them in advance removes much of the sting. The full treatment is in [imposter syndrome and confidence](../mindset/imposter-syndrome.md).

| Moment | What it feels like | What to do |
| --- | --- | --- |
| Week 1, surrounded by acronyms and systems you have never heard of | "Everyone knows more than me" | They know more about *here*. Add each term to your glossary and ask. New-joiner questions are expected and have an expiry date, so use them now. |
| First meeting where an engineer goes deeper than you can follow | "I'm not technical enough" | You are not meant to be the deepest person on every topic. Ask them to explain the trade-off. Your job is to connect their depth to the wider picture. |
| First time someone asks "what does architecture think?" | "I have no idea and I'm supposed to" | "I don't have a view yet. Here's what I'd need to know to form one." Then go and find out. |
| Presenting your first design to a senior audience | "They'll see through me" | Rely on the method: drivers, options, trade-offs, recommendation. A structured argument does not depend on your confidence. |
| Being challenged or corrected in public | "That proves it" | It proves the review is working. Write it down, thank them, fix it. Being correctable is a strength in this role. |
| Around day 45, when you have produced little that is visible | "I'm not adding value" | Check the plan. Learning was the deliverable for month one. Make sure the contained problem is under way. |
| The first decision of yours that turns out wrong | "Now they know" | Handle it as in [decision making](../mindset/decision-making.md): find the failed assumption, write the superseding ADR, share what you learned. How you handle it builds more trust than being right would have. |

## Variant: consulting and presales architects

If you are starting with a new customer rather than a new employer, the same three phases apply, compressed into days or weeks, with some differences.

- **Before the first meeting,** read everything public: annual report, engineering blog, job advertisements (which reveal the technology in use), recent news. Arrive knowing their business.
- **Your stakeholder map has an extra dimension:** who sponsors the work, who pays, who uses the result, and who can block it. Add your own account team and delivery colleagues.
- **Discovery replaces the listening tour.** Use the [discovery question bank](../reference/question-bank.md). Play back what you heard in writing within a day.
- **Earn the right to advise.** In the first sessions, ask and summarize. Offer one small, concrete, useful observation early to show substance, then resist prescribing until discovery is done.
- **Agree what done looks like.** Scope, deliverables, acceptance and who signs off, before designing anything.
- **Be honest about fit.** If your product or practice is not right for part of the problem, say so. It costs a little revenue now and builds the relationship that produces the next engagement.
- **Leave them able to continue without you.** Document decisions and hand over deliberately. Customers remember who made them more capable.

A customer-facing 30-60-90 is often a 3-10-30: three days to understand, ten to produce a first useful artefact, thirty to deliver a design the customer can act on.

## Common mistakes

- **Proposing a major change in the first month.** You do not yet know what you do not know.
- **Criticizing what exists.** Even when you are right, you lose the people who built it.
- **Spending all your time with management** and none with the engineers who know how things really work.
- **Hiding until the perfect document is finished.** Share drafts early and often.
- **Introducing a governance process before delivering any value.**
- **Promising things in listening sessions** that you cannot deliver. Write down what you commit to and close each one.
- **Trying to fix everything you found.** Choose one problem. Park the rest in writing.
- **Skipping security, finance and operations** in the listening tour because they are not "architecture".

## Check yourself

??? question "In week two you notice the main database has no tested restore procedure. What do you do?"
    This is a genuine risk, so it should not wait for day 60, but it also should not arrive as an accusation. Confirm the facts quietly with the owning team, then raise it with your manager and the team as an observation and a question: "I couldn't find a record of a restore test; is there one? If not, could I help set one up?" Offering to help turns a criticism into a contribution.

??? question "Why ask 'what should I definitely not change?' on a listening tour?"
    It reveals what people value and what is working, which new arrivals tend to overlook while hunting for problems. It also signals respect for existing work, and it tells you where a careless change would cost you trust.

??? question "A respected lead engineer tells you 'we don't need architects here'. How do you respond?"
    With curiosity, not defence. Ask what past experience led to that view; there usually is one, typically a slow review gate or standards imposed without consultation. Ask what would be useful to their team. Then deliver something small that helps them. Their opinion will change through experience, not argument.

??? question "What makes a good 'contained problem' for days 31 to 60?"
    It was raised by others in their own words, can show progress within four to six weeks, needs no more than two teams, and is not politically owned by someone else. It should be visible when solved.

??? question "You inherit a design that uses a technology you consider a poor choice. It works and has caused no incidents. What do you do?"
    Find out why it was chosen, note the conditions under which it would become a problem, and leave it alone. Disliking a design is not grounds for change. Spending your early credibility on a rewrite of something that works is a poor trade.

??? question "How is a review habit different from a review board?"
    A habit is early, lightweight, optional at first and focused on helping teams improve a design while change is cheap. A board is typically a late gate with formal approval. The habit builds trust and gets used; the board, introduced by a newcomer, gets worked around.

## Practice

Prepare your own 30-60-90 before you need it:

1. Draw a stakeholder map for your current organization, or a target one, using the table columns above. Include at least one person with informal influence.
2. Adapt the ten listening-tour questions to that context and add three of your own.
3. List the documents you would ask to read in week one.
4. Fill in a 30-60-90 table with specific deliverables and one measurable sign of progress for each phase.
5. Write the two-page day-30 summary template you would send your manager, with headings only.

If you are already in the role and past day 90, do the exercise anyway for your next major project or customer. It works as a reset at any point.

## Go deeper

- Michael Watkins, *The First 90 Days*. The general framework for transitions that this chapter adapts for architects.
- Gregor Hohpe, *The Software Architect Elevator*. On connecting engineering and executive levels, and on architects earning influence.
- Tanya Reilly, *The Staff Engineer's Path*. Practical advice on mapping an organization and leading without authority.
- Matthew Skelton and Manuel Pais, *Team Topologies*. Helps you read how teams and systems shape each other.
- Kerry Patterson and co-authors, *Crucial Conversations*. For the difficult discussions the first 90 days always include.
- [Communication and stakeholders](../mindset/communication.md) in this guide, for the underlying skills.

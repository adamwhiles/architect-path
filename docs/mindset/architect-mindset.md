# The architect's mindset

<p class="ap-meta">Mindset · About 45 minutes</p>

!!! abstract "What you will be able to do"
    - Describe what changes when you move from building systems to architecting them.
    - Apply ten working principles that experienced architects use without thinking about them.
    - Answer "it depends" properly, by finishing the sentence.
    - Explain the same technical issue to an engineer, a manager and an executive.
    - Recognize the common architect anti-patterns in yourself before others do.

## Why this matters

Most people become architects because they were good engineers, administrators or consultants. Then they discover that what made them good at the previous job is only part of the new one, and some of it actively gets in the way. The instinct to solve the problem yourself, to go deep on the interesting part, to find the technically best answer: all valuable, all insufficient.

The technical knowledge in the later parts of this guide matters, but it is not what separates an architect from a senior engineer. The difference is a way of looking at problems. This chapter describes that way of looking, so that you can practise it deliberately instead of absorbing it over ten years by accident.

## What actually changes

| As an engineer or specialist | As an architect |
| --- | --- |
| You are given a problem to solve | You help decide which problem is worth solving |
| Success is that it works | Success is that it delivers the business outcome at an acceptable cost and risk |
| You go deep in one area | You need breadth across many, with depth in a few |
| You look for the right answer | You look for the least-bad trade-off for this context |
| You own a component | You are accountable for how the whole fits together |
| You do the work | You enable others to do the work well |
| You are judged on output | You are judged on the quality of decisions and whether people follow them |
| Uncertainty is a blocker | Uncertainty is the normal condition you manage |
| You communicate with your team | You translate between engineers, managers, executives, security, finance and vendors |

The hardest line in that table is "you enable others". Your influence is now indirect. A design that only you understand, or that the team does not believe in, has failed, however good it is.

## Ten working principles

### 1. Start from the business outcome

Technology is a means. Every architecture exists to make or save money, reduce risk, or meet an obligation. If you cannot say which, you do not yet understand the work.

Practise translating technical statements into business ones. It is the single most useful language skill in the role.

| Technical statement | Business statement |
| --- | --- |
| "We need to refactor the order module." | "Changes to ordering take three weeks today. This gets it to three days, which is what the new pricing plans need." |
| "We should move to a managed database." | "We stop spending a day a week on patching and backups, and recovery from a failure drops from four hours to minutes." |
| "The system has a single point of failure." | "If this one server fails, the warehouse stops shipping until someone rebuilds it. Last time that took six hours." |
| "We need observability." | "Today customers tell us about problems before we know. This lets us find them first and fix them faster." |

### 2. Think in trade-offs

There is no best architecture, only one that fits the context best at an acceptable price. This is developed fully in [decision making and trade-offs](decision-making.md). The mindset part is refusing to believe in free lunches, and being suspicious of your own enthusiasm.

### 3. Prefer breadth, keep some depth

Picture everything there is to know about technology as three zones: what you know well, what you know exists but could not do yourself, and what you do not know exists. A specialist grows the first zone. An architect's priority is the second: knowing that a managed queue, a graph database, a content delivery network or a vector index exists, roughly what it is good and bad at, and when it would be worth calling in someone who knows it deeply.

You cannot recommend an option you have never heard of. Breadth is what puts options on the table. Keep genuine depth in two or three areas so that you stay credible and can still judge quality, and accept that your depth elsewhere will fade. That fading feels like becoming less capable. It is the job changing shape.

### 4. Choose the simplest thing that meets the requirements

Complexity is a cost you pay every day the system lives: in onboarding time, incident duration, change effort and bugs. Every component, integration, technology and environment adds to it. Treat complexity as a budget and spend it only where it buys something the requirements actually need.

- Prefer well-understood technology the team can operate over something newer and cleverer.
- A complex system that works has usually evolved from a simple one that worked. Start simple and earn the complexity.
- Ask of every box on the diagram: "what would break if this were removed?" If the answer is "nothing yet", remove it.

Simple is not the same as simplistic. A design that ignores a real requirement is not simple, it is wrong.

### 5. Design for change and for failure

Two things are certain: requirements will change, and components will fail. A good architecture is one in which both are survivable.

- For change: clear boundaries between parts, so a change stays local; decisions deferred until they have to be made; one-way doors kept to a minimum.
- For failure: assume every dependency will be slow or unavailable at some point and decide in advance what should happen. "What happens when this fails?" is a question to ask of every arrow on every diagram.

### 6. Own the whole lifecycle

A design is not finished when it can be built. It has to be deployed, monitored, secured, patched, backed up, paid for, supported at three in the morning and eventually retired. Architects who think only about the build produce systems that are elegant on paper and miserable in production. The questions "who runs this?", "how will they know it is broken?" and "what does it cost per month?" belong in the first design conversation, not the last.

### 7. Be pragmatic

The ideal architecture, given unlimited time, money and skill, is almost never the right recommendation, because nobody has those. Constraints are not obstacles to good architecture. They are inputs to it. The right design for a five-person team with a three-month deadline is different from the right design for a fifty-person team with two years, and neither is wrong.

Pragmatism also means knowing when good enough is good enough, and saying so: "This will serve for the next two years at the growth we expect. Here is the point at which we would need to revisit it."

### 8. Stay humble and curious

You will regularly be the person in the room who knows least about the specific technology, the codebase or the business domain. That is normal. The engineers who run the system know things about it that you never will, and the fastest way to a good design is to ask them.

Hold opinions firmly enough to act on them and loosely enough to drop them when the evidence changes. "I was wrong about that, here is what I think now" is a statement that increases your credibility every time you make it.

### 9. Lead through influence

Architects rarely have authority over the people who implement their designs. You cannot instruct a team into adopting an architecture; they will comply on paper and diverge in practice. You lead by being clear, being useful and being trusted:

- Explain the why, every time. People commit to decisions they understand.
- Involve the people who will build it in shaping it. They will find flaws you missed and they will own the result.
- Remove obstacles for teams. An architect who makes delivery easier is listened to.
- Follow through. Do what you said you would do, by when you said.

### 10. Think in years

A project team optimizes for go-live. Someone has to think about year three: what it will cost to run, how hard it will be to change, whether the skills to maintain it will exist, what happens when the vendor raises prices or retires the product. That someone is you. It does not mean over-engineering for an imagined future. It means not making today's delivery easier at tomorrow's obvious expense.

## "It depends", done properly

Architects are mocked for answering every question with "it depends". The criticism is fair when the sentence stops there. It is the correct answer when you finish it: **name what it depends on, say what you would choose in each case, and say which case you think applies.**

!!! example "Three answers to 'Should we use a relational or a NoSQL database?'"
    **Unhelpful:** "It depends."

    **Bluffing:** "NoSQL. It scales better."

    **Professional:** "It depends mainly on two things: how you need to query the data and how much write volume you expect. If you need flexible queries, joins and transactions across records, and you are below tens of thousands of writes per second, which covers most business applications, relational is the safer default. If you have a small number of known access patterns at very high volume, a key-value or document store will serve those more cheaply. From what I've heard so far you are in the first group. What would change my mind is if the event history table really does need to take the volume you mentioned, in which case I'd consider splitting that one workload out."

The third answer is still "it depends". It also gives the listener a model for the decision, a provisional recommendation and the condition that would change it. That is what people are asking for.

## Riding the elevator

Gregor Hohpe describes the architect as someone who rides the elevator between the engine room, where systems are built, and the penthouse, where business strategy is set, and who can hold a useful conversation on every floor. The content of the message stays the same. The language, the level of detail and the framing change.

!!! example "One issue, three floors"
    **The issue:** the nightly batch that settles payments runs on a single aging server and takes six hours. If it fails after 2 a.m. it cannot finish before the banking cut-off.

    **To the engineers:** "The settlement batch is single-threaded on one host with no checkpointing, so any failure means a full rerun and we're out of window after about two. I'd like to look at partitioning the job by merchant so it can run in parallel and restart from the last completed partition. What would make that hard?"

    **To the delivery manager:** "Settlement has a single point of failure and no margin for a rerun. Fixing it is about four weeks for two engineers. It doesn't block the current release, but I'd want it scheduled this quarter because the volume growth is shrinking the margin every month."

    **To the finance director:** "If the overnight settlement job fails late, merchants are paid a day late. That has happened twice this year, and each time it cost us penalty payments and a lot of calls. As volumes grow it becomes more likely. A four-week piece of work removes the risk. I recommend we do it before the peak season."

Nothing was hidden or distorted between floors. The engineer got the mechanism, the manager got scope and scheduling, the director got consequence and cost. If you can only speak on one floor, you are either a senior engineer or a slide-maker. The value is in the travel.

## Zooming in and out

A related habit is changing the level of zoom deliberately. Stuck on a detailed problem? Zoom out: what is this component for, and does the problem disappear if the boundary moves? Lost in abstraction? Zoom in: what exactly happens, step by step, when one user clicks one button?

Useful questions at each level:

- **Business level:** What outcome is this serving? Who pays and who benefits? What happens if we do nothing?
- **System level:** What are the major parts, who owns each, and how do they communicate? Where does the data live?
- **Component level:** What does this part do, what does it depend on, how does it fail?
- **Operational level:** How is it deployed, observed, scaled, recovered?

When a design discussion goes in circles, it is very often because participants are arguing at different zoom levels without noticing. Saying "I think we're mixing two levels here; can we settle the system-level question first?" is one of the most effective interventions you have.

## Worked example: the same request, two mindsets

!!! example "Scenario"
    A developer messages you: "The product search page is slow. Can I get approval to add Redis as a cache?"

**The engineer's response** (the one you would have given two years ago): "Sure, Redis is great for that. Use cache-aside with a five-minute TTL." It is technically sound. It took thirty seconds. It may be the wrong thing to do.

**The architect's response** runs through a short sequence of questions, most of them asked of the developer rather than answered by you:

1. **What is the actual problem?** "How slow, for which searches, and since when?" It turns out searches with a category filter take four seconds; others are fine. It started after the catalogue grew past 200,000 products.
2. **Do we know the cause?** "Have we looked at what the database is doing?" Nobody has. A quick look shows a full table scan: there is no index covering the category filter.
3. **What are the options?** Add the missing index (an hour of work, no new components). Add a cache (a new piece of infrastructure to run, monitor, secure and pay for; stale results after price changes; cold-cache latency unchanged). Move search to a dedicated search engine (weeks of work, a real improvement in relevance and filtering if search is strategically important).
4. **What does each cost over time?** The index costs slightly slower writes. The cache costs an extra service forever, and introduces the question of what customers see when a price changes. The search engine costs a project.
5. **What matters most here?** The developer wants the page fixed this sprint. The business has search improvements on the roadmap for next year.
6. **Decide and explain.** "Let's add the index today and measure. I expect it fixes this without anything new to run. If search is still a problem after that, or when the roadmap work starts, we should look at a proper search service rather than caching around the database. Can you post the before and after timings in the channel?"

The index brings the query to 60 milliseconds. Nothing new was added to the system.

What differed was not knowledge. Both responses came from someone who knows what Redis is. The second response refused to accept the solution as the problem, looked for a cause, compared options including the boring one, counted the long-term cost of a new component, and left the developer better equipped for next time. It took fifteen minutes instead of thirty seconds. That exchange rate is the job.

## Anti-patterns to watch for in yourself

| Anti-pattern | What it looks like | The correction |
| --- | --- | --- |
| **Ivory tower** | Designs handed down without talking to the people who build or run them | Spend time with delivery teams; review your designs against what was actually built |
| **Astronaut** | Every problem solved with a grand platform; simple things made generic | Solve the problem in front of you; generalize after the third occurrence |
| **Gatekeeper** | Every decision must pass through you; teams wait | Publish principles and guardrails; reserve your review for one-way doors |
| **Rubber stamp** | Approves whatever is presented to avoid conflict | Ask at least the trade-off question on every review |
| **Hero** | Still writing the hard code yourself at midnight | Pair, coach and delegate; your leverage is in others' work |
| **Resume builder** | Chooses what is interesting to learn | Ask whether you would choose it if you were on call for it |
| **Doctor No** | Finds the reason every proposal cannot work | Replace "no" with "yes, if" or "here is how that could work" |
| **Diagram artist** | Beautiful documents, no contact with reality | Validate with a prototype, a cost estimate, an operator's opinion |

Everyone drifts into one or two of these under pressure. Knowing which are yours is useful self-knowledge.

## Practising before you have the title

You do not need to be called an architect to work like one. In your current role you can:

- Ask "what is this for?" about the next ticket you pick up, and find out.
- Write an ADR for a decision your team makes this month, even an informal one.
- Draw the system you work on as a single diagram and ask a colleague what is wrong with it.
- Find out what your system costs to run per month and what the three largest items are.
- Read the last three incident reports and ask what design change would have prevented each.
- Sit in on a conversation one floor up or down from where you normally work, and listen to what people there care about.
- When you propose something, propose it as two or three options with a recommendation.

People are usually given the title after they have been observed doing the work for a while. Start doing the work.

## Common mistakes

- **Believing you must be the best technician in the room.** You must be the person who makes the room's combined knowledge usable.
- **Designing for the résumé or the conference talk** instead of the team that has to live with it.
- **Solving the stated problem without checking it is the real one.** See [asking the right questions](asking-questions.md).
- **Confusing more components with better architecture.** The best designs often look underwhelming.
- **Withholding an opinion to seem balanced.** Present trade-offs, then recommend. People want your judgment.
- **Taking disagreement personally.** A challenged design is being improved. An unchallenged one is being ignored.
- **Letting go of hands-on work completely.** Keep enough contact with real systems, through prototypes, labs and reviews, that your judgment stays grounded.

## Check yourself

??? question "A senior engineer is promoted to architect and, three months in, is still writing most of the critical code. Why is that a problem?"
    Their leverage has not changed. The system's quality is still limited by one person's hours, the team is not growing, and the work only an architect does (framing problems, comparing options, aligning stakeholders, thinking about year three) is not happening. Staying somewhat hands-on is healthy; being the primary implementer means the architect role is vacant.

??? question "Translate into a business statement: 'We have no automated tests, so deployments are risky.'"
    Something like: "Every release needs two weeks of manual checking and still causes customer-facing faults about one time in four. Automating the checks would let us release weekly instead of quarterly and cut those faults substantially." The translation names a consequence the business already feels (slow, faulty releases) and a benefit it wants (faster delivery, fewer incidents).

??? question "What makes 'it depends' a good answer rather than an evasion?"
    Finishing it: naming the factors it depends on, saying what you would choose under each, stating which case you believe applies here and what would change your mind. That gives the listener both a provisional recommendation and the reasoning to check it.

??? question "In the Redis example, what was the key move?"
    Asking what the actual problem and its cause were before evaluating the proposed solution. That surfaced a missing index, which made the cheapest option also the best one. Secondary moves: including the boring option, and counting the ongoing cost of adding a component.

??? question "Why is breadth more important than depth for an architect, and what is the risk in taking that too far?"
    Options you have never heard of cannot make it into a comparison, so breadth determines the quality of the choices available. The risk is becoming someone who knows the names of everything and the reality of nothing, whose designs fall apart on contact with implementation. Keep real depth in a few areas and keep testing your ideas against working systems.

## Practice

Choose a system you know well and write one page with four short sections:

1. **What it is for,** in two sentences a non-technical executive would understand.
2. **The three decisions that most shaped it,** and what each traded away.
3. **What happens when its most important dependency fails.**
4. **What it costs to run,** roughly, and what you would look at first to reduce that.

If you cannot complete a section, you have found a question to go and ask. Then explain the page aloud to someone outside your team in three minutes.

## Go deeper

- Gregor Hohpe, *The Software Architect Elevator*. The best single book on the role as distinct from the technology.
- Mark Richards and Neal Ford, *Fundamentals of Software Architecture*. Chapters on architectural thinking, breadth versus depth, and trade-offs.
- Michael Keeling, *Design It! From Programmer to Software Architect*. Practical and aimed squarely at this transition.
- Tanya Reilly, *The Staff Engineer's Path*. On leading through influence and thinking at a larger scope.
- Dan McKinley, "Choose Boring Technology". A short essay on spending your innovation budget carefully.
- John Ousterhout, *A Philosophy of Software Design*. A sustained argument about complexity and how to fight it.

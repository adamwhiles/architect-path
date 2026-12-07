# Critical thinking

<p class="ap-meta">Mindset · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Separate facts from assumptions, opinions and unknowns in any brief, proposal or meeting.
    - Reason from first principles instead of copying what a famous company did.
    - Trace second-order consequences and see a system as a whole, including its feedback loops.
    - Weigh technical claims from vendors, colleagues, articles and AI tools by the quality of their evidence.
    - Diagnose a vague problem ("it's slow", "it's expensive") with a hypothesis-driven method.
    - Recognize the biases and fallacies that most often distort architecture decisions, including your own.

## Why this matters

An architect works in a constant stream of claims. A vendor says their product is ten times faster. A team lead says the monolith is the reason delivery is slow. An executive says the competition is all on a particular platform. An article says a pattern is dead. An AI assistant gives you a confident paragraph about a service limit. Your own experience says the approach that worked at your last company will work here.

Some of these are true. Your job is to find out which before money is spent on them. Critical thinking is the habit of asking **"how do we know?"** before acting, and being willing to ask it about your own beliefs first.

It is a skill, not a personality trait, and it is not the same as being negative. A cynic rejects claims. A critical thinker tests them, and is delighted when they hold up, because now the decision rests on something.

## Tool 1: sort what you are hearing

Everything said in a meeting or written in a brief falls into one of four categories. Most project trouble comes from treating the second and third as if they were the first.

| Category | Definition | Example | What to do with it |
| --- | --- | --- | --- |
| **Fact** | Verified, with a source you could point to | "Last month's peak was 1,240 requests per second (from the load balancer metrics)" | Use it |
| **Assumption** | Believed to be true, not verified | "Traffic will double next year" | Write it down, find out what depends on it, validate the ones that matter |
| **Opinion** | A judgment or preference | "The current framework is terrible" | Ask what experience is behind it; there is usually a fact underneath |
| **Unknown** | Nobody knows, or nobody has asked | Peak load on the reseller API | Turn it into a question or a measurement |

Practise on a real document. Take any project brief and mark each sentence F, A, O or U. A typical one-page brief contains three or four facts. That is not a criticism of the author. It is a map of the work you need to do.

!!! tip "The cheapest question in architecture"
    "Is that measured, or is that our belief?" Asked without edge, it is welcomed more often than you would expect, and it routinely saves weeks.

## Tool 2: first principles before analogy

Most technology choices are made by analogy: a well-known company did it, a previous employer did it, a conference talk recommended it. Analogy is fast and often fine. It fails when your situation differs from the source in the one respect that mattered.

First-principles thinking means going back to what is fundamentally true about *this* problem and reasoning forward from there.

!!! example "'We should move to microservices. That's how Netflix does it.'"
    **By analogy:** a very successful company uses microservices, so they must be good, so we should use them.

    **From first principles:**

    1. What problem do microservices solve? Chiefly an organizational one: many teams need to change and deploy parts of a large system independently without queueing behind each other.
    2. What do they cost? A network between every component, so partial failures, latency, distributed data consistency, and a need for strong automation, observability and platform engineering.
    3. What was true of the company in the analogy? Thousands of engineers, hundreds of teams, extreme scale, and years of investment in internal platform tooling.
    4. What is true of us? Three teams, eighteen engineers, one product, a deployment that takes a day because the regression tests are manual.
    5. So what is our actual constraint? Slow, manual testing and tangled module boundaries. Splitting the system across a network fixes neither and makes testing harder.

    Conclusion: the benefit microservices deliver is one we would barely use, and the cost is one we are poorly placed to pay. Automating tests and enforcing module boundaries inside the existing codebase addresses the real constraint.

The questions that drive first-principles reasoning are simple: *What is this technology actually for? What does it cost? What was true of the people it worked for? Is that true of us?*

## Tool 3: second-order thinking

First-order thinking asks what a change does. Second-order thinking asks **"and then what?"**, at least twice. Architecture decisions are full of consequences that only appear one or two steps downstream, usually in production and often at night.

| Decision | First-order effect | Second-order effect | Third-order effect |
| --- | --- | --- | --- |
| Add a cache in front of the database | Reads are faster | Data can now be stale; you need invalidation rules | A support category appears: "I updated it but it still shows the old value" |
| Add automatic retries to a failing call | Transient errors disappear | When the dependency is genuinely struggling, retries multiply its load | A brief slowdown becomes a full outage that will not recover on its own |
| Split a monolith into ten services | Teams deploy independently | A user request now crosses several network hops | You need tracing, a service catalogue, and someone to own the platform |
| Give every team its own cloud account | Strong isolation and clear cost ownership | Dozens of accounts to secure, connect and govern | You need a landing zone and automation, or the sprawl becomes the problem |
| Adopt a second cloud provider "to avoid lock-in" | Negotiating leverage | Skills, tooling and security controls are duplicated | The team is mediocre at two platforms instead of good at one |
| Log everything at debug level | Easier troubleshooting | Log volume and cost climb sharply | Sensitive data ends up in logs, and the logging bill gets its own budget meeting |

When you propose a change, write the chain down before someone else discovers it for you. A design document that says "this introduces eventual consistency in the order status; here is how the user interface handles it" inspires far more confidence than one that mentions only the speed-up.

## Tool 4: see the system, not the parts

A system is more than its components. It has flows, queues, bottlenecks and feedback loops, and it includes the people and processes around the technology. Three ideas from systems thinking earn their place in everyday architecture work.

**Find the constraint.** Every system has one bottleneck that limits its throughput. Improving anything else does nothing, or makes things worse. If the database is saturated, adding web servers sends more concurrent queries to the saturated database. Before optimizing, ask: "what is the one thing limiting us right now, and how do we know?"

**Look for feedback loops.** A reinforcing loop amplifies itself; a balancing loop stabilizes. Most cascading outages are reinforcing loops nobody drew:

```mermaid
flowchart LR
    A["Dependency slows down"] --> B["Calls time out"]
    B --> C["Clients retry"]
    C --> D["Load on dependency increases"]
    D --> A
```

Once you see the loop, the mitigations are obvious: limit retries, back off, break the circuit, shed load. They are covered in [integration, APIs and messaging](../fundamentals/integration.md). The skill here is noticing the loop at design time.

**Beware local optimization.** A team that optimizes its own service by pushing work onto a shared database, or a department that lowers its cloud bill by moving cost to another department's account, has improved a part and harmed the whole. As the architect you are often the only person whose remit is the whole.

The system also includes the organization. If a design needs three teams to coordinate every release and those teams report to different directors with different priorities, the design will not work, however elegant the diagram.

## Tool 5: invert the question

It is often easier to see how something would fail than how it would succeed. Instead of "how do we make this migration succeed?", ask "what would guarantee this migration fails?"

- Nobody knows which systems depend on the one being moved.
- The cutover has never been rehearsed.
- There is no way back once we start.
- The only person who understands the batch jobs is on holiday.
- Performance is tested for the first time in production.

Now invert each into a requirement: produce a dependency map, rehearse the cutover twice, define a rollback point, document the batch jobs, load-test before go-live. This is the same idea as the pre-mortem in [decision making](decision-making.md), used as a planning tool.

## Tool 6: weigh the evidence

Not all support for a claim is equal. For technical claims, a rough ranking from strongest to weakest:

1. **Your own measurement, on your workload, in your environment.**
2. An independent benchmark with a published method you can inspect.
3. A reference customer at a similar scale who will take your call.
4. The provider's official documentation and published limits.
5. A vendor's marketing material or a demo.
6. A conference talk or article about someone else's success.
7. "Everyone knows" and "it's best practice".

Most decisions are made on levels 5 to 7. Moving a single critical claim up to level 1 or 3 is often a day or two of work and is almost always worth it for a one-way door.

For any claim, run through these questions:

- **Who is saying it, and what do they gain** if I believe it?
- **Compared with what?** "Ten times faster" than which baseline, configured how?
- **Under what conditions?** What workload, data size, hardware, and settings?
- **At what scale?** Does it hold at ours?
- **What did it cost** in money, complexity and operational effort?
- **What is not being said?** What happened to the customers who are not in the case study?

!!! example "'Our database is 10x faster than PostgreSQL'"
    Faster at what: single-row lookups, analytical scans, writes? Against PostgreSQL with default settings or properly tuned and indexed? On what hardware, costing how much? With which durability settings (acknowledging writes before they reach disk makes anything fast)? At what data size? Published by whom? In the large majority of cases the claim is true for a specific workload that the vendor chose. The question is whether that workload is yours, and the only reliable answer is a short test with your own data and queries.

The same discipline applies to AI assistants. Their output is fluent whether or not it is correct, and fluency is not evidence. Treat a model's statement about a service limit, a price or an API parameter as level 6 until you have checked it against the official documentation. There is more on this in [working with AI as an architect](../ai/working-with-ai.md).

## Tool 7: diagnose with hypotheses

Vague problems ("it's slow", "it's unreliable", "it costs too much") invite random activity. A structured approach is faster:

1. **State the problem precisely.** What is slow, for whom, since when, compared with what?
2. **List the plausible causes**, grouped so that they do not overlap and together cover the space.
3. **For each, name the evidence that would confirm or eliminate it.**
4. **Test the cheapest and most likely first.**
5. **Change one thing at a time**, and measure before and after.

### Worked example: "Since we moved to the cloud it's slower and costs more"

!!! example "Scenario (illustrative figures)"
    A company rehosted an internal order-management application from its own data centre to a cloud provider six weeks ago. Users complain that screens which took about one second now take three or four. The monthly bill is 40 percent above the estimate. The operations manager wants to double the size of the servers. A developer says "the cloud is just slower".

**State it precisely.** After a few questions: the slow screens are the order list and the order detail pages. Simple pages are unaffected. It has been slow since the day of migration, at all times of day. So it is not load-related, and it is specific to data-heavy pages.

**List hypotheses and the evidence for each.**

| Hypothesis | Evidence that would confirm it | Cost to check |
| --- | --- | --- |
| Servers are undersized | CPU or memory near saturation on app or database servers | Minutes: look at the metrics |
| Storage is slower than before | High disk latency or throttling on the database volume | Minutes |
| Network latency between app and database has increased | Many queries per page, each taking slightly longer | An hour: trace one request |
| Network latency to users has increased | All pages slower for remote offices; slow first byte | Minutes: browser timing |
| A configuration difference (connection pool, cache) | Settings differ from the old environment | An hour |

**Test the cheap ones first.** CPU on the application servers is at 15 percent and on the database at 20 percent. Doubling the servers, the proposed fix, would have doubled part of the bill and changed nothing. Disk latency is normal. Browser timings show the delay is on the server side.

**Trace one request.** The order list page executes 412 database queries: one to fetch the list and then several per order row, a pattern known as N+1 queries. It always did. In the old data centre the application and database sat in the same rack, with a network round trip of about 0.2 milliseconds, so 412 queries cost about 80 milliseconds of waiting. In the cloud the application servers and the database were placed in different availability zones, with a round trip of about 1.5 milliseconds between them once the load balancer and encrypted connection are included: 412 × 1.5 is about 620 milliseconds of pure waiting, and the detail page, with over 1,500 queries, loses more than two seconds.

**Reason from first principles.** Nothing is "slower". The application was always chatty; the old environment hid it. The fundamental truth is that each round trip has a cost, and the design multiplies that cost by hundreds.

**Options.** Co-locate the application and database in the same zone (quick, reduces latency, slightly weakens zone resilience for this tier). Fix the N+1 queries on the two worst pages (a few days of development, removes the cause). Add a cache (adds complexity and stale data, treats the symptom). The recommendation is the first as an immediate mitigation and the second as the fix.

**And the cost?** A separate look at the bill shows the overrun is almost entirely two items: servers sized identically to the old physical hosts although they run at 15 percent CPU, and charges for traffic crossing availability zones, which the 412-query pages generate in bulk. The same root cause feeds both complaints. Rightsizing and fixing the query pattern brings the bill under the original estimate.

Notice what happened. Two confident explanations were on the table within minutes ("servers too small", "cloud is slower"). Both were wrong, and acting on the first would have made the cost complaint worse. Ten minutes of looking at metrics eliminated them. The cause was found by measurement and explained by arithmetic.

## The biases that distort architecture

Everyone has these, permanently. Knowing their names does not make you immune, but it lets you build countermeasures into your process.

| Bias | How it shows up | Countermeasure |
| --- | --- | --- |
| **Confirmation bias** | You research the option you already prefer and find it is great | Ask someone to argue for the alternative; search for "problems with X" |
| **Anchoring** | The first estimate or first option mentioned frames everything after | Generate options independently before discussing; estimate privately first |
| **Law of the instrument** | Every problem looks like a fit for the technology you know best | Always include an option outside your comfort zone in the comparison |
| **Availability and recency** | Last month's outage dominates the design; older, likelier risks are ignored | Use the incident history, not the most vivid memory |
| **Sunk cost** | "We've invested too much to change now" | Ask: knowing what we know today, would we start this? |
| **Authority bias** | The most senior person's preference becomes the design | Gather written input before the meeting; separate drivers from options |
| **Bandwagon** | "Everyone is moving to it" | Ask what problem it solved for them and whether you have that problem |
| **Survivorship bias** | You read the success stories; the failures did not give conference talks | Seek out post-mortems and people who moved away from the technology |
| **Optimism and the planning fallacy** | Estimates assume nothing goes wrong | Compare with how long similar past work actually took; give ranges |
| **Overconfidence** | A little knowledge of a new field feels like a lot | State your confidence level and what it rests on |
| **Complexity bias** | An intricate solution feels more professional than a simple one | Ask what the simplest thing that could work is, and why it is not enough |
| **Status quo bias** | The current way is exempt from the scrutiny applied to proposals | Evaluate "do nothing" as an option with its own costs and risks |

## Fallacies you will hear in meetings

- **Appeal to popularity or authority.** "A big technology company does it this way." *Response:* "What problem were they solving, and do we have it?"
- **False dilemma.** "Either we rewrite it or we live with it forever." *Response:* "What are the options in between?"
- **Correlation presented as cause.** "We adopted the new framework and incidents dropped." *Response:* "What else changed in that period?" Often the team also added tests, or traffic fell.
- **Anecdote as data.** "I used that database once and it lost data." *Response:* "Which version, what configuration, and what do the published failure reports say?"
- **Moving the goalposts.** A proposal meets the agreed criteria and a new criterion appears. *Response:* go back to the ranked drivers and ask whether the ranking has changed and why.
- **Appeal to novelty or tradition.** "It's the modern way" or "we've always done it like this". Neither age nor newness is an argument.

Respond to the reasoning, not the person, and assume good faith. The aim is a better decision, not a won argument.

## Habits that build the skill

- **Write to think.** If you cannot explain a design choice in a clear paragraph, you do not understand it yet. Writing exposes gaps that talking hides.
- **Steelman the alternative.** Before rejecting an option, state the strongest case for it, well enough that its advocate would agree with your summary.
- **Ask what would change your mind.** If the answer is "nothing", you are holding a belief, not a conclusion.
- **Keep a decision journal.** Record what you expected at the time of a decision, then check later. It is the only way to find out how well calibrated you are.
- **Sleep on one-way doors.** Urgency is rarely as real as it feels, and a night's distance removes a surprising amount of bias.
- **Seek a reviewer who will disagree.** A review that finds nothing has told you only that the reviewer was not looking.

## Common mistakes

- **Mistaking confidence for correctness,** in others and in yourself. The most certain voice in the room has no better claim on the truth.
- **Critical thinking applied only to other people's ideas.** Start with your own favourite.
- **Stopping at the first plausible cause.** "Servers too small" was plausible. It was also wrong.
- **Demanding proof for everything.** Scrutiny should be proportionate to the cost of being wrong. Do not run a week of analysis on a two-way door.
- **Being right in a way nobody can hear.** If your questions make people defensive, they stop sharing information. Tone is part of the method.
- **Confusing skepticism with pessimism.** The goal is to find the claims that hold, and then build on them with confidence.

## Check yourself

??? question "A brief says: 'The current system cannot scale, so we need to re-platform.' Sort that sentence."
    "Cannot scale" is an opinion or at best an assumption until someone shows where and at what load it fails. "So we need to re-platform" is a proposed solution presented as a conclusion. There are no facts in the sentence. The work is to find one: at what load does which component saturate, and how do we know?

??? question "Your team wants to adopt an event-streaming platform because a respected company wrote about using it. What four questions apply first-principles thinking?"
    What is the technology fundamentally for? What does it cost to adopt and operate? What was true of that company (scale, team size, skills, problem) that made it worthwhile? Is that true of us? If the fourth answer is no, the article is interesting and not relevant.

??? question "You add automatic retries to a client. Name the second-order effect and a mitigation."
    When the dependency is slow or failing for real, every client retries, multiplying load on a system that is already struggling and creating a reinforcing loop that can turn a slowdown into an outage. Mitigate with a small retry limit, exponential backoff with jitter, and a circuit breaker that stops calling for a while once failures pass a threshold.

??? question "In the slow-after-migration example, why was doubling the server size the wrong first move?"
    Because no evidence pointed to it. The cheapest check, a look at CPU and memory, showed the servers were mostly idle. Acting on the first plausible explanation would have increased cost, left the latency unchanged, and delayed finding the real cause. Test hypotheses in order of cost and likelihood, and measure before changing anything.

??? question "A vendor shows a benchmark where their product wins by a wide margin. What do you ask?"
    What workload, data size and hardware were used; how the competing product was configured; what durability and consistency settings applied; who ran it; whether the method is published; and whether they can connect you with a customer at your scale. Then decide whether the benchmark workload resembles yours. If the decision matters, run a short test on your own data.

??? question "How do you challenge a senior stakeholder's assumption without damaging the relationship?"
    Ask rather than assert, and make it about the decision's safety, not their judgment: "That would change the design significantly, so I'd like to be sure of it. Do we have a measurement for that, or should I find one?" You are offering to do work that protects their decision. Most people take that as support.

## Practice

Find a technology decision your organization made in the past two years that was justified mainly by analogy or popularity ("industry standard", "what everyone uses", "the vendor recommended it").

1. Write down the original justification as you understand it.
2. Mark each statement in it as fact, assumption or opinion.
3. Redo the reasoning from first principles using the four questions in Tool 2.
4. List two second-order effects that have appeared since.
5. State whether you would make the same decision today, and what evidence would change your answer.

Keep the result private if it is politically sensitive. The point is the exercise, not the verdict.

## Go deeper

- Daniel Kahneman, *Thinking, Fast and Slow*. The foundational account of cognitive biases.
- Donella Meadows, *Thinking in Systems: A Primer*. Short, clear, and the best introduction to feedback loops and leverage points.
- Shane Parrish, *The Great Mental Models* (volume 1). First principles, inversion and second-order thinking with examples.
- Eliyahu Goldratt, *The Goal*. The theory of constraints told as a novel; it will change how you look at bottlenecks.
- Barbara Minto, *The Pyramid Principle*. Structured problem decomposition and how to present a conclusion with its support.
- Peter Deutsch and others, "The Fallacies of Distributed Computing". Eight assumptions that are false and that designs keep making.

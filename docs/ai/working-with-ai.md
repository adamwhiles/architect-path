# Working with AI as an architect

<p class="ap-meta">AI · About 50 minutes</p>

!!! abstract "What you will be able to do"
    - Use an AI assistant as a daily working tool for exploring, drafting, challenging and reviewing architecture work.
    - Write prompts that produce useful output on the first or second attempt, using a small set of reusable templates.
    - Verify AI output systematically, and know which categories of claim must never be trusted unchecked.
    - Explain what AI-assisted software delivery changes about architecture, and design systems that AI agents can use safely.
    - Hold a realistic conversation with an executive who says "we need an AI strategy".

## Why this matters

The earlier chapters in this module are about designing AI into systems. This one is about your own practice. An architect who uses AI assistants well covers more ground: learns an unfamiliar service in an afternoon, gets a first draft of a design document in minutes, and has a tireless reviewer to argue with at eleven at night. An architect who uses them badly produces confident documents full of plausible errors and loses the trust that the role depends on.

The role is shifting as a result. Analysis and drafting, which used to take most of an architect's time, are getting cheap. What stays scarce is what the model cannot supply: knowing which problem is worth solving, judging trade-offs in a specific organizational context, earning stakeholder trust, and being accountable. That last point is the one to hold on to. **If an AI helped you produce a recommendation, it is still your recommendation.** Your name is on the decision record. "The assistant suggested it" carries exactly as much weight as "I read it on a forum".

So the goal is leverage with accountability: let the tool widen and speed up your thinking, and keep the judgment and the verification firmly yours.

## What to use it for

Eight uses that pay off immediately, each with a prompt you can adapt. The pattern in all of them is the same: give context, state the task, say what form you want, and ask for assumptions.

### 1. Exploring unfamiliar technology

You are asked about a service you have never used. The assistant is a fast, patient tutor.

```text
I'm a solution architect with a strong background in relational databases
and AWS, but I have never used a graph database. Explain when a graph
database is the right choice over PostgreSQL, using an example from fraud
detection. Then give me the five questions an experienced graph database
architect would ask before recommending one, and the three most common
mistakes teams make in their first project. Flag anything you are unsure
about or that may have changed recently.
```

Telling it what you already know lets it explain by comparison, which is how adults learn fastest.

### 2. Generating options and counter-arguments

The seven-step process in [decision making](../mindset/decision-making.md) asks for at least three real options and for the case against your favourite. Models are good at both.

```text
Context: [paste the framed decision and ranked drivers].
I am leaning toward option B. Do three things:
1. Propose two further options I have not considered, including the most
   boring one.
2. Argue as strongly as you can against option B, as a sceptical principal
   engineer who has been burned by it before.
3. List the assumptions that option B depends on, ordered by how badly the
   decision breaks if each is false.
```

### 3. Drafting ADRs and design documents

Give it your notes and the template. Never ask it to invent the decision.

```text
Here are my rough notes from a decision meeting: [notes].
Write an ADR using this template: [template].
Use only facts from my notes. Where the notes do not cover a section,
write "TO CONFIRM:" followed by the question I need to answer. Do not
invent figures, names or dates.
```

The "TO CONFIRM" instruction is the important part. It turns gaps into a to-do list instead of into fabricated content.

### 4. Reviewing a design for gaps

```text
Act as a design reviewer. Here is a solution design: [paste].
Review it against these quality attributes: availability, security,
operability, cost, data protection. For each, list what the design
states, what it leaves unanswered, and the single biggest risk. Then list
the ten questions a tough architecture review board would ask. Do not
praise the design. I want problems.
```

### 5. Diagrams as code

Describe the system and ask for Mermaid, PlantUML or a similar text format. You get a diagram you can keep in source control and correct by editing text. Always render it and check every arrow, because models draw plausible connections that do not exist.

### 6. Infrastructure as code and proofs of concept

For a spike, generated Terraform, Bicep or a small prototype saves hours. Treat it as a draft from a capable junior: read every line, run it in a sandbox account, and check the security defaults in particular, since generated infrastructure code often opens more than it should.

### 7. Summarizing documentation and long documents

Paste the service limits page, a 60-page request for proposal, or a vendor's architecture guide, and ask targeted questions: "List every hard limit that would affect a workload of 3,000 messages a second." Ask for the section or quotation that supports each point so you can check it.

### 8. Preparing discovery questions

```text
I am meeting the operations director of a hospital group tomorrow about
replacing their appointment booking system. I know cloud architecture
well and healthcare poorly. Give me 20 discovery questions grouped by
business outcome, users, integration, data and compliance, and
operations. Mark the five I must not leave the room without answering.
Then tell me what healthcare-specific terms and regulations I should
read about tonight.
```

Combine this with the method in [asking the right questions](../mindset/asking-questions.md) and the [discovery question bank](../reference/question-bank.md).

### Good and poor prompting

!!! example "The same request, twice"
    **Poor:** "Design an architecture for an e-commerce site."

    You will get a generic diagram with every fashionable component, suited to no one. The model had nothing to design *for*.

    **Better:** "I'm designing the platform for an online retailer: about 20 million a year in revenue, 300 orders an hour at peak, a team of eight developers who know .NET and SQL Server, currently on a single virtual machine, hosted on Azure. The priorities in order are: stay up during promotions, keep operations simple for a small team, control cost. Propose two candidate architectures. For each, give a component list, what it does well against those three priorities, what it costs us, and what I would regret in two years. Ask me up to five questions first if the answer depends on something I have not told you."

    The second prompt supplies context, ranked drivers, constraints, the output shape and an invitation to ask questions. That is the same information a human consultant would need. Writing it also forces you to do the framing work, which is half the value.

A reliable structure for any substantial prompt: **role and audience, context, task, constraints, output format, and "tell me your assumptions and what you are unsure of".** Then iterate. The first answer is a draft to push against, not a result.

## Verifying what it gives you

Models are fluent whether right or wrong. Your verification habits are what make their output safe to use.

**Methods:**

- **Go to the primary source.** For any fact about a service, read the provider's current documentation. Ask the assistant which page to look at, then actually open it.
- **Run it.** Code, queries, infrastructure templates and command lines are verified by execution in a safe environment, not by reading.
- **Ask for assumptions and confidence.** "What did you assume? Which parts of this are you least sure of?" produces a useful list of what to check first.
- **Ask for the opposite.** "Now argue this is wrong." If the counter-argument is strong, you have more work to do.
- **Cross-check numbers yourself.** Redo any arithmetic that matters.
- **Use a second opinion carefully.** A different model, or the same one in a fresh session, can catch errors. Agreement between models is weak evidence. It is not verification.

!!! danger "Never trust these unverified"
    - **Service limits, quotas and SLA figures.** They change, and models often recall old or invented values.
    - **Prices.** Always from the current pricing page or calculator.
    - **Feature availability by region or tier,** and whether something is generally available or still in preview.
    - **Version-specific behaviour, API parameters and command-line flags.**
    - **Compliance and legal statements,** such as whether a service is certified for a given standard.
    - **Citations, quotations, statistics and benchmark results.** Models fabricate convincing references.
    - **Security configurations.** Generated policies and network rules are frequently too permissive.
    - **Anything about your own organization** that you did not supply in the prompt.

A simple working rule: AI output may shape your thinking freely. Before anything from it enters a document with your name on it, the facts in it get checked against a source you could show a reviewer.

## Confidentiality and client data

Treat an AI tool like any other third-party processor.

- **Use only tools your organization has approved,** under an enterprise agreement, for work material. Consumer versions often have different data-use terms.
- **Know the classification of what you paste.** Client names, architecture diagrams of production systems, credentials, personal data, unreleased financials and security findings are all sensitive.
- **Never paste secrets:** keys, passwords, tokens, connection strings. Redact them from logs and configuration first.
- **Anonymize when you can.** "A regional bank with 2 million customers" serves most purposes as well as the client's name.
- **Check the client's rules.** Some contracts forbid sending their material to any AI service. Ask if unsure.
- **Be open about it.** If AI contributed materially to a deliverable, follow your organization's disclosure policy. Trust survives disclosure. It does not survive being found out.

The fuller treatment of data governance is in [AI risk, security and evaluation](security-governance.md).

## AI-assisted delivery and what it means for architecture

Development teams now work with coding assistants and, increasingly, with agents that take a task description and produce a multi-file change with tests. Code is being written faster than before. That changes where architecture effort belongs.

**When code is cheap, structure matters more.** A team producing three times as much code produces three times as much to review, integrate and maintain. Without clear boundaries, the result is a large, inconsistent codebase that nobody fully understands. The architectural practices that restrain this become more valuable, not less:

- **Clear module boundaries and contracts.** An agent working inside one well-defined module with a stable interface does good work. An agent let loose on a tangled codebase spreads the tangle.
- **Golden paths.** Templates and platform defaults for a new service, pipeline and deployment, so that generated code starts from the organization's standards. See [operations, observability and delivery](../fundamentals/operations.md).
- **Automated guardrails.** Tests, static analysis, security scanning, policy as code and architecture fitness checks in the pipeline. These are the only review that scales with machine-speed output.
- **Human review where judgment is needed,** concentrated on design, security-sensitive changes and anything the automated checks cannot assess.

**Specifications and ADRs become working inputs.** Coding agents perform far better with context: what the system is for, the conventions, the decisions already made and why. The documents architects have always been told to write, and often skipped, are now read on every task by a very literal colleague. A repository with a short architecture overview, current ADRs and stated conventions gets consistent output. One without gets a different style in every file. Writing things down has finally acquired an immediate payoff.

**Accountability is unchanged.** Generated code that reaches production is the team's code. The architect's concern is that the system of checks is strong enough for the speed.

## Designing systems that agents will use

A growing share of the callers of your systems will be AI agents acting for people. Design for them deliberately.

- **Clean, consistent, well-described APIs.** An agent chooses and fills in calls from the description. Precise names, typed parameters, examples and clear error messages directly improve its accuracy.
- **Machine-readable documentation,** such as OpenAPI specifications, kept current.
- **Idempotency.** Agents retry. An operation that can safely be repeated, using an idempotency key, prevents duplicate orders and payments. See [integration, APIs and messaging](../fundamentals/integration.md).
- **Authorization on behalf of a user.** The agent acts with a specific person's delegated, scoped, time-limited permissions, never with a shared super-user credential.
- **Separate read from write, and offer a dry run.** Let a caller preview the effect of an action before committing it.
- **Rate limits and quotas per caller.** An agent in a loop can generate traffic no human would.
- **Audit trails that distinguish a person from an agent acting for that person.**

None of this is new. It is good API design, with the stakes raised because the consumer is literal-minded, fast and persistent.

## Skills that become more valuable

| Skill | Why it appreciates |
| --- | --- |
| Problem framing | A model answers the question it is asked. Asking the right one is the scarce part. |
| Trade-off judgment in context | The model knows general patterns, not your team's skills, politics, contracts and history. |
| Stakeholder trust | People accept a hard recommendation from a person they trust and who will be there afterwards. |
| Systems thinking | Seeing second-order effects across technology, people and money. |
| Evaluation literacy | Knowing how to tell whether an AI system, or an AI's output, is good. |
| Clear writing | It is now both how you communicate with people and how you instruct machines. |
| Verification discipline | The more that is generated, the more the person who checks is worth. |

These are the subjects of the Mindset section of this guide. The fundamentals were the right place to start.

## Staying current without drowning

The volume of AI news is designed to make you feel behind. Almost none of it changes an architectural decision. A sustainable routine:

- **Weekly, 30 minutes:** skim the release notes for the one or two AI platforms your organization uses, and one curated newsletter. Note anything that changes a constraint: a new limit, a price change, a retirement date, a capability you had ruled out.
- **Monthly, two hours:** build something small with a feature you have not used. Hands-on beats reading, and an hour of trying a thing replaces ten hours of opinions about it.
- **Quarterly:** revisit the review triggers on your AI-related decisions. Has a model, price or capability changed enough to reopen one?
- **Ignore:** benchmark leaderboards, launch-day excitement, and predictions. Wait for a capability to matter to a real requirement.

Sort every item into "changes a concept", which is rare and worth your time, or "changes a product detail", which you can look up when you need it.

## Talking to executives about AI

!!! example "Worked dialogue: 'We need an AI strategy'"
    The chief operating officer of a logistics company stops you after a meeting.

<div class="ap-dialogue" markdown>

**COO:** The board keeps asking what we are doing about AI. Our competitors are announcing things every week. I need an AI strategy by next month. What should we buy?

**You:** I can help with that. Before we talk about what to buy, can I ask what the board is worried about: falling behind on cost, on customer experience, or on being seen to act?

**COO:** Honestly, all three. But cost is the one I answer for.

**You:** Then let's start there. Where do your people spend the most time handling documents, emails or repetitive questions?

**COO:** Customs paperwork. And the customer service team answering "where is my shipment" all day.

**You:** Those are both good candidates, for different reasons. Shipment status is mostly a data lookup with a conversational front end: low risk, quick to pilot, and we can measure it by how many contacts are resolved without an agent. Customs documents are higher value and higher risk, because a mistake has legal consequences, so that one would start with AI preparing the paperwork and a person approving it.

**COO:** Can't it just do the customs forms automatically? That's where the money is.

**You:** It may get there. These systems are very good at reading and drafting, and they do make mistakes that look convincing. I would want three months of evidence on how often the drafts are right before removing the check. If they are right 99 percent of the time on a category of form, we automate that category. That is how we get the saving without the fine.

**COO:** And the strategy document?

**You:** I would keep it to two pages. Three things: the two pilots with a number each will be judged on; the guardrails, meaning what data can go where and who approves what; and the foundation we build once and reuse, so the second and third projects are faster. I would not commit to a big platform purchase until the pilots tell us what we actually need.

**COO:** What will it cost?

**You:** For the pilots, modest. I can give you a range by Friday, with the assumptions shown. The model usage is usually the small part. The real cost is people's time to get the data and the process right.

</div>

What happened here: you did not lecture on technology, did not promise transformation, and did not dismiss the request. You converted "AI strategy" into two measurable business problems, set an honest expectation about error, proposed a path from assisted to automated based on evidence, and committed to a costed next step. That is the same pattern as the pushing-back example in [decision making](../mindset/decision-making.md).

Phrases worth keeping:

- "What would we measure to know it worked?"
- "It is very capable and it is sometimes wrong, so the design question is who catches the errors."
- "Let's start with a person in the loop and earn the automation."
- "The model is the cheap part. The data and the process are the project."

## AI and imposter syndrome

An AI assistant can feed imposter syndrome or shrink it, depending on how you use it.

It feeds it when you use it to hide: pasting in answers you do not understand, hoping nobody probes. That produces exactly the exposure you fear, because you cannot defend the second question.

It shrinks it when you use it to learn and rehearse in private. Ask the embarrassing basic question you would not ask a colleague. Have it quiz you before a design review: "Ask me the ten hardest questions about this design, one at a time, and critique my answers." Have it explain a term from a meeting within a minute of hearing it. Walk into the room having already heard the objections.

Every architect now has a patient tutor and a sparring partner available at any hour. The colleagues who seem to know everything are, more and more, simply the ones who use it this way and then verify. More on the underlying patterns in [imposter syndrome and confidence](../mindset/imposter-syndrome.md).

## Common mistakes

- **Asking without context,** then concluding the tool is useless when the answer is generic.
- **Accepting the first answer.** The value is in the second and third round.
- **Pasting unverified facts into a deliverable,** especially limits, prices and citations.
- **Asking it to make the decision** instead of asking it to widen the options and attack your reasoning.
- **Using unapproved tools with client material.**
- **Letting it do the thinking you needed to do yourself.** If you could not explain the design without the transcript, you are not ready to present it.
- **Treating generated code as reviewed code.**
- **Chasing every announcement** instead of building one small thing a month.

## Check yourself

??? question "An assistant tells you a managed queue service supports 10,000 messages per second per queue. What do you do before that number goes in your design?"
    Open the provider's current quotas page and confirm it for the specific service tier and region. Limits are one of the categories models most often get wrong or out of date. If the design depends on it, consider a short spike to confirm under your own payload.

??? question "Why does telling the assistant to write 'TO CONFIRM' for missing information improve a drafted ADR?"
    Without it, the model fills gaps with plausible invention, and fabricated details sit unnoticed among real ones. The instruction converts gaps into visible questions, which keeps the draft honest and gives you a list of what to find out.

??? question "Your team's output of code has doubled since adopting coding agents. What architectural investments become more important, and why?"
    Clear module boundaries and contracts, golden-path templates, automated tests and policy checks in the pipeline, and written conventions and ADRs in the repository. More code arrives faster than people can review line by line, so quality has to be enforced by structure and automation, and agents produce more consistent work when given explicit context.

??? question "Name three properties of an API that make it safer for AI agents to call."
    Any three of: idempotent write operations with idempotency keys; scoped, delegated, per-user authorization; precise descriptions and typed parameters; a dry-run or preview mode; per-caller rate limits; clear error messages; an audit trail that records the agent and the person it acted for.

??? question "An executive asks 'what AI should we buy?'. What is your first move?"
    Turn the question from a purchase into a problem: ask what outcome they are after and where time or money is being lost. Then propose one or two measurable pilots with a person in the loop, the guardrails, and a costed next step. Avoid both hype and dismissal.

??? question "Two different models agree on an answer. How much confidence does that give you?"
    Some, not much. Models are trained on overlapping data and can share the same error. Agreement helps you prioritize what to check. Verification still means a primary source or running it.

## Practice

Use an approved AI assistant on a real piece of work this week, and keep a short log.

1. Pick a technology you will need soon and do not know. Use the exploration prompt. Write down three claims from the answer and verify each against official documentation. Record how many were fully correct.
2. Take a decision you are currently facing. Use the options and counter-arguments prompt. Note one option or objection you had not considered.
3. Paste a design you wrote, with sensitive details removed, and use the review prompt. List the gaps it found that were real.
4. Ask it to quiz you on that design with ten hard questions. Note the two you answered worst and go and learn them.
5. Write five lines on what you will and will not use it for from now on, and what your verification rule is.

The verification count in step 1 is the point. It calibrates your trust from experience instead of from marketing or from fear.

## Go deeper

- Ethan Mollick, *Co-Intelligence*. Practical habits for working alongside AI and understanding where it helps and where it misleads.
- Gregor Hohpe, *The Software Architect Elevator*. The executive-conversation skills that the dialogue above relies on.
- The prompt engineering guides in the official documentation of the major model providers. Short, concrete and regularly updated.
- Birgitta Böckeler's articles on AI-assisted software delivery on Martin Fowler's website, for grounded observations from real teams.
- The DORA research programme's reports on AI-assisted software development, for evidence about delivery performance.
- Your own organization's acceptable-use policy for AI tools. Read it before anything else on this list.

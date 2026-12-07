# How to use this guide

<p class="ap-meta">Start · About 15 minutes</p>

!!! abstract "What this page covers"
    - Who the guide is for and what it assumes.
    - How it is organized and how each chapter works.
    - Four routes through it, depending on your situation.
    - A sixteen-week schedule, and how to study so that it sticks.

## Who this is for

You work in IT already: as a developer, a systems or network engineer, a database or security specialist, in support, in delivery, or in consulting. You have some hands-on experience with a cloud platform. You want to become a Solution Architect or Cloud Solutions Architect, or you have recently become one and would like to feel less like you are improvising.

The guide assumes you know what a virtual machine, a database, an API and a load balancer are. It does not assume you have designed a system end to end, written an architecture decision record, run a discovery workshop, estimated a cloud bill or presented to a steering committee. Those are what it teaches.

## What "ready" means

Finishing this guide will not make you know everything. Nobody in this role does. What it aims to give you is:

- **A method** for problems you have not seen before: how to frame them, what to ask, how to compare options and how to decide.
- **A working map** of the technical territory, vendor-neutral and then cloud-specific, deep enough to ask specialists the right questions and to spot a design that will not work.
- **Fluency in the artifacts** of the job: requirements catalogues, diagrams, decision records, cost estimates, design documents.
- **Realistic expectations** of what the role is, so that not knowing something feels like a normal Tuesday and not like exposure.

If you can do the [capstone](../practice/capstone.md) at the end and defend it to a colleague, you are ready to take on the role.

## How the guide is organized

| Part | What it covers | Chapters |
| --- | --- | --- |
| **Start** | The role, this page, and a baseline self-assessment | 3 |
| **Mindset** | How architects think, decide, ask, specify and communicate; handling imposter syndrome | 7 |
| **Fundamentals** | Vendor-neutral architecture: system design, patterns, data, integration, networking, security, reliability, operations, cost | 9 |
| **Cloud** | Applying it on AWS, Azure and Google Cloud: service map, frameworks and landing zones, compute, storage, networking, security, migration, hybrid | 8 |
| **AI** | What architects need to know about AI: fundamentals, solution patterns, risk and evaluation, platforms and cost, and using AI in your own work | 5 |
| **Practice** | The job end to end: engagement lifecycle, deliverables, three full case studies, certifications, interviews, first 90 days, capstone | 9 |
| **Reference** | Discovery question bank, review checklists, glossary, reading list | 4 |

The order is deliberate. Mindset comes before technology because it is what makes technical knowledge usable, and because it does not go out of date.

## How each chapter works

Every chapter has the same shape.

- **What you will be able to do.** The outcomes. If you can already do all of them, skim the chapter and try the questions at the end.
- **The body.** Concepts, decision guidance and at least one worked example with realistic numbers.
- **Common mistakes.** What people actually get wrong.
- **Check yourself.** Questions with collapsed model answers. Answer in your head or on paper *before* opening each one.
- **Practice.** One exercise that produces something tangible. This is where most of the learning happens.
- **Go deeper.** A short list of books and official documentation for when you need more.

At the bottom of each chapter is a **Mark chapter complete** button. Your progress appears on the [home page](../index.md) and as ticks in the navigation. It is stored only in your own browser. Nothing is sent anywhere, and it will not follow you to another device.

## Four routes through

=== "The full path"

    For anyone with three to four months. Work through every part in order at five to seven hours a week, following the schedule below. Do the practice exercises. This is the route the guide was designed for.

=== "I start the role in two weeks"

    Read these ten, in this order, and come back for the rest once you have started:

    1. [What architects actually do](the-roles.md)
    2. [The architect's mindset](../mindset/architect-mindset.md)
    3. [Asking the right questions](../mindset/asking-questions.md)
    4. [Decision making and trade-offs](../mindset/decision-making.md)
    5. [Requirements and quality attributes](../mindset/requirements.md)
    6. [Communication and stakeholders](../mindset/communication.md)
    7. [Imposter syndrome and confidence](../mindset/imposter-syndrome.md)
    8. [Deliverables and templates](../practice/deliverables.md)
    9. [Your first 90 days](../practice/first-90-days.md)
    10. One [case study](../practice/case-study-migration.md), whichever is closest to your work

    Keep the [discovery question bank](../reference/question-bank.md) and the [design review checklists](../reference/checklists.md) open in a tab.

=== "I'm strong technically, weak on the rest"

    Read all of Mindset and all of Practice properly. Use the [self-assessment](self-assessment.md) to pick the Fundamentals, Cloud and AI chapters you need, and take the check-yourself questions in the others to confirm you can skip them.

=== "I have an interview coming"

    [Interviews](../practice/interviews.md) first, then [system design fundamentals](../fundamentals/system-design.md), [decision making](../mindset/decision-making.md), [asking the right questions](../mindset/asking-questions.md) and one case study. Practise the system design method aloud, with a timer.

## A sixteen-week schedule

Five to seven hours a week: roughly half reading, half doing the practice exercises.

| Week | Chapters | Produce |
| --- | --- | --- |
| 1 | Start (all three); The architect's mindset | Your baseline scores; a one-page description of a system you know |
| 2 | Critical thinking; Decision making and trade-offs | A retrospective ADR |
| 3 | Asking the right questions; Requirements and quality attributes | A discovery summary; a quality attribute catalogue |
| 4 | Communication and stakeholders; Imposter syndrome and confidence | A context and container diagram; an evidence file |
| 5 | System design fundamentals; Architecture styles and patterns | A capacity estimate; a style recommendation |
| 6 | Data architecture; Integration, APIs and messaging | A data store selection; an integration design |
| 7 | Networking; Security architecture | An IP address plan; a threat model |
| 8 | Reliability; Operations; Cost and FinOps | A failure mode analysis; an operability section; a cost estimate |
| 9 | Cloud foundations; Frameworks and landing zones; Compute | A service mapping; a compute decision |
| 10 | Cloud storage and databases; Cloud networking; Cloud security and governance | A network design; a security baseline |
| 11 | Migration and modernization; Hybrid, multi-cloud and edge | A portfolio classification; an exit-cost assessment |
| 12 | AI fundamentals; Generative AI solution patterns; AI risk, security and evaluation | A use-case triage; an evaluation plan |
| 13 | AI platforms, operations and cost; Working with AI; Engagement lifecycle; Deliverables | An AI cost model; a one-page solution overview |
| 14 | The three case studies | Your answers to each study's closing questions |
| 15 | Certifications; Interviews; Your first 90 days | A study plan; a 30-60-90 plan |
| 16 | Capstone and readiness check | The capstone deliverables |

If a week slips, let it slip. Consistency over months matters more than the pace.

## How to study so that it sticks

- **Answer before you reveal.** The check-yourself questions only work if you commit to an answer first. Recalling is what builds memory; rereading mostly builds familiarity.
- **Do the practice on real material.** Use a system you work on wherever you can. A retrospective ADR about a decision your own team made teaches more than any invented case.
- **Keep everything you produce.** Put each exercise output in one folder. By week 16 you will have a portfolio of ADRs, diagrams, estimates and plans: evidence for interviews, and for yourself.
- **Explain it to someone.** After each chapter, give a colleague the three-minute version. Where you stumble is where you have not understood yet.
- **Get hands-on alongside.** For the Cloud chapters especially, build small things in a free-tier or sandbox account with a budget alert set. Reading about a load balancer and configuring one are different kinds of knowing.
- **Study with one other person** if you can. Reviewing each other's exercises is practice for design reviews.
- **Use an AI assistant as a tutor and a critic,** not as an answer key. Ask it to quiz you, to find holes in your design, or to explain something a different way. Verify any facts it gives you about services, limits and prices. [Working with AI as an architect](../ai/working-with-ai.md) covers how.

## About currency

Principles and methods in this guide will hold for years. Product names, service limits, prices, certification exam codes and anything about AI models will not. Where the guide names something that changes, it says so. Before you rely on a specific limit or price in real work, check the provider's current documentation. That is what experienced architects do too.

If you find something out of date or wrong, the guide is open to contributions. See the repository's contributing notes.

## Next

Read [what architects actually do](the-roles.md), then take the [baseline self-assessment](self-assessment.md).

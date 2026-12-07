# AI fundamentals for architects

<p class="ap-meta">AI · About 50 minutes</p>

!!! abstract "What you will be able to do"
    - Place any AI proposal on one map: rules, predictive machine learning, or generative AI, and say which fits.
    - Explain how a large language model works at the level needed to design around it: tokens, context, inference, non-determinism and hallucination.
    - Describe embeddings and vector search in two plain sentences.
    - Choose between prompting, retrieval, tool use and fine-tuning as ways to adapt a model.
    - Name the ways an AI workload differs architecturally from conventional software, and qualify whether a use case is an AI problem at all.

## Why this matters

Within your first months as an architect, somebody senior will say "we need to use AI for this" and look at you. You do not need to be a data scientist to answer well. You need a working mental model of what these systems are, what they are reliably good at, where they fail, and what they cost. That is an architecture conversation, and it is the same kind of conversation you already have about databases and networks.

The risk for a new architect is not ignorance of the mathematics. It is bluffing: nodding along to vocabulary, approving a design you cannot reason about, or promising an outcome the technology cannot deliver. This chapter gives you enough of the mechanics that you can ask sharp questions and spot a bad idea early. The next four chapters build on it: [solution patterns](solution-patterns.md), [risk, security and evaluation](security-governance.md), [platforms, operations and cost](platforms-cost.md), and [working with AI yourself](working-with-ai.md).

One warning before we start. Product names, model versions, prices and limits in this field change every few months. This module teaches the concepts that have stayed stable and uses figures that are clearly illustrative. Before you put a number in a design, check the provider's current documentation.

## The landscape in one map

The terms nest inside each other.

```mermaid
flowchart TD
    A["Artificial intelligence: any system that performs tasks we associate with intelligence"] --> B["Machine learning: systems that learn patterns from data instead of being given rules"]
    B --> C["Deep learning: machine learning with large neural networks"]
    C --> D["Generative AI: models that produce new text, images, audio or code"]
    D --> E["Large language models: generative models trained on text, and increasingly images and audio"]
```

In practice you will meet three families of solution, and the first architectural decision is which family the problem belongs to.

| Family | How it works | Good at | Typical examples |
| --- | --- | --- | --- |
| Rules and conventional code | A person writes the logic | Anything that must be exact, explainable and auditable | Pricing, tax, eligibility, routing by known fields |
| Predictive machine learning | A model is trained on labelled historical data to predict a number or a category | High-volume, structured, repeatable predictions with millisecond latency | Fraud scoring, demand forecasting, churn prediction, recommendations, anomaly detection |
| Generative AI | A very large pre-trained model produces content in response to instructions | Unstructured language and images: reading, summarizing, drafting, extracting, classifying with little or no training data, conversing | Assistants, document processing, code generation, search over documents |

The hype is concentrated on the third row, and that distorts judgment. A fraud model that scores 2,000 card transactions a second from tabular features is a predictive machine learning problem. Putting a language model in that path would be slower, far more expensive and less accurate. A premium calculation that a regulator will audit is a rules problem. Generative AI earns its place when the input or output is messy human language or imagery, when some error is tolerable or catchable, and when writing rules would be impossible.

!!! tip "A sentence to practise"
    "Before we pick a model, which kind of problem is this: exact logic, a prediction from structured data, or understanding and producing language?" Asking this calmly in the first meeting saves months.

## How a large language model works, at architect depth

You need six ideas.

**Tokens.** A model does not read words. Text is split into tokens, which are word fragments. As a rule of thumb for English, 1,000 tokens is about 750 words. Everything is measured in tokens: how much the model can read, how much it can write, how fast it responds and what you pay.

**Next-token prediction.** A language model is a function that takes a sequence of tokens and produces a probability for every possible next token. It picks one, appends it, and repeats. That is all generation is. The apparent reasoning, style and knowledge emerge from doing this with a network of billions of parameters trained on an enormous body of text. Two consequences follow. Output arrives one token at a time, so long answers take longer. And the model has no built-in notion of true and false, only of likely and unlikely.

**Training versus inference.** Training is the expensive, one-off process of setting the model's parameters, done by the model provider over weeks on thousands of accelerators. Inference is running the finished model to answer a request. Almost everything you design is inference. The model does not learn from your requests during inference. Whatever it should know about your business has to be supplied in the request, every time.

**The context window.** The model can only consider a limited number of tokens at once: the instructions, any documents you include, the conversation so far and its own answer in progress. That limit is the context window. Models are stateless between calls. A chat application creates the illusion of memory by resending the conversation history with every request, which is why long conversations get slower and more expensive. Context windows have grown very large, but quality tends to fall as you fill them, and you pay for every token on every call.

**Temperature and non-determinism.** When choosing the next token, the model samples from the probability distribution. A setting called temperature controls how adventurous that sampling is. Even at the lowest setting, do not assume the same input will give the same output. This breaks an assumption that almost all conventional software and testing rely on.

**Knowledge cutoff and hallucination.** The model's knowledge stops at the date its training data was collected. It knows nothing about last week or about your private systems. When asked something it does not know, it does not reliably say so. It produces the most plausible continuation, which can be a fluent, confident and entirely invented answer. This is called hallucination, and it is not a bug that will be fixed in the next release. It is a direct consequence of how the model works. Rates fall as models improve, and grounding the model in supplied documents reduces it sharply, but your design must assume it happens and decide who or what catches it.

!!! warning "The design implication"
    Treat model output the way you treat input from an untrusted but talented contractor: often excellent, sometimes wrong, never self-certifying. Every AI design needs an answer to "what happens when the output is wrong, and how would we know?"

## Embeddings and vector search

An embedding model converts a piece of text (or an image) into a list of numbers, typically several hundred to a few thousand of them, called a vector. The useful property is that texts with similar meaning produce vectors that are close together, even when they share no words. "How do I reset my password?" lands near "I'm locked out of my account" and far from "What is the refund policy?".

That gives you search by meaning. You embed your documents once and store the vectors. At query time you embed the question and ask a vector index for the nearest neighbours. This is the foundation of retrieval-augmented generation, covered in [solution patterns](solution-patterns.md). Embeddings are also used for clustering, deduplication, classification and recommendations.

Two things to remember. Embedding models are separate from, and much cheaper than, generative models. And if you change embedding model, you must re-embed everything, because vectors from different models are not comparable.

## Kinds of model

| Distinction | What it means | Why an architect cares |
| --- | --- | --- |
| Foundation model | A large general-purpose model trained once and adapted to many tasks | You almost always start from one. You do not train your own. |
| Large versus small | Parameter count, roughly capability versus speed and cost | Small models can be ten or more times cheaper and several times faster. Many tasks do not need the largest model. |
| Proprietary versus open-weight | Whether the model is only reachable through the vendor's service or its weights can be downloaded and run by you | Open-weight gives control, privacy and fixed-cost hosting. It also gives you the operational burden. |
| Multimodal | Accepts or produces images, audio or video as well as text | Enables document and image understanding without a separate pipeline. |
| Reasoning models | Models, or a mode, that spend extra hidden tokens working through a problem before answering | Better on multi-step problems. Slower and more expensive per request. |
| Embedding models | Produce vectors, not text | Needed for semantic search. Sized and priced separately. |

Vendors release new models constantly and retire old ones on a published schedule. Design so that the model is a replaceable component behind an interface, never a hard-coded assumption.

## What these models can and cannot do

Reliable strengths: summarizing, rewriting and translating; extracting fields from unstructured text; classifying text with few or no examples; answering questions from supplied documents; drafting text and code; turning a loosely worded request into a structured call to an API.

Hard limits that do not go away with a better prompt:

- **No guarantee of correctness.** Output is probable, not verified.
- **No knowledge of anything outside training data and the current context.**
- **Weak at exact arithmetic and at counting** unless given a tool such as a calculator or code execution.
- **No stable memory** beyond what you resend or store yourself.
- **Not deterministic,** so identical tests can pass and then fail.
- **Susceptible to instructions hidden in the content they read,** covered under prompt injection in [AI risk, security and evaluation](security-governance.md).
- **Not accountable.** A model cannot own a decision. A person or the organization does.

## The machine learning lifecycle in brief

When you train or fine-tune a model, as you will with predictive machine learning, the lifecycle looks different from software delivery and you should recognize its stages.

1. **Data.** Collect, clean and label. This is typically most of the effort and the main source of failure.
2. **Training.** Fit a model to the data. Experiments are tracked so results can be reproduced.
3. **Evaluation.** Measure on data the model has not seen, against a metric the business agreed to.
4. **Deployment.** Serve the model behind an endpoint or run it in batch.
5. **Monitoring.** Watch input data and prediction quality in production.
6. **Retraining.** The world changes, so the model's accuracy decays. This is called **drift**. A fraud model trained before a new payment method existed gets worse without any code change.

**MLOps** is the practice of automating this loop: versioned data and models, reproducible training pipelines, automated evaluation gates, and monitoring for drift. With generative AI you usually skip training, but the same discipline reappears as versioned prompts, evaluation suites and quality monitoring, described in [AI platforms, operations and cost](platforms-cost.md).

## Four ways to adapt a model: a ladder

A foundation model knows nothing about your organization. There are four ways to close that gap. Treat them as a ladder and climb only as far as you must, because each rung costs more and is harder to change.

| Rung | What you do | Choose it when | Cost and effort |
| --- | --- | --- | --- |
| 1. Prompting | Write clear instructions, give examples, specify the output format | The model already has the knowledge and skill; you are shaping behaviour | Hours to days. Always start here. |
| 2. Retrieval | Fetch relevant content from your own data at request time and put it in the context | The model needs facts it was not trained on: your documents, policies, product data, anything that changes | Weeks. Needs an ingestion pipeline and a search index. |
| 3. Tool use | Let the model request calls to your APIs, which your code executes | The model needs live data or must take actions: look up an order, create a ticket, run a calculation | Weeks. Needs well-designed, safe, permission-checked tools. |
| 4. Fine-tuning | Continue training the model on your own examples | You need a consistent style or format, a narrow skill, or a small cheap model to match a large one on one task, and you have hundreds to thousands of good examples | Weeks to months, plus retraining every time the base model changes. |

The most common mistake is jumping to rung 4 because "we need it to know our data". Fine-tuning teaches behaviour, not facts. It is a poor way to give a model knowledge, because the knowledge is frozen at training time, cannot cite a source and cannot respect per-user permissions. For knowledge, use retrieval. Most successful enterprise systems combine rungs 1 to 3 and never reach 4.

## How AI workloads differ from conventional software

This is the heart of the chapter. If you carry over the assumptions of conventional systems, your design will be wrong in predictable ways.

| Concern | Conventional software | Generative AI workload |
| --- | --- | --- |
| Behaviour | Deterministic. Same input, same output. | Probabilistic. Same input, varying output. |
| Verification | Unit and integration tests with exact assertions | Evaluation: scoring many outputs against criteria and tracking a pass rate |
| Definition of done | All tests pass | Quality reaches an agreed threshold on a representative test set |
| Cost driver | Compute time, mostly independent of content | Tokens in and out. Cost scales with how much text each request carries. |
| Latency | Milliseconds, fairly stable | Seconds, proportional to output length, variable |
| Capacity limit | Your CPU and memory | Provider rate limits in requests and tokens per minute, and accelerator availability |
| Where the value comes from | Code | Your data, your evaluation set and your integration. The model is a commodity you rent. |
| Change | You control releases | The model underneath you is updated and deprecated on the provider's schedule |
| Failure mode | Errors and crashes | Fluent wrong answers that look like success |
| Security boundary | Code and data are separate | Instructions and data share one channel, so content can act as instructions |

The last two rows deserve emphasis. A conventional system that fails tells you. An AI system that fails often returns HTTP 200 and a well-written paragraph. Monitoring for errors is not enough; you have to monitor for quality.

## Is this an AI problem at all?

Before any design work, run the proposal through these questions. They are the AI-specific version of the discovery habits in [asking the right questions](../mindset/asking-questions.md).

- [ ] **What is the business outcome,** and how is the task done today? If nobody can describe the current process, AI will not fix it.
- [ ] **Is the input or output unstructured** language, documents or images? If everything is structured fields, look at rules or predictive machine learning first.
- [ ] **Could explicit rules do it?** If a competent person can write the logic down completely, write code.
- [ ] **What happens when it is wrong?** Who notices, how fast, and what does a wrong answer cost? Is there a human reviewer or an automatic check?
- [ ] **Can "good" be defined and measured?** If you cannot build a test set with expected results, you cannot tell whether it works.
- [ ] **Is the data available, of decent quality, and are you permitted to use it this way?**
- [ ] **Does the latency fit?** Seconds are fine for a drafted email, not for a payment authorization.
- [ ] **Does the unit cost fit?** Cost per interaction times volume, against the value of each interaction.
- [ ] **Who is accountable** for the outcome once it is live?

### Worked example: triaging five proposals

!!! example "Scenario (illustrative)"
    A mid-sized insurer holds an "AI ideas" workshop. Five proposals reach you for an architectural opinion before any budget is assigned.

**1. Extract fields from scanned claim forms and supporting letters.** Today, twelve staff retype data from PDFs. Input is unstructured and varied; rules have been tried and failed on handwriting and free-text letters. Errors are catchable: extracted fields can be validated against policy records and low-confidence items sent to a person. **Verdict: strong fit.** Multimodal extraction with structured output, validation rules after the model, and a human review queue. Measure with a labelled set of a few hundred historical forms.

**2. Score card payments for fraud in real time.** Input is structured transaction data, volume is thousands per second, the decision is needed in under 100 milliseconds, and years of labelled history exist. **Verdict: not a generative AI problem.** This is predictive machine learning, and the company's existing gradient-boosted model is the right tool. A language model might later help investigators summarize a flagged case, which is a different and much smaller use case.

**3. An assistant that answers staff questions about underwriting guidelines.** Four thousand pages of guidelines, updated monthly, searched badly today. Input and output are language. A wrong answer matters, but the user is a trained underwriter and the answer can cite the source paragraph. **Verdict: good fit.** Retrieval over the guidelines with citations, so the answer can be checked in one click. Fine-tuning would be the wrong approach, because the guidelines change monthly. The [AI knowledge assistant case study](../practice/case-study-ai.md) designs a system of this type end to end.

**4. Use a language model to calculate premiums.** The proposer wants "more intelligent pricing". Premiums must be exact, reproducible, explainable to a regulator and identical for identical inputs. **Verdict: no.** This is rules plus actuarial models. A language model here fails on determinism, auditability and arithmetic. If the real wish is better risk features, that is a predictive modelling project.

**5. An agent that settles claims under 2,000 automatically.** Attractive volume, but the action is consequential: paying money on the basis of documents supplied by the claimant, who has an incentive to manipulate them. **Verdict: redesign.** Split it. Let the model do what it is good at: read the claim, check it against the policy, summarize and recommend with reasons. Let a deterministic rules layer decide what is eligible for straight-through payment, with hard limits, fraud scoring from proposal 2, sampling for audit, and a person approving everything else. Autonomy can widen later as evidence accumulates.

Notice the pattern. Two of five are clear yes, two are no, and one is "yes to part of it, with controls". That is a typical ratio, and being the person who can sort them in an afternoon, with reasons, is exactly the value an architect brings.

## Vocabulary you must be fluent in

| Term | Plain meaning |
| --- | --- |
| Prompt | The full input sent to the model: instructions plus content |
| System prompt | The standing instructions set by the application, as opposed to what the user types |
| Token | A fragment of text; the unit of measure for limits and billing |
| Context window | The maximum tokens a model can consider in one request |
| Inference | Running a trained model to get an output |
| Temperature | Setting that controls randomness of output |
| Hallucination | Fluent output that is not supported by fact |
| Grounding | Supplying source material so answers are based on it, ideally with citations |
| Embedding | A numeric vector representing meaning |
| Vector store | A database or index that finds the nearest vectors |
| RAG | Retrieval-augmented generation: retrieve relevant content, then generate from it |
| Tool use (function calling) | The model asks for an API call; your code runs it and returns the result |
| Agent | A model run in a loop that chooses its own next steps and tool calls toward a goal |
| Fine-tuning | Further training a model on your examples |
| Guardrails | Checks on input and output that block or correct unwanted content |
| Evals | Systematic tests that score output quality |
| Drift | Decline in model performance as real-world data moves away from training data |
| Time to first token | How long before the first part of an answer appears |

## Common mistakes

- **Starting from the technology.** "We need a use case for AI" is the wrong way round. Start from a costly problem.
- **Using a language model where rules or predictive ML fit,** paying more for a worse result.
- **Treating a demo as proof.** Ten hand-picked prompts that work say nothing about the thousand real ones. Insist on an evaluation set.
- **Fine-tuning to add knowledge.** Use retrieval for facts and keep fine-tuning for behaviour.
- **Assuming the model remembers.** It is stateless. Memory is something you build and pay for.
- **Ignoring wrong-answer handling.** No design is complete without it.
- **Hard-coding one model.** It will be deprecated. Put it behind an interface.
- **Promising deterministic behaviour,** such as "it will always answer the same way", to a stakeholder who will hold you to it.

## Check yourself

??? question "A stakeholder says the assistant 'learned' something wrong from a user yesterday and is now telling everyone. What is the likely real explanation?"
    Models do not learn from requests during inference. Either the application stores conversation or memory data and is feeding it back into the context, or the wrong content is in the retrieval index, or it is coincidence and the model produces that error independently. Investigate what the application puts into the prompt, not the model's weights.

??? question "Why is 'the model will be more accurate in the next version' not a mitigation for hallucination?"
    Because hallucination follows from how generation works: the model produces likely text, not verified text. Better models reduce the rate but never to zero. The mitigation has to be in the design: grounding in sources, citations, validation, human review where consequences are high, and measuring the error rate.

??? question "A team wants to fine-tune a model on the company's 3,000 policy documents so it can answer staff questions. What do you recommend instead, and why?"
    Retrieval. The documents change, answers need to cite a source, and different staff may be entitled to see different documents. Fine-tuning freezes knowledge at training time, gives no citations, cannot enforce permissions, and must be redone when the base model is replaced. Retrieval handles all four.

??? question "Give two reasons a real-time fraud check should not call a large language model."
    Latency and cost at volume: language models respond in seconds and are priced per token, while fraud scoring needs milliseconds at thousands of transactions per second. Also fit: the data is structured and labelled history exists, which is exactly what predictive machine learning is designed for and does more accurately.

??? question "What is the single biggest difference in how you test an AI feature compared with a conventional one?"
    You cannot assert an exact expected output, because output varies. You build a representative set of inputs with criteria for a good answer, score the outputs, and track the pass rate against an agreed threshold. Testing becomes measurement, and it continues in production.

??? question "Why does a long chat conversation cost more per message than a short one?"
    The model is stateless, so the application resends the whole conversation history with each new message. Input tokens grow with every turn, and you pay for all of them each time.

## Practice

Take three AI ideas you have heard at work, or invent three for your current organization. For each, write half a page:

1. The business outcome and how the task is done today.
2. Which family it belongs to: rules, predictive machine learning or generative AI, and why.
3. What a wrong output would cost and who or what would catch it.
4. How you would measure "good": describe ten test cases you would put in an evaluation set.
5. Your verdict: proceed, do not proceed, or redesign, in one sentence a non-technical sponsor would understand.

Keep the result. You will extend one of them into an architecture in the next chapter.

## Go deeper

- Chip Huyen, *AI Engineering*. The most complete single book on building applications with foundation models.
- Jay Alammar and Maarten Grootendorst, *Hands-On Large Language Models*. Visual explanations of tokens, embeddings and transformers.
- Chip Huyen, *Designing Machine Learning Systems*. The predictive machine learning lifecycle and MLOps.
- D. Sculley and colleagues, "Hidden Technical Debt in Machine Learning Systems". A short paper on why the model is the small part of an ML system.
- Ethan Mollick, *Co-Intelligence*. A non-technical view of what these models are good and bad at.
- The prompt engineering and model overview sections of your chosen provider's official documentation, for current capabilities and limits.

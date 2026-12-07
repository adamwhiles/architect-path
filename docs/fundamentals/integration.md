# Integration, APIs and messaging

<p class="ap-meta">Fundamentals · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Choose between synchronous and asynchronous communication for a given interaction, and explain the coupling each choice creates.
    - Pick an API style (REST, gRPC, GraphQL, webhooks, streaming) and a messaging model (queue, topic, event stream) with reasons.
    - Specify the contract details that make an integration safe: idempotency, error formats, versioning, timeouts and retries.
    - Design a multi-step business flow that stays correct when any single dependency is slow or down.
    - Connect modern services to legacy systems without letting the legacy model leak into everything.

## Why this matters

Very few systems you design will stand alone. A typical solution talks to a payment provider, an identity provider, a CRM, a data warehouse, two internal systems built a decade ago and a partner who only accepts files. The boxes on your diagram are usually the easy part. The arrows are where projects overrun and where production incidents start.

Integration is also where your decisions are hardest to reverse. An internal data model can be refactored. An API that three partners have built against cannot. That makes this a topic where the care described in [decision making and trade-offs](../mindset/decision-making.md) pays for itself.

The central idea of the chapter is simple: **every arrow on your diagram is a dependency, and you must decide what happens when the thing at the other end is slow, down, or answers twice.** If you can answer that for each arrow, you have an integration design. If you cannot, you have a drawing.

## Synchronous or asynchronous: the first decision

In a **synchronous** interaction the caller sends a request and waits for the answer. In an **asynchronous** one the sender hands a message to an intermediary and carries on; the receiver processes it when it can.

The useful way to compare them is by the kinds of coupling they create.

| Coupling | Meaning | Synchronous call | Asynchronous message |
| --- | --- | --- | --- |
| Temporal | Both sides must be up at the same moment | Yes. If the receiver is down, the caller fails or waits. | No. The broker holds the message until the receiver is back. |
| Spatial | The sender must know who and where the receiver is | Yes. The caller needs an address. | Less. The sender knows a queue or topic, not the consumers. |
| Load | A spike on one side becomes a spike on the other | Yes, immediately | No. The queue absorbs the burst and the consumer works at its own pace. |
| Contract | Both sides must agree on the data format | Yes | Yes. Asynchrony does not remove this, and makes breaking changes harder to spot. |

Synchronous calls chain their availability together. If a request passes through four services that are each available 99.9 percent of the time, and all four must answer, the best the chain can do is 0.999 × 0.999 × 0.999 × 0.999, which is about 99.6 percent. That is roughly 35 hours of failed requests a year instead of about 9. (The arithmetic is covered in [system design fundamentals](system-design.md).)

**Choose synchronous when** the caller cannot proceed without the answer (is this card authorized? is this user allowed?), when the user is waiting and the operation is fast, and when the simplicity is worth the coupling.

**Choose asynchronous when** the work can happen later (send the email, update the search index, notify the warehouse), when the receiver is slow or unreliable, when load is bursty, or when several consumers care about the same fact.

What asynchrony costs you: the caller no longer knows the outcome immediately, so you need status tracking; data becomes eventually consistent; debugging means following a message through several hops; and you now operate a broker.

!!! tip "A question that sorts most interactions"
    "Does the caller need the *result* to continue, or only to know that the request was *accepted*?" If acceptance is enough, return `202 Accepted` with a status link and do the work asynchronously.

## API styles

| Style | What it is | Choose it when | Avoid it when |
| --- | --- | --- | --- |
| REST over HTTP with JSON | Resources addressed by URL, manipulated with standard HTTP verbs | Public and partner APIs; broad client support matters; caching helps | You need streaming or very low latency between internal services |
| gRPC | Binary protocol over HTTP/2 with strongly typed contracts defined in Protocol Buffers | Internal service-to-service calls; high call volume; streaming in either direction | Browsers or third parties must call it directly; tooling familiarity is low |
| GraphQL | A single endpoint where the client specifies exactly which fields it wants | Many client types (web, mobile) need different shapes of the same data; aggregation across back ends | Simple CRUD; you rely on HTTP caching; you cannot invest in query cost controls |
| Webhooks | You call the consumer's HTTP endpoint when an event happens | Notifying external parties of events without them polling | The consumer cannot expose an endpoint, or delivery must be strictly ordered |
| WebSockets and server-sent events | A long-lived connection for pushing data to a client | Live dashboards, chat, collaborative editing, progress updates | Ordinary request and response, where they only add connection management |

A common, sensible combination: REST for external consumers, gRPC or REST internally, webhooks for outbound event notification, and a message broker between your own services.

Webhooks deserve one caution. They look simple, but you are making calls to endpoints you do not control. You need signed payloads so the receiver can verify the sender, retries with backoff, a way for consumers to replay missed events, and a policy for endpoints that fail for days.

## API design essentials

The details below are what separate an API that integrates in a week from one that generates support tickets for years. Specify them in the design, not during testing.

**Resources and verbs.** Model nouns (`/orders/8731`, `/customers/42/addresses`), use HTTP verbs for their defined meaning, and use status codes honestly: `400` for a malformed request, `401` unauthenticated, `403` not permitted, `404` not found, `409` conflict, `422` valid syntax but failed business validation, `429` rate limited, `5xx` for your failures.

**Contract first.** Write the OpenAPI (or Protocol Buffers) definition before the code and review it with the consumers. It is far cheaper to change a YAML file than a deployed interface. The contract then drives documentation, client generation, mock servers and contract tests.

**Versioning.** Decide the policy on day one. Adding optional fields is not a breaking change; removing or renaming fields, changing types or changing meaning is. Put a major version in the path (`/v1/`) or a header, support the previous version for a published period, and tell consumers they must ignore fields they do not recognize.

**Pagination.** Never return an unbounded list. Offset pagination (`?page=3`) is simple but gets slow and inconsistent on large, changing data sets. Cursor pagination (`?after=<opaque token>`) is stable and scales, and is the better default.

**Error contract.** One consistent error body across the whole API, with a machine-readable code, a human-readable message and a correlation ID that maps to your logs. The "Problem Details for HTTP APIs" specification from the IETF gives you a standard shape.

**Idempotency.** An operation is idempotent if doing it twice has the same effect as doing it once. `GET`, `PUT` and `DELETE` should be idempotent by design. `POST` is not, which is a problem because networks fail *after* the server has acted but *before* the client hears about it, and the client will retry. The fix is an **idempotency key**: the client generates a unique ID per logical operation and sends it in a header. The server stores the key with the result; if the same key arrives again it returns the stored result instead of acting again. Any API that moves money or creates orders needs this.

**Rate limiting.** Protect yourself and make limits visible: return `429` with a `Retry-After` header, and publish the quotas. Limit per client, not only globally, so one noisy consumer cannot starve the rest.

### API gateways and API management

An **API gateway** is a reverse proxy in front of your services that handles the concerns you do not want re-implemented in each one: TLS termination, authentication and token validation, rate limiting, request routing, and sometimes response caching and request transformation. **API management** adds the product layer on top: a developer portal, API keys and subscriptions, usage analytics and monetization.

| | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Gateway and API management | Amazon API Gateway | Azure API Management | API Gateway, Apigee |

Keep business logic out of the gateway. Routing and policy belong there. Orchestration and data transformation rules that live in gateway configuration become invisible, untested code.

## Messaging: queues, topics and streams

Three models cover nearly everything. They are often confused because products blur the lines.

| | Queue | Publish/subscribe topic | Event stream (log) |
| --- | --- | --- | --- |
| Shape | One message is processed by one consumer | One message is copied to every subscriber | An ordered, durable log that consumers read at their own position |
| After consumption | Message is deleted | Each subscription's copy is deleted | Events stay for a retention period and can be re-read |
| Typical use | Work distribution, buffering, background jobs | Notifying several systems that something happened | High-volume event pipelines, replay, analytics, event sourcing |
| Ordering | Usually best effort; ordered variants exist | Usually best effort | Ordered within a partition |
| Scaling consumers | Add competing consumers | Add subscriptions, each with competing consumers | Add partitions and consumers in a group |

Provider mapping (names and features change; check current documentation):

| Model | AWS | Azure | Google Cloud | Open source |
| --- | --- | --- | --- | --- |
| Queue | SQS | Service Bus queues, Storage queues | Pub/Sub pull subscriptions, Cloud Tasks | RabbitMQ |
| Pub/sub and event routing | SNS, EventBridge | Service Bus topics, Event Grid | Pub/Sub | RabbitMQ exchanges, NATS |
| Event stream | Kinesis Data Streams, MSK (managed Kafka) | Event Hubs | Managed Service for Apache Kafka; Pub/Sub for many streaming cases | Apache Kafka |

**Decision guidance.** Start with a queue when one component needs to hand work to another. Use a topic when more than one system cares about an event, and give each subscriber its own queue so they fail independently. Reach for a log-based stream when you need replay, strict per-key ordering at high volume, or many independent readers of the full history. Do not adopt Kafka because the word "event" appears in the requirements; a stream platform is a significant thing to operate and reason about.

### Commands and events

A **command** asks a specific recipient to do something ("ReserveStock") and can be rejected. An **event** states a fact that has already happened ("OrderPlaced") and the publisher neither knows nor cares who listens. Commands go to queues. Events go to topics or streams. Naming them correctly on the diagram tells the reader who is in charge of what.

### Delivery semantics

- **At-most-once:** send and do not retry. Messages can be lost, never duplicated. Acceptable for metrics samples, not for orders.
- **At-least-once:** retry until acknowledged. Nothing is lost, but duplicates happen, for example when a consumer finishes the work and crashes before acknowledging. This is the normal default.
- **Exactly-once:** what everyone wants. Brokers that advertise it deliver it within their own boundary under specific conditions. The moment your consumer calls a database, an email service or another API, the guarantee no longer covers the whole operation.

The practical answer is **at-least-once delivery plus idempotent consumers**. Make processing the same message twice harmless: record processed message IDs and skip repeats, use upserts instead of inserts, or use natural keys ("set order 8731 status to SHIPPED" is safe to repeat; "decrement stock by 1" is not).

### Ordering, poison messages and backpressure

**Ordering** is expensive, so ask precisely what must be ordered. It is almost never "all messages". It is usually "all messages for the same order" or "the same account". Streams and ordered queues give you ordering per key or partition, at the price of parallelism within that key. Even then, design consumers to tolerate out-of-order arrival where you can, for instance by carrying a version number and ignoring anything older than what you already hold.

A **poison message** is one the consumer can never process: malformed, or triggering a bug. Without protection it is retried forever and blocks everything behind it. Configure a maximum delivery count, after which the broker moves the message to a **dead-letter queue (DLQ)**. A DLQ is only useful if someone is alerted when it is non-empty and there is a procedure to inspect, fix and replay.

**Backpressure** is what happens when producers outrun consumers. A queue hides the problem until it does not: depth grows, messages age, and eventually something downstream times out. Monitor the age of the oldest message rather than just depth, scale consumers on it, and decide in advance what you shed or slow down when you cannot keep up.

## Making calls resilient

Every remote call needs these four, decided deliberately.

**Timeouts.** A call without a timeout will eventually hang forever and take a thread with it. Set timeouts from the top down: if the user-facing request has a budget of 3 seconds, the calls it makes must fit inside it. A good starting point for a dependency is a little above its 99th percentile latency.

**Retries with exponential backoff and jitter.** Retry only failures that might succeed next time (timeouts, connection errors, `503`, `429`), never `4xx` validation errors, and only if the operation is idempotent. Wait longer between each attempt, for example 200 ms, 400 ms, 800 ms, and add randomness (jitter) so a thousand clients do not all retry at the same instant. Cap the attempts.

!!! warning "Retries multiply"
    If three layers each make up to three attempts, one user request can become 3 × 3 × 3 = 27 calls to the service at the bottom, at exactly the moment it is struggling. Retry at one layer, usually the one closest to the failure, and let the others fail fast.

**Circuit breaker.** After a threshold of failures the breaker opens and calls fail immediately without touching the dependency, giving it room to recover. After a pause it lets a trial call through; success closes the circuit. The benefit is twofold: you stop hammering a sick service, and your own callers get a fast failure they can handle instead of a slow one.

**Bulkhead.** Isolate resources per dependency (separate connection pools, thread pools or concurrency limits) so that one slow dependency cannot exhaust everything and take unrelated features down with it.

And for every dependency, decide the **fallback**: serve cached data, degrade the feature, queue the request for later, or fail with a clear message. "What does the user see when this is down?" is a design question, not a testing question.

## Transactions across services

Inside one database, a transaction gives you all-or-nothing. Across services it does not exist for free.

**Two-phase commit (2PC)** coordinates a single transaction across several resources. It is avoided in modern distributed designs because it holds locks across the network, it blocks if the coordinator fails at the wrong moment, most cloud services and HTTP APIs do not support it, and it ties the availability of every participant together.

**Saga.** Break the business transaction into a sequence of local transactions, each with a **compensating action** that undoes it semantically (release the stock, refund the payment). If step three fails, run the compensations for steps two and one. Sagas come in two forms: *orchestration*, where one component drives the steps and holds the state, and *choreography*, where services react to each other's events. Orchestration is easier to understand, monitor and change, and is the better default for anything beyond three steps. Sagas give you eventual consistency: for a short time the system is in an intermediate state, and the design must make that state safe and visible (an order that is "pending", not one that is silently half done).

**Transactional outbox.** The classic bug is the dual write: a service updates its database and then publishes an event, and one of the two fails. The outbox pattern fixes it. In the *same* database transaction as the business change, insert the event into an outbox table. A separate relay reads the outbox and publishes to the broker, retrying until it succeeds. The event is published at least once if and only if the business change committed. Consumers must be idempotent, which you were doing anyway.

## Integrating with legacy systems

You will rarely get to replace the old system first. Common mechanisms, from least to most modern:

- **File transfer (SFTP, shared storage) and batch.** Still everywhere, and often the only interface a mainframe or packaged application offers. Treat files as messages: unique names, checksums or control totals, an agreed "file complete" signal, idempotent loading, and a defined process for a late or missing file.
- **Enterprise service bus (ESB).** A central hub doing routing and transformation. Many organizations have one. Use it as a transport if you must, and avoid putting new business logic into it.
- **Integration platform as a service (iPaaS).** Hosted connectors and workflow tooling. Good for SaaS-to-SaaS plumbing; weak for high-volume or low-latency flows, and logic in a visual designer is hard to test and version.
- **Change data capture (CDC).** Read the legacy database's transaction log and publish each change as an event, with no change to the legacy application. Excellent for feeding new systems, but it exposes the legacy table structure, so translate before others consume it.
- **Anti-corruption layer.** A translation component between the legacy model and yours. Your services speak your clean model; the layer converts to and from the legacy formats, codes and quirks. When the old system is finally retired, you replace the layer, not every consumer.

## Worked example: an order flow

!!! example "Scenario (figures are illustrative)"
    An online retailer is rebuilding checkout. Placing an order involves four dependencies: an external **payment provider** (HTTP API, typical response 800 ms, occasionally 5 seconds or more), an internal **inventory service**, an **email provider** for confirmations, and a fifteen-year-old **warehouse management system (WMS)** that accepts a CSV file over SFTP every 15 minutes. Peak is 20 orders per second during promotions. The business rules: never charge a customer twice, do not sell stock you do not have, and do not lose an order once the customer has seen a confirmation.

**Sort the interactions.** Use the acceptance-versus-result question on each.

| Dependency | Does checkout need the result to continue? | Style |
| --- | --- | --- |
| Inventory | Yes. Overselling is expensive here. | Synchronous, internal, short timeout |
| Payment | Yes. The customer must know if the card was declined. | Synchronous, external, with a pending path |
| Email | No | Asynchronous via event |
| Warehouse | No | Asynchronous via event, through an anti-corruption layer |

```mermaid
flowchart LR
    C["Client"] -->|"POST /orders with idempotency key"| O["Order service"]
    O -->|"1. reserve stock"| I["Inventory service"]
    O -->|"2. authorize payment"| P["Payment provider"]
    O -->|"3. order and outbox row, one transaction"| D[("Order database")]
    D --> R["Outbox relay"]
    R -->|"OrderConfirmed"| T["Topic"]
    T --> EQ["Email queue"]
    T --> WQ["Warehouse queue"]
    EQ --> E["Email consumer"]
    WQ --> W["WMS adapter"]
    W -->|"CSV over SFTP"| L["Legacy WMS"]
```

**The synchronous path.** The client sends `POST /orders` with an `Idempotency-Key`. The order service reserves stock (timeout 500 ms; the reservation expires by itself after 15 minutes as a safety net), then authorizes payment, passing its own idempotency key to the provider (timeout 5 seconds). It then writes the order as `CONFIRMED` together with an `OrderConfirmed` outbox row in one local transaction, and returns `201`. Total budget for the request is 8 seconds at the gateway, comfortably above 0.5 + 5 plus database time.

This is a small orchestrated saga. If payment is declined, the compensation is to release the reservation and return `402` with a clear error.

**The asynchronous path.** The relay publishes `OrderConfirmed` to a topic. Email and warehouse each have their own queue subscribed to it, so a problem in one cannot delay the other, and a third consumer (analytics, loyalty points) can be added later without touching checkout. The WMS adapter is the anti-corruption layer: it collects orders, writes one CSV per 15-minute window with a control total, uploads it, and reads the WMS acknowledgement file to publish `OrderDispatched`.

**Now the part that matters: what happens when each dependency fails?**

| Failure | Behaviour | Why it is safe |
| --- | --- | --- |
| Inventory service is down or slow | Fail fast after 500 ms; circuit breaker opens after repeated failures; customer sees "we could not complete your order, nothing has been charged". | Nothing has been charged or stored. The business chose not to accept orders blind; a retailer with deep stock might choose the opposite and reserve asynchronously. |
| Payment provider returns a decline | Release the reservation, return `402`. | Compensation restores stock. |
| Payment provider times out (outcome unknown) | Do **not** assume failure. Store the order as `PAYMENT_PENDING`, keep the reservation, tell the customer "we are confirming your payment". A reconciliation job queries the provider by idempotency key, and the provider's webhook is also accepted. Confirm or cancel within minutes. | The idempotency key means a retry cannot double-charge. The reservation TTL bounds how long stock is held. |
| Client times out and resubmits | The same `Idempotency-Key` returns the original result. | No duplicate order, no second charge. |
| Order database commit fails after payment was authorized | Return an error; a compensating job voids authorizations that have no matching order. | Authorizations are found by idempotency key; an authorization that is never captured also expires at the provider. |
| Broker is unavailable | The outbox row stays in the database; the relay retries until the broker is back. | The order is already committed; the event is delayed, not lost. |
| Email provider is down | Messages wait in the email queue; retries with backoff; after 5 attempts they go to the DLQ and an alert fires. | The consumer deduplicates on order ID, so replaying the DLQ does not send two emails. |
| SFTP upload to the WMS fails | The adapter retries the same file name with the same content; the WMS loader ignores a file it has already loaded. Alert if no acknowledgement arrives within 45 minutes (three windows). | Idempotent at the file level. Orders stay in the queue until acknowledged. |
| WMS is down for a day | The warehouse queue fills. At 20 orders per second for a peak hour that is 72,000 messages, well within broker limits. Alert on message age. | The queue is the buffer. The customer-facing path is unaffected. |

**What you would write in the design document.** Two decisions get an ADR: reserving stock synchronously (driver: cost of overselling; consequence: checkout depends on inventory availability) and the `PAYMENT_PENDING` state (driver: never double-charge; consequence: a small percentage of customers wait for confirmation, and support needs visibility of pending orders). The review trigger for the first is "revisit if inventory availability drops below target or checkout failures attributed to inventory exceed an agreed rate".

Notice what did the work here. It was not the choice of broker. It was the idempotency key, the outbox, separate queues per consumer, a pending state for the unknown outcome, and a failure table completed before any code was written.

## Common mistakes

- **Drawing arrows without semantics.** Every arrow should say whether it is synchronous or asynchronous, what the timeout is and what happens on failure. An unlabelled arrow is an undiscussed decision.
- **Treating a timeout as a failure.** A timeout means *unknown*. The other side may have completed the work. Design a way to find out.
- **Retrying non-idempotent operations,** which is how customers get charged twice.
- **A distributed monolith.** Long chains of synchronous calls between services give you the operational cost of microservices and the availability of the weakest link. If services cannot function without each other, question the boundaries (see [architecture styles and patterns](architecture-patterns.md)).
- **Publishing events after the commit as a separate step,** with no outbox, and discovering months later that some events never arrived.
- **A dead-letter queue nobody watches.** That is a slower way of losing messages.
- **Sharing a database as the integration mechanism.** It works on day one and then no team can change its schema without breaking another.
- **Letting the legacy data model spread** into new services because translating it seemed like extra work.
- **Choosing a streaming platform for a work-queue problem,** then spending the project on partitions and consumer groups.

## Check yourself

??? question "A mobile app calls your API to submit an insurance claim; processing takes up to two minutes. How should the interaction work?"
    Accept, do not block. Validate the request, store it, return `202 Accepted` with a claim ID and a status URL, and process it asynchronously from a queue. The app polls the status endpoint or receives a push notification. Holding an HTTP connection open for two minutes on a mobile network will fail often, and each failure invites a duplicate submission, so the submit call also needs an idempotency key.

??? question "Why is 'exactly-once delivery' not a sufficient answer to duplicate processing?"
    Because the guarantee, where it exists, covers the broker and sometimes a transactional write back into the same broker. It does not cover side effects in other systems: a database row, an email, a call to a payment API. A consumer can still complete the side effect and crash before acknowledging. The reliable approach is at-least-once delivery with consumers that are idempotent, by tracking processed IDs or by making the operation naturally repeatable.

??? question "Three services each make up to four attempts at a failing downstream call. What is the worst-case number of calls reaching the last service for one user request, and what do you change?"
    4 × 4 × 4 = 64 attempts. Retry at only one layer, normally the one adjacent to the failing dependency, with backoff and jitter. Make the other layers fail fast, and add a circuit breaker so that sustained failure stops traffic altogether.

??? question "A team proposes that the order service update its database and then publish an event to the broker. What can go wrong, and what do you suggest?"
    The dual write. If the service crashes or the broker is unreachable after the commit, the order exists but no one is told. Reversing the order of the two steps just produces events for orders that do not exist. Use a transactional outbox: write the event to an outbox table in the same transaction, and have a relay publish it with retries. Alternatively use change data capture on the orders table.

??? question "A partner can only send you a nightly CSV file. Name four things you specify to make that integration dependable."
    A unique, predictable file naming scheme so reprocessing is detectable; a completeness signal such as a trailer record with row count and control total, or a separate marker file; idempotent loading keyed on a business identifier so a re-sent file does no harm; and an agreed deadline with an alert and an owner when the file is late, empty or fails validation. Agreeing the character encoding and what happens to rejected rows comes next.

??? question "When would you choose orchestration over choreography for a saga?"
    When the flow has more than a few steps, when the business needs to see where each instance is, or when the sequence changes often. An orchestrator keeps the process in one place where it can be read, monitored and modified. Choreography suits simple flows of two or three reactions where the loose coupling is worth more than the visibility; beyond that the process exists only as the sum of every service's event handlers and nobody can say what the flow is.

## Practice

Take a business flow you know that touches at least three systems, for example employee onboarding, a refund, or a customer changing their address. Produce one page:

1. Draw the systems and label every arrow as synchronous or asynchronous, with the protocol.
2. For each arrow, write the timeout, the retry policy and whether the operation is idempotent. If it is not, say how you would make it so.
3. Build the failure table: one row per dependency, with what the user sees and how the system recovers.
4. Mark the one place where an outcome can be *unknown* and describe how it is resolved.

If you cannot fill in a cell, that is a discovery question for the system's owner. Write it down as one.

## Go deeper

- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns*. The vocabulary of messaging (channels, routers, dead-letter channels) that every broker still uses.
- Martin Kleppmann, *Designing Data-Intensive Applications*. The chapters on encoding, replication, stream processing and the limits of distributed transactions.
- Michael Nygard, *Release It!*. Timeouts, circuit breakers and bulkheads, explained through production failures.
- Chris Richardson, *Microservices Patterns*. Saga, transactional outbox and API gateway in detail.
- Sam Newman, *Building Microservices*. Communication styles and how service boundaries interact with them.
- The OpenAPI Specification, the IETF "Problem Details for HTTP APIs" document, and your cloud provider's messaging service documentation for current limits and guarantees.

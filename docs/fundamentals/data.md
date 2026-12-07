# Data architecture

<p class="ap-meta">Fundamentals · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Choose a data store by starting from access patterns, not from product names.
    - Explain the trade-offs between the main database families, and between ACID and BASE guarantees.
    - Reason about replication, partitioning and caching, including how each one fails.
    - Sketch an analytics architecture and place warehouse, lake, lakehouse, ETL, ELT, streaming and change data capture correctly.
    - Raise the governance questions (classification, residency, retention, backup) that nobody else in the room will.

## Why this matters

Applications are rewritten every few years. Data outlives them. The data model and the choice of store are among the hardest decisions to reverse in any system, because changing them means migrating live data under load while the business keeps running. If you make one category of decision slowly and in writing, make it this one.

Data is also where the most confident bad advice circulates. "Relational databases don't scale." "We need NoSQL for flexibility." "Put everything in the lake." Each is true in some context and harmful as a default. Your job is to replace slogans with two questions: *how will this data be read and written?* and *what happens if it is wrong, late or lost?*

## Two kinds of workload: OLTP and OLAP

| | OLTP (transactional) | OLAP (analytical) |
| --- | --- | --- |
| Typical operation | Read or change a few rows by key | Scan and aggregate millions of rows |
| Users | Applications and their end users | Analysts, dashboards, data science, finance |
| Latency expectation | Milliseconds | Seconds to minutes |
| Data shape | Normalized, current state | Denormalized, historical |
| Storage layout | Row-oriented | Column-oriented |
| Example | "Place this order" | "Revenue by region by month for three years" |

These workloads pull in opposite directions. Running heavy analytical queries on the transactional database is the classic way to slow down the application for everyone. The standard answer is to copy data out of the operational systems into a store built for analysis. Most of the second half of this chapter is about how.

## The database families

| Family | Data model | Strengths | Weaknesses | Typical use |
| --- | --- | --- | --- | --- |
| **Relational** | Tables, rows, joins, SQL | Flexible queries, transactions, integrity constraints, mature tooling and skills | Horizontal write scaling is hard; rigid schema needs managed change | Orders, accounts, anything with relationships and correctness needs |
| **Key-value** | Value looked up by key | Very fast, simple, scales horizontally | No queries except by key | Sessions, caches, feature flags, counters |
| **Document** | Self-contained JSON-like documents | Schema flexibility, natural fit for aggregates read whole | Weak at joins and cross-document transactions; duplication | Catalogues, profiles, content |
| **Wide-column** | Rows with a partition key and many sparse columns | Huge write throughput, linear horizontal scale | Queries must be designed in advance around the key; limited ad hoc access | Event logs, telemetry, messaging history at very large scale |
| **Graph** | Nodes and relationships | Many-hop traversals | Niche skills; poor for bulk aggregation | Fraud rings, recommendations, network and dependency maps |
| **Time-series** | Timestamped measurements | Efficient ingest, compression, downsampling, time-window queries | Narrow purpose | Metrics, IoT sensor data, market data |
| **Search** | Inverted index over text | Full-text search, relevance ranking, faceting | Not a system of record; eventually consistent with the source | Site search, log exploration |
| **Vector** | High-dimensional embeddings | Similarity ("find things like this") | Approximate results; young ecosystem | Semantic search, retrieval for generative AI (see [solution patterns](../ai/solution-patterns.md)) |
| **Object storage** | Files (blobs) by key | Practically unlimited, cheap, durable | No querying of contents by itself; whole-object writes | Media, backups, data lake files |

Common managed examples, to anchor the vocabulary. Product names and features change, so confirm against the provider's current documentation; the cloud view is in [cloud storage and databases](../cloud/storage-databases.md).

| Family | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Relational | RDS, Aurora | Azure SQL Database, Azure Database for PostgreSQL | Cloud SQL, AlloyDB, Spanner |
| Key-value and document | DynamoDB, DocumentDB | Cosmos DB | Firestore, Bigtable |
| In-memory cache | ElastiCache | Azure Managed Redis | Memorystore |
| Analytical warehouse | Redshift | Fabric, Synapse | BigQuery |
| Object storage | S3 | Blob Storage | Cloud Storage |

!!! tip "The default"
    If you have no specific reason to choose otherwise, start with a relational database. It handles the widest range of access patterns, including the ones you have not thought of yet. Mainstream relational engines also store JSON documents, run full-text search and index vectors well enough for many workloads. Choose a specialized store when you can name the access pattern the relational database cannot serve, with numbers.

## Choosing a store from access patterns

Do not start from "which database?". Start by listing how the data will be used. For each entity ask:

1. **Read patterns.** By what key or filter? One item or many? How fresh must it be?
2. **Write patterns.** How many per second at peak? Inserts, updates or appends? Must several items change together?
3. **Volume and growth.** How much now, and in three years? What is the retention?
4. **Consistency.** What happens if a reader sees stale data?
5. **Query flexibility.** Are the queries known and fixed, or will people ask new questions?

!!! example "Worked example: a parcel delivery platform (figures are illustrative)"
    A courier company handles 500,000 parcels a day. Each parcel generates about 12 tracking events (collected, at depot, out for delivery, and so on). Customers look up tracking by parcel number. Operations staff search by recipient name and postcode. Finance needs monthly reports by region and customer. Events are kept online for 90 days and archived for seven years. A developer proposes a wide-column store for events, a document store for parcels, a search cluster and a warehouse.

    **Estimate first.**

    - Events: 500,000 × 12 = 6 million a day. 6,000,000 ÷ 86,400 is about 70 writes per second on average. With a peak five times average (deliveries cluster in the morning), about 350 per second.
    - Event size about 300 bytes: 6 million × 300 bytes = 1.8 GB a day, about 160 GB for 90 days online, about 660 GB a year in the archive.
    - Tracking lookups: suppose each parcel is checked 8 times, 4 million reads a day, about 46 per second average.

    **Map access patterns to needs.**

    | Data | Access pattern | What it needs |
    | --- | --- | --- |
    | Parcels and customers | Read and update by ID; joins to customer and contract; transactional | Relational |
    | Tracking events | Append-only; read all events for one parcel, newest first | Anything that can index by parcel ID and time; 350 writes per second is modest |
    | Search by name and postcode | Partial-match text over a few fields, internal users only | A text index; low volume |
    | Finance reporting | Large aggregations over history | An analytical store, off the operational database |
    | Archive (7 years) | Rarely read, must be retained | Cheap, durable files |

    **Decision.** One relational database holds parcels, customers and tracking events. The events table is partitioned by month and indexed on parcel ID and timestamp. At 350 writes per second and 160 GB online, this is far inside what a single primary with a replica handles. Name and postcode search uses the database's built-in text indexing. Partitions older than 90 days are exported to object storage in a columnar file format, where the finance warehouse can also query them. Tracking lookups are cached for 30 seconds.

    **What was rejected and why.** The wide-column store solves a write-scale problem the estimate says does not exist (it would be justified at tens of thousands of writes per second). The document store and the search cluster each add a system to run, secure, back up and keep in sync, for needs the relational database covers.

    **Review triggers.** Revisit the events store if sustained writes exceed 5,000 per second or the online table passes 2 TB. Revisit search if it is opened to customers.

    The outcome is one operational database, object storage and a warehouse, instead of five technologies. The design that looks unsophisticated on a slide is the one the team of four can operate.

## Guarantees: ACID, BASE and isolation

**ACID** is what a transactional database promises:

- **Atomicity.** All of a transaction happens, or none of it.
- **Consistency.** Declared rules (constraints, foreign keys) hold before and after.
- **Isolation.** Concurrent transactions do not see each other's half-finished work.
- **Durability.** Once committed, it survives a crash.

**BASE** (basically available, soft state, eventually consistent) describes stores that relax these guarantees to gain availability and horizontal scale. The application takes on work the database used to do: tolerating stale reads, resolving conflicting writes, and handling partial failure in multi-step updates. Many distributed databases now offer transactions too, with limits and at a price in latency, so check what a specific product guarantees instead of assuming from its category.

**Isolation levels** are the "I" on a dial. Higher levels prevent more anomalies and cost more concurrency:

| Level | What it prevents | What can still go wrong |
| --- | --- | --- |
| Read committed | Reading uncommitted data | Two reads in one transaction may see different values |
| Repeatable read or snapshot | The above; you see a stable snapshot | Write skew: two transactions each make a decision on a snapshot that the other invalidates |
| Serializable | All of it; behaves as if transactions ran one at a time | Lower throughput; transactions may be aborted and need retrying |

Most databases default to read committed. That is fine for most work. For "check then act" logic (is there stock? then reserve it), use explicit locking, an atomic conditional update or serializable isolation, and test it under concurrency. This is a frequent source of rare, expensive bugs.

## Indexing

An index is a sorted structure that lets the database find rows without scanning the table. It is the first thing to check when a query is slow.

- Indexes speed up reads and slow down writes, because every index must be updated on every change. Index for the queries you actually run.
- A composite index on (customer, date) serves "by customer" and "by customer and date", but not "by date" alone. Column order matters.
- An index cannot help a query that does not use its leading column, or that wraps the column in a function.
- Ask to see the query plan. "It is slow" becomes "it is scanning 40 million rows because there is no index on status" in a few minutes.

Before anyone proposes a new database technology for performance reasons, confirm that the current one has been indexed and its slow queries examined. It is surprising how often it has not.

## Replication

Replication keeps copies of the data on several machines, for availability, read scaling and geographic proximity.

| Topology | How it works | Good for | Risk |
| --- | --- | --- | --- |
| **Leader-follower** | One node accepts writes and streams them to read-only followers | Most systems. Simple, well understood | Followers lag; failover must be handled |
| **Multi-leader** | Several nodes accept writes and replicate to each other | Multi-region writes, offline-capable clients | Write conflicts that the application must resolve |
| **Leaderless** | Any node accepts writes; reads and writes go to a quorum of nodes | Very high availability at scale | Tunable but subtle consistency; operational complexity |

**Synchronous or asynchronous.** With synchronous replication the leader waits for a follower to confirm before acknowledging the write: no acknowledged data is lost on failover, and every write pays the round trip. With asynchronous replication the leader does not wait: writes are fast, and a failover can lose the most recent ones. That window is your recovery point objective in practice (see [reliability](reliability.md)). A common compromise is synchronous within a region across zones, where the round trip is a millisecond or two, and asynchronous between regions.

**Replication lag** is the delay before a follower reflects a write. It causes the classic bug: a user saves a change, the next page reads from a follower, and the change appears to have vanished. Fixes: read from the leader for a few seconds after that user writes, or route that user's session to the leader. This is the read-your-writes model from [system design fundamentals](system-design.md).

```mermaid
flowchart LR
    App["Application"] -- "writes" --> L["Leader"]
    App -- "reads" --> F1["Follower, same region"]
    L -- "synchronous" --> F1
    L -- "asynchronous" --> F2["Follower, second region"]
    F2 --> DR["Promote on regional failure"]
```

## Partitioning and sharding

When one node can no longer hold the data or absorb the writes, you split the data across nodes. Each row lives in one partition, chosen by a **partition key**.

- **Range partitioning** (by date, by alphabetical range) keeps related data together and makes range scans efficient. It risks uneven load: all of today's writes land on one partition.
- **Hash partitioning** spreads data evenly. Range queries across keys become expensive because they must ask every partition.

The partition key is the decision that matters, and it is hard to change later. A good key has many distinct values, spreads load evenly, and matches the dominant query so that most requests touch a single partition.

A **hot key** is one value that receives a disproportionate share of traffic: the celebrity account, the one enormous tenant, today's date. One partition saturates while the rest sit idle. Mitigations include adding a suffix to spread a hot key across several partitions, isolating very large tenants, and caching hot reads.

Partitioning costs you cross-partition joins and transactions, simple uniqueness constraints, and easy rebalancing. This is why the advice is to exhaust the alternatives first: indexes, a larger machine, read replicas, caching, archiving old data. Partitioning *within* a single database (for example a table partitioned by month) is a different and much cheaper technique that mainly helps manageability and retention.

## Caching strategies

| Strategy | How it works | Use when | Risk |
| --- | --- | --- | --- |
| **Cache-aside** | Application checks the cache; on a miss it reads the database and populates the cache | The general default | Stale data until expiry; the first request is slow |
| **Read-through** | The cache itself loads from the database on a miss | You want caching logic out of the application | Tied to cache product features |
| **Write-through** | Writes go to the cache and the database together | Reads must be fresh straight after writes | Slower writes; caches data that may never be read |
| **Write-behind** | Writes go to the cache and are flushed to the database later | Very high write rates where some loss is tolerable | Data loss if the cache fails before flushing |

**Expiry (TTL).** Every cached item should have a time to live, even a long one. It is your safety net when explicit invalidation is missed. Set it from the business answer to "how stale is acceptable?".

**Invalidation.** On a write, delete the cached entry instead of updating it. Deleting is simpler and avoids races in which two writers leave the cache holding the older value.

**Stampede.** When a popular entry expires, hundreds of concurrent requests miss at once and all hit the database. Mitigations: let only one request rebuild the entry while the others wait or are served the stale value; add random jitter to TTLs so entries do not expire together; refresh hot entries before they expire.

**Cold start.** After a cache restart, the database receives the full load. Check that it can survive that, or have a plan to warm the cache or shed load.

## Analytics: warehouses, lakes and pipelines

- **Data warehouse.** A column-oriented database for analysis. Data is cleaned and modelled into defined tables before people query it. Fast, governed, SQL-friendly. Best for business reporting.
- **Data lake.** Raw files of any type in object storage. Cheap and flexible, and suited to data science and unstructured data. Without cataloguing and ownership it turns into a "data swamp" that nobody trusts.
- **Lakehouse.** Open table formats on object storage that add transactions, schema enforcement and efficient SQL to lake files, so that one copy of the data serves both reporting and data science. This has become the common target architecture, and the major platforms have converged on it.

**ETL or ELT.** Extract-transform-load reshapes data before loading it into the warehouse. Extract-load-transform loads raw data first and transforms it inside the warehouse using its compute. ELT is the modern default because storage is cheap, warehouse compute is elastic, and keeping the raw data means you can re-run transformations when logic changes. Prefer ETL where sensitive fields must be removed or masked before the data lands anywhere.

**Batch or streaming.** Batch processes data on a schedule (hourly, nightly). It is simpler, cheaper and easier to rerun. Streaming processes events continuously, within seconds. It costs more to build and operate, and correctness issues such as late and out-of-order events are real work. Ask what decision would be made differently with data that is seconds old instead of an hour old. If there is no answer, use batch. Fraud detection and operational alerting need streaming. The monthly revenue report does not.

**Change data capture (CDC)** reads the database's transaction log and emits each insert, update and delete as an event. It is the cleanest way to feed a warehouse, a search index or another service from an operational database, with no extra query load on the source and without dual writes in application code.

```mermaid
flowchart LR
    O["Operational databases"] -- "CDC" --> S["Stream or ingestion"]
    F["Files and SaaS exports"] --> S
    S --> RAW["Raw zone in object storage"]
    RAW -- "transform" --> CUR["Curated tables"]
    CUR --> BI["Dashboards and reports"]
    CUR --> ML["Data science and ML"]
    CAT["Catalogue, lineage and access control"] -.-> RAW
    CAT -.-> CUR
```

## Governance essentials

You do not need to be a data governance specialist. You need to raise these questions early, because they produce constraints that eliminate options.

- **Classification.** What categories of data are here: public, internal, confidential, personal data, special categories such as health or payment cards? Classification drives encryption, access control and where the data may be stored.
- **Residency and sovereignty.** Must any of it stay in a particular country or region? This can dictate cloud regions, replication targets, backup locations and even where support staff may be based.
- **Retention and deletion.** How long must it be kept, and when *must* it be deleted? Deletion requests have to reach replicas, caches, search indexes, the lake and, eventually, backups. Design for that from the start.
- **Personal data (PII).** Collect less. Keep it in as few places as possible. Mask or tokenize it in non-production environments and analytics. Log who accessed it.
- **Lineage and ownership.** For any number on a dashboard, can someone trace where it came from and name the person accountable for it? Data without an owner decays.
- **Access.** Least privilege for people and services, audited. See [security architecture](security.md).

!!! warning "Replication is not backup"
    Replication copies every change, including the accidental `DELETE` and the ransomware encryption, to every replica within seconds. A backup is a point-in-time copy you can return to. You need both: replication for availability, backups (with point-in-time recovery, held in a separate account or location, and regularly test-restored) for recovery from corruption, mistakes and attacks. A backup that has never been restored is a hope.

## Data migration basics

Moving data between stores is where projects overrun. A pattern that works:

1. **Profile the source.** Real data violates the documented schema. Count the nulls, duplicates and orphans before estimating.
2. **Bulk load, then catch up.** Copy a snapshot, then apply ongoing changes with CDC until the target is seconds behind.
3. **Validate.** Row counts, checksums and business-level reconciliations (do the account balances add up?), automated and repeatable.
4. **Run in parallel where possible.** Shadow reads against the new store and compare results before trusting it.
5. **Cut over with a rollback plan.** Know how long you can run before going back becomes impossible, and what happens to data written in the meantime.
6. **Rehearse.** A full dress rehearsal on production-sized data is the only way to know the real duration.

Cloud migration strategy is covered in [migration and modernization](../cloud/migration.md).

## Polyglot persistence and its cost

Polyglot persistence means using different stores for different jobs. It is often right: a relational database for orders, a cache for sessions, object storage for files, a warehouse for reporting. It is also the easiest way to quietly multiply operational load. Every additional store needs:

- People who understand it, including at three in the morning.
- Backup, restore testing, patching, monitoring, capacity planning and security review.
- A mechanism to keep it consistent with the others, which is a source of bugs in itself.
- A line on the bill and a place in the disaster recovery plan.

A workable rule: each new data technology must name the access pattern that the existing stores cannot serve, with numbers, and must have a named owner. "It is a better fit" is not enough. "Text search across 40 million documents with relevance ranking at p95 under 200 ms, which we measured the relational database failing" is.

## Common mistakes

- **Choosing the database before listing the access patterns.**
- **Adopting a NoSQL store for "flexibility",** then rebuilding joins, transactions and constraints in application code.
- **Treating replicas as backups.**
- **Reading from a lagging replica straight after a write** and reporting it as a caching bug.
- **Sharding before trying indexes, a bigger instance, replicas, caching and archiving.**
- **Picking a partition key that looks natural and concentrates load** (date, status, tenant ID with one giant tenant).
- **Running analytics on the transactional database.**
- **Building streaming pipelines for reports that are read weekly.**
- **Filling a data lake with no catalogue or owners.**
- **Leaving residency, retention and deletion until after the design is fixed.**
- **Estimating a migration from the schema instead of from the actual data.**

## Check yourself

??? question "A team wants to move from a relational database to a document database because 'queries are slow'. What do you check first?"
    Whether the slow queries have been examined: query plans, missing or unused indexes, scans over large tables, unbounded result sets, analytical queries running on the transactional database. Most "the database is slow" problems are indexing or query problems. Changing technology is a one-way door with a migration attached, and it would not fix a missing index.

??? question "Users report that after saving their profile and returning to the dashboard, the old values sometimes show. What is the likely cause and the fix?"
    Replication lag. The write goes to the leader and the following read is served by a follower that has not yet applied it. Provide read-your-writes: read from the leader for that user for a short period after a write, or pin their session to the leader. A stale cache entry is the other candidate; delete the entry on write.

??? question "Your primary database replicates asynchronously to a second region. What does that mean for disaster recovery?"
    On a regional failover, writes acknowledged by the primary and not yet replicated are lost. The size of that window is the replication lag, typically seconds, and it is your effective recovery point. The business must accept that, or you pay in write latency for synchronous replication. You also need a way to reconcile or report those lost transactions after failing over.

??? question "When is streaming justified over batch?"
    When a decision or action would be different, and more valuable, with data that is seconds old: fraud scoring, operational alerting, live inventory, personalization during a session. If the consumers are reports read daily or weekly, batch is simpler, cheaper and easier to make correct.

??? question "A multi-tenant SaaS product partitions its main table by tenant ID. One tenant is 40 percent of all traffic. What happens and what are the options?"
    That tenant's partition becomes a hot spot. It saturates while other partitions are idle, and the system's capacity is effectively capped by one node. Options: move the large tenant to dedicated infrastructure; use a composite key that spreads that tenant's data across several partitions; cache its hot reads. Also check whether similarly large tenants are in the sales pipeline.

??? question "Why does a company with multi-zone, multi-region replication still need backups?"
    Because replication faithfully reproduces mistakes and attacks: an erroneous bulk update, a dropped table, application corruption or ransomware reaches every replica almost immediately. Backups with point-in-time recovery, stored separately and tested by restoring, are the only way back to a known-good state.

## Practice

Take a system you know and build a one-page data profile:

1. List its five most important entities.
2. For each, write the top three access patterns with an estimated rate (reads and writes per second at peak), the data volume today and in three years, and the staleness the business could tolerate.
3. Record where each entity is stored now. For each, state whether the store fits the access patterns. Where it does not, name the specific pattern it fails.
4. Classify each entity (public, internal, confidential, personal) and note any residency or retention rule.
5. Find out when a restore from backup was last tested, and how long it took.

Step 5 is frequently the most valuable. If nobody knows, you have found your first recommendation.

## Go deeper

- Martin Kleppmann, *Designing Data-Intensive Applications*. Replication, partitioning, transactions and stream processing, explained from first principles.
- Pramod Sadalage and Martin Fowler, *NoSQL Distilled*. A short, balanced guide to the non-relational families and polyglot persistence.
- Alex Petrov, *Database Internals*. How storage engines and distributed databases work underneath.
- Joe Reis and Matt Housley, *Fundamentals of Data Engineering*. The analytics side: ingestion, transformation, warehouses and lakehouses.
- Ralph Kimball and Margy Ross, *The Data Warehouse Toolkit*. Dimensional modelling for reporting.
- The documentation of the database you already run, especially the chapters on indexes, query plans and transaction isolation.

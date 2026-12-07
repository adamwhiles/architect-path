# Cloud storage and databases

<p class="ap-meta">Cloud · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Choose between object, block and file storage, and pick storage tiers and lifecycle rules that cut cost without surprises.
    - Specify a managed relational database with the right high-availability, replica and backup settings for a stated recovery target.
    - Recognise when a managed NoSQL database fits, and design its keys from access patterns.
    - Match each kind of data in an application to an appropriate cloud data service and estimate the monthly cost.
    - Outline a database migration with a cutover approach that matches the downtime the business will accept.

## Why this matters

Compute is easy to change. Data is not. You can move a stateless service to a different platform in a sprint; moving a database with years of history, and every application that depends on its behaviour, is a project. Data choices are the clearest [one-way doors](../mindset/decision-making.md) in a cloud design, and they are also where most of the availability risk and a large share of the bill sit.

The cloud adds two things to the vendor-neutral theory in [data architecture](../fundamentals/data.md). First, a catalogue: a dozen or more purpose-built data services per provider, each a good answer to some question. Second, configuration that has architectural weight. Whether a database survives a zone failure, how much data you lose in a disaster and what storage costs in three years are all decided by options you select when you create the resource.

This chapter does not repeat the theory of consistency, replication or partitioning. It covers what the cloud services are, how to choose among them and which settings matter.

## Three kinds of storage

| | Object storage | Block storage | File storage |
| --- | --- | --- | --- |
| What it is | Whole objects addressed by key over an HTTP API | Raw volumes attached to a virtual machine | A shared file system mounted by many clients |
| Use it for | Documents, images, backups, logs, data lakes, static websites | Boot disks, self-managed databases, anything needing a local file system | Lift-and-shift applications expecting a shared drive, content management, home directories |
| Scales to | Effectively unlimited | Size limits per volume | Large, with performance tied to size or tier |
| Relative cost per GB | Lowest | Middle to high | Highest |
| AWS | S3 | EBS | EFS, FSx |
| Azure | Blob Storage | Managed Disks | Azure Files, Azure NetApp Files |
| Google Cloud | Cloud Storage | Persistent Disk, Hyperdisk | Filestore |

The default for new applications is **object storage**. It is the cheapest, the most durable, needs no capacity planning and is what analytics and AI services read natively. Use block storage when software needs a disk. Use file storage when existing software needs a shared file system and cannot be changed; it is usually a migration convenience rather than a target architecture.

### Durability is not availability, and neither is backup

- **Durability** is the chance your data still exists. All three providers design standard object storage for eleven nines or more of annual durability by keeping multiple copies across devices and, usually, zones.
- **Availability** is the chance you can reach it right now. It is lower, typically three to four nines depending on tier, and it has a service level agreement.
- **Neither protects you from yourself.** A deleted object is durably deleted. An application bug that overwrites ten thousand files overwrites all the copies. Ransomware with write access encrypts them. Protection from those comes from versioning, immutability and backups, covered below.

### Tiers and lifecycle policies

Object storage is sold in tiers that trade a lower storage price for higher access charges and, for the coldest tiers, slower retrieval.

| Access pattern | AWS S3 | Azure Blob Storage | Google Cloud Storage |
| --- | --- | --- | --- |
| Frequent | Standard | Hot | Standard |
| About monthly | Standard-Infrequent Access | Cool | Nearline |
| About quarterly | Glacier Instant Retrieval | Cold | Coldline |
| Rarely, archive | Glacier Flexible Retrieval, Glacier Deep Archive | Archive | Archive |

Details that catch people out:

- **Retrieval fees.** Colder tiers charge per gigabyte read. Data that is read more than expected can cost more in a cold tier than in a hot one.
- **Minimum storage durations.** Typically 30 days or more for infrequent tiers and up to a year for archive. Delete or move an object earlier and you pay for the minimum anyway.
- **Retrieval time.** Some archive tiers are offline and take minutes to hours to restore. Others stay online with millisecond access. Check which, against any recovery or legal-discovery time requirement.
- **Small objects.** Some tiers bill a minimum object size, so millions of tiny files may not save anything.

A **lifecycle policy** moves or deletes objects automatically by age. Each provider also offers automatic tiering based on observed access (S3 Intelligent-Tiering, Cloud Storage Autoclass, and Azure lifecycle rules using last-access time), which is a good default when you cannot predict the pattern.

!!! example "Lifecycle arithmetic (prices are illustrative, per GB per month)"
    A claims system holds 50 TB of documents, about 50,000 GB. Analysis shows 10 percent are read in their first 30 days, 30 percent occasionally for up to a year, and the rest almost never, but must be kept for seven years and be retrievable within a minute.

    Illustrative prices: frequent 0.023, infrequent 0.0125, instant-access archive 0.004.

    **Everything in the frequent tier:** 50,000 × 0.023 = **1,150 a month.**

    **With a lifecycle policy** (30 days frequent, then infrequent until one year, then instant-access archive):

    - 5,000 GB × 0.023 = 115.00
    - 15,000 GB × 0.0125 = 187.50
    - 30,000 GB × 0.004 = 120.00
    - Total: **422.50 a month**, a saving of 727.50, or about 63 percent. Over a year that is roughly 8,700.

    Now the check that makes it honest. If users pull 2,000 GB a month from the infrequent tier at a retrieval fee of 0.01 per GB, that adds 20. If an audit pulls 500 GB from archive at 0.03 per GB, that adds 15. The policy still wins comfortably. If the application scanned all 30,000 GB of archive monthly, retrieval would cost 900 and the policy would lose. Know the read pattern before you tier.

### Performance dimensions

For block and file storage, three numbers matter and they are provisioned or priced separately:

- **IOPS:** operations per second. Dominates for databases doing many small reads and writes.
- **Throughput:** megabytes per second. Dominates for large sequential work such as analytics scans, backups and media.
- **Latency:** time per operation. Network-attached SSD volumes give low single-digit milliseconds; premium tiers go below a millisecond.

Volume types range from general-purpose SSD, where you get a baseline and can often buy more IOPS and throughput independently, to high-performance provisioned tiers. The virtual machine has its own storage throughput cap, so a fast disk on a small instance is throttled by the instance. Check both.

### Protecting stored data

| Control | What to decide |
| --- | --- |
| Encryption at rest | On by default on all three providers. The decision is provider-managed keys (simplest) or customer-managed keys in the key management service, which gives you control of rotation and the ability to revoke access, and adds a dependency that can lock you out if mishandled. |
| Access control | Grant access through identity roles, not shared keys. Block public access at the account or organization level and allow exceptions deliberately. Use short-lived signed URLs to let a user upload or download one object. |
| Versioning | Keeps prior versions on overwrite and delete. Cheap protection against bugs and mistakes. Pair with a lifecycle rule that expires old versions. |
| Replication | Copies across zones are built into standard tiers. Cross-region replication is asynchronous and opt-in; use it when the recovery plan needs the data in a second region. |
| Immutability | Write-once retention locks (S3 Object Lock, immutable blob storage, Cloud Storage retention policies and Bucket Lock) prevent deletion or change for a set period, even by administrators. Used for regulatory records and as a ransomware defence for backups. |

## Managed relational databases

A relational database remains the right default for transactional business data, as [data architecture](../fundamentals/data.md) explains. In the cloud, the default form is a managed service: the provider handles provisioning, patching, backups and failover, and you choose the engine, size and options.

=== "AWS"

    **Amazon RDS** runs PostgreSQL, MySQL, MariaDB, SQL Server, Oracle and Db2 on managed instances. **Amazon Aurora** is a cloud-built engine compatible with PostgreSQL and MySQL: storage is replicated across three zones, replicas share that storage, and it offers a serverless capacity mode and a cross-region global database option.

=== "Azure"

    **Azure SQL Database** is the SQL Server engine as a platform service, with zone-redundant options, a serverless tier and a Hyperscale tier for very large databases. **Azure SQL Managed Instance** offers near-complete SQL Server compatibility and is the usual target for migrations. **Azure Database for PostgreSQL** and **for MySQL** (flexible server) cover the open-source engines.

=== "Google Cloud"

    **Cloud SQL** runs PostgreSQL, MySQL and SQL Server. **AlloyDB** is a PostgreSQL-compatible service built for higher performance. **Spanner** is a horizontally scalable, strongly consistent relational database that can span regions, for workloads that outgrow a single primary.

### The settings that carry architectural weight

**High availability.** The multi-zone option keeps a synchronously replicated standby in another zone and fails over automatically, typically within a minute or two, with no committed data lost. It roughly doubles the instance cost. Turn it on for production. A single-zone production database is a multi-hour outage waiting for a zone incident.

**Read replicas.** Asynchronous copies that serve read traffic. Use them to take reporting and read-heavy queries off the primary, and in another region as part of disaster recovery. They lag, usually by under a second and occasionally by much more, so the application must tolerate slightly stale reads. A replica is not high availability unless promotion is automated and tested.

**Backups and point-in-time recovery.** Automated backups combine periodic snapshots with transaction logs, so you can restore to any second within the retention window, commonly configurable up to about 35 days. Decide the retention period, whether backups are copied to a second region, how long-term archives are kept, and who is permitted to delete them. Restoring creates a new database instance, and the time it takes grows with size. **Measure a restore.** It is your real recovery time for data corruption, and it is always longer than people assume.

**Scaling limits.** A managed relational database scales up to the largest instance size and out for reads through replicas. Writes go through one primary. If projections show write load beyond what the largest instance can take, that is the moment to consider application-level sharding or a distributed SQL service, not after launch.

**Serverless capacity modes.** Some services scale compute automatically with load, and some can pause when idle. They suit variable and unpredictable workloads and non-production environments. For steady load a provisioned instance with a commitment discount is usually cheaper.

**Licensing.** For SQL Server and Oracle you choose between licence-included pricing and bringing your own licences. The difference is large, the rules differ by provider and they change. Existing Microsoft licences can often be applied on Azure to reduce cost. Oracle licensing in public clouds needs specialist advice. Moving to an open-source engine removes the licence cost and adds a heterogeneous migration, covered below.

## Managed NoSQL databases

| Service | Model | Typical fit |
| --- | --- | --- |
| Amazon DynamoDB | Key-value and document | High-scale lookups by key with predictable single-digit-millisecond latency |
| Azure Cosmos DB | Multi-model, several APIs | Globally distributed applications; tunable consistency |
| Firestore (Google Cloud) | Document | Mobile and web back ends with real-time synchronisation |
| Bigtable (Google Cloud) | Wide-column | Very high-throughput time series, telemetry and analytics serving |

These services scale horizontally with almost no operational work, and they are unforgiving of a poor data model. Three ideas matter most.

**Model from access patterns, not from entities.** With a relational database you model the data and write whatever queries you need later. Here you list every query the application will make first, then design keys so that each is a direct lookup or a range read within one partition. There are no ad hoc joins. If you cannot list the access patterns, you are not ready to choose one of these databases.

**The partition key decides everything.** Data is spread across partitions by a key you choose. A good key has many distinct values and spreads reads and writes evenly, such as a customer ID or device ID. A poor key concentrates traffic, as with a status field with three values or today's date, creating a hot partition that throttles while the rest of the table sits idle. Changing the key later means rewriting the table.

**Capacity and consistency are settings.** You choose between provisioned throughput, cheaper for steady load and throttled if exceeded, and on-demand or serverless modes, which carry no planning and cost more per request at volume. You also choose consistency. DynamoDB offers eventually or strongly consistent reads. Cosmos DB offers five levels from strong to eventual. Firestore is strongly consistent. Stronger consistency costs latency and, across regions, availability.

## Caches

A managed in-memory cache (Amazon ElastiCache, Azure Managed Redis, which replaces the retiring Azure Cache for Redis, Google Cloud Memorystore) takes read load off a database, holds sessions for stateless services and provides fast counters, rate limiters and leaderboards. Decide three things: whether losing the contents is acceptable (if not, enable replication and persistence, or use a durable store instead), how entries are invalidated, and what happens to the database when the cache is cold or down. Product names and supported engines have shifted here recently, so check current documentation.

## Analytics and the data lake

Transactional databases are tuned for many small reads and writes. Analytical questions scan large volumes and belong elsewhere.

- **Data warehouses:** Amazon Redshift, Microsoft Fabric (Azure Synapse Analytics in existing estates), Google BigQuery. Snowflake and Databricks are widely used alternatives that run on all three clouds, which matters for clients who want one analytics platform across providers.
- **Data lake storage** is object storage (S3, Azure Data Lake Storage built on Blob Storage, Cloud Storage) holding files in open formats, increasingly with open table formats that let several engines query the same data.

For a solution architect the design points are: how data gets from operational systems to the analytical store (batch export, change data capture, streaming), how fresh it must be, who is allowed to see what, and whether the pricing model, per query or per provisioned capacity, suits the usage pattern. Never point reporting tools at the production transactional primary.

## Which data service for which need

| The need | Reach for | Why |
| --- | --- | --- |
| Transactional business data with relationships | Managed relational database | Integrity, flexible queries, well-understood |
| Files, images, documents, backups | Object storage | Cheapest, most durable, unlimited |
| Lookups by key at very high scale | Managed key-value or document database | Horizontal scale, predictable latency |
| Telemetry and time series at high volume | Wide-column or key-value store, or a time-series service | Write throughput, range reads by time, expiry |
| Sessions, hot reads, rate limits | In-memory cache | Sub-millisecond, disposable |
| Full-text and faceted search | Managed search service | Purpose-built indexing and ranking |
| Reporting and analysis across large data | Data warehouse over a data lake | Columnar scans, isolation from transactions |
| Relational workload beyond a single primary, or multi-region strong consistency | Distributed SQL | Horizontal write scaling with SQL semantics |
| Similarity search for AI retrieval | Vector-capable database or search service | See [generative AI solution patterns](../ai/solution-patterns.md) |

Using several stores in one system is normal. Each one is also something to secure, back up, monitor and keep consistent with the others. Start with a relational database and object storage, and add a specialised store when a specific requirement cannot be met otherwise.

## Database migration

Database moves are part of most cloud projects. [Migration and modernization](migration.md) covers the programme; these are the database-specific choices.

**Homogeneous or heterogeneous.** Moving to the same engine, such as SQL Server to a managed SQL Server service, is mostly a data transfer problem: native backup and restore, dump and load, or replication. Changing engine, such as Oracle to PostgreSQL, also means converting schema, data types, stored procedures and application SQL. The schema converts mostly automatically. Procedural code and application queries are where the months go. Assess them before committing to a date.

**Tools.** Each provider has a migration service that performs the initial load and then replicates ongoing changes: AWS Database Migration Service with schema conversion, Azure Database Migration Service and Google Cloud Database Migration Service.

**Cutover.** The choice follows from the downtime the business will accept:

- **Offline.** Stop the application, copy the data, start it against the new database. Simple and safe. Downtime equals the copy time, which you must measure in rehearsal.
- **Online with change data capture.** Copy the bulk while the source stays live, replicate changes continuously until the target has caught up, then stop writes briefly, confirm the two are in step and switch. Downtime is minutes, in exchange for more moving parts.

Either way: rehearse the whole thing at least twice with production-sized data, validate with row counts and checksums, and decide in advance how you roll back. Once the new database has taken writes, going back means replicating in reverse or accepting data loss.

## Worked example: data stores for a field service platform

!!! example "Scenario (figures and prices are illustrative)"
    A company that maintains industrial refrigeration equipment is building a field service platform. It has 400 technicians and 2,000 connected machines. The business states that after a zone failure the system should be back within minutes with no lost work orders, and that after the loss of a whole region, a day of recovery and up to a day of re-entered data is tolerable.

**Step 1: list the data and its access patterns.**

| Data | Volume | How it is used |
| --- | --- | --- |
| Work orders, customers, parts, invoices | About 300 GB with history | Transactional, many relationships, varied queries |
| Job photos and signed completion documents | 8 TB, growing | Viewed often for 30 days, rarely afterwards; signed documents kept seven years |
| Machine telemetry | One reading a minute per machine | Written constantly; read by machine and time range; kept 13 months |
| Sessions and reference data | Small | Read on every request |
| Operational reporting | Derived | Weekly dashboards joining work orders with telemetry summaries |

**Step 2: match each to a store.**

- **Work orders: managed PostgreSQL,** multi-zone, one read replica. Relationships and integrity make this clearly relational, and the team knows the engine.
- **Photos and documents: object storage** with a lifecycle rule to an infrequent tier after 30 days, versioning on, and a seven-year retention lock on the signed-documents prefix. The mobile app uploads directly with short-lived signed URLs, so files never pass through the API servers.
- **Telemetry: a managed key-value database.** The volume is 2,000 × 60 × 24 = 2.88 million writes a day, about 86 million a month and over a billion rows in the retention window. It would fit in PostgreSQL with partitioning, but it would dominate the sizing of the database that runs the business. The access pattern is one simple shape, so: partition key of machine ID plus month, sort key of timestamp, and a time-to-live that expires items after 13 months. Writes are evenly spread across machines, so there is no hot partition.
- **Sessions and reference data: managed in-memory cache,** one primary and one replica. Contents are disposable.
- **Reporting: a serverless data warehouse,** loaded nightly from the read replica and from daily telemetry aggregates.

**Step 3: set availability and backup to match the targets.**

| Store | Zone failure | Region loss |
| --- | --- | --- |
| PostgreSQL | Synchronous standby; automatic failover in a minute or two; no data loss | Daily snapshot copied to a second region; restore takes hours; up to 24 hours of loss, within the stated tolerance |
| Object storage | Stored across zones by default | Cross-region replication on the signed-documents prefix only |
| Telemetry | Multi-zone by default; point-in-time recovery enabled | Accepted gap; machines buffer and resend |
| Cache | Replica promoted | Rebuilt empty |

Point-in-time recovery retention on PostgreSQL is set to 14 days, and a restore test is scheduled quarterly.

**Step 4: estimate the monthly cost.**

| Item | Calculation | Monthly |
| --- | --- | --- |
| PostgreSQL primary and standby | 2 × 0.50 per hour × 730 | 730 |
| Read replica | 0.50 × 730 | 365 |
| Database storage and backups | 500 GB × 0.23, plus 30 | 145 |
| Object storage | 1,000 GB × 0.023 + 7,000 GB × 0.0125, plus requests | 120 |
| Telemetry writes | 86.4 million × 1.25 per million | 108 |
| Telemetry reads and storage | 20 million × 0.25 per million, plus 225 GB × 0.25 | 61 |
| Cache | 2 × 0.07 per hour × 730 | 102 |
| Warehouse | Allowance for query charges | 150 |
| **Total** | | **about 1,780** |

Telemetry storage: each reading is about 200 bytes, so 86.4 million a month is roughly 17 GB, and 13 months is about 225 GB.

**What the estimate tells you.** The relational database is about 70 percent of the total, so that is where sizing effort and a commitment discount will pay off. The telemetry store, which looked like the frightening part, is under a tenth. Everything else is small enough that choosing on simplicity is correct.

## Common mistakes

- **Running production on a single-zone database** because multi-zone "doubles the cost".
- **Having backups and never restoring one.** An untested backup is a hope.
- **Treating durability as protection against deletion, corruption or ransomware.**
- **Tiering storage without knowing the read pattern,** then paying more in retrieval fees than was saved.
- **Choosing a NoSQL database because it scales,** before knowing the access patterns, then fighting it for every new query.
- **A low-cardinality partition key,** which creates a hot partition that no amount of capacity fixes.
- **Running reports against the transactional primary.**
- **A store for every data type from day one.** Each is another thing to secure, back up and keep consistent.
- **Underestimating a heterogeneous migration** by counting tables instead of stored procedures and application queries.
- **Leaving buckets or databases reachable from the internet,** protected only by a credential.

## Check yourself

??? question "Object storage offers eleven nines of durability. Why might you still need versioning or backups?"
    Durability protects against the provider losing data through hardware failure. It does nothing about deletes, overwrites, application bugs or ransomware, all of which are faithfully replicated to every copy. Versioning, retention locks and independent backups cover those.

??? question "A team wants to move 40 TB of logs to the cheapest archive tier. What do you ask first?"
    How often and how fast the logs need to be read, and how long they are kept. If investigations regularly scan recent months, retrieval fees and restore delays could outweigh the saving, and minimum storage durations apply if logs are deleted early. A common answer is a lifecycle rule: recent logs in a warmer tier, older ones in archive.

??? question "What does the multi-zone option on a managed relational database protect against, and what does it not?"
    It protects against instance, host and zone failure, with automatic failover and no loss of committed data. It does not protect against a regional outage, or against logical corruption such as a bad deployment that deletes rows, which is replicated to the standby instantly. Those need cross-region copies and point-in-time recovery.

??? question "You are designing a key-value table of customer orders, most often queried as 'all orders for a customer, newest first'. What keys do you choose, and what would be a poor choice?"
    Partition key of customer ID and sort key of order timestamp or a time-ordered order ID. That makes the main query a single-partition range read and spreads load across many customers. A poor choice is order status or order date as the partition key: few distinct values, all current activity on one partition.

??? question "A business will accept 15 minutes of downtime to migrate a 2 TB database. Which cutover approach fits, and what must you do beforehand?"
    Online migration with change data capture: bulk load while the source is live, replicate changes until caught up, then a short write freeze, validation and switch. Beforehand, rehearse at production scale at least twice, measure replication lag, prepare validation checks and agree the rollback plan. An offline copy of 2 TB is unlikely to fit in 15 minutes.

??? question "In the worked example, why was telemetry not put in the PostgreSQL database?"
    It could have been, technically. But at about 86 million rows a month it would have driven the sizing, backup time and cost of the database that runs the business, for data with one simple access pattern and a fixed expiry. A key-value store handles that shape cheaply, expires items natively and keeps the transactional database small and quick to restore.

## Practice

Choose an application you know with at least three kinds of data.

1. List each kind of data with its volume, growth, and how it is read and written.
2. Assign each to a cloud data service on the provider of your choice. For any NoSQL choice, write out the access patterns and the key design.
3. Write the availability and backup settings for the primary database, and state the recovery time and data loss they give for a zone failure and for a region failure.
4. Estimate the monthly cost with the provider's pricing calculator. Note which item dominates.
5. Design a lifecycle policy for the largest set of files. Calculate the saving, then the retrieval volume at which it would stop being worthwhile.

If you have access to a non-production managed database, restore last night's backup into a new instance and time it. Almost nobody has done this, and it is the most useful number in any recovery plan.

## Go deeper

- Martin Kleppmann, *Designing Data-Intensive Applications*. The theory behind every choice in this chapter.
- Alex DeBrie, *The DynamoDB Book*. The clearest explanation of modelling from access patterns, and it transfers to other key-value stores.
- Each provider's database selection guidance: the AWS database decision guide, the Azure "choose a data store" guidance in the Azure Architecture Center, and Google Cloud's database options overview.
- The storage classes and lifecycle management documentation for S3, Azure Blob Storage and Cloud Storage, including retrieval pricing and minimum durations.
- The high availability, backup and point-in-time recovery documentation for the managed relational service you use most.
- Continue with [cloud networking and hybrid connectivity](networking.md) to see how these data services are reached privately.

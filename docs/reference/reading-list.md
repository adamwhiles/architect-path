# Reading list

A curated list, not a complete one. Everything here is something a working architect is likely to be glad they read, grouped by the modules of this guide, with a line on why and when. Do not try to read it all before starting; nobody has. Read the top five, then pull from the relevant section when a real problem makes you need it. Books are listed by author and title so you can find the current edition. Official documentation is named without links because addresses change; search for the name on the provider's site.

## Start here: the top five

If you read nothing else, read these, in this order.

1. **Mark Richards and Neal Ford, *Fundamentals of Software Architecture*.** The best single overview of what the job is: architecture characteristics, styles, trade-offs and the soft skills. Read it alongside the Mindset and Fundamentals modules.
2. **Martin Kleppmann, *Designing Data-Intensive Applications*.** How databases, replication, partitioning, streams and consistency really work. The book most often cited by architects as the one that made distributed systems make sense.
3. **Gregor Hohpe, *The Software Architect Elevator*.** How architects create value by connecting the engine room to the boardroom. Read it when you start working with senior stakeholders.
4. **Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy (editors), *Site Reliability Engineering*.** The source of service level objectives, error budgets and much of modern operations thinking. Read the first third closely and dip into the rest.
5. **Your cloud provider's Well-Architected framework.** Free, practical and the basis of most cloud design reviews and certification exams. Read the pillar overviews first, then the pillar papers as you need them.

## Mindset: thinking, deciding, asking, communicating

**Books**

- **Daniel Kahneman, *Thinking, Fast and Slow*.** The background on cognitive biases. Read it to understand why your first answer feels right and often is not.
- **Annie Duke, *Thinking in Bets*.** Separates the quality of a decision from the quality of its outcome. Short; read it before your first big recommendation.
- **Neal Ford, Mark Richards, Pramod Sadalage and Zhamak Dehghani, *Software Architecture: The Hard Parts*.** Worked trade-off analyses for distributed architectures. Read it after *Fundamentals*, when you face a real decomposition or data decision.
- **Barbara Minto, *The Pyramid Principle*.** How to structure writing and presentations answer-first. Read it before your first executive document.
- **Kerry Patterson, Joseph Grenny, Ron McMillan and Al Switzler, *Crucial Conversations*.** Practical technique for discussions where stakes and emotions are high.
- **Chris Voss, *Never Split the Difference*.** Negotiation through listening and calibrated questions. Useful for discovery and for disagreements.
- **Rob Fitzpatrick, *The Mom Test*.** How to ask questions that get honest answers instead of polite ones. Written for founders; applies directly to discovery.
- **David Maister, Charles Green and Robert Galford, *The Trusted Advisor*.** What makes clients and colleagues trust professional advice. Read it if you are customer-facing.
- **Simon Brown, *Software Architecture for Developers*** and the C4 model material. A simple, widely adopted approach to diagrams. Read it before drawing your next one.
- **George Fairbanks, *Just Enough Software Architecture*.** A risk-driven view of how much design to do. Good antidote to both over- and under-designing.
- **Richard Rumelt, *Good Strategy Bad Strategy*.** How to recognize and write a real strategy: a diagnosis, a guiding policy and coherent actions.
- **Valerie Young, *The Secret Thoughts of Successful Women*.** Despite the title, a broadly useful treatment of imposter feelings and the patterns behind them.

**Essays and papers**

- **Michael Nygard, "Documenting Architecture Decisions".** The two-page origin of the ADR. Read it today.
- **Martin Fowler, "Who Needs an Architect?".** A short, classic essay on what the role is for.
- **Dan McKinley, "Choose Boring Technology".** The case for spending your limited capacity for novelty carefully.
- **Pauline Clance and Suzanne Imes, "The Imposter Phenomenon in High Achieving Women".** The 1978 paper that named the experience. Worth knowing where the idea comes from.
- **Frederick Brooks, "No Silver Bullet".** Why no single technology removes the essential difficulty of software. Useful perspective in any hype cycle.

## Fundamentals: systems, patterns, data, integration, networking, security, reliability, operations, cost

**Books**

- **Sam Newman, *Building Microservices*.** The balanced reference on microservices, including when not to use them.
- **Sam Newman, *Monolith to Microservices*.** Patterns for incremental decomposition. Read it before any modernization.
- **Eric Evans, *Domain-Driven Design*.** The original text on modelling business domains and bounded contexts. Dense; read the strategic design parts first.
- **Vlad Khononov, *Learning Domain-Driven Design*.** A more approachable route into the same ideas.
- **Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns*.** The vocabulary of messaging. Use it as a reference when designing integrations.
- **Michael Nygard, *Release It!*.** How systems fail in production and the stability patterns (timeouts, circuit breakers, bulkheads) that prevent it. Read it before your first production design.
- **Neal Ford, Rebecca Parsons and Patrick Kua, *Building Evolutionary Architectures*.** Fitness functions and designing for change.
- **Len Bass, Paul Clements and Rick Kazman, *Software Architecture in Practice*.** The academic foundation for quality attributes and tactics. Read selectively for depth.
- **Alex Petrov, *Database Internals*.** How storage engines and distributed databases work underneath. For when data is your depth area.
- **James Kurose and Keith Ross, *Computer Networking: A Top-Down Approach*.** The standard networking textbook. Read the chapters you are weakest on.
- **Adam Shostack, *Threat Modeling: Designing for Security*.** The practical guide to threat modelling.
- **Ross Anderson, *Security Engineering*.** A broad and deep view of how security succeeds and fails in real systems.
- **Evan Gilman and Doug Barth, *Zero Trust Networks*.** A clear explanation of the zero trust model and how to move towards it.
- **Betsy Beyer and co-editors, *The Site Reliability Workbook*.** The practical companion to the SRE book, with worked SLO examples.
- **Charity Majors, Liz Fong-Jones and George Miranda, *Observability Engineering*.** What observability means beyond dashboards.
- **Nicole Forsgren, Jez Humble and Gene Kim, *Accelerate*.** The research behind delivery performance metrics. Read it to make evidence-based arguments about delivery practices.
- **Gene Kim, Kevin Behr and George Spafford, *The Phoenix Project*.** A novel about IT operations and flow. An easy way into DevOps thinking.
- **Kief Morris, *Infrastructure as Code*.** Principles and patterns for managing infrastructure through code.
- **Matthew Skelton and Manuel Pais, *Team Topologies*.** How team structure and architecture shape each other. Read it before proposing service boundaries.
- **J.R. Storment and Mike Fuller, *Cloud FinOps*.** The standard text on managing cloud cost as a practice.
- **John Ousterhout, *A Philosophy of Software Design*.** A short book on managing complexity. Its ideas scale up to architecture.

**Papers and essays**

- **Peter Deutsch and others, "Fallacies of Distributed Computing".** Eight false assumptions (the network is reliable, latency is zero and so on) that explain most distributed-system failures. Five minutes; memorize them.
- **Giuseppe DeCandia and others, "Dynamo: Amazon's Highly Available Key-value Store".** The paper behind a generation of NoSQL databases and a masterclass in trade-off writing.
- **Eric Brewer, "CAP Twelve Years Later: How the 'Rules' Have Changed".** The author of CAP clarifying what it does and does not say.
- **Jeffrey Dean and Luiz André Barroso, "The Tail at Scale".** Why tail latency dominates at scale and what to do about it.
- **Leslie Lamport, "Time, Clocks, and the Ordering of Events in a Distributed System".** The foundation for reasoning about order without a shared clock.
- **Diego Ongaro and John Ousterhout, "In Search of an Understandable Consensus Algorithm".** The Raft paper; the most readable introduction to consensus.
- **James Hamilton, "On Designing and Deploying Internet-Scale Services".** A checklist of operational design lessons that has aged well.
- **Richard Cook, "How Complex Systems Fail".** Eighteen short points that change how you read incident reports.
- **Jim Waldo and others, "A Note on Distributed Computing".** Why remote calls cannot be treated like local ones.
- **James Lewis and Martin Fowler, "Microservices".** The article that defined the term.
- **Brian Foote and Joseph Yoder, "Big Ball of Mud".** An honest description of how most systems actually look and why.
- **"The Twelve-Factor App".** A short methodology for building applications that suit cloud platforms.
- **Rory Ward and Betsy Beyer, "BeyondCorp: A New Approach to Enterprise Security".** The paper that made zero trust concrete.

**Standards and reference material**

- **NIST Special Publication 800-207, Zero Trust Architecture.** The reference definition.
- **NIST Cybersecurity Framework.** A common structure for discussing security capability with non-specialists.
- **OWASP Top 10** and the **OWASP Application Security Verification Standard.** The baseline for web application risks and controls.
- **CIS Benchmarks.** Configuration baselines for operating systems, cloud accounts and Kubernetes.
- **ISO/IEC 25010.** The standard taxonomy of software quality characteristics; a useful checklist for quality attributes.
- **arc42.** A free, pragmatic template for architecture documentation.
- **The Amazon Builders' Library.** Articles by senior engineers on timeouts, retries, load shedding and other hard-won practices, applicable on any platform.

## Cloud

**Official documentation areas**

- **AWS Well-Architected Framework, Microsoft Azure Well-Architected Framework, Google Cloud Well-Architected Framework.** Read the one for your provider in full once; use the others for comparison.
- **AWS Architecture Center, Azure Architecture Center, Google Cloud Architecture Center.** Reference architectures and design guides. Start here when facing a common problem; adapt, do not copy.
- **The cloud adoption frameworks from AWS, Microsoft and Google.** Guidance on organization, governance and migration. Read before any large migration or landing zone work.
- **Landing zone guidance from each provider.** How to structure accounts, subscriptions or projects, networking and guardrails.
- **Azure cloud design patterns catalogue.** A well-written, largely provider-neutral catalogue of patterns such as circuit breaker, saga and strangler fig.
- **Each provider's service limits, quotas and pricing pages.** Not reading matter, but the pages you should check before committing to any figure.
- **Provider prescriptive guidance and migration playbooks.** Step-by-step material on assessment, wave planning and cutover.

**Books**

- **Gregor Hohpe, *Cloud Strategy*.** Decision models for cloud migration, hybrid and multi-cloud, written for architects. Read it before advising on strategy.
- **Brendan Burns, Joe Beda and Kelsey Hightower, *Kubernetes: Up and Running*.** A solid introduction from people who built it.
- **Kelsey Hightower's "Kubernetes the Hard Way" tutorial.** Building a cluster by hand once is the quickest way to understand what managed Kubernetes does for you.

**Reference**

- **The CNCF Cloud Native Landscape.** A map of open-source cloud-native projects. Useful for orientation; do not treat it as a shopping list.
- **The FinOps Framework from the FinOps Foundation.** Capabilities and maturity model for cloud cost management.

## AI

**Books**

- **Chip Huyen, *AI Engineering*.** Building applications on foundation models: evaluation, retrieval, agents, cost. The closest thing to a textbook for this module.
- **Chip Huyen, *Designing Machine Learning Systems*.** The system design view of traditional machine learning: data, training, deployment, monitoring.

**Papers and essays**

- **Ashish Vaswani and others, "Attention Is All You Need".** The transformer paper. You do not need the mathematics; read the introduction and look at the architecture figure so you know what the term refers to.
- **Patrick Lewis and others, "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks".** The paper that named RAG.
- **D. Sculley and others, "Hidden Technical Debt in Machine Learning Systems".** Why the model is the small part of a machine learning system. Still the best argument for architectural care in AI.
- **Anthropic, "Building Effective Agents".** A practical essay on when to use workflows versus agents and how to keep them simple.

**Standards and reference material**

- **NIST AI Risk Management Framework.** A structure for identifying and managing AI risk that governance teams increasingly use.
- **OWASP Top 10 for Large Language Model Applications.** The main security risks specific to LLM applications, starting with prompt injection.
- **The text and official summaries of AI regulation in your markets,** such as the EU AI Act. Know the risk categories and which apply to your use cases.
- **Model and platform documentation from the providers you use.** Model capabilities, limits, pricing and data-handling terms change frequently; treat the documentation, not memory, as the source.
- **The Model Context Protocol specification.** For understanding how assistants and agents connect to tools and data.

## Practice: the role, interviews, first 90 days

- **Michael Watkins, *The First 90 Days*.** The general framework for starting a new role.
- **Tanya Reilly, *The Staff Engineer's Path*.** Leading through influence, mapping organizations, running large projects. Much of it applies directly to architects.
- **Will Larson, *Staff Engineer*.** Stories and patterns from senior technical leaders.
- **Alex Xu, *System Design Interview*.** Practice problems in interview format. Use for rehearsal, not memorization.
- **John Care, *Mastering Technical Sales*.** The handbook for presales engineers and customer-facing architects.
- **Paul Clements and others, *Documenting Software Architectures: Views and Beyond*.** A thorough reference on architecture documentation. Consult when you need to design a document set.
- **The TOGAF Standard.** Read the introduction and the architecture development method overview if your organization uses it or you are heading towards enterprise architecture.

## Staying current

- **Thoughtworks Technology Radar.** A twice-yearly opinionated view of what to adopt, trial, assess and hold. A model for your own radar.
- **InfoQ.** Architecture articles and conference talks with a practitioner slant.
- **Martin Fowler's website.** Long-form, carefully edited articles on architecture and delivery.
- **Your cloud provider's architecture blog and "what's new" feed.** Skim weekly; read deeply only what touches your work.
- **Engineering blogs of companies operating at scale.** Read their incident write-ups and migration stories for real trade-offs.
- **Public post-incident reviews.** Cloud providers and many companies publish them. Few things teach reliability faster.
- **One or two newsletters, not ten.** Well-known examples include The Pragmatic Engineer and Last Week in AWS. Pick ones whose judgment you trust and unsubscribe from the rest.
- **A local or online architecture community or meetup.** For questions you cannot ask at work and for people who will review your thinking.

## Practice resources

- **Provider free tiers, sandboxes and guided labs.** For hands-on work; see [certifications and study plan](../practice/certifications.md) for cost control.
- **Provider Well-Architected review tools and labs.** Run a review against your own project.
- **Architecture katas.** Short design exercises done in a group against a brief; search for the term to find collections of prompts.
- **The [capstone](../practice/capstone.md) in this guide.** One complete piece of work, end to end.
- **The [discovery question bank](question-bank.md) and [design review checklists](checklists.md).** Use them on real work until you no longer need to look.
- **An AI assistant as a sparring partner.** Ask it to challenge your design or quiz you; verify what it tells you. See [working with AI as an architect](../ai/working-with-ai.md).

## How to read as an architect

Read with a problem in mind. A chapter read the week you need it is worth ten read in advance. Keep notes in your own words, and for each book write down the three ideas you will actually use. Revisit the top five a year into the role; you will find they have become different books.

# Networking

<p class="ap-meta">Fundamentals · About 55 minutes</p>

!!! abstract "What you will be able to do"
    - Read and write CIDR notation, size subnets, and produce an IP address plan that will not need redoing in two years.
    - Explain how a request gets from a user to a service: DNS, routing, TCP, TLS, load balancer, and what each can do wrong.
    - Choose between layer 4 and layer 7 load balancing, and between stateful and stateless filtering, with reasons.
    - Estimate the latency cost of distance and of chatty protocols.
    - Diagnose "A cannot reach B" methodically instead of guessing.

## Why this matters

Networking is the area where architects coming from a development background feel least secure, and where those from an infrastructure background are most tempted to go too deep. You do not need to configure routers. You do need to hold a conversation with the network team without bluffing, catch a design that cannot work before it is built, and get the handful of decisions right that are painful to change later.

The most painful of those is the address plan. Overlapping IP ranges are discovered on the day two networks need to be connected, usually after a merger or when the second cloud region is added, and the fix is to re-address live systems. Ten minutes of arithmetic at the start avoids it.

This chapter is vendor-neutral. How these ideas become virtual networks, gateways and private endpoints on each provider is covered in [cloud networking and hybrid connectivity](../cloud/networking.md).

## The layers that matter

The seven-layer OSI model is mostly useful as shared vocabulary. Four layers come up in architecture conversations.

| Layer | Name | What lives here | What you will hear |
| --- | --- | --- | --- |
| 3 | Network | IP addresses, subnets, routing | "Is there a route?", "the ranges overlap" |
| 4 | Transport | TCP and UDP, ports | "Layer 4 load balancer", "port 443 is blocked" |
| 6 (in practice, between 4 and 7) | Presentation | TLS encryption | "Where do we terminate TLS?" |
| 7 | Application | HTTP, DNS, gRPC | "Layer 7 routing", "WAF rules", "path-based routing" |

When someone says a device "works at layer 4", they mean it sees IP addresses and ports but not the content. "Layer 7" means it understands the application protocol: URLs, headers, cookies.

## IP addressing and CIDR

An IPv4 address is 32 bits, written as four numbers from 0 to 255. **CIDR notation** adds a prefix length: `10.20.0.0/16` means "the first 16 bits are the network; the remaining 16 identify hosts within it".

The arithmetic is one formula: a `/n` block contains 2^(32 − n) addresses.

| Prefix | Addresses | Typical use |
| --- | --- | --- |
| /8 | 16,777,216 | An entire private range |
| /16 | 65,536 | A large virtual network, or one region's allocation |
| /20 | 4,096 | A generous subnet for container workloads |
| /24 | 256 | A standard subnet |
| /28 | 16 | A tiny subnet for a gateway or a few endpoints |

Each step in prefix length halves or doubles the size: a /23 is two /24s, a /25 is half of one. Blocks must start on a boundary that is a multiple of their size, so a /22 (1,024 addresses, four /24s) can start at `10.0.4.0` or `10.0.8.0` but not at `10.0.6.0`.

Not every address is usable. Traditional networks reserve the first (network) and last (broadcast) address. Cloud providers reserve a few more in each subnet, typically four or five, for the gateway, DNS and internal use. A /28 on such a platform leaves about 11 usable addresses, not 16. Check the exact number for your provider.

**Private ranges.** RFC 1918 sets aside three blocks that are not routable on the internet and that everyone uses internally:

| Range | Size |
| --- | --- |
| 10.0.0.0/8 | 16,777,216 addresses |
| 172.16.0.0/12 | 1,048,576 addresses (172.16.x.x to 172.31.x.x) |
| 192.168.0.0/16 | 65,536 addresses |

Because everyone uses the same three blocks, collisions are the default. Half the world's home routers hand out `192.168.0.0/24` or `192.168.1.0/24`, and a great many companies started at `10.0.0.0/16`.

### Planning rules that save you later

1. **Never overlap** anything that might one day be connected: other environments, other regions, on-premises sites, partners, an acquired company's network. Assume more will be connected than anyone currently plans.
2. **Allocate hierarchically** so ranges can be summarized. If a whole region fits in one block, a firewall rule or route needs one entry rather than thirty.
3. **Leave room.** Allocate perhaps half of each block and keep the rest. Unused private addresses cost nothing; running out costs a migration.
4. **Size for the hungriest workload.** Some container networking modes give every pod its own subnet address, and managed services can consume addresses per node or per endpoint. A /24 that is ample for forty virtual machines is exhausted by a modest Kubernetes cluster.
5. **Record it** in one place that is the source of truth, whether an IP address management tool or a version-controlled file.

**IPv6** uses 128-bit addresses and removes the scarcity. Expect dual-stack (both at once) at the internet edge and increasingly inside. The planning discipline is the same; the arithmetic is more forgiving.

## Routing, gateways and NAT

A **route table** is a list of "to reach this range, send traffic to that next hop". The most specific matching route wins: a route for `10.20.5.0/24` beats one for `10.20.0.0/16`, which beats the default route `0.0.0.0/0` ("everything else").

A **gateway** is the next hop out of a network: an internet gateway toward the internet, a VPN or private-link gateway toward another site, a peering connection toward another virtual network.

**Network address translation (NAT)** rewrites addresses as traffic passes. Its main job is letting many privately addressed machines share a few public addresses for outbound connections. Two consequences matter to you. First, a private subnet with a NAT gateway can call out to the internet but cannot be called from it, which is the normal posture for application servers. Second, the outside world sees the NAT's address, so partner allow-lists must contain the NAT addresses, and those need to be stable.

!!! tip "Routing is two-way"
    A connection needs a route there *and* a route back. A large share of "it times out" problems are a missing return route: the request arrives, the reply has nowhere to go. Always ask "how does the response get home?"

## DNS

DNS turns names into addresses, and it is involved in almost every connection, which is why it is involved in almost every outage.

**The resolution path.** An application asks its configured **recursive resolver**. If the answer is not cached, the resolver asks a **root server** where the top-level domain lives, asks the **TLD server** (for `.com`) which name servers are authoritative for the domain, then asks that **authoritative server** for the record. The answer is cached at every level for the record's **time to live (TTL)**.

| Record | Purpose |
| --- | --- |
| A / AAAA | Name to IPv4 / IPv6 address |
| CNAME | Name to another name. Not allowed at the zone apex (`example.com` itself). |
| Alias or ANAME | Provider-specific record that behaves like a CNAME but is allowed at the apex |
| MX | Mail servers for the domain |
| TXT | Free text; used for domain verification and email authentication (SPF, DKIM, DMARC) |
| NS / SOA | Which servers are authoritative; zone metadata |
| SRV | Host and port for a service |
| PTR | Reverse lookup, address to name |
| CAA | Which certificate authorities may issue certificates for the domain |

**TTL is a trade-off.** A long TTL (hours) means fewer lookups and resilience to a DNS provider outage, but changes propagate slowly. A short TTL (30 to 60 seconds) lets you redirect traffic quickly at the cost of more queries and more dependence on DNS being up. Lower the TTL *before* a planned migration, not during it; the old, long TTL is what is already cached.

**DNS-based failover and its limits.** Health-checked DNS can stop returning an unhealthy endpoint, and DNS can route by latency, geography or weight. It is simple and works across regions and providers. Its limits: failover time is roughly detection time plus TTL. With health checks every 30 seconds, three consecutive failures required, and a 60-second TTL, clients can keep trying the dead endpoint for about 90 + 60 = 150 seconds, and longer for clients and resolvers that ignore TTLs or hold connections open. DNS also does not know about load. For faster or finer control, combine it with load balancers or anycast-based global routing.

**Split-horizon DNS** returns different answers for the same name depending on where the question comes from: inside the network, `api.example.com` resolves to a private address; outside, to the public one. It is how private endpoints for managed services work, and it is also a classic source of confusion when a laptop on the VPN gets a different answer from a server.

## Transport and application protocols

**TCP** establishes a connection with a three-step handshake and guarantees ordered, reliable delivery by retransmitting lost packets. **UDP** sends packets with no handshake and no guarantees. TCP is the default for almost everything. UDP is used where speed matters more than completeness (voice, video, gaming), for DNS queries, and as the foundation for QUIC.

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
| --- | --- | --- | --- |
| Transport | TCP | TCP | QUIC over UDP |
| Concurrency | One request at a time per connection; browsers open several connections | Many requests multiplexed on one connection | Many streams; a lost packet delays only its own stream |
| Format | Text | Binary, compressed headers | Binary, compressed headers |
| Connection setup | TCP then TLS | TCP then TLS | Transport and encryption combined in one handshake |
| Where it matters | Legacy clients, simple tooling | Default for modern web and for gRPC | Mobile and lossy networks; long-distance clients |

You rarely choose between these by hand. Know that gRPC needs HTTP/2 end to end, which some older proxies and load balancers do not support, and that HTTP/3 needs UDP port 443 open.

### TLS and mutual TLS

TLS provides three things: encryption (nobody can read the traffic), integrity (nobody can alter it) and authentication (the server is who it claims to be).

Conceptually, the handshake goes: the client says hello and lists what it supports; the server replies with its **certificate**, which binds its name to a public key and is signed by a **certificate authority (CA)**; the client checks that the certificate matches the hostname, has not expired, and chains to a CA it trusts; both sides derive a shared session key, and everything after is encrypted with it. TLS 1.3 does this in one round trip. Anything older than TLS 1.2 should be disabled.

**Mutual TLS (mTLS)** adds the reverse check: the client also presents a certificate and the server verifies it. It gives strong service-to-service identity and is the basis of most service meshes and many partner integrations. Its cost is operational: every client needs a certificate, and certificates must be issued, rotated and revoked automatically or they will expire on a weekend.

**Where to terminate TLS** is a design decision:

- **At the edge** (CDN or load balancer), with plain traffic behind it: simplest, lets the load balancer inspect HTTP, and is acceptable only if the internal network is trusted, which under a zero-trust approach it is not.
- **Terminate and re-encrypt:** the load balancer decrypts, inspects and opens a new TLS connection to the back end. This is the common default.
- **Pass-through:** the load balancer forwards encrypted traffic untouched at layer 4. True end-to-end encryption, but no layer 7 routing or WAF at that hop.

Certificate expiry is one of the most common causes of avoidable outages. Automate issuance and renewal, and alert well before expiry.

## Load balancers, proxies and the edge

A **load balancer** spreads traffic across healthy instances and is what makes horizontal scaling and zero-downtime deployment possible.

| | Layer 4 | Layer 7 |
| --- | --- | --- |
| Sees | IP addresses and ports | URLs, headers, cookies, methods |
| Can do | Very high throughput, any TCP or UDP protocol, preserve client IP | Path and host routing, redirects, header changes, TLS termination, WAF integration, per-request balancing of HTTP/2 and gRPC |
| Choose when | Non-HTTP protocols, extreme performance, TLS pass-through | Web applications and APIs, which is most of the time |

**Health checks** decide which instances receive traffic. Check something meaningful (an endpoint confirming the application can serve requests) but not so deep that a shared dependency failing marks every instance unhealthy at once and removes the whole fleet.

**Algorithms:** round robin is the default; least connections is better when request durations vary; weighted variants support gradual rollouts.

**Session affinity** (sticky sessions) pins a client to one instance. It is a workaround for state held in server memory, and it undermines even distribution and graceful scaling. Prefer stateless services with session state in a shared store.

A **forward proxy** sits in front of clients and makes outbound requests on their behalf (egress filtering, corporate web proxies). A **reverse proxy** sits in front of servers and receives inbound requests on their behalf. Load balancers, API gateways and CDNs are all reverse proxies.

A **content delivery network (CDN)** is a globally distributed reverse proxy that caches content close to users. It cuts latency for static assets, absorbs traffic spikes, terminates TLS near the user so handshakes are short, and provides a first line of defence. Modern CDNs also accelerate dynamic content over their own backbone and run code at the edge.

## Filtering and protection

**Stateful versus stateless filtering** is the distinction to understand. A **stateful** firewall tracks connections: if you allow an outbound request, the reply is admitted automatically. A **stateless** filter judges every packet alone, so you must explicitly permit return traffic, including the temporary (ephemeral) port range replies come back on.

| Concept | Behaviour | AWS | Azure | Google Cloud |
| --- | --- | --- | --- | --- |
| Instance-level or interface-level filter | Stateful | Security groups | Network security groups | VPC firewall rules |
| Subnet-level filter | Stateless on AWS; stateful elsewhere | Network ACLs | Network security groups applied to a subnet | No per-subnet filter; firewall policies at organization, folder or network level |

Use the stateful, workload-level control as the primary mechanism, referencing other groups or tags rather than IP ranges where the platform allows. Use subnet-level rules as a coarse backstop.

A **web application firewall (WAF)** works at layer 7, inspecting HTTP requests for injection attempts, known exploit signatures, abusive bots and rate violations. It reduces risk; it does not make vulnerable code safe.

**DDoS protection** is about having more capacity than the attacker and dropping bad traffic as far from your systems as possible. Volumetric attacks (layers 3 and 4) are absorbed by the provider's network and CDN. Application-layer attacks (floods of plausible-looking requests) need rate limiting, WAF rules, caching and services that scale. The design principle is to expose as little as possible directly: put everything behind the CDN and load balancer, and keep origins private.

### Segmentation and zero trust

**Segmentation** divides the network so that compromising one part does not give access to all of it: separate networks per environment, separate subnets per tier (public, application, data), and rules that allow only the flows the design needs.

**Zero-trust networking** goes further by dropping the idea that being inside the network implies trust. Every request is authenticated and authorized on identity and context, traffic is encrypted even internally, and access is granted per application rather than per network. In practice you do both: segment to limit blast radius, and authenticate every call. More on this in [security architecture](security.md).

## Latency, bandwidth and distance

**Bandwidth** is how much data per second a link carries. **Latency** is how long one packet takes to arrive. They are independent. A wide link does not make a round trip shorter.

Light in optical fibre travels at roughly 200,000 km per second, so every 1,000 km of path adds about 5 ms each way, 10 ms per round trip, before any equipment delay. London to New York is about 5,600 km: at least 56 ms per round trip in theory, 70 to 80 ms in practice.

Now count round trips. A new HTTPS connection over TCP with TLS 1.3 needs one round trip for TCP, one for TLS and one for the request itself. At 80 ms per round trip, that is 240 ms before the first byte of the response. HTTP/3 merges the first two, giving about 160 ms. Reusing an existing connection costs 80 ms.

This is why chattiness is so damaging over distance. A page that makes 30 sequential calls to an API on another continent spends 30 × 80 ms = 2.4 seconds on the network alone. The same calls within one data centre at 1 ms each take 30 ms. Design implications: put compute next to its data, keep connections alive, batch and parallelize calls, cache at the edge, and be suspicious of any design that puts an ocean between an application and its database.

## Connecting sites: VPN and private links

A **site-to-site VPN** is an encrypted tunnel over the public internet. It is quick to set up (hours to days), inexpensive, and its performance varies with the internet path. A **dedicated private connection** is a circuit from your site or a colocation facility directly into the provider's network. It gives consistent latency and high bandwidth, takes weeks to months to provision, and costs considerably more. It is private but not encrypted by default, so add encryption if policy requires it.

The usual pattern is to start with VPN, move to a private connection when bandwidth or consistency demands it, and keep the VPN as a backup path. Provider specifics are in [cloud networking and hybrid connectivity](../cloud/networking.md).

## Worked example: an address plan

!!! example "Scenario (figures are illustrative)"
    A company is moving to the cloud with three environments (production, staging, development) in two regions. Its offices and data centre already use `10.0.0.0/16`, `10.1.0.0/16` and `192.168.0.0/16`. It runs containers, and an acquisition is rumoured.

**Step 1: reserve one block for all cloud use.** Take `10.100.0.0/14`. A /14 is 2^18 = 262,144 addresses and spans `10.100.0.0` to `10.103.255.255` (four /16s). It is far from the existing ranges and far from the `10.0.x.x` space an acquired company is most likely to be using.

**Step 2: split by region.** A /14 divides into two /15s of 131,072 addresses each.

| Region | Block | Covers |
| --- | --- | --- |
| Region A | 10.100.0.0/15 | 10.100.0.0 to 10.101.255.255 |
| Region B | 10.102.0.0/15 | 10.102.0.0 to 10.103.255.255 |

One route or firewall entry can now describe "everything in region A".

**Step 3: split by environment.** Give each environment network a /18 (2^14 = 16,384 addresses) from the first /16 of each region, and hold the second /16 in reserve.

| Network | Region A | Region B |
| --- | --- | --- |
| Production | 10.100.0.0/18 | 10.102.0.0/18 |
| Staging | 10.100.64.0/18 | 10.102.64.0/18 |
| Development | 10.100.128.0/18 | 10.102.128.0/18 |
| Shared services (hub, DNS, tooling) | 10.100.192.0/18 | 10.102.192.0/18 |
| Reserved for growth | 10.101.0.0/16 | 10.103.0.0/16 |

Four /18s make exactly one /16 (4 × 16,384 = 65,536), so the first /16 of each region is fully assigned and the second is untouched.

**Step 4: subnets inside production, region A** (`10.100.0.0/18`, three availability zones).

| Tier | Zone 1 | Zone 2 | Zone 3 | Size each |
| --- | --- | --- | --- | --- |
| Application (private) | 10.100.0.0/21 | 10.100.8.0/21 | 10.100.16.0/21 | 2,048 |
| Data (private) | 10.100.24.0/24 | 10.100.25.0/24 | 10.100.26.0/24 | 256 |
| Public (load balancers, NAT) | 10.100.28.0/24 | 10.100.29.0/24 | 10.100.30.0/24 | 256 |
| Unallocated | 10.100.27.0/24, 10.100.31.0/24 and 10.100.32.0/19 | | | 8,704 in total |

Used: (3 × 2,048) + (6 × 256) = 7,680 of 16,384, a little under half. The application subnets are large because each container may take an address. The three application subnets sit next to each other, so two entries (`10.100.0.0/20` and `10.100.16.0/21`) describe the whole application tier in a rule.

**Step 5: write down the rules.** Every environment uses the same internal layout, which makes automation and troubleshooting easier. New networks come from the reserved /16s. Nothing outside `10.100.0.0/14` is used in the cloud without updating the plan.

## Worked example: "service A cannot reach service B"

Do not start by changing things. Start with the exact symptom, then walk the path in order.

```mermaid
flowchart TD
    S["What is the exact error?"] --> N{"Name resolves?"}
    N -- "No" --> DNS["DNS: wrong zone, split-horizon, missing record"]
    N -- "Yes, expected IP" --> R{"Route there and back?"}
    R -- "No" --> RT["Routing: route tables, peering, gateways"]
    R -- "Yes" --> F{"Port allowed both ends?"}
    F -- "No" --> FW["Firewall: security groups, ACLs, host firewall"]
    F -- "Yes" --> T{"TLS handshake succeeds?"}
    T -- "No" --> TLS["TLS: expiry, name mismatch, untrusted CA, client cert"]
    T -- "Yes" --> APP["Application: read the HTTP status and logs"]
```

**The error message tells you which layer to suspect:**

| Symptom | Most likely meaning |
| --- | --- |
| "Could not resolve host" | DNS |
| Connection **timed out** | Packets are being dropped: no route, missing return route, or a firewall silently discarding |
| Connection **refused** | You reached the host, and nothing is listening on that port (or a device actively rejected it) |
| Certificate or handshake error | TLS |
| HTTP 401, 403, 502, 503 | The network works; the problem is in the application, its authorization or the load balancer's back ends |

!!! example "Walk-through"
    Service A in production region A calls `b.internal.example.com` on port 443 in region B. Since this morning the call times out.

    1. **Symptom.** A timeout, not a refusal. Something is dropping packets.
    2. **DNS.** From A's own host (not your laptop, which may get a different split-horizon answer), the name resolves to `10.102.9.14`. That is inside region B production's application range. DNS is fine.
    3. **Routing.** A's subnet has a route for `10.102.0.0/15` via the inter-region connection, and B's subnet has a route back for `10.100.0.0/15`. Routing is fine.
    4. **Firewall.** B's inbound rule allows port 443 from `10.100.0.0/21`. A's current address is `10.100.9.37`. That is in `10.100.8.0/21`, the zone 2 subnet. Yesterday's deployment rescheduled A into zone 2. The rule only ever covered zone 1.
    5. **Fix.** Allow the application tier as a whole (`10.100.0.0/20` and `10.100.16.0/21`), or better, allow by the caller's security group or workload identity so the rule does not depend on addresses at all. Then ask why this was not caught: add a connectivity test from every zone to the deployment pipeline.

    The TLS and application checks were never needed. Walking the layers in order found the cause in minutes, and the hierarchical address plan made the fix a two-line rule.

## Common mistakes

- **Starting every network at `10.0.0.0/16`.** It guarantees a collision with the next network you need to connect.
- **Subnets sized for today.** Container platforms and managed services consume addresses faster than anyone expects.
- **Forgetting the return path** when adding a route or a stateless rule.
- **Testing DNS from the wrong place.** The answer depends on which resolver you ask.
- **Treating the internal network as trusted,** with plain HTTP between services and broad "allow all internal" rules.
- **Relying on DNS failover for fast recovery** without doing the detection-plus-TTL arithmetic.
- **Sticky sessions as a design choice** instead of fixing the state problem.
- **Health checks that are too shallow** (the port is open, the application is broken) **or too deep** (one shared dependency fails and every instance is removed).
- **Putting distance between components that talk constantly,** such as an application in one region and its database in another.
- **Manual certificate renewal.**

## Check yourself

??? question "You need a subnet for 600 hosts, on a platform that reserves 5 addresses per subnet. What is the smallest prefix that fits, and what would you actually allocate?"
    A /23 has 512 addresses, which is too few. A /22 has 1,024, leaving 1,019 usable, so /22 is the smallest that fits. If growth is plausible or the hosts are container nodes that take additional addresses per pod, allocate a /21 (2,048). Private address space is free; re-addressing is not.

??? question "A call from one service to another fails with 'connection timed out'. A colleague suggests restarting the target service. Why is that unlikely to help, and what do you check?"
    A timeout means packets are being dropped before a conversation starts, which points at the network, not the process. If the service were down but the host reachable you would normally see 'connection refused'. Check, in order: that the name resolves to the expected address from the caller's host; that routes exist in both directions; that security groups, ACLs and host firewalls allow the port from the caller's actual address.

??? question "Your DNS failover uses 30-second health checks, requires three failures, and the record has a 300-second TTL. Roughly how long might users be sent to a failed region?"
    Detection takes about 3 × 30 = 90 seconds, then cached answers persist for up to 300 seconds: around 390 seconds, six and a half minutes, and longer for clients that ignore the TTL. If the recovery time objective is two minutes, this design cannot meet it. Shorten the TTL and check interval, or use a global load balancer or anycast-based routing that does not depend on client DNS caches.

??? question "When would you choose a layer 4 load balancer over a layer 7 one?"
    When the protocol is not HTTP (a database, a message broker, a custom TCP or UDP protocol), when you need TLS to pass through unterminated for end-to-end encryption or client-certificate handling at the back end, or when you need extreme throughput with minimal added latency. For web applications and APIs, layer 7 is the default because path routing, TLS termination and WAF integration are worth far more than the small overhead.

??? question "An application in Frankfurt makes 50 sequential queries per page to a database in Virginia, with a 90 ms round trip. What is the network cost, and what are the options?"
    50 × 90 ms = 4.5 seconds per page from round trips alone. Options, roughly in order of preference: move the application next to the database or the database next to the application; add a read replica or cache in Frankfurt for the read-heavy queries; reduce the number of round trips by batching or joining queries; run the queries in parallel where they are independent. More bandwidth will not help, because the problem is latency.

??? question "What is the difference between a stateful and a stateless network filter, and why does it matter when writing rules?"
    A stateful filter remembers connections, so allowing a request automatically allows its reply. A stateless filter evaluates each packet independently, so you must write explicit rules for return traffic, including the ephemeral port range that replies arrive on. Forgetting this on a stateless filter produces the classic symptom of requests leaving and nothing coming back.

## Practice

Write an address plan for an organization you know, or for this one: two regions, four environments (production, staging, test, development), a shared-services network, an on-premises data centre using `172.16.0.0/16`, and a container platform in every environment.

1. Choose one overall block for the cloud and show that it does not overlap the on-premises range.
2. Divide it by region, then by environment, showing the CIDR and address count for each block.
3. For production in one region, lay out subnets for three zones and three tiers, and total the addresses used against the block size.
4. State how much is reserved at each level, and write the one-line summary route for each region.

Check every block starts on a valid boundary for its size. Then hand the plan to a colleague and ask them to find an overlap.

## Go deeper

- Kevin R. Fall and W. Richard Stevens, *TCP/IP Illustrated, Volume 1*. The reference for how the protocols actually behave.
- Ilya Grigorik, *High Performance Browser Networking*. Latency, TCP, TLS, HTTP/2 and what they mean for application design.
- James Kurose and Keith Ross, *Computer Networking: A Top-Down Approach*. A readable textbook if you want the full foundation.
- RFC 1918 (private address allocation) and RFC 4632 (CIDR). Short, and worth reading once.
- Cricket Liu and Paul Albitz, *DNS and BIND*. Older, still the clearest explanation of how DNS works.
- Your cloud provider's networking documentation, in particular the pages on reserved subnet addresses, route priority and load balancer types.

# Cloud networking and hybrid connectivity

<p class="ap-meta">Cloud · About 60 minutes</p>

!!! abstract "What you will be able to do"
    - Explain how virtual networks differ across AWS, Azure and Google Cloud, and what those differences change in a design.
    - Choose a network topology (single network, hub-and-spoke, managed transit, shared network) for a given organization and defend it.
    - Pick between VPN and dedicated connectivity to on-premises, and design the redundancy.
    - Produce an IP address plan that survives growth, a second region and an acquisition.
    - Spot the data transfer charges that make network designs unexpectedly expensive.

## Why this matters

Networking is the part of cloud design that is hardest to change later. Compute can be resized in minutes and databases can be migrated in a weekend, but an address plan that overlaps with the data centre, or a topology where every network is peered to every other, stays with an organization for years. It is a one-way door in the sense used in [decision making and trade-offs](../mindset/decision-making.md).

It is also where many architects feel least secure, because application people rarely touch it and network people speak their own dialect. You do not need to configure BGP from memory. You need to be able to draw the topology, say where traffic enters, leaves and is inspected, and ask the network team the right questions. This chapter assumes you know the theory in [networking fundamentals](../fundamentals/networking.md): CIDR, routing, DNS, TLS and load balancing. Here we apply it to the three major providers.

## Virtual networks: same idea, three shapes

Every provider gives you a private, software-defined network that you carve into subnets. The scope of the network and its subnets differs, and this is the first thing to get straight when you move between clouds.

| | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Network object | VPC | Virtual network (VNet) | VPC network |
| Network scope | One region | One region | Global |
| Subnet scope | One availability zone | Regional, spans zones | One region, spans zones |
| Routing | Route tables associated with subnets | System routes plus user-defined route tables on subnets | Routes defined on the network, applied by tag or to all instances |
| Stateful filtering | Security groups on network interfaces | Network security groups on subnets or interfaces | Firewall rules and policies on the network, targeted by tag or service account |
| Stateless filtering | Network ACLs on subnets | (not a separate construct) | (not a separate construct) |

Why the differences matter:

- **Zone resilience.** In AWS a subnet lives in one zone, so a three-zone design means three subnets per tier and you choose placement explicitly. In Azure and Google Cloud a subnet covers the region, and zone placement is a property of the resource, not the subnet. The AWS model makes diagrams larger; the others make it easier to forget that you still have to ask for zone spreading.
- **Multi-region.** A Google Cloud VPC spans regions, so two regions can talk privately over one network with no peering. In AWS and Azure each region has its own network and you must connect them (peering or a transit service).
- **Filtering model.** AWS security groups reference other security groups ("allow the app tier group to reach the database group on 5432"), which is a clean way to express tiering without IP addresses. Azure offers the same idea through application security groups. Google Cloud does it with tags or, better, service accounts as rule targets.

Common building blocks you will place in every design:

- **Subnet tiers.** A typical layout is an ingress tier (load balancers), an application tier and a data tier. "Public" and "private" are not properties you set on a subnet; a subnet is public only because its route table has a default route to an internet gateway.
- **Outbound internet.** Private workloads reach the internet through a managed NAT service (NAT gateway on AWS and Azure, Cloud NAT on Google Cloud) or through a central firewall or proxy. Be explicit about this path. Providers have been removing implicit outbound access defaults, so a design that relies on one will age badly.
- **Flow logs.** Turn them on for production networks. They are your evidence when someone asks "what talked to what?"

## Reaching managed services privately

By default, calls from your network to the provider's managed services (object storage, queues, databases, the control plane APIs) go to public endpoints. The traffic stays on the provider's backbone, but it leaves your network's address space and needs an outbound path. Private access options remove that need.

=== "AWS"

    - **Gateway endpoints** (object storage and the key-value database): a route table entry, no hourly charge. Use them by default.
    - **Interface endpoints (PrivateLink)**: a private IP address in your subnet that fronts a service. Charged per endpoint per hour and per GB. They also let you publish your own service to other networks without connecting the networks.

=== "Azure"

    - **Service endpoints**: extend your subnet's identity to the service over the backbone; the service still has a public address but accepts only your subnet.
    - **Private Endpoint (Private Link)**: a private IP in your subnet for a specific service instance. Requires private DNS zones so the service name resolves to the private address. This DNS integration is where most Private Endpoint problems come from.

=== "Google Cloud"

    - **Private Google Access**: lets instances without external addresses reach Google APIs.
    - **Private Service Connect**: a private endpoint in your network for Google services, third-party services or your own published services.
    - **VPC Service Controls**: a perimeter around managed services that limits where their data can be accessed from; a data exfiltration control rather than a routing one.

Private endpoints matter for three reasons: they let you run subnets with no internet route at all, they give auditors a simple answer, and they allow one team to expose a service to another without joining networks, which works even when address ranges overlap.

## Topologies

How you connect networks to each other matters more than how you lay out any one of them.

| Topology | What it is | Use it when | Costs |
| --- | --- | --- | --- |
| Single network | One network, environments separated by subnets and rules | Small team, one product, early stage | Weak isolation; hard to split later |
| Peering mesh | Networks peered pairwise | Two to five networks | Peering is **not transitive**: A to B and B to C does not give A to C. A full mesh of n networks needs n(n-1)/2 peerings; 10 networks is 45 |
| Hub-and-spoke | Shared hub for connectivity, inspection and DNS; workloads in spokes | The default for most organizations | The hub is a shared dependency and a possible bottleneck |
| Managed transit | A provider-run router that all networks attach to (AWS Transit Gateway or Cloud WAN, Azure Virtual WAN, Google Network Connectivity Center) | Many networks, several regions, hybrid links | Per-attachment and per-GB charges; route table design needs care |
| Shared network | A central team owns the network; application teams deploy into subnets shared with their account or project (AWS VPC sharing, Google Shared VPC) | You want central network control with decentralized workloads | Less team autonomy; blast radius of network changes is wider |

A reference hub-and-spoke looks like this on every provider, with different product names on the boxes:

```mermaid
flowchart TB
    OnPrem["On-premises data centre"] -- "Dedicated link plus VPN backup" --> Hub
    Internet["Internet"] --> Edge["Global entry: CDN and WAF"]
    subgraph Hub["Hub network"]
        FW["Firewall and egress inspection"]
        DNS["DNS resolver endpoints"]
        GW["Hybrid gateway"]
    end
    subgraph Prod["Production spoke"]
        ProdIngress["Ingress tier"] --> ProdApp["Application tier"] --> ProdData["Data tier"]
    end
    subgraph NonProd["Non-production spoke"]
        NPApp["Application and data tiers"]
    end
    Edge --> ProdIngress
    Hub <--> Prod
    Hub <--> NonProd
    FW --> Internet
```

Design rules that hold everywhere:

1. **Spokes do not talk to each other directly unless you decide they should.** Spoke-to-spoke traffic goes through the hub, where you can inspect or deny it. Production and non-production should not be able to reach each other by default.
2. **One hub per region.** A hub in one region serving spokes in another puts a regional dependency and a data transfer charge on every packet.
3. **Decide where inspection happens**: north-south only (to and from the internet and on-premises) or also east-west (between spokes). East-west inspection is expensive in money and latency. Require it where a compliance rule says so, not everywhere by reflex.

## Load balancing and global entry

Provider load balancers fall into a small number of categories. Learn the categories; the product names are a lookup.

| Need | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Regional layer 7 (HTTP routing, TLS termination, WAF) | Application Load Balancer | Application Gateway | Regional Application Load Balancer |
| Regional layer 4 (TCP and UDP, high throughput, static addresses) | Network Load Balancer | Azure Load Balancer | Network Load Balancer (passthrough or proxy) |
| Global layer 7 entry with edge caching | CloudFront in front of regional load balancers | Azure Front Door | Global external Application Load Balancer with Cloud CDN |
| Global layer 4 acceleration on anycast addresses | Global Accelerator | Azure Load Balancer global tier (formerly cross-region load balancer) | Global external proxy Network Load Balancer |
| DNS-based global routing | Route 53 routing policies | Traffic Manager | Cloud DNS routing policies |
| Inserting third-party appliances | Gateway Load Balancer | Gateway Load Balancer | Internal passthrough load balancer as next hop |

Product names and tiers in this table change. Confirm against the provider's current documentation before they go into a design document.

Guidance:

- For a public web application, put a **global entry point** (CDN plus web application firewall) in front of regional load balancers, and lock the regional load balancers so they only accept traffic from that entry point. Otherwise attackers simply bypass the WAF.
- **DNS-based failover is slower than you think.** It depends on record time-to-live and on clients honouring it. Anycast-based entry points fail over in seconds without waiting for DNS.
- Use layer 4 when you need non-HTTP protocols, fixed IP addresses for partner allow-lists, or to preserve the client's TLS session end to end.

## DNS in a hybrid world

Each provider has public DNS, private zones attached to networks, and a way to bridge to on-premises DNS (Route 53 Resolver endpoints, Azure DNS Private Resolver, Cloud DNS forwarding zones and inbound server policies).

Hybrid resolution needs both directions:

- **Cloud to on-premises:** forward queries for the corporate domain (for example `corp.example.internal`) from the cloud resolver to the data centre DNS servers.
- **On-premises to cloud:** conditionally forward the cloud private zones, including the private endpoint zones, from the data centre DNS servers to an inbound resolver endpoint in the hub.

Centralize the resolver endpoints and private zones in the hub and share them with spokes. DNS that is configured separately in each spoke is the most common cause of "it works from this network but not that one."

## Hybrid connectivity

| | Site-to-site VPN | Dedicated connection |
| --- | --- | --- |
| Products | Managed VPN gateways on each provider | AWS Direct Connect, Azure ExpressRoute, Google Cloud Interconnect (dedicated or through a partner) |
| Path | Encrypted tunnels over the internet | Private circuit from your site or a colocation facility to the provider edge |
| Bandwidth | Roughly up to a gigabit or so per tunnel; scale with multiple tunnels | From tens of megabits (partner or hosted) to 10 or 100 Gbps (dedicated ports) |
| Latency and jitter | Variable, internet-dependent | Consistent |
| Lead time | Hours to days | Weeks to months (carrier circuits, cross-connects) |
| Cost shape | Low fixed cost | Port fee plus carrier circuit; lower per-GB egress rates |
| Encryption | Built in (IPsec) | Not encrypted by default; add MACsec or run IPsec over it if policy requires |

Exact limits and speeds vary by provider and location. Check the current documentation and ask the carrier for a written lead time.

How to choose: start with VPN if the need is urgent or the traffic is light, and order the dedicated link at the same time if you expect sustained volume, latency-sensitive traffic (database replication, voice, thin clients) or large data migrations. A design that depends on a circuit which has not been ordered has a schedule risk that belongs in your risk register.

Redundancy patterns, in increasing resilience and cost:

1. One dedicated link with a VPN as backup. Fine for many organizations, provided the applications tolerate the VPN's lower bandwidth during failover. Test that, do not assume it.
2. Two dedicated links into the same provider location on separate devices. Protects against device and port failure, not the loss of the location.
3. Two dedicated links into two different provider locations, ideally from two carriers with physically diverse paths. This is what the providers' published high-resilience models describe.

**SD-WAN** is an overlay your network team may already run between branches. Cloud providers integrate with it by hosting the vendor's virtual appliance in the hub or attaching it to the managed transit service. As the architect you need to know it exists, ask whether branches reach cloud through the data centre or directly, and avoid designing a second, competing way to connect sites.

## Egress control and inspection

Security teams usually require that outbound traffic is restricted to known destinations and logged. Options, from lightest to heaviest:

- **Private endpoints only**, no internet route. Best for data tiers.
- **Managed NAT** with security group or firewall rules. Gives you a fixed source address, not filtering by domain.
- **Managed cloud firewall** (AWS Network Firewall, Azure Firewall, Google Cloud Next Generation Firewall) with domain-based allow-lists, centralized in the hub.
- **Third-party firewall appliances or a forward proxy**, when the organization has standardized on a vendor or needs TLS inspection.

Ask what the requirement actually is before choosing. "All egress must be inspected" often turns out to mean "we need to know which destinations workloads talk to and block the rest," which a domain allow-list satisfies at a fraction of the cost of full TLS inspection.

## Data transfer cost traps

Network charges rarely appear in the first estimate and often appear in the first bill. The usual culprits:

- **Internet egress**, charged per GB. Inbound is generally free.
- **Cross-zone traffic.** Some providers charge for traffic between zones in a region. A chatty service spread across zones moving 100 TB a month at an illustrative 0.01 per GB in each direction costs 100,000 GB × 0.02 = 2,000 a month for nothing but resilience you already wanted. Keep the resilience, reduce the chatter.
- **NAT processing.** Managed NAT typically charges per GB processed on top of the hourly fee. 20 TB a month at an illustrative 0.045 per GB is 900 a month. Route object storage and container registry traffic through private endpoints instead.
- **Transit and private endpoint processing**, also per GB. Centralized inspection means some traffic is charged at the transit service, the firewall and the NAT in sequence.
- **Cross-region replication**, charged at inter-region rates.

All prices above are illustrative. The habit to build is drawing the path a byte takes and counting how many metered things it passes through. See [cost and FinOps](../fundamentals/cost.md).

## IP address planning

Address space is free to allocate and painful to change. Plan it once, centrally.

- **Carve a supernet for cloud** out of the corporate private space that does not overlap with anything on-premises, and record it in whatever the network team uses for address management.
- **Allocate by region, then by environment**, in equal power-of-two blocks so routes summarize cleanly.
- **Size for growth, not today.** Container platforms can consume an address per pod. Providers reserve a few addresses in every subnet (five on AWS and Azure, four on Google Cloud).
- **Leave gaps.** A plan with no unallocated space has no room for the thing nobody predicted.

**Overlapping ranges** appear after mergers, when both companies turn out to use 10.0.0.0/16 for everything. Your options, cheapest first:

1. **Do not connect the networks.** Expose only the specific services each side needs through private endpoint services, which work across overlapping ranges.
2. **Translate.** Use private NAT at the boundary so each side sees the other as a non-overlapping range. Workable for a limited set of flows; painful for protocols that embed addresses and for troubleshooting.
3. **Renumber** the smaller estate into free space. The only permanent fix, and a project in its own right. Tie it to a migration that is happening anyway.
4. **Use IPv6** for new workloads where the platform and applications support it.

## Worked example: a two-region network with a locked-down data tier

!!! example "Scenario (figures are illustrative)"
    A logistics company is moving its core systems to one cloud provider. Requirements gathered in discovery: a primary region and a disaster recovery region; three environments (production, test, development); a data centre that will remain for at least three years and holds systems the cloud workloads must call; and a compliance requirement that **no database has a network path to or from the internet**. On-premises uses addresses in 10.0.0.0/12. About 15 application teams.

**Topology.** Fifteen teams and hybrid connectivity rule out a single network and a peering mesh. Choose hub-and-spoke on the provider's managed transit service, one hub per region, one spoke per environment per region. Production and non-production spokes use separate transit route tables so they cannot reach each other.

**Address plan.** Reserve 10.64.0.0/14 for cloud, clear of the on-premises 10.0.0.0/12.

| Block | Use |
| --- | --- |
| 10.64.0.0/15 | Primary region |
| 10.64.0.0/18 | Primary hub |
| 10.64.64.0/18 | Primary production spoke |
| 10.64.128.0/18 | Primary test spoke |
| 10.64.192.0/18 | Primary development spoke |
| 10.65.0.0/16 | Primary region, reserved for growth |
| 10.66.0.0/15 | DR region, same layout (hub 10.66.0.0/18, production 10.66.64.0/18, remainder reserved) |

Each /18 holds 16,384 addresses. Inside the production spoke, across three zones:

| Tier | Subnets | Size each |
| --- | --- | --- |
| Application | 10.64.64.0/21, 10.64.72.0/21, 10.64.80.0/21 | 2,048 addresses |
| Data | 10.64.88.0/24, 10.64.89.0/24, 10.64.90.0/24 | 256 addresses |
| Ingress | 10.64.92.0/24, 10.64.93.0/24, 10.64.94.0/24 | 256 addresses |
| Unallocated | 10.64.96.0/19 | 8,192 addresses |

On a provider with regional subnets you would use one subnet per tier rather than three; the blocks stay the same. Half the spoke is unallocated on purpose.

**The database requirement.** "No internet path" has to be true in routing, not just in firewall rules, because rules get edited. So:

- The data subnets' route table contains the local network route and nothing else that leads outward: no default route, no NAT, no internet gateway.
- Databases are managed services with public access disabled, reachable only on private addresses.
- Filtering allows the database port only from the application tier's security group.
- Backups and key management are reached through private endpoints.
- A preventive policy denies creating a database with a public address and denies adding a default route to any subnet tagged as data tier. A detective rule alerts if either condition is ever true. The policy plus the flow logs are the audit evidence. See [cloud identity, security and governance](security-governance.md).

**Egress.** Application tiers send internet-bound traffic to the hub, where a managed firewall applies a domain allow-list and NAT. Object storage and registry traffic use private endpoints to avoid the NAT and transit processing charges.

**Hybrid.** Two dedicated connections from two carriers into two provider locations, terminating on the primary hub, with a third to the DR region. A site-to-site VPN is built first so that migration work can start during the eight-to-twelve-week circuit lead time, and stays as a last-resort backup. Routes are exchanged with BGP; the cloud side advertises the single 10.64.0.0/14 summary.

**DNS.** Inbound and outbound resolver endpoints in each hub. On-premises DNS forwards the cloud private zones to the inbound endpoints; cloud forwards the corporate zone to the data centre.

**Ingress.** A global CDN and WAF in front of regional layer 7 load balancers in the ingress subnets. Load balancers accept traffic only from the CDN. In a disaster, the global entry point shifts traffic to the DR region.

**What you tell the steering group.** "Every environment is isolated from the others. Databases cannot reach or be reached from the internet, and that is enforced by policy, not by convention. We can start migrating over VPN next month and the dedicated links follow. The address plan leaves room to double in size and add a third region."

## Common mistakes

- **Using the same address range everywhere** because the console suggested it. Every default range you accept is a future overlap.
- **Building a peering mesh** that seemed fine at four networks and is unmanageable at twelve. Move to a hub or managed transit before you need to.
- **Assuming peering is transitive.** It is not, on any of the three providers.
- **One NAT or one firewall in one zone** serving a multi-zone workload. The network becomes the single point of failure.
- **Treating "private subnet" as a security control** without checking the route table. A subnet is private only if no route says otherwise.
- **Private endpoints without the DNS to match.** The name still resolves to the public address and traffic quietly takes the public path, or fails.
- **Forgetting the lead time on dedicated circuits** and discovering it when the migration is due to start.
- **Inspecting everything, everywhere.** East-west TLS inspection for all traffic doubles latency and cost for a requirement nobody wrote down.

## Check yourself

??? question "Network A is peered with B, and B is peered with C. Can a server in A reach a server in C?"
    No. Peering is non-transitive on AWS, Azure and Google Cloud. You would need a direct A to C peering, or to replace the peerings with a hub or managed transit service that routes between attachments.

??? question "A colleague says the database is safe because it is in a private subnet. What do you check?"
    The subnet's route table (is there any default route to a NAT, firewall or gateway?), whether the database has a public address or public access flag enabled, the filtering rules on it (which sources, which ports), and whether a policy prevents any of these from being changed. "Private" is a description of the routes, not a setting.

??? question "Why might you choose a private endpoint service over connecting two networks after an acquisition?"
    Because it exposes one service rather than a whole network, and it works even when the two sides use overlapping address ranges. It avoids both a renumbering project and a broad trust relationship with an estate you have not yet assessed.

??? question "The migration plan needs to copy 80 TB from the data centre in six weeks. The dedicated link has a ten-week lead time. What do you do?"
    Do not wait and hope. Estimate whether the existing internet link or a VPN can carry it in the window, consider an offline transfer appliance for the bulk with online replication for the changes, and raise the circuit lead time as a schedule risk now. Order the circuit today regardless.

??? question "How does a Google Cloud VPC change a two-region design compared with AWS or Azure?"
    The VPC is global, so subnets in two regions belong to the same network and can route to each other privately without peering or a transit service. You still plan address ranges per region and apply firewall rules deliberately, because being in one network means reachability is the default unless rules prevent it.

??? question "Where would you expect per-GB network charges on a request from an application server to an external API through a central firewall?"
    Potentially at the transit service between spoke and hub, at the firewall, at the NAT, and as internet egress. Four metered hops for one outbound call. For high-volume flows this decides whether to centralize egress or keep it in the spoke.

## Practice

Take an environment you know, at work or a personal project, and produce a one-page network design:

1. Draw the topology: networks, subnets by tier, how networks connect, where traffic enters and leaves.
2. Write the address plan as a table, including what is reserved for growth and a second region.
3. For one sensitive data store, write down every route and rule that determines whether it has a path to the internet.
4. Trace one request from a user's browser to the database and back, listing each metered component it crosses.
5. List three questions you would need the network team to answer before you could finalize it.

## Go deeper

- The network sections of each provider's architecture centre: AWS Prescriptive Guidance and the "Building a Scalable and Secure Multi-VPC AWS Network Infrastructure" whitepaper, the Azure Cloud Adoption Framework network topology and connectivity guidance, and the Google Cloud Well-Architected Framework and enterprise foundations blueprint.
- Each provider's documentation on resilient dedicated connectivity (Direct Connect resiliency recommendations, ExpressRoute designing for high availability, Cloud Interconnect topology guidance).
- Gary A. Donahue, *Network Warrior*. A practical grounding in how real networks behave, useful for talking to network engineers.
- [Networking fundamentals](../fundamentals/networking.md) in this guide for the vendor-neutral theory, and [Well-Architected, adoption frameworks and landing zones](frameworks.md) for where the network sits in a landing zone.

---
title: "Beyond Cost, Capability, and Safety: What Else Do We Need from Large Models?"
description: "Starting from a visit to a global industry-leading enterprise, this essay examines the trust gap behind L1–L4 internal data classification, conflicts of interest in the MaaS business loop, household privacy in embodied AI, and the need for regulation and more efficient local paradigms."
pubDate: 2026-11-07
updatedDate: 2026-11-08
lang: en
category: essay
status: published
citationKey: yang2026trustgap
cover: ../../assets/covers/lan-ying-after-gao-kegong.jpg
coverAlt: "Ink-and-color album leaf 'Landscape in the Style of Ancient Masters: After Gao Kegong' by Ming dynasty painter Lan Ying, showing a misty ink peak rising above dense clouds and a quiet pavilion nestled among trees"
coverCaption: "Cover: Lan Ying (Ming dynasty), Landscape in the Style of Ancient Masters: After Gao Kegong, first half of the 17th century. Art Institute of Chicago open-access collection (CC0 Public Domain)."
coverAspect: "4/3"
topics:
  - "Product & Strategy"
  - "Alignment & Safety"
  - "Humanities & AI"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
---

Last Thursday, with the support of our university and faculty, I had the opportunity to visit a company that ranks among the very top globally in its industry. Its past projects span the Pentagon, Kennedy Space Center, and North American data centers, as well as China's Great Hall of the People, the Olympic Games, and the Asian Games.

It is an R&D-driven company running both B2B and B2C businesses. Its core business is not directly related to AI, yet AI is already widely adopted internally: building knowledge bases, analyzing data from digital monitoring platforms, assisting with modeling, and supporting personalized operations, maintenance, and custom engineering solutions.

My classmates and I were enthusiastic about "enterprise + AI" and asked a long stream of questions, which the company's head of research answered in remarkable detail. Out of curiosity, I asked whether their AI models were deployed locally or accessed through cloud APIs. The answer was cloud services.

As the conversation continued, we learned that the company enforces a strict internal data classification from L1 to L4: L1 covers public information, while L4 contains core proprietary technical secrets.

I still remember asking: "So you don't actually trust the model providers—you aren't comfortable handing L4 data over to them, right?"

The research director nodded.

That simple nod hit me much harder than I expected.

## Capability, Cost, and Market Expectations

On the way back that day, I kept turning this over in my head. For those of us working on AI research, it feels completely natural to assume that if we produce enough high-quality data, push model capability higher, drive cost lower, and make models sufficiently safe, customers will happily pay. Yet reality does not seem to work that way.

The AI industry appears deeply committed to an ideology where everything serves the model. Whether in business strategy or organizational structure, training a stronger model is treated as the sole KPI. The assumption is that claiming a spot on the Pareto frontier guarantees revenue through Model as a Service (MaaS), allowing AI labs to eventually outgrow their massive R&D spend and persistent losses.

I believe many people inside the industry—researchers especially—carry a kind of dreamlike exhilaration at the sheer velocity of capability gains: from DeepSeek R1 and the rise of thinking modes, to the maturation of agentic paradigms, to the rapid surge in AI for math, with OpenAI tackling Navier–Stokes equations, releasing over 700 mathematical research manuscripts, and proposing a disproof of ETH.

The world almost feels split like the letter "i": those inside the AI industry are the dot hovering on top, feeling rapid transformation every single day; everyone else is the stem below, feeling that their daily life and the broader world haven't shifted all that much.

Inside the frontier-model industry, everyone is frantic—keeping up with constant releases, watching AI-generated filler papers flood conferences, watching legacy evaluation standards buckle. Junior and senior people alike are caught in anxiety and disorientation. Meanwhile, the field itself remains messy. Plenty of foundational problems remain unsolved, from architectural improvements for cost efficiency to noisy evaluations. Even leaderboards becoming de facto industry benchmarks for general intelligence—such as Artificial Analysis (AA)—suffer from serious flaws, including recently surfaced weighting issues vulnerable to reward hacking.

People are sprinting with admirable pragmatism to ride the wave and make the technology genuinely useful, leaving little bandwidth for other questions. Yet some of those neglected questions exert immense upstream leverage over everything the industry is building.

The vision we wish for is an AI ecosystem that collaborates with humans—boosting productivity on one hand, and tackling hard problems in science, biology, weather, economics, and global challenges on the other. And we expect those achievements to generate enough real economic value to sustain AI R&D over the long haul.

Under current conditions, however, that expectation may be wishful thinking.

**Improving model capability and lowering cost is not the same thing as creating massive real-world value and fulfilling market expectations. Between the two lies a huge trust gap.**

For enterprises like the one we visited, core competitiveness lives inside their proprietary technology and data—and improving AI models also depends on data. Model providers must keep investing heavily while pursuing commercial returns, creating a structural conflict of interest with their enterprise customers.

### Three Layers of the AI Industry

I roughly divide the current push in AI into three layers.

The **first layer** is how models are used. Application-layer companies that do not train frontier models integrate them into products and workflows—Cursor (since acquired) being a classic example.

The **second layer** is the model itself, split into data supply and model R&D. The former includes data companies like Surge AI; the latter encompasses researchers, product engineers, and the entire decision-making apparatus orbiting model training. Talent and capital are densely concentrated here, all directed at making the model stronger.

The **third layer** is the model provider as an institution: its business model, incentive structure, and relationship with customers.

Most of the industry is pouring energy into the first two layers, while making surprisingly little progress on the third.

### The Limits of Forward Deployed Engineers

Thinking about this reminded me of another attempt at the third layer: the surge of FDEs (Forward Deployed Engineers) in Silicon Valley during the first half of the year, embedding inside enterprises to wire AI into business workflows. Yet look closely—the moment those workflows touch core technical secrets, an enterprise's distrust of the model provider remains unresolved.

Without closing that gap, the value AI can unlock will remain bounded. For AI to operate meaningfully inside real business processes, it needs rich, specific context; otherwise it can only produce generic advice.

Take core R&D as an example. We can split AI's participation into two rough regimes: extending existing proprietary technology, and participating directly in new research and technical decision-making.

In the first case, if you want AI to understand an existing technology and innovate on top of it, you have to disclose the underlying engineering details. Handing those details to a cloud model means handing core IP to another corporation; withholding them leaves the model unable to build on what actually matters.

The second case is identical. Whether for an individual or a company, using cloud AI to develop new technology means letting AI participate in real-time decision-making, routing core ideas and research details directly through the provider's infrastructure.

Human collective intelligence has created immense economic value, and inside technology firms that value is crystallized in core know-how. The innermost core of that know-how—*how the thing is actually built*—is precisely the data you would have to feed to AI. For the enterprise, that is a matter of survival.

### The Conflict of Interest Between Providers and Customers

At root, within a frontier-model company's commercial loop, delivering a service can double as acquiring data. Training frontier models requires staggering capital expenditure and commensurate returns, giving the companies footing that bill a powerful incentive to collect more data to keep scaling. The data customers send during normal usage is itself extraordinarily valuable to the provider.

If an enterprise's core R&D data is absorbed by another firm and later folded into model training, what the enterprise fears is technical leakage and the erosion of hard-won competitive moats.

Providers like OpenAI do offer contractual commitments—such as defaulting not to train on customer data for Business tiers. Yet for a Fortune 500 enterprise, a vendor promise alone is nowhere near sufficient to entrust its crown-jewel trade secrets.

Any great technology must be economically sustainable. When enterprises refuse to place their highest-value workflows and data inside the loop, the corresponding value never materializes, and breakthroughs in capability and cost fail to convert into expected market returns. If massive investment fails to meet massive expectations, the fallout won't be limited to frontier labs' profits and valuations—it will hit AI startups, technical ecosystems, and everyone whose work is tightly coupled to this industry.

### Embodied AI

Today's booming embodied AI sector faces the exact same dynamic. For robots using large models as their "brain," the low-level "cerebellum" handling motor control is relatively straightforward; the "brain" runs straight into the same trust barrier.

Embodied AI business models are also heavily data-dependent. Going forward, robots won't merely serve humans—they will sit directly inside data flywheels. Demand for egocentric data is exploding, driven by the dominant conviction that more data yields stronger intelligence. Generalizing across distinct households may further rely on mechanisms like test-time training (TTT).

If that pipeline remains compute-heavy and driven purely by commercial incentives, it will hit the very same data and incentive conflict—only with higher stakes.

Once robots enter ordinary homes, what lies on the line is intimate household privacy. We cannot afford the mindset of "let's push capabilities all-out first and worry about privacy later." These questions need to be tackled in parallel with capability building—or even ahead of it.

### Third-Party Oversight and Legal Constraints

When conflicts of interest run this deep, we cannot rely on everyone behaving virtuously out of goodwill. Resting trust on voluntary restraint is irresponsible: a single broken promise can collapse the entire trust system.

We need independent third-party oversight and legal frameworks that genuinely constrain what model providers can do. How far law and auditing can actually enforce this—honestly, I haven't thought that all the way through yet.

### More Efficient Model Paradigms

That company's predicament represents countless organizations outside the AI industry. Proprietary technology is their moat, and the knowledge-intensive R&D around it is precisely the market AI hopes to transform.

On-premise local deployment currently carries steep trade-offs: significant compute expenditure on one side, and output quality that often trails frontier cloud reasoning models on the other.

Continuing to search for fundamentally more efficient model paradigms—softening both the compute requirements and the quality gap of local deployment—remains the other wide-open problem.

---
title: "After Cutting 80% of the AI Features, My Novel-Writing Tool Finally Got Good"
subtitle: "Initial design of open-source NovelWriter (NovWr), its three-layer world model, and product trade-offs"
description: "Design notes behind NovelWriter, an open-source AI-assisted tool for long-form fiction: letting deterministic code assemble context, keeping the LLM to a single generation call, preserving human aesthetic judgment, and cutting an eight-node pipeline down to one."
pubDate: 2026-03-07
lang: en
category: essay
status: published
citationKey: yang2026novwr1
cover: ../../assets/covers/lan-ying-after-wang-meng.jpg
coverAlt: "Ink-and-color album leaf 'Landscape in the Style of Ancient Masters: after Wang Meng' by Ming dynasty painter Lan Ying, depicting two scholars seated in quiet conversation beside water beneath a towering pine"
coverCaption: "Cover: Lan Ying (Ming dynasty), Landscape in the Style of Ancient Masters: after Wang Meng, first half of the 17th century. Art Institute of Chicago open-access collection (CC0 Public Domain)."
coverAspect: "4/3"
topics:
  - "Engineering"
  - "Product & Strategy"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
---

> [!note] Archival Note
> Originally published on March 7, 2026 on the [LINUX DO community (#1701880)](https://linux.do/t/topic/1701880). Open-source repository: [Hurricane0698/novelwriter](https://github.com/Hurricane0698/novelwriter). This archival edition removes externally hosted forum image placeholders (UI screenshots can be viewed in the original thread) and restores the "How It Works" section from the author's companion draft. For the subsequent architecture update and hosted-service postmortem, see the follow-up essay: [Why I Dropped Full-Book Summarization for a Progressive-Disclosure Agent](/en/articles/progressive-disclosure-agent-novwr/).

Today I am sharing an open-source project I built: **NovelWriter (NovWr)**—an AI-assisted tool for writing and continuing long-form fiction. It supports one-line `curl -fsSL` self-hosting and BYOK (bring your own key), so your work stays entirely yours.

The short version up front: **this is not another "let AI write a novel for you" tool.** It is a workbench designed to help *you* write faster with radically lower iteration cost.

## Why Reinvent the Wheel?

With so many AI writing tools already on the market, why build another one—and what makes it different?

Most tools I examined shared a dazzling pile of features: outline generators, character sheets, worldbuilding templates, plot analyzers, style transfer, one-click book deconstruction, multi-turn chat drafting… Each feature sounded reasonable on paper, yet stacked together the result was always the same: we spent huge amounts of time learning and managing features rather than actually crafting the story.

**They may fit certain users, but they did not fit me.**

When I write long-form fiction, the real bottleneck is never generating words. Modern LLMs can spit out a few hundred words in seconds. The real bottleneck is: **now that this passage exists, should I keep it? Does it violate my world rules? Does this character sound right? Does the prose match the tone of the book?**

That keep-or-discard call is fundamentally an *aesthetic judgment*—subjective and impossible to automate. So the only thing a tool can genuinely do is drive down the cost of every judgment cycle: when generation is fast enough and cheap enough, you can say "no, try again" without hesitation.

NovWr's design principle is therefore simple: **generate fast, judge fast, discard fast, and iterate until it feels right.** Any feature that does not accelerate this loop does not belong.

## How It Works: Let Code and LLMs Do Separate Jobs

Conventional AI writing tools ask the LLM to do *everything*—first analyze the plot, then plan the beat, then critique quality, and only at the end write prose. A single continuation triggers four or five LLM calls: slow, expensive, and fragile at every handoff.

NovWr flips this division of labor:

- **Code handles "understanding"**: Aho–Corasick matching detects relevant entities inside your chapter text, and a sliding-window index locates related passages. No vector database, no embeddings—just pure deterministic algorithms that are fast and predictable.
- **The LLM only handles "writing"**: Every continuation makes exactly *one* LLM call. Relevant world rules, character definitions, and relationships have already been assembled by code and injected cleanly into the prompt.
- **You handle "deciding"**: AI output is always a draft. Keep it or throw it away—that call is yours. Discarding costs almost nothing.
- **Closed-loop iteration**: The result view shows the exact injected summaries used for that generation. If a character's voice feels slightly off, edit their summary inline right there and regenerate; code automatically carries your updated definition into the next run.

Because each continuation requires only a single LLM call, it works cleanly with fast, inexpensive models like Gemini 3 Flash as well as frontier models like Claude 4.6 Opus.

## The Core Behind NovWr: A World Model

This is what most clearly separates NovWr from other tools. **The ceiling on AI generation quality does not depend on how smart the model is—it depends on how precise the context you feed it is.** Most tools try to give the AI *more information*, stuffing the entire lore bible, every character, and every chapter into the prompt. Yet information is not context. Context is information relevant *right here, right now*. Inside a two-million-character novel, continuing the current scene might genuinely require only three characters and two prior excerpts. The tool's job is to do that filtering—not dump the filtering problem back onto the LLM.

In AI-era creative writing, roughly 60% of your time goes into maintaining context, 29% into choosing direction, and only 1% into actually pressing generate—the exact inverse of traditional drafting.

The world model's design draws from a principle that stuck with me from high school physics competitions: **generality is beauty.** When you find yourself handling endless special cases and writing exception after exception, you usually haven't found the right abstraction yet.

Following that idea, I cut fixed taxonomies like "character cards" and "worldbuilding templates," dropping hard distinctions between people, places, and concepts. In their place sit three universal primitives:

- **Systems**: Any structured body of knowledge—factions, magic systems, organizations, timelines—defined however your story needs.
- **Entities**: Any concrete element in the world—characters, locations, artifacts, concepts—with attributes and aliases.
- **Relations**: Connections between entities—interpersonal bonds, hierarchies, causal links.

You can also attach explicit rule constraints to any system (style rules, canon constraints, forms of address…), injected automatically during continuation.

**The ceiling of your world model determines the ceiling of your output.** Honestly, even as the person who proposed it, I feel I have barely scratched the surface of what this abstraction can do.

## Reducing Friction

Worried that building a world model from scratch is too tedious? NovWr gives you two fast starting ramps: if you already have a lore document, ask AI to structure it directly; if you're continuing a well-known book, use entity-relation extraction—code identifies high-frequency co-occurring entity pairs, and the LLM infers their relationships using its prior knowledge.

During continuation, NovWr automatically scans recent chapter text alongside your instruction, detects which existing systems and entities appear, and injects only the matching canon. Core rules are always included; referenced entities and relations enter on demand. Instead of dumping the whole universe into the prompt (burning tokens and diluting attention), if a chapter mentions Zhang San and Li Si, only Zhang San, Li Si, and the relationship between them are injected.

Even if your universe contains hundreds of characters and dozens of factions, the LLM always sees a clean, focused slice relevant strictly to the scene in front of it.

## One-Command Self-Hosting

```bash
curl -fsSL https://raw.githubusercontent.com/Hurricane0698/novelwriter/master/install.sh | bash
```

The installer automatically installs `uv` (if absent), installs the `novwr` CLI, initializes `~/.novwr`, and pulls and starts the official Docker image. Common commands:

```bash
novwr init
novwr run
novwr doctor
novwr upgrade
novwr uninstall
```

Data lives in SQLite inside a Docker volume, with automatic migrations on upgrade so nothing is lost. The project is licensed under **AGPL v3.0** rather than MIT: if you build improvements on top of NovWr, I want those improvements to flow back to the open-source community.

Repository: [github.com/Hurricane0698/novelwriter](https://github.com/Hurricane0698/novelwriter).

---

## Notes Behind the Project

I'm a college freshman. This project started out of a tiny frustration: a web novel I loved went on hiatus. Anyone who follows serialized fiction knows the feeling—you live inside a world for months, and suddenly the gate gets welded shut and the story stops moving. I didn't want to accept that, so I wondered if I could pry the door open myself.

With AI coding tools, I spent the weeks before finals plus all of winter break designing and building—refactoring constantly, throwing out my own work again and again until it reached its current shape.

Looking back, the hardest part was never writing code. It was answering basic questions: *what am I actually building, who is it for, and why does it exist?* None of those were clear at the start; they emerged only by interrogating myself along the way.

> I wanted to build a tool that lets anyone continue a story they love or write the one they wish existed. That means it has to be approachable and easy to understand. Yet good output carries irreducible complexity—**so I should absorb that complexity on my side instead of dumping it onto the user.**

Here are a few turning points from building it.

### The Pipeline I Threw Away

The earliest version of NovWr looked nothing like what it is today.

I originally designed an eight-node pipeline—analyst, planner, editor, extractor… It looked terribly impressive. Every node was a separate LLM call, automating everything from plot analysis to quality review. I was quite proud of it; *this* felt like a "serious AI writing system."

Then I actually used it a few times. If AI writing felt like that, I didn't want it.

Continuing a single chapter meant running all eight nodes and waiting several minutes. During every wait I drifted off—scrolling short videos, replying to messages—making flow impossible. If the output missed the mark, I had to wait all over again. Most of my time went into *waiting for AI to think*, not writing.

Worse still, when a draft came out wrong, I had no idea which node caused it. Did the analyst misread character motivation? Did the planner pick a bizarre beat? Did the editor overwrite something that should have stayed? Everything vanished inside a black box; all I could do was stare at the final text and guess.

Eventually I saw the root cause: in the AI era, everyone—myself included—walks around holding a hammer named AI, treating every task like a nail. Plot analysis? Hit it with AI. Quality check? Hit it with AI. Planning? Hit it with AI. Yet several pieces of the writing loop aren't nails at all: entity detection is deterministic string matching, and context filtering is set math. Code handles both faster and more reliably without touching an LLM.

The part that genuinely calls for AI—generating natural language—needs just *one* call. **I had poured all that energy into making AI "understand" my story, yet the person making aesthetic judgments and decisions was always me.** What I needed wasn't a system that thinks *for* me, but a system that lets me test and iterate faster.

The night that clicked, I cut all eight nodes down to one. Code extracts context; the LLM just writes. Latency dropped from minutes to seconds, and iteration cost fell by an order of magnitude.

After making that cut I felt anxious for a while—everyone else was *adding* nodes to their pipelines while I was ripping mine apart. What if users wanted those features? Using it myself cleared that doubt. No more waiting; dislike a draft and run it again in three to five seconds, compare a few candidates, pick the best one, jump straight to edit whatever summary drifted. The whole workflow felt smooth.

That may be the biggest lesson from this project: **a good tool is not the one with the most features, but the one that gets you into flow fastest.** You open it, know immediately what to do, finish, and return to what actually matters—generating, tasting, and shaping your story.

### Four Principles That Crystallized

Looking back over three months of development, a few lessons gradually took shape:

**Never hand deterministic work to probability.** Aho–Corasick entity matching and set-based context selection are fast and exact in code. LLMs excel at generating natural language, not exact lookup or rigid logic. Assigning deterministic tasks to probabilistic models means using the most expensive tool for the simplest job.

**User attention is the scarcest resource—far more expensive than tokens.** The eight-node pipeline didn't merely waste API spend; it shattered my focus while waiting. Every "wait for AI to think" interrupts flow. The top priority in tool design isn't *what it can do*, but *where the user's attention goes*.

**Make ideas cheap, and decisions grow bold.** When each continuation costs several minutes and real money, you unconsciously settle for "good enough." When it costs three seconds and a fraction of a cent, you say "not good enough, again" without blinking. Lowering iteration cost isn't an optimization—it changes behavior.

**The right abstraction makes special cases vanish instead of handling them one by one.** "Character cards," "world templates," "faction maps"—every extra category adds another CRUD path and another batch of exceptions. Unifying them into *entities + relations + systems* shrank the codebase without shrinking expressiveness. If you keep writing branches like `if type == 'character'`, you probably haven't found the right abstraction yet.

### On Ownership of the Work

Spend enough time drafting with AI and a subtle discomfort creeps in: you type one continuation prompt, AI pours out three thousand smooth-reading words, and you accept them. Next chapter, you accept them again. A few chapters later, you suddenly realize the plot trajectory, character arcs, and key twists weren't choices *you* made—you simply got too lazy to revise, so AI decided for you. The story is finished, yes—but is it still *your* story?

I don't know whether everyone feels this, yet it deeply shaped NovWr. I want anyone writing with this tool to stay awake at the wheel: *I* built the world, *I* set the direction, *I* honed the prompt, *I* read the draft and chose what stays and what goes.

I sometimes use an imperfect analogy: a good writing tool should feel like a **musical instrument**, not a **player piano**. A player piano plays flawless melodies, yet none of it is your music, leaving only emptiness when it ends. An instrument takes effort and practice, yet every single note is yours—even the wrong ones.

**AI has no feelings and cannot experience the warmth inside prose; that judgment belongs strictly to humans. You cannot refuse to say what you want, refuse to exercise taste, and still expect something worth reading.**

### Why Open Source?

Honestly, there are plenty of lofty reasons, yet the most direct one is simple: winter break ended, I couldn't finish everything alone, and I knew my maintenance time would be limited. All break I coded until three or four in the morning, often thinking as I shut the laptop down: if only I use this, its ceiling stays locked inside the limited perspective of one freshman.

Plenty of directions still deserve exploration—code-based post-checks, AI suggestions, corpus-level search (letting AI assemble a view of the world from fragments rather than ingesting everything at once), exposed cleanly via MCP. Parts of that came from Codex's design: search for the *minimal relevant set* instead of brute-force summarizing.

The other reason is that I don't think anyone has nailed AI-assisted fiction yet. Most tools chase the same direction—more features, deeper AI takeover, more automation. I took a different path; it might be right, or it might be wrong.

Open-sourcing it means someone else might build from here and find a better answer than I can. One kid can only see so far. NovWr may not be the final answer—but at least we tried a different road.

---

## Acknowledgments

This project would not exist without generous help from the community. A college student can't burn frontier API credits alone—thank you to everyone on [LINUX DO](https://linux.do):

- Wong's community relay / Any Router—huge help during the early prototype and model transitions.
- xychatai—for Codex access and reliable API relay; without it this project might never have shipped.
- xiaviercode—for giving me the headroom to tackle aggressive refactors.
- The Trellis team—still my daily engineering framework; its workflow philosophy proved invaluable.
- Finally, the founder and the whole LINUX DO community—lucky to have landed in such a warm, helpful corner of the internet.

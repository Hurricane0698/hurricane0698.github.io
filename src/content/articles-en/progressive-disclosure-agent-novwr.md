---
title: "Why I Dropped Full-Book Summarization for a Progressive-Disclosure Agent"
subtitle: "NovelWriter update: a Find/Open/Read read-only Copilot, dual workspaces, and shutting down the hosted edition"
description: "Inside a major iteration of NovelWriter: replacing full-context summarization with a read-only Copilot limited to Find/Open/Read, unifying drafting and canon governance into NovelShell, and reflecting on why I shut down the hosted service after 200+ signups to focus purely on open source."
pubDate: 2026-03-19
lang: en
category: essay
status: published
citationKey: yang2026novwr2
cover: ../../assets/covers/lan-ying-after-cao-zhibo.jpg
coverAlt: "Ink-and-color album leaf 'Landscape in the Style of Ancient Masters: after Ni Zan, Cao Zhibo' by Ming dynasty painter Lan Ying, depicting three sparse trees, an empty lakeside pavilion, and layered misty hills receding across calm water"
coverCaption: "Cover: Lan Ying (Ming dynasty), Landscape in the Style of Ancient Masters: after Ni Zan, Cao Zhibo, first half of the 17th century. Art Institute of Chicago open-access collection (CC0 Public Domain)."
coverAspect: "4/3"
topics:
  - "Engineering"
  - "Product & Strategy"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
---

> [!note] Archival Note
> Originally published on March 19, 2026 on the [LINUX DO community (#1783112)](https://linux.do/t/topic/1783112), following [After Cutting 80% of the AI Features, My Novel-Writing Tool Finally Got Good](/en/articles/cutting-80-percent-ai-features-novwr/). This archival edition removes the forum's open-source disclosure checklist and externally hosted image placeholders (UI screenshots are available in the original thread), while keeping the full essay and all three original expandable technical notes. Repository: [Hurricane0698/novelwriter](https://github.com/Hurricane0698/novelwriter).

NovWr is an AI-assisted tool for long-form fiction writing and continuation built around a clear division of labor: **code assembles context, the LLM helps maintain canon and generate prose, and the human decides what stays.** Deployed via Docker, it is tailored for long serialized novels, fan-fiction continuations, and worldbuilding-heavy stories.

This release marks the project's first genuinely major architectural update.

## Novel Copilot: Progressive Disclosure Instead of Full Summarization

At the end of my [previous essay](/en/articles/cutting-80-percent-ai-features-novwr/), I mentioned wanting to add an agent.

Many long-document AI tools still place remarkable faith in a single recipe: giant context window + full-book LLM summarization. As if stuffing an entire novel into one prompt will neatly organize every canon detail, relationship shift, and plot arc for you.

Having built automated AI pipelines before, I don't buy that path. Single-pass summarization suffers from attention decay and poor recall over long contexts. Trying to patch it with multi-stage planning, execution, and auditing pipelines sounds impressive—like it handles everything—yet in practice one problem quickly piles onto another:

- Automated plot planning sounds thrilling, until you try removing the unmistakable "AI flavor."
- Full summarization can technically work, yet how much tuning time and how many tokens does it burn just to stay reliable?
- Even if both were solved, is the resulting prose actually what *you* want—or what readers want to read?

I am increasingly convinced that a good AI writing tool should not treat the model as an omnipotent wish-granting machine. It should absorb tedious, repetitive, attention-draining chores while leaving every decisive judgment firmly in human hands.

That is why I named it **Copilot**—co-pilot, never pilot.

It looks up canon, flips back through chapters, gathers textual evidence, and drafts structured update proposals; deciding whether a change actually becomes official canon always stays with you. Literature is ultimately written for human readers. What I want to build is not a fully automatic novel factory, but a tool a human writer can live with over the long run.

### Where the Idea Came From

When designing the assistant, I asked a simple question: *how does a human actually check continuity in a novel?* You never reread hundreds of thousands of words from chapter one. You remember roughly where something occurred, check the table of contents, skim lore notes and candidate chapters, and only then read the critical paragraphs closely.

NovWr's world model already solved the first half—representing what canon *is*. The real headache was always the second half: *keeping it up to date*.

> [!note] Terminology Note on "World Model"
> In the original thread comments, a reader questioned calling a graph structure a "world model." To record my clarification there: in NovWr, "world model" does not refer to a video or physics simulator, but to a structured abstraction of a novel's world state (rule constraints, entities, and relations)—a graph is simply one representation of it.

Every newly generated chapter introduces subtle changes: new characters, locations, or factions; an entity's status shifts; an alliance turns hostile; a detail quietly contradicts earlier canon. Leave those unchecked and the next generation drifts—and because LLMs are autoregressive, that drift creates a self-reinforcing feedback loop where continuity unravels faster and faster.

Yet manually flipping through chapters, finding citations, and verifying continuity after every single scene is exhausting.

The realization was straightforward: AI *can* help here, just not as an autonomous all-powerful editor. So I built it as a **read-only agent** deliberately restricted to **three tools**:

- **Find**: locate roughly where a term or entity appears across the book;
- **Open**: inspect the candidate content bundles most likely to matter;
- **Read**: closely read only the highest-signal paragraphs for exact evidence.

No heavy vector store, no elaborate RAG pipeline—just the manuscript text, the world model, and those three tools. It is the leanest abstraction I could find.

It behaves like a person flipping through a book: narrow the scope, locate the spot, read closely. The inspiration is **progressive disclosure**—rather than blindly stuffing everything into the model at once, organize source material into compact bundles and let the agent drill down layer by layer.

### How Copilot Works in Practice

Suppose AI just drafted a chapter where a martial technique ("Void Step") advances from "initial grasp" to "combat-ready," while introducing a new character named Zhao Huai. Copilot neither touches your database directly nor rewrites your entire lore bible. Instead, it runs:

- **Find**: locate earlier appearances of "Void Step" (say chapters 12, 45, and 80);
- **Open**: prioritize the bundles most relevant to ability progression;
- **Read**: inspect the exact excerpts to judge whether this shift is a temporary improvisation, a continuity mistake, or a genuine state change that belongs in canon.

At the end, it still refuses to commit anything—it outputs only structured JSON. The backend turns that into reviewable suggestion cards:

- This entity's attribute may need an update;
- This relationship may have changed;
- This newly introduced character isn't indexed yet;
- This detail may conflict with earlier canon.

You review each card one by one: accept what belongs, dismiss what doesn't.

### Limitations of Copilot

Simplifying an architecture this aggressively inevitably comes with trade-offs. I don't want to gloss over them:

- **Information filtering can miss indirect links**: progressive disclosure means the agent skips bundles it judges irrelevant, occasionally overlooking subtle connections (though retrieval heuristics can be improved).
- **Timeline conflicts rely on model reasoning**: friends in chapter 10, enemies by chapter 50—deciding which state holds *now* requires capable reasoning from the underlying LLM.
- **It is not zero-effort automation**: it cuts maintenance friction rather than abolishing it. Reducing the workload to 10% still leaves 10% for the human.

Still, those are trade-offs I gladly accept in exchange for speed, low cost, controllability, and auditability.

---

## Refactoring the Frontend into Dual Workspaces

In long-form fiction, drafting prose and governing canon cannot be separated. Mid-sentence, questions constantly pop up: *Did this character drift out of voice? Did their relationship just shift? Should this newly coined term enter the world model?*

None of these wait neatly until the draft is done; they interrupt you continuously while writing. I missed this in the first version, leaving NovWr's UI fragmented across separate pages: novel detail view, writing workbench, and world-model editor.

The real damage wasn't the extra click—it was the **friction of switching**. Jump over to fix one setting and come back, and your scroll position was gone, your chat thread was gone, sometimes even the text you were editing had to be hunted down again. Before long, you instinctively think: *forget it, I'll update canon later.*

So I consolidated all three surfaces into a single workspace, **NovelShell**, housing two primary modes:

- **Studio**: the writing workbench—chapter editing, continuation parameters, draft review, plus quick inline inspection and light edits of entities and systems.
- **Atlas**: the world-model governance desk—system rules, full entity records, relationship management, and Copilot suggestion review.

The real win isn't visual polish; it's three concrete guarantees:

- **Position preserved**: switching from Studio to Atlas and back returns you to the *exact* spot you left—editing stage, active chapter, open entity drawer, and expanded injection summary state all restored.
- **Conversation preserved**: leave Studio mid-chat to tweak an entity in Atlas, and your Copilot conversation stays right where you left it. Agent sessions bind to the **novel ID**, detecting whether you're viewing an entity, a system, or the whole book without breaking context.
- **Safe auto-save**: navigating away with unsaved chapter edits saves first before routing.

Under the hood, all navigation state is **URL-first**: refreshes restore exact state, copied links deep-link cleanly, browser back/forward works as expected, and Studio and Atlas share a single route-state parser. This isn't a reskin—it is workflow unification.

> Drafting and governance alternate continuously; they are never separate phases.

If switching cost is high enough to make writers skip maintaining the world model, the most elegant data structure in the world becomes dead weight.

## Additional Engineering Improvements

Alongside Copilot and the dual workspace, this release adds a few quieter pieces of infrastructure I care deeply about:

- **Style drift detection**: instead of asking another LLM to critique an LLM, pure text statistics monitor prose density and stylistic shift—flagging when a continuation noticeably stops sounding like the rest of the book.
- **Codebase atomization**: extracted reusable abstractions across generation and indexing paths.
- **Operational plumbing around Copilot**: three tools sound deceptively simple, yet the unglamorous work is substantial—state isolation across concurrent threads, collecting background task outputs, concurrent suggestion-card generation, and enforcing clean boundaries between human review and automation. None of this makes flashy marketing copy, yet it decides whether the tool actually works.
- **i18n & reliability**: laid groundwork for multi-language support alongside navigation recovery, save fallbacks, and state-consistency fixes.

---

## Why I Shut Down the Hosted Edition to Go Purely Open Source

After the first post, NovWr passed 200+ signups. Watching the numbers climb during those first few days was genuinely exciting—I really thought I might have struck something.

Then usage cooled off almost immediately: most visitors tried a few generations to see what happened and left. After several consecutive days with zero active usage, I turned off the hosted instance.

At first it stung. Three months of work, constant rewrites, serious thoughts about commercialization. Pulling the plug made me wonder whether I had gotten the whole direction wrong from day one.

Talking it through with AI gave me a helpful reframe: the issue wasn't that the direction lacked value, but that **my starting sequence ran backward from commercialization—and I overestimated how universal canon maintenance is as a primary pain point.**

The world model had always been my proudest idea, and Copilot existed to reduce the friction of maintaining it. Yet two realities stood in the way:

- Most people who want to write long-form fiction aren't eager to adopt and maintain an unfamiliar concept like a "world model."
- Even for active writers, canon maintenance is rarely the sharpest, first-order pain they feel.

Taking AI's suggestion, I browsed *Longkong* (China's main forum for web-fiction authors). The questions dominating discussion were:

- How to structure chapter outlines;
- How to control pacing;
- How to hook readers in the opening chapters;
- What to do when the plot stalls.

Almost nobody talked frequently about "maintaining a lore bible." Meanwhile, commercial competitors pitched *automatic real-time tracking* behind the scenes rather than asking writers to open an editor and govern canon by hand.

That suggests the problem I worked on probably isn't fake—it's just a **mid-to-late-stage, heavy-user, workflow-optimization problem**, not a burning day-one pain that drives instant retention or willingness to pay.

So rather than propping up an unused hosted service, shifting squarely to self-hosted **open source + community co-creation** makes far more sense. Ironically, that probably fits the original goal of an approachable tool for everyone even better.

> For me, this doesn't feel like "the project failed." It feels like the first time I actually saw product-market reality clearly: find the right pain point before distribution and monetization; find the people who will stick around before chasing growth.

---

## Acknowledgments

Thank you to everyone who helped bring this update to life: Any Router, xychatai, xiaviercode, the Trellis team, and all the folks on LINUX DO from the previous thread—every star, like, and piece of feedback was read and appreciated.

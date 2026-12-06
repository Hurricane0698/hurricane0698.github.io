---
title: "How to Do Good Research in the AI Era?"
description: "Starting from an attempt to reproduce an AI safety benchmark, this essay explores the gap between publishability and scientific value under Goodhart's Law, and how to conduct sustainable, problem-centered research."
pubDate: 2026-11-29
lang: en
category: essay
status: published
citationKey: yang2026goodresearch
cover: ../../assets/covers/lan-ying-after-ni-zan.jpg
coverAlt: "Ink-wash album leaf 'Landscape in the Style of Ancient Masters: after Ni Zan' by Ming dynasty painter Lan Ying, depicting sparse ancient trees and distant mountains set against warm off-white paper"
coverCaption: "Cover: Lan Ying (Ming dynasty), Landscape in the Style of Ancient Masters: after Ni Zan, first half of the 17th century. Art Institute of Chicago open-access collection (CC0 Public Domain)."
coverAspect: "4/3"
topics:
  - "Research & Learning"
  - "Alignment & Safety"
  - "Philosophy of Science"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
aiStatement: "The core arguments and experimental reflections in this essay stem from the author's own research experience; the additional discussion on how expanding humanity's capacity to acquire knowledge also constitutes scientific value was refined in conversation with GPT."
---

# How to Do Good Research in the AI Era?

## 01. Where the Thought Began

Lately I have been working on research related to AI safety benchmarks, and the experience sparked some pretty interesting reflections.

At one point, I discovered that an idea I was pursuing had already been published at NeurIPS, so I sat down and read the paper carefully. At first glance, it looked like an exemplary piece of work: clear motivation, a complete experimental framework, open-sourced code and data—even the limitations section was thoughtfully written.

Yet once I actually ran a few experiments with their code, I noticed something curious.

The most basic job of a benchmark is to meaningfully differentiate models along some capability, right? But among the open-source models I tested, scores were uniformly low, with little discriminative power; and once reasoning was turned on, several models practically saturated the benchmark outright.

Those results made me question the evaluation validity presented in the paper, and led me to reflect on a broader question:

Why can a paper that appears to satisfy so many criteria of a "great paper" still fall short of its own research purpose?

As the division of scientific labor grows ever finer and knowledge grows ever deeper, the cost of verifying any single study keeps rising. The scientific community has had no choice but to build a relatively trust-minimized evaluation system, relying on peer review, experimental completeness, reproducibility, and similar criteria to filter research.

Even such a system, however, cannot escape Goodhart's Law:

**When a measure becomes a target, it ceases to be a good measure.**

We originally established these standards to identify valuable research. Yet when meeting the standards itself becomes the researcher's target, a curious divergence appears:

A paper's publishability is not equivalent to its scientific value.

In other words, we mistake the properties that good papers frequently exhibit for sufficient conditions for producing good papers.

## 02. What Makes Research Good?

That naturally raises the next question: what kind of research counts as good research?

Some time ago, I came across an answer on Zhihu that suddenly made things click:

**A good paper should educate someone.**

I thought that phrasing was remarkably elegant.

Because it pulls us away, at least for a moment, from the outward trappings of papers and returns us to the purpose of scientific inquiry itself—deepening humanity's understanding of the world.

To be a bit more specific, I believe good research should contribute an important, trustworthy, and non-redundant increment of knowledge to humanity.

- Important: this knowledge helps us understand or solve problems that are worth solving.

- Trustworthy: we have solid grounds to believe it, and it can withstand scrutiny and testing by others.

- Non-redundant: relative to what humanity already knows, it genuinely brings new understanding.

Of course, later when chatting with GPT, I realized this definition might still be incomplete.

Returning to the benchmark I mentioned earlier, perhaps I shouldn't be overly harsh toward it. Even if its evaluation validity has flaws, it still provides a complete codebase and experimental harness, allowing subsequent researchers to stand on top of it and work at much lower cost.

Put differently, while it may not have cleanly delivered a particular piece of knowledge, it enhanced humanity's capacity to acquire that knowledge.

That, too, is a form of scientific value.

So my current understanding of good research is this:

**Creating important, trustworthy, non-redundant knowledge for humanity, or expanding humanity's capacity to acquire it.**

Interestingly, though, would this criterion itself escape Goodhart's Law?

If we tried to quantify "knowledge increments" into some formal metric and evaluated researchers by it, we would probably soon see reward hacking aimed at the new metric as well.

Over time, I've come to realize that perhaps we don't need to chase an institution capable of accurately scoring every piece of research.

A good scientific system may not be able to eliminate mediocre work, but it should allow genuinely valuable work to surface—to be discovered, scrutinized, and built upon by those who come next to create new knowledge.

And as individuals, we at least have some freedom to choose what we are optimizing for.

## 03. How to Do Good Research?

I have noticed that when doing research, there are two mindsets that look similar on the surface yet differ profoundly in practice.

The first is paper-centered:

1. Propose a promising idea.

2. Build a theoretical and experimental framework.

3. Look for evidence that supports the idea.

4. Craft a complete narrative for a paper.

The second is problem-centered:

1. Identify a problem worth solving.

2. Propose possible explanations or solutions.

3. Actively look for evidence that could refute them.

4. Revise your understanding based on what you find.

The biggest difference between the two may not lie in the day-to-day actions, but in how we interpret an experimental result when it doesn't match our expectations.

Suppose an experiment refutes my idea. Under the first mindset, that can feel like months of wasted effort, because I am now farther from publishing a paper.

Under the second mindset, however, that result is itself part of the research. I have ruled out an explanation that once seemed plausible, and come away with a sharper understanding of the problem.

Of course, not every failed experiment carries scientific value. Yet if an experiment rules out a hypothesis with real explanatory power, or uncovers a phenomenon previously unnoticed, it still creates knowledge even without producing the hoped-for numbers.

In truth, these two approaches do not always conflict. Excellent research can usually be written into an excellent paper as well.

Still, I think there must be a clear hierarchy between them.

**A paper should be a byproduct of exploring a scientific question, not the goal that dictates how we interpret our experimental results.**

I have also grown increasingly fond of a simple way of thinking: put forward bold conjectures, then try as earnestly as possible to knock them down. If you cannot refute one for now, accept it tentatively—while always keeping the door open for future revision.

In the AI era, as the cost of gathering information, writing code, and running experiments steadily drops, this ability may matter even more.

Because the easier it becomes to solve an already well-defined problem, the more crucial it becomes to discover and define problems worth solving—and to judge whether the answers we get actually carry value.

## 04. How to Enjoy Doing Good Research?

Naturally, someone might object: I'd love to do research that way too, but reality won't let me—I need to graduate, I need publications, I need a job, and right now I don't even have the ability to tackle the big, important problems.

I think those are completely reasonable concerns.

Yet later I found another way to look at it.

In my previous post on how to learn joyfully, I mentioned three elements: a sense of competence, a sense of meaning, and a sense of connection. Those same three elements can help us understand joy in research as well.

**Competence**

When our goal is publishing a paper, we may have to work for months or even years before receiving a single burst of positive feedback from the outside world.

But if our goal is deepening our own understanding of a question, then every sound piece of exploration along the way becomes a potential source of positive feedback.

Spotting an intriguing phenomenon, testing a conjecture, eliminating a false explanation, grasping something that previously eluded you.

These things are deeply enjoyable in their own right.

**Meaning**

I've long liked a simple standard: do what is right and important.

Eventually I realized that picking an important question changes how we relate to the research process itself.

We may not be capable of solving an entire problem from end to end, yet if it is important enough, nudging it forward by even a single step can still be worthwhile.

And in the course of pushing it forward, we steadily accumulate both insight into the problem and the capacity to tackle harder ones later.

That kind of growth doesn't depend entirely on whether a paper gets accepted.

**Connection**

Science is a remarkable thing.

By reading a paper written decades ago, we can follow the mind of someone we have never met; and by publishing our own work, we allow another stranger, somewhere in the future, to stand on our footing and keep exploring.

Knowledge that helps us make sense of the world can pass through our hands onward to others.

Seen this way, doing research is a collaboration across time and space.

Simply realizing that our own small exploration can belong to that ongoing chain is, in itself, a genuine joy.

## 05. Doing What Is Right and Important

Writing up to this point, I realize this essay has circled right back to that very first thought.

Do what is right and important.

In research, *important* means the questions we explore are worth answering; *right* means the way we go about it adds to human knowledge, helps us grow, and can be sustained over the long run.

This doesn't mean ignoring real-world evaluation systems, nor does it mean sacrificing our own well-being on the altar of some lofty scientific ideal.

On the contrary, what I want to find is a way of doing research that aligns personal interest with social value as closely as possible.

Finding joy while exploring important questions, growing as we revise our understanding, and helping others when we share what we uncover.

As for how much we ultimately achieve, I think that is a question best left to time and practice.

We may not get to decide how much we will end up discovering—but we can at least choose to spend our limited time exploring the things genuinely worth understanding.

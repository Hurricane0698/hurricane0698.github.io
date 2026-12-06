---
title: "I Spent Months Tuning an AI-Era Terminal Workflow (zot)"
subtitle: "An open-source experiment in 'everything in the terminal,' modern CLI tooling, and an Obsidian context layer"
description: "Why the terminal has quietly become the most comfortable shared workspace for humans and AI agents: notes behind the one-command installer zot, Rust-powered CLI replacements, Obsidian memory integration, and the coming era of personal software."
pubDate: 2026-04-08
lang: en
category: note
status: published
citationKey: yang2026zot
cover: ../../assets/covers/hiroshige-mishima.jpg
coverAlt: "Ukiyo-e woodblock print 'Mishima: Morning Mist' by Utagawa Hiroshige, showing travelers, pine trees, and a shrine torii emerging as calm slate-gray silhouettes through morning fog beneath a deep indigo sky band"
coverCaption: "Cover: Utagawa Hiroshige, Mishima: Morning Mist (from The Fifty-Three Stations of the Tokaido Road), c. 1833–1834. Art Institute of Chicago open-access collection (CC0 Public Domain)."
coverAspect: "3/2"
topics:
  - "Engineering"
  - "Product & Strategy"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
---

> [!note] Archival Note
> Originally published on April 8, 2026 on the [LINUX DO community (#1926161)](https://linux.do/t/topic/1926161). Open-source repository: [Hurricane0698/zot](https://github.com/Hurricane0698/zot). This archival edition removes the forum's open-source disclosure checklist and externally hosted image placeholders (terminal screenshots can be viewed in the original thread), and preserves the full "Obsidian Integration" and "FAQ" sections from the companion `linux_do.md` document in the `zot` repository.

The first time I finished putting this entire terminal setup together, honestly, I was stunned. Typing felt effortless, the interface looked airy and serene—like stepping into still lake water.

Plenty of people will assume it's just cosmetic eye candy. A few days earlier I was a plain-terminal minimalist myself—yet once I used this setup, I couldn't go back. Even funnier: the night I finished configuring it, I went to bed so I wouldn't wake my roommate, tossed and turned thinking about it, quietly climbed back out of bed late at night to test it "for a minute," and ended up pulling an all-nighter.

`zoxide` (a smarter `cd`) gave me zero-friction jumping—two letters and a space (`z z`) straight into a deeply nested repo. `tmux` split the screen cleanly: one pane reading code, one pane running AI development, one pane taking Obsidian notes. With AI's help I also swapped in modern engineering replacements across the stack:

- `fnm` instead of `nvm` (dramatically faster Node version switching);
- `fd` for `find`, `rg` for `grep`, `btop` for process monitoring;
- `ghostty` as the terminal emulator + `zsh` + `starship` prompt;
- everyday modern CLIs: `bat`, `eza`, `git-delta`, `lazygit`, `jq`, `tldr`, `fzf`, and more.

The moment everything clicked, a thought hit me: **this might be an early prototype of what an AI-era computing environment looks like.**

## Why "Everything in the Terminal"

What puzzled me immediately was why more people didn't work this way. **The problem is setup friction**: hunting down modern software-engineering tooling and wiring it coherently into an AI workflow looks completely obvious *after* it works—yet the configuration alone took me days (even with AI helping), and the mental model took months. Everything looks clean only because the detours are behind me: tangled environment managers, sluggish terminals, clumsy window switching, and months of painfully maintaining an Obsidian vault by hand.

The core idea behind the finished setup is **everything in the terminal**. In the AI era, agents are dramatically stronger in the terminal than inside GUI wrappers: Claude Code can read and edit files, run test suites, and drive git directly—things sandboxed desktop chat windows simply cannot match. Meanwhile, `ghostty`, `zsh`, and Rust-rewritten CLI tools bring genuine speed and comfort to the human side.

Which raises a natural follow-up: if both humans and AI spend their day inside the terminal, should we really stare at a harsh, pitch-black default prompt? Adding `starship` and a translucent, calm wallpaper completely changed the mood. Picture the layout: an agent quietly working in the right pane, a study guide it wrote open at the top left, and your own live shell at the bottom left to run commands and experiment—with tranquil breathing room behind the text when your eyes pause. Everyone chases GUI polish while forgetting that terminals can be genuinely pleasant places to live.

As AI lifts the level of abstraction so humans no longer have to memorize every obscure flag, turning the terminal into a cozy personal study aligns neatly with what agents prefer too: `rg`, `fd`, `fnm`, and `jq` offer fast, predictable, machine-friendly interfaces—precisely the ecosystem frontier models are trained to operate in.

## The One-Command Installer: zot

To save others from repeating those detours, I drew inspiration from existing open-source setups and packaged mine into **[zot](https://github.com/Hurricane0698/zot)**:

```bash
git clone https://github.com/Hurricane0698/zot.git
cd zot
./setup.sh
```

Swap the wallpaper to match your own taste; the installer wires up the tools, shell configuration, and even an Obsidian `project note` scaffold in a single guided flow.

## Thoughts on Obsidian Integration

Until a few days before publishing this, I had been using Trellis for project-convention management while keeping my study notes in Obsidian—where the persistent bottleneck was manual upkeep. With the release of Obsidian's CLI alongside Andrej Karpathy's "LLM Wiki" idea for building AI-maintained knowledge bases, it suddenly clicked: **if an LLM wiki works for personal knowledge management, why not for software engineering too? At bottom, both aim at the exact same thing—better context management.**

So I built three skills unifying Trellis-style automatic structured context injection into Obsidian project notes containing repository rules and architectural memory. The same loop applies to learning: a skill can pull an article you want to study and split it into a *wiki* layer and a *human* layer—the model asks diagnostic questions, you write your answers, and it surfaces your blind spots. The repository ships templates for these home-level skills, `.agents/skills/qmd`, and Claude Code command templates ready to customize.

The bigger prize is **giving AI full project context**. Software engineering isn't just making features technically "correct"—it's building what humans actually need. Previously, that context sat fragmented inside our heads, scattered docs, and half-remembered blog posts where agents couldn't see it. Obsidian offers a way to unify it. From first principles, knowledge is a graph whose pieces cross-link rather than isolated folders—and AI benefits from seeing that topology too.

## Common Questions

**Q: I've tuned my own dotfiles for two years. Why switch?**  
`zot` isn't trying to replace a battle-tested setup. It is a low-friction starting point for people starting fresh or exploring modern defaults. If you already have a workflow you love, just cherry-pick individual pieces.

**Q: How is this different from `chezmoi`, `oh-my-zsh`, or generic dotfiles?**  
`chezmoi` syncs configs; `oh-my-zsh` manages zsh plugins (often quite heavily). `zot` is an opinionated full stack—terminal emulator, shell, prompt, multiplexer, AI CLIs, and a dozen modern CLI utilities installed together as one coherent workflow.

**Q: Can I skip Obsidian, Ghostty, zsh, Starship, or Zellij?**  
Yes. The installer is interactive and prompts at each step. If `tmux` is already installed it skips `zellij` and provides a unified `mux` entrypoint, alongside flags like `--no-obsidian` and `--no-node`.

**Q: Will it overwrite my existing configuration?**  
No. Each step asks confirmation interactively, and `--dry-run` lets you preview changes beforehand.

**Q: How heavy is the resource footprint?**  
Very light. Most included utilities are single Rust binaries; Ghostty and Starship are both notably fast. Together the entire stack typically uses less memory than a single Electron app.

**Q: Which platforms are supported?**  
macOS, Debian/Ubuntu, and Windows via WSL. On native Windows, `./setup.sh` first guides installing WSL (defaulting to Ubuntu) before installing the CLI toolchain inside Linux.

## Looking Ahead: Personal Software and AI CLIs

Looking forward, I hope every piece of software ships a CLI and far more people discover the terminal—even if closed ecosystems make that unrealistic everywhere.

**As the marginal cost of writing code converges toward zero, the era of personal software begins: everyone can build tools shaped specifically for themselves. All of that can happen right in the terminal. AI already loves the terminal; once the terminal becomes pleasant to look at and the command barrier drops, humans will love it too.**

The final puzzle piece is the AI CLI. Engines like Claude Code and Codex are collapsing the barrier to building software—letting us already code, organize knowledge, and automate everyday work directly from the shell. `zot` simply clears away the scattered installs, awkward keybindings, missing skills, and harsh defaults in one stroke.

Repository: [github.com/Hurricane0698/zot](https://github.com/Hurricane0698/zot). Next up, I am exploring a follow-on project codenamed `om` aimed at pushing this human–agent workspace even further.

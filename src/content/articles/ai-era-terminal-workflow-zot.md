---
title: "我花了几个月配出 AI 时代的终端工作流（zot）"
subtitle: "关于“一切皆终端”、现代 CLI 工具链与 Obsidian 上下文层的开源实践"
description: "为什么在 AI 时代，终端反而成了人与 Agent 协作最舒服的界面？记录一键配置项目 zot 的由来、Rust 现代 CLI 组合、Obsidian 记忆层集成思考，以及对个性化软件时代的判断。"
pubDate: 2026-04-08
lang: zh-CN
category: note
status: published
citationKey: yang2026zot
cover: ../../assets/covers/hiroshige-mishima.jpg
coverAlt: "歌川广重《东海道五十三次·三岛朝雾》浮世绘，靛蓝天际与暖白纸面上晨雾中的鸟居、松树与旅人剪影"
coverCaption: "封面：歌川广重《东海道五十三次·三岛朝雾》（Mishima: Morning Mist），约 1833–1834 年。Art Institute of Chicago 开放馆藏（CC0 Public Domain）。"
coverAspect: "3/2"
topics:
  - "工程实践"
  - "产品与商业"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
---

> [!note] 归档说明
> 本文初版于 2026 年 4 月 8 日发布在 [LINUX DO 社区（#1926161）](https://linux.do/t/topic/1926161)（原题《【开源】我花了几个月配出 AI 时代的完美终端工作流，一键配置！》），开源仓库见 [Hurricane0698/zot](https://github.com/Hurricane0698/zot)。博客版去掉了社区开源推广声明表与外链截图占位（终端实拍效果可访问原帖查看），并从 `zot` 仓库同源文档 `linux_do.md` 完整保留了「常见问题」与「关于 Obsidian 集成的思考」两节。

第一次搭建完这套完整的终端环境时，说实话，我完全惊呆了。打字丝滑如飞，界面空灵漂亮，整个身体犹如浸泡在湖水中，心灵都被洗涤了。

当然，很多人可能会觉得花里胡哨。几天前的我也是朴素终端信徒，但是用了这个之后，我回不去了。更好笑的是，那天晚上配完后，为了避免吵到舍友我上床睡觉，但是翻来覆去睡不着，还是想着它，于是夜深后悄悄下床打开试了一下，结果就熬了个通宵。

`zoxide`（`cd` 的升级版）的极致懒人体验——`z z`，两个字母一个空格直接跳转到深层目录；`tmux` 多开屏幕，一个读项目，一个 AI 开发，一个 Obsidian 学习。不光如此，我在 AI 帮助下做了一系列符合现代工程最佳实践的工具替换与包管理优化：

- `fnm` 替代 `nvm`，速度快了不止一截；
- `fd` 替代 `find`，`rg` 替代 `grep`，`btop` 替代任务管理器；
- `ghostty` 终端模拟器 + `zsh` + `starship` 提示符美化；
- 配套现代 CLI 工具：`bat`、`eza`、`git-delta`、`lazygit`、`jq`、`tldr`、`fzf` 等。

做完的那一刻，我意识到：**这或许就是 AI 时代工作环境的雏形。**

## 为什么是“一切皆终端”

我为这个界面以及丝滑如飞的现代终端体验感到惊叹，为什么其他人不这么用呢？**问题在于搭建太过繁琐**：寻找现代化软件工程开发的最佳实践，再结合 AI 工作流整合到一起，搭好之后一切看起来如此显然——但我光是环境配置就花了几天（还是在 AI 的帮助下），而想法成型花了几个月。一切显得自然，只是因为弯路都走完了：环境管理的混乱、卡死的终端、难用的任务管理器、窗口切换的摩擦，以及 Obsidian 数月手动维护知识库的痛苦经历。

成品背后的核心理念就是——**一切皆终端**。AI 时代，一切都应该在终端完成。AI 在终端里比在 GUI 里更强：Claude Code 能直接读写文件、跑测试、管理 git，桌面版做不到。而 `ghostty`、`zsh` 和各种 Rust 重写的现代化工具，带来了人的舒适与效率提升。

可是问题又来了：如果人和 AI 都要在终端工作，那个黝黑粗糙的默认界面真的适合我们吗？所以我加上了 `starship` 美化和空灵通透的壁纸。想象一下那种状态：AI 默默在右边栏为你工作，你在左上方读它写的学习指南，在左下角直接敲命令动手实验；累了的时候抬头看一眼通透的背景。大家都在追逐 GUI，却忽略了终端本身也可以有不逊色于 GUI 的美感。

在 AI 时代，当底层抽象上移、不再需要死记硬背那么多命令时，把终端配置成自己的“赛博书房”同样契合 AI 的偏好：`rg`、`fd`、`fnm`、`jq` 为 Agent 提供了清晰、高速、符合现代工程实践的接口——模型在训练时也在往这套生态收敛。

## 一键安装项目：zot

为了省去重复踩坑，我参考了一些开源项目，把这套配置做成了一键安装脚本 **[zot](https://github.com/Hurricane0698/zot)**：

```bash
git clone https://github.com/Hurricane0698/zot.git
cd zot
./setup.sh
```

壁纸可以换成适合自己审美的，剩下的工具安装、环境配置、甚至 Obsidian 的 `project note` 脚手架都已准备好，运行几个命令即可启用。

## 关于 Obsidian 集成的思考

直到几天前我还在用 Trellis 做项目规范管理；而我从去年开始就在用 Obsidian 来学习知识，问题一直是手动整理维护太过麻烦。最近 Obsidian CLI 出来后，加上 Karpathy 的 LLM Wiki 讲到如何利用 AI 打造自己的知识库，我突然意识到：**LLM Wiki 能用于知识管理，为什么不能用于项目开发？它们根本上指向同一条路——更好的上下文管理。**

所以我做了三个 skill，把 Trellis 里自动注入结构化上下文的方式统一到 Obsidian 的 `project note` 中：里面包含项目规范等开发时 AI 需要的上下文。学习部分也是如此：skill 可以让 LLM 抓取你要读的文章，拆成 wiki 部分与 human 部分——它给你提问题，你写答案，再由它指出你的盲点。仓库里也会附带这些 home-level skill 模板、`.agents/skills/qmd`，以及给 Claude Code 用的命令模板，装完就能改造成自己的版本。

更有潜力的应用是**为 AI 提供完整的项目信息**。软件开发不只是做成“正确的”功能，更是做出符合人类需求的功能。之前的问题在于，知识散落在大脑、零碎文件和各种博客里，AI 看不到；Obsidian 提供了统一这些上下文的潜力。从第一性原理来说，我们的知识本来就是网状的，各种组分相互交织，AI 也应该获得这种拓扑结构。

## 常见问题

**Q：我自己的配置用了两年了，凭什么换成你的？**  
`zot` 的目标不是替换成熟配置，而是给想从零开始或想参考现代最佳实践的人一个低摩擦起点。已有配置的人可以只 cherry-pick 需要的部分。

**Q：和 chezmoi / oh-my-zsh / dotfiles 有什么区别？**  
`chezmoi` 管配置同步，`oh-my-zsh` 管 zsh 插件（且偏重）。`zot` 是一整套 opinionated 的现代终端栈：终端模拟器 + shell + 提示符 + 多开器 + AI CLI + 十几个现代 CLI 工具，一条命令装完，重点是整体工作流。

**Q：不想装 Obsidian / Ghostty / zsh / Starship / Zellij，能跳过吗？**  
都可以。安装脚本是交互式的，每一步都可选择；已有 `tmux` 就不会装 `zellij`，并用 `mux` 统一启动，同时也提供 `--no-obsidian`、`--no-node` 等选项。

**Q：会不会覆盖现有配置？**  
不会。脚本会交互式确认每一步，并支持 `--dry-run` 预览变更。

**Q：会不会占用很多系统资源？**  
不会。核心工具大多是 Rust 编写的轻量单二进制文件，Ghostty 与 Starship 也极轻量，整套环境占用通常低于单个 Electron 应用。

**Q：支持哪些系统？**  
macOS、Debian/Ubuntu 与 Windows（WSL）。在原生 Windows 上，`./setup.sh` 会先引导安装 WSL（默认 Ubuntu），再在 WSL 内完成 CLI 工具链安装。

## 结语：个性化软件与 AI CLI

未来，我希望所有软件都有 CLI，所有人都能用上终端（即使这在封闭生态下未必现实）。

**因为当代码边际成本不断收敛到 0，个性化时代将会开启：每个人都能做自己的软件。这一切都可以在终端发生。AI 喜欢终端；当终端美化后、当命令学习成本下降后，人也会喜欢终端。**

最后一块拼图就是 AI CLI。Claude Code、Codex 这样的工具作为核心引擎，正在无限降低软件门槛——我们现在就已经可以直接在终端里和 AI 协作写代码、管理知识、处理日常任务。`zot` 做的就是把散乱的安装、默认的按键摩擦、缺失的 skill 与粗糙的界面一次消除。

项目开源地址：[github.com/Hurricane0698/zot](https://github.com/Hurricane0698/zot)。下一步我正在构思一个代号 `om` 的项目，去探索更进一步的人机协作体验。

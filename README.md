# 杨俊峰 · Research Journal

面向长期写作与学术交流的个人 Research Journal，基于 **Astro + TypeScript + Markdown/MDX** 静态构建，可零运维部署至 GitHub Pages。

## 设计与参考

版式以**长文阅读页**为核心，由阅读页推导首页、归档、主题与个人简历页：

- 暖白纸面（`#faf9f5`）、炭墨正文（`#141413`）、靛青/陶土/橄榄绿低饱和点缀，无渐变与卡片堆砌。
- 无衬线标题（Inter / Noto Sans SC）搭配衬线正文（Source Serif 4 / Noto Serif SC），分别针对中文（`line-height: 1.86`）与英文（`line-height: 1.64`）长文调优。
- 桌面端三栏阅读网格（左：细线进度 sticky 目录 · 中：`660px` 正文 · 右：细线元数据表），窄屏与移动端折叠为顶部单行章节条 + 抽屉目录。
- 参考出版物与复用架构详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

## 常用命令

```bash
npm install               # 安装依赖
npx astro dev --background # 后台启动开发服务器（astro dev status / logs / stop）
npm run check             # Astro + TypeScript 静态类型检查
npm run build             # 同步 KaTeX 资源并静态构建至 dist/
npm run export:pdf        # 使用本机 Chrome 为全部中英文章生成 A4 归档 PDF（输出至 public/pdf/）
npm run preview           # 本地预览 dist/
```

## 中英双语与 Zenodo DOI 归档

- **双语内容**：中文文章存放于 `src/content/articles/`（路由 `/articles/[slug]/`），英文译本以**同名文件**存放于 `src/content/articles-en/`（路由 `/en/articles/[slug]/`）。点击顶栏 `中 / EN` 切换语言时会自动保持当前阅读章节位置。
- **PDF 导出**：每篇文章均支持直接下载预生成的 A4 归档 PDF（`npm run export:pdf`）以及浏览器打印导出（`window.print()`，由 `src/styles/print.css` 提供学术印刷版式）。
- **Zenodo DOI 登记**：一步步操作教程见 [docs/zenodo-doi-guide.md](./docs/zenodo-doi-guide.md)。

## Obsidian 写作与导入流程

支持直接兼容以下 Obsidian 语法（见 `plugins/remark/obsidian-compat.mjs` 与 `plugins/remark/article-structure.mjs`）：

- 图片嵌入：`![[附件/example.png]]`、`![[附件/example.png|420]]`、`![[附件/example.png|图注|480]]`
- 自动图注配对：独立图片行紧跟斜体 `*图 1｜...*` 自动生成 `<figure>` 与 `<figcaption>`，超宽多子图（宽高比 ≥ 2.2）在桌面端自动延展至宽幅列，并支持点击放大（原生 `<dialog>` lightbox）
- 双向链接：`[[知识/主题/工程实践|工程实践]]`（正文与 frontmatter `topics` 均支持）
- Callout：`> [!note]`、`> [!important]`、`> [!tip]`、`> [!warning]`、`> [!question]`
- 自动标题层级归一化：移除重复的首行 `# 标题`，识别 `# Part I · ...` 分部标题，或自动下移正文 H1 层级确保每页唯一 `<h1>`
- 数学公式（KaTeX，仅在含公式文章加载 CSS）与 Mermaid 图表（仅在含 ` ```mermaid ` 文章按需加载 JS）

一键导入单篇 Obsidian 笔记（不修改原库）：

```bash
npm run import:obsidian -- "/Users/yjf/obsidian/my_L/记录/你的笔记.md" --slug your-slug --category essay
```

## Frontmatter 字段参考

```yaml
---
title: "文章标题"
subtitle: "可选副标题"
description: "1–2 句摘要（首页、SEO、RSS 共用）"
abstract: "可选正文顶部摘要框"
pubDate: 2026-12-06
updatedDate: 2026-12-08
lang: zh-CN                # zh-CN | en
category: research         # research | essay | note
status: published          # published | working | revision
featured: false
interactive: false
tocExpanded: true          # 长文建议设为 false，仅展开当前章子标题
doi: "10.5281/zenodo.xxxx" # 可选 DOI（自动写入页面、BibTeX、Scholar meta 与 JSON-LD）
citationKey: yang2026slug
cover: ../../assets/covers/example.jpg
coverAlt: "无障碍图片描述"
coverCaption: "封面来源与许可说明"
coverAspect: "4/3"         # auto | 16/9 | 3/2 | 4/3 | 5/4
topics:
  - "学习理论"
  - "[[知识/主题/工程实践|工程实践]]"
license: "CC BY 4.0"
licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
aiStatement: "AI 协作声明正文"
aiCollaborators:
  - "Model Name"
references:
  - id: 1
    authors: "Author et al."
    title: "Paper Title"
    venue: "NeurIPS"
    year: 2026
    url: "https://arxiv.org/abs/..."
---
```

## 部署到 GitHub Pages

仓库已内置 [.github/workflows/deploy.yml](./.github/workflows/deploy.yml)。在 GitHub 仓库 **Settings → Pages** 中将 Source 设为 **GitHub Actions**，推送到 `main` 分支即自动构建发布（同时兼容根域名 `Hurricane0698.github.io` 与子路径项目仓库）。

# 在 Zenodo 为文章登记永久 DOI（一步步操作指南）

[Zenodo](https://zenodo.org) 是由欧洲核子研究中心（CERN）运营的开放科学长期归档平台，免费为论文预印本、技术报告、研究随笔与代码仓库签发由 **DataCite** 注册的永久 **DOI**（格式 `10.5281/zenodo.XXXXXXX`）。

> 建议首次操作时先在沙盒环境 [`sandbox.zenodo.org`](https://sandbox.zenodo.org) 完整演练一遍，熟悉界面后再到正式站 `zenodo.org` 发布（正式发布后的 DOI 与记录不可删除）。

---

## 推荐方式：先预留 DOI，再写入文章与 PDF，最后正式发布

这样你的**网页版、BibTeX 与 PDF 归档文件内部**都会直接印有正式的 DOI，不会出现“先发 PDF 再补 DOI”的割裂。

### 第 1 步：准备账号与 ORCID
1. 打开 [https://orcid.org](https://orcid.org) 注册你的 **ORCID iD**（学术界通用作者唯一标识，强烈建议先注册，日后换学校或域名都能归属到同一人）。
2. 打开 [https://zenodo.org](https://zenodo.org)，点击右上角 **Log in / Sign up**，推荐用 **ORCID** 或 **GitHub** 登录。

### 第 2 步：创建草稿并预留 DOI（Reserve DOI）
1. 登录后点击右上角 **+** → **New upload**。
2. 在表单中找到 **Digital Object Identifier (DOI)** 一栏：
   - *"Do you already have a DOI for this upload?"* 选择 **No**。
   - 点击 **Get a DOI now!**（预留 DOI）。
3. Zenodo 会立即锁定一个专属 DOI，例如 `10.5281/zenodo.12345678`。**复制这串 DOI**，并点击右侧 **Save draft** 保存草稿（先不要点 Publish）。

### 第 3 步：将 DOI 写入本站文章并导出最终 PDF
1. 打开对应文章的中文与英文源文件（例如 `src/content/articles/how-learning-is-possible-and-designed.mdx` 与 `src/content/articles-en/how-learning-is-possible-and-designed.mdx`）。
2. 在 YAML frontmatter 中加入：
   ```yaml
   doi: "10.5281/zenodo.12345678"
   ```
   站点会自动把该 DOI 同步到：
   - 文章右侧栏与移动端元信息栏
   - 文末引用块与 BibTeX（`doi = {10.5281/zenodo.12345678}`）
   - HTML `<meta name="citation_doi" ...>`（供 Google Scholar / Zotero 自动抓取）
   - JSON-LD `ScholarlyArticle` 结构化数据
   - PDF 首页顶部归档信息栏
3. 重新构建并导出包含该 DOI 的最终 A4 PDF：
   ```bash
   npm run build
   npm run export:pdf -- --slug how-learning-is-possible-and-designed
   npm run build
   ```
   生成的归档 PDF 位于（已自带 `-zh` / `-en` 语言后缀，可直接同时上传至 Zenodo 不会重名）：
   - 中文版：`public/pdf/how-learning-is-possible-and-designed-zh.pdf`
   - 英文版：`public/pdf/en/how-learning-is-possible-and-designed-en.pdf`

   *(也可在浏览器打开文章页，点击「打印 / PDF」并选择“另存为 PDF”。)*

### 第 4 步：上传文件并填写元数据
回到 Zenodo 保存好的草稿页面：

1. **Files**：将最终导出的 PDF 拖入上传区（中英双语文章可以同时上传中文版与英文版两个 PDF，文件命名如 `yang2026-learning-zh.pdf` 与 `yang2026-learning-en.pdf`）。
2. **Basic information（带红星必填）**：
   - **Resource type**：长篇研究文章建议选 `Publication / Preprint` 或 `Publication / Working paper`；方法论随笔可选 `Publication / Other` 或 `Publication / Technical note`。
   - **Title**：填写文章完整标题（若中英同传，建议以英文标题为主，在 *Additional titles* 添加中文标题）。
   - **Publication date**：填写 `2026-12-06`（与网页 `pubDate` 一致）。
   - **Creators**：填写 `Yang, Junfeng`（Affiliation：`Harbin Institute of Technology`，并填入你的 **ORCID**）。
   - **Description**：粘贴文章摘要（可附中英双语摘要，以及简短的 AI 协作声明）。
   - **Licenses**：点击 *Add standard*，选择 **Creative Commons Attribution 4.0 International (CC BY 4.0)**。
     > ⚠️ **第三方图片提示**：若 PDF 中包含引用自其他论文的图表或非 CC BY 授权的封面素材，请在 *Additional notes* 中注明：“Text is licensed under CC BY 4.0. Cover artwork and cited paper figures remain under their original copyrights / licenses and are attributed in each caption.”
3. **Recommended information（建议填写）**：
   - **Keywords / Subjects**：填入 `Learning Theory`, `Kolmogorov Complexity`, `Data-Centric AI`, `Pretraining`, `AI Alignment` 等。
   - **Languages**：添加 `Chinese` 与 `English`。
   - **Related works**（非常重要，用于关联网页交互版！）：
     - Relation：`Is identical to` 或 `Is supplemented by`
     - Identifier：你的文章永久网页链接（如 `https://hurricane0698.github.io/articles/how-learning-is-possible-and-designed/`）
     - Scheme：`URL`
     - Resource type：`Publication / Other`

### 第 5 步：核对并发布
1. 点击 **Preview** 检查标题、作者 ORCID、DOI、PDF 下载与许可声明。
2. 确认无误后点击 **Publish**（不可撤回）。
3. 几分钟内该 DOI 会注册到 DataCite 全球解析系统，`https://doi.org/10.5281/zenodo.12345678` 即可全球访问，Zotero 等文献管理工具也能直接通过 DOI 一键导入。
4. 将更新了 `doi` 字段的网站代码推送到 GitHub Pages，完成网页与归档记录的双向闭环。

---

## 理解两个 DOI：Concept DOI vs Version DOI

发布后 Zenodo 实际会生成**两个** DOI（可在记录页右侧 *Versions* 栏看到）：

- **Version DOI**（特定版本，即你在第 2 步预留的那一个）：永久指向 **v1 这一份具体 PDF 快照**。适合精确引用某一历史版本。
- **Concept DOI**（全部版本总 DOI）：永久自动跳转到**最新版本**。若文章未来可能持续修订，在个人主页或 README 中推荐同时注明 Concept DOI。

## 日后如何修订文章（不要新建上传！）

如果几个月后修订了内容、补充了实验：
1. 打开已发布的 Zenodo 记录页，点击右侧 **New version**。
2. 重复上述步骤：复制新版本预留的 Version DOI（或沿用 Concept DOI）、重新导出 PDF、上传新 PDF 并更新版本号（如 `v1.1` / `v2.0`）。
3. 点击 **Publish**——旧版本 PDF 与旧 DOI 仍永久可访问，Concept DOI 会自动指向新版。

## 备选方案：为整站 GitHub 仓库/代码自动签发 DOI

如果你还想为开源代码项目（如 `TransformerLM-from-scratch`、`NovelWriter`）登记 DOI：
1. 在 Zenodo 右上角进入 **GitHub** 集成页，授权并打开目标仓库开关。
2. 在 GitHub 仓库创建一次新的 **Release**（如 `v1.0.0`）。
3. Zenodo 会自动拉取该 Release 压缩包并签发 DOI（可把 Zenodo DOI 徽章直接贴到仓库 README）。

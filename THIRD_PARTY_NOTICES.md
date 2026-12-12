# Third-Party Notices & Attributions

This Research Journal builds directly upon open-source human-designed publication templates, fonts, libraries, and public-domain museum collections.

## Open-Source Code & Layout Templates

1. **Astro Blog Starter (`withastro/astro`)**
   - License: MIT
   - Source: https://github.com/withastro/astro
   - Usage: Base static site configuration and content collections scaffold.

2. **Distill Publication Template v2 (`distillpub/template`)**
   - Copyright 2018 The Distill Template Authors
   - License: Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0)
   - Source: https://github.com/distillpub/template
   - Usage: Named-line CSS Grid methodology (`screen / page / body / margin`), academic byline/appendix layout concepts adapted in `src/styles/grid.css` and `src/styles/article.css`.

3. **Research Article Template (`tfrere/research-article-template`)**
   - Copyright (c) 2024 Thibaud Frere
   - License: Creative Commons Attribution 4.0 International (CC BY 4.0)
   - Source: https://github.com/tfrere/research-article-template
   - Usage: 3-column sticky TOC grid, hairline progress indicator TOC rail & responsive drawer, heading-anchor link helper, code-copy rehype plugin, and table-scroll wrapper rehype plugin — adapted and extended for bilingual CJK/Latin typography, Unicode slugs, and multi-part monograph headings in `src/styles/grid.css`, `src/styles/toc.css`, `src/scripts/toc.ts`, `plugins/rehype/code-copy.mjs`, `plugins/rehype/wrap-tables.mjs`, and `plugins/rehype/heading-anchors.mjs`.

## Open-Access Museum Artwork (CC0 Public Domain)

Downloaded from the **Art Institute of Chicago** Open Access IIIF API (`api.artic.edu`), designated **CC0 1.0 Public Domain**:

- `src/assets/covers/lan-ying-after-wang-meng.jpg` — Lan Ying (蓝瑛), *Landscape in the Style of Ancient Masters: after Wang Meng*, Ming dynasty, first half of 17th century. AIC ID `204584`.
- `src/assets/covers/lan-ying-after-cao-zhibo.jpg` — Lan Ying (蓝瑛), *Landscape in the Style of Ancient Masters: after Ni Zan, Cao Zhibo*, Ming dynasty, first half of 17th century. AIC ID `204585`.
- `src/assets/covers/lan-ying-songxue.jpg` — Lan Ying (蓝瑛), *Landscape in the Style of Ancient Masters: Songxuezhai Lan Ying*, Ming dynasty, first half of 17th century. AIC ID `204586`.
- `src/assets/covers/lan-ying-after-ni-zan.jpg` — Lan Ying (蓝瑛), *Landscape in the Style of Ancient Masters: after Ni Zan*, Ming dynasty, first half of 17th century. AIC ID `204587`.
- `src/assets/covers/lan-ying-after-gao-kegong.jpg` — Lan Ying (蓝瑛), *Landscape in the Style of Ancient Masters: After Gao Kegong*, Ming dynasty, first half of 17th century. AIC ID `204588`.
- `src/assets/covers/lan-ying-after-fang-congyi.jpg` — Lan Ying (蓝瑛), *Landscape in the Style of Ancient Masters: after Fang Congyi*, Ming dynasty, first half of 17th century. AIC ID `204589`.
- `src/assets/covers/hiroshige-mishima.jpg` — Utagawa Hiroshige (歌川广重), *Mishima: Morning Mist (Mishima, asagiri), from the series "Fifty-three Stations of the Tokaido Road"*, c. 1833/34. AIC ID `10926`.
- `src/assets/covers/hiroshige-seba.jpg` — Utagawa Hiroshige (歌川广重), *No. 32: Seba, from the series "Sixty-nine Stations of the Kiso Highway"*, c. 1835/38. AIC ID `11054`.

## Author-Provided Attachments & Cited Paper Figures

- `src/assets/attachments/墨韵双鱼旋流.png` — Cover image for *《学习何以可能，又何以被设计？》* (credit: 微信视频号「今天歇」，经 ChatGPT image 高清重绘). Excluded from CC BY 4.0 text license.
- `src/assets/attachments/学习何以可能-*.png` — Academic figures cited from Chen et al. (2020), Chan et al. (2022, Figures 2 & 6), Jiang et al. (2026), Huang et al. (2026), Ellis et al. (2021), and Shah et al. (2022), credited individually in each figure caption. Excluded from CC BY 4.0 text license.
- `public/media/dog/dog-full.webp` & `dog-eye-hd.webp` — Derived from *Dülmen, Hausdülmen, Golden Retriever -- 2022 -- 5945* by Dietmar Rabich (Wikimedia Commons Featured Picture), licensed under **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/).
- `public/audio/salamander/*.mp3` — *Salamander Grand Piano* (Yamaha C5 acoustic grand piano samples) recorded by Alexander Holm via FreePats / Tone.js audio archive, licensed under **CC BY 3.0** (https://creativecommons.org/licenses/by/3.0/).

## Typography

- **Inter** (SIL OFL 1.1) via `@fontsource-variable/inter`
- **Source Serif 4** (SIL OFL 1.1) via `@fontsource-variable/source-serif-4`
- **JetBrains Mono** (SIL OFL 1.1) via `@fontsource-variable/jetbrains-mono`
- **Noto Serif SC / Noto Sans SC** (SIL OFL 1.1) via Google Fonts with graceful local system fallbacks.

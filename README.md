# O_o · paper

一个可以直接推到 GitHub、用 GitHub Pages 免费托管的静态博客。Hexo 生成，浅色极简主题，构建过程不需要服务器、数据库或任何付费服务。

仓库里**不带任何示例内容**：文章、短记、相册、友链都是空的，页面会显示对应的空状态和填写方法，写进你自己的东西就会出现。

---

## 这套东西是什么

原本想找一个「终端风」的博客做参考（`tlgjm.top`，Hexo + 自研主题 + 自建 Waline）。它的功能很全，但布局是左侧 Hero + 终端窗口 + 卡片网格，而且有几个实际存在的问题（证书、canonical、首页与归档数量对不上等）。

这一版做了两件事：

1. **换掉布局，保留功能。** 改成「固定侧栏 + 单列流式正文 + 发丝分割线」的编辑式排版，没有 Hero、没有卡片网格、没有终端窗口装饰；同时把它有的功能逐项补齐或替代。
2. **把发现的问题全部修掉**，并补上它缺的 RSS / sitemap / 404 / 搜索 / OG 元信息。

### 功能对照

| 原站功能 | 本仓库的实现 |
| --- | --- |
| 左侧导航 + 计数 | 固定侧栏，10 个入口，数字全部由构建时计算 |
| 文章列表 + 分页 | 文章流（日期 / 标题 / 摘要 / 分类 / 阅读时长 / 标签 / 缩略图）+ 分页 |
| 归档（按年份） | 年份分组索引，全量不分页 |
| 分类页 / 标签页 | 分类用占比条，标签用 chip 云 |
| 短记（essay） | `source/_data/essays.yml`，独立页面 + 首页预览 |
| 相册 + 子相册 | `source/_data/albums.yml`，构建时自动生成 `/album/<slug>/` |
| 友链 | `source/_data/links.yml`，分组列表 |
| 关于 / 留言 | 普通 Markdown 页面 |
| 文章目录 | 右下角「目录」抽屉，滚动自动高亮当前章节 |
| 代码复制 | 运行时注入工具栏，Clipboard API + 降级方案 |
| 阅读时长 | 构建时按字数估算 |
| 上下篇 | 文章底部双栏导航 |
| 侧栏「假终端」路径跳转 | 保留为「快速跳转」输入框，输入 `/about` 回车直达 |
| 自建 Waline 评论 | 换成 **giscus**（GitHub Discussions，静态站不需要后端） |
| Cloudflare 统计 | 不内置，避免引入第三方脚本；需要时自行加 |
| 鼠标拖尾 / 扫描线 / 网格背景 | 去掉；背景换成几乎察觉不到移动的细纹与色晕（`img/flow.svg` + 两层 CSS 动画） |

### 从其他博客借鉴的细节

参考了 [Momo](https://github.com/motues/Momo)（极简博客模板的完整度）和 [jekyllBear](https://github.com/knhash/jekyllBear)（Bear Blog 的「文字优先」理念），补了四样东西：

| 借鉴点 | 来源 | 落地方式 |
| --- | --- | --- |
| 阅读进度条 | Momo | 文章页顶部 2px 细线，滚动时用 `transform: scaleX()` 更新，不触发重排 |
| 字数统计 | Momo | `word_count` 辅助函数，中日韩按字、其余按词，和阅读时长并排显示 |
| 图片灯箱 | Momo | 原生 `<dialog>`，点正文图片或相册缩略图放大，Esc / 点空白关闭 |
| 归档按年折叠 | Momo | `<details>` + `<summary>`，当年默认展开，纯 CSS 箭头，不用 JS |
| 排版细节 | jekyllBear | `text-wrap: pretty/balance` 改善断行，日期与元信息用等宽数字 |
| 文末标记 | 常见文字博客 | 文章结束处一个极淡的「· 完 ·」，给阅读一个句号 |

### 修掉的问题

| 原站问题 | 这里的处理 |
| --- | --- |
| HTTPS 证书是 `tlgjm.site` 的且已过期 | GitHub Pages 自动签发并续期证书，绑定自定义域名也可用 |
| 全站 `canonical` 指向 `http://example.com` | 用 `config.url` + `page.path` 生成，index 自动去 `index.html` |
| 首页只有 16 篇、归档有 24 篇 | 列表全部来自同一数据源，不额外过滤 |
| 首页日志计数（4）与短记实际条数（9）不一致 | 所有计数在模板里现算 |
| 相册链接缺尾斜杠，每次多一跳 301 | 统一 `url_for()` 输出 |
| `/waline/` 暴露评论服务端演示页 | 改用 giscus，没有服务端可暴露 |
| 主题里残留 APlayer / anzhiyu 样式 | 从零写的样式，没有历史包袱 |
| 无 RSS / sitemap / robots / 404 / 搜索 | 全部补齐 |
| 无 OG / Twitter Card / JSON-LD | 全部补齐 |
| `updated` 取文件修改时间，每次构建都显示「更新于今天」 | `scripts/post-updated.js`：只有 front-matter 显式写 `updated` 才算更新 |

---

## 快速开始

需要 Node.js 20+。

```bash
npm install
npx hexo server      # http://localhost:4000
```

构建：

```bash
npx hexo clean && npx hexo generate   # 产物在 public/
```

## 部署到 GitHub Pages

### 1. 建仓库

两种都可以：

| 仓库名 | 访问地址 | `_config.yml` 配置 |
| --- | --- | --- |
| `你的名字.github.io` | `https://你的名字.github.io/` | `url: https://你的名字.github.io`、`root: /` |
| 任意名字（如 `blog`） | `https://你的名字.github.io/blog/` | `url: https://你的名字.github.io/blog`、`root: /blog/` |

> `root` 写错的表现是：页面能打开，但 CSS/JS 全部 404，页面没有样式。

### 2. 改配置

`_config.yml` 里至少改这几项：

```yaml
title: 你的站名
author: 你的名字
url: https://你的名字.github.io
root: /
```

`themes/paper/_config.yml` 里改侧栏标识：

```yaml
brand:
  name: O_o
  note: "( ˘ω˘ )"
```

`source/robots.txt` 里的 `Sitemap:` 也换成你的域名。

### 3. 推送

```bash
git init
git add .
git commit -m "init blog"
git branch -M main
git remote add origin https://github.com/你的名字/你的名字.github.io.git
git push -u origin main
```

`.github/workflows/pages.yml` 已经写好，push 后自动构建。

### 4. 打开 Pages

仓库 **Settings → Pages → Source** 选 **GitHub Actions**。第一次部署约 1 分钟，之后每次 push 都会自动更新。

仓库必须是 **Public**（免费账号下私有仓库不能开 Pages）。

---

## 日常写作

### 新文章

```bash
npx hexo new post "文章标题"
```

生成在 `source/_posts/2026-12-01-文章标题.md`：

```yaml
---
title: 文章标题
date: 2026-12-01 10:00:00
categories: 技术
tags: [Hexo, 教程]
description: 列表页和搜索结果里显示的一句话摘要
cover: /images/cover.jpg      # 可选，图片放 source/images/
updated: 2026-12-05 09:00:00  # 可选，只有写了才会显示「更新于」
---
```

正文中插入 `<!-- more -->` 可以控制列表页摘要截断位置。

### 短记

编辑 `source/_data/essays.yml`，从新到旧排：

```yaml
- date: "2026-11-24"
  text: 一句话。
  images:            # 可选
    - /images/a.jpg
```

### 相册

编辑 `source/_data/albums.yml`，保存后 `/album/<slug>/` 会自动出现：

```yaml
- slug: my-album
  title: 相册名
  desc: 一句话说明
  cover: /images/cover.jpg
  groups:
    - date: "2026-11-16"
      place: 拍摄地
      title: 这一组的标题
      photos:
        - /images/1.jpg
```

图片建议放 `source/images/`，引用路径就是 `/images/xxx.jpg`；也可以放 `themes/paper/source/img/`，用 `/img/xxx.jpg`。

### 友链

编辑 `source/_data/links.yml`，按组添加 `title / url / desc / avatar`。

### 开启评论（giscus）

1. 仓库必须是 Public，并安装 [giscus App](https://github.com/apps/giscus)。
2. 仓库 **Settings → General → Features** 勾选 **Discussions**，并在 Discussions 里建一个 `Announcements` 分类。
3. 打开 [giscus.app](https://giscus.app)，填入仓库，拿到 `data-repo-id` 和 `data-category-id`。
4. 写进 `themes/paper/_config.yml`：

```yaml
giscus:
  enable: true
  repo: 你的名字/你的名字.github.io
  repo_id: R_xxxxxxx
  category: Announcements
  category_id: DIC_xxxxxxx
```

评论按 `pathname` 关联文章，所以**不要随意改文章的永久链接**，否则旧评论会和新页面脱钩。

---

## 目录结构

```
.
├── _config.yml                 # 站点配置（url / root / 插件）
├── package.json
├── .github/workflows/pages.yml # 自动部署
├── scripts/
│   ├── album-generator.js      # 由 albums.yml 生成子相册页
│   ├── empty-site.js           # 没有文章时兜底生成首页与归档页
│   └── post-updated.js         # 修正「更新于」逻辑
├── source/
│   ├── _posts/                 # 文章（初始为空）
│   ├── _data/                  # essays / albums / links（初始为注释模板）
│   ├── images/                 # 你自己的图片放这里（可选，需自建）
│   ├── about|essay|album|link|comments|search/index.md
│   ├── categories|tags/index.md
│   ├── 404.md
│   └── robots.txt
└── themes/paper/
    ├── _config.yml             # 导航、标识、giscus
    ├── layout/                 # EJS 模板
    ├── scripts/helpers.js      # 阅读时长 / 文本截断
    └── source/
        ├── css/style.css
        ├── js/app.js
        └── img/
```

## 改外观

所有颜色、字号、宽度都在 `themes/paper/source/css/style.css` 顶部的 `:root` 里：

```css
:root {
  --bg: #fcfcfa;        /* 页面底色 */
  --ink: #191a1c;       /* 正文 */
  --ink-3: #8f949c;     /* 次要信息 */
  --line: #e8e6e0;      /* 分割线 */
  --accent: #20606f;    /* 强调色 */
  --rail-w: 252px;      /* 侧栏宽度 */
  --shell-w: 800px;     /* 正文最大宽度 */
}
```

导航项在 `themes/paper/_config.yml` 的 `nav` 数组里增删即可，`count` 字段对应自动计数。

背景是两层：`themes/paper/source/img/flow.svg`（细纹）+ `.backdrop__wash`（色晕）。想换掉细纹，替换这个 SVG 就行；想调强弱，改 `.backdrop__flow` 的 `opacity`（默认 0.8，再低就看不见了）和 `animation` 的时长（默认 200s，越慢越“静”）。

---

## 其他

- 站点地图 `/sitemap.xml`、RSS `/atom.xml`、搜索索引 `/search.xml` 都在构建时生成（没有文章时 RSS 不生成，侧栏也会隐藏入口）。
- 搜索是纯前端的，首次输入时拉取 `search.xml`，不需要任何服务。
- 想关掉某页的评论，在页面 front-matter 里写 `comments: false`。
- `public/` 和 `node_modules/` 已在 `.gitignore` 里，不要提交。

## License

代码部分 MIT。

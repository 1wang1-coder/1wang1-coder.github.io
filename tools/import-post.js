/*
 * 把一份现成的 markdown（+ 同目录下的 image/）导入成 Hexo 文章。
 *
 * 用法：
 *   node tools/import-post.js "<源目录>" --slug my-post --title "文章标题" \
 *        [--date "2026-11-23 15:02"] [--categories 漏洞复现] [--tags a,b,c] [--desc "摘要"]
 *
 * 做的事：
 *   1. 找到目录里的 .md（多个时取与目录同名或最大的那个）
 *   2. 去掉开头重复的 # 一级标题、去掉已有的 front-matter
 *   3. 把 ./image/xx.png、image/xx.png 改写成 /images/<slug>/xx.png
 *   4. 复制 image/ 或 images/ 到 source/images/<slug>/
 *   5. 代码块语言别名 py -> python、sh -> bash、js -> javascript
 *   6. 补 front-matter，写到 source/_posts/<日期>-<slug>.md
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const POSTS_DIR = path.join(ROOT, "source", "_posts");
const IMAGES_DIR = path.join(ROOT, "source", "images");

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const value = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      out[key] = value;
    } else {
      out._.push(arg);
    }
  }
  return out;
}

function pickMarkdown(dir) {
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith(".md"))
    .map((name) => path.join(dir, name));

  if (!files.length) throw new Error("目录里没有 .md 文件: " + dir);
  if (files.length === 1) return files[0];

  const dirName = path.basename(dir);
  return (
    files.find((f) => path.basename(f, ".md") === dirName) ||
    files.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0]
  );
}

function pickImageDir(dir) {
  for (const name of ["image", "images", "img"]) {
    const full = path.join(dir, name);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) return full;
  }
  return null;
}

function stripFrontMatter(text) {
  if (text.startsWith("---")) {
    const end = text.indexOf("\n---", 3);
    if (end > 0) {
      const after = text.indexOf("\n", end + 4);
      return after > 0 ? text.slice(after + 1) : "";
    }
  }
  return text;
}

function stripLeadingH1(text) {
  return text.replace(/^\s*#\s+[^\n]+\n+/, "");
}

function deriveDescription(text) {
  const paragraph = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith("#") && !block.startsWith("```") && !block.startsWith("|"));

  if (!paragraph) return "";
  const plain = paragraph
    .replace(/[#>*`_~\-\[\]()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 90 ? plain.slice(0, 90) + "…" : plain;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const srcDir = args._[0];
  if (!srcDir) {
    console.error("用法: node tools/import-post.js <源目录> --slug <slug> --title <标题> [--date ...] [--categories ...] [--tags a,b] [--desc ...]");
    process.exit(1);
  }

  const dir = path.resolve(srcDir);
  const mdFile = pickMarkdown(dir);
  const slug = args.slug || path.basename(mdFile, ".md").replace(/\s+/g, "-");
  const title = args.title || path.basename(mdFile, ".md");

  const stat = fs.statSync(mdFile);
  const pad = (n) => String(n).padStart(2, "0");
  const date =
    args.date ||
    `${stat.mtime.getFullYear()}-${pad(stat.mtime.getMonth() + 1)}-${pad(stat.mtime.getDate())} ${pad(stat.mtime.getHours())}:${pad(stat.mtime.getMinutes())}:00`;

  let body = fs.readFileSync(mdFile, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  body = stripFrontMatter(body);
  body = stripLeadingH1(body);

  // 图片路径
  body = body.replace(/(\]\(|src=")(\.\/)?(image|images|img)\//g, `$1/images/${slug}/`);

  // 复制图片
  const imgDir = pickImageDir(dir);
  let imageCount = 0;
  if (imgDir) {
    const target = path.join(IMAGES_DIR, slug);
    fs.mkdirSync(target, { recursive: true });
    for (const name of fs.readdirSync(imgDir)) {
      const from = path.join(imgDir, name);
      if (!fs.statSync(from).isFile()) continue;
      fs.copyFileSync(from, path.join(target, name));
      imageCount += 1;
    }
  }

  // 代码块语言别名
  body = body
    .replace(/^```py\s*$/gm, "```python")
    .replace(/^```sh\s*$/gm, "```bash")
    .replace(/^```js\s*$/gm, "```javascript");

  const desc = args.desc || deriveDescription(body);
  const tags = args.tags ? args.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
  const categories = args.categories || "";

  const front = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `date: ${date}`,
    categories ? `categories: ${JSON.stringify(categories)}` : null,
    tags.length ? `tags: [${tags.map((t) => JSON.stringify(t)).join(", ")}]` : null,
    desc ? `description: ${JSON.stringify(desc)}` : null,
    "---",
    "",
  ]
    .filter((line) => line !== null)
    .join("\n");

  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const outName = `${date.slice(0, 10)}-${slug}.md`;
  const outPath = path.join(POSTS_DIR, outName);
  fs.writeFileSync(outPath, front + body.trimStart(), "utf8");

  console.log(`✔ 文章: source/_posts/${outName}`);
  console.log(`  标题: ${title}`);
  console.log(`  日期: ${date}`);
  console.log(`  分类: ${categories || "-"}   标签: ${tags.join(", ") || "-"}`);
  console.log(`  图片: ${imageCount} 张 -> source/images/${slug}/`);
  console.log(`  摘要: ${desc}`);
}

main();

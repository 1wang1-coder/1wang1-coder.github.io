/*
 * 在 GitHub Actions 里按「仓库名」自动算出站点地址，省掉手动改 url/root。
 *
 *   仓库 owner.github.io  -> https://owner.github.io        root: /
 *   其它仓库 owner/repo    -> https://owner.github.io/repo   root: /repo/
 *
 * 注意：这个文件放在 scripts/ 下会被 Hexo 当成构建脚本自动加载，
 * 所以必须用 require.main === module 判断，只在「node scripts/site-url.js」
 * 直接运行时执行，否则会干扰本地 hexo generate。
 */
"use strict";

const fs = require("fs");
const path = require("path");

function resolveSiteUrl() {
  const repo = process.env.GITHUB_REPOSITORY || "";
  const owner = process.env.GITHUB_REPOSITORY_OWNER || (repo ? repo.split("/")[0] : "");

  if (!repo || !owner) {
    console.log("[site-url] 本地环境，跳过");
    return;
  }

  const name = repo.split("/")[1];
  const isUserSite = name.toLowerCase() === `${owner.toLowerCase()}.github.io`;
  const url = isUserSite ? `https://${owner}.github.io` : `https://${owner}.github.io/${name}`;
  const root = isUserSite ? "/" : `/${name}/`;

  const file = path.join(__dirname, "..", "_config.yml");
  const yml = fs.readFileSync(file, "utf8");

  const next = yml
    .replace(/^url:.*$/m, `url: ${url}`)
    .replace(/^root:.*$/m, `root: ${root}`);

  fs.writeFileSync(file, next);
  console.log(`[site-url] ${url}  (root: ${root})`);
}

if (require.main === module) {
  resolveSiteUrl();
}

module.exports = resolveSiteUrl;

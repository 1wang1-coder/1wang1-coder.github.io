/*
 * 在 GitHub Actions 里按「仓库名」自动算出站点地址，省掉手动改 url/root。
 *
 *   仓库 owner.github.io  -> https://owner.github.io        root: /
 *   其它仓库 owner/repo    -> https://owner.github.io/repo   root: /repo/
 *
 * 本地跑（没有 GITHUB_REPOSITORY）时什么都不做，保持 _config.yml 原样。
 */
"use strict";

const fs = require("fs");
const path = require("path");

const repo = process.env.GITHUB_REPOSITORY || "";
const owner = process.env.GITHUB_REPOSITORY_OWNER || (repo ? repo.split("/")[0] : "");

if (!repo || !owner) {
  console.log("[site-url] 本地环境，跳过");
  process.exit(0);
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

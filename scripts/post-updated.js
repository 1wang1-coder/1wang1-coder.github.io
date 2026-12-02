/*
 * Hexo 默认把文章的 updated 设为文件的修改时间，这会导致每次构建后
 * 所有文章都显示「更新于今天」。这里改成：只有 front-matter 里显式写了
 * updated，才认为文章被更新过，否则 updated 等于发布日期。
 */
"use strict";

const fs = require("fs");

hexo.extend.filter.register("before_post_render", function (data) {
  if (data.layout && data.layout !== "post") return data;
  if (!data.full_source) return data;

  try {
    const raw = fs.readFileSync(data.full_source, "utf8");
    const end = raw.indexOf("\n---", 4);
    const frontMatter = end > 0 ? raw.slice(0, end) : raw.slice(0, 600);
    if (!/^\s*updated\s*:/m.test(frontMatter)) {
      data.updated = data.date;
    }
  } catch (error) {
    /* 读不到文件就保持原样 */
  }

  return data;
});

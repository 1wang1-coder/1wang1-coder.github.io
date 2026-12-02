/*
 * hexo-generator-index / -archive 在「一篇都没有」时不会生成任何文件，
 * 结果首页和归档页直接 404。这里补一个兜底生成器：
 * 只有当站点里确实没有文章时，才生成空状态的首页与归档页。
 */
"use strict";

hexo.extend.generator.register("empty-site", function (locals) {
  var posts = locals.posts;
  if (posts && posts.length) return [];

  return [
    {
      path: "index.html",
      layout: "index",
      data: {
        title: hexo.config.title,
        posts: [],
        layout: "index"
      }
    },
    {
      path: "archives/index.html",
      layout: "archive",
      data: {
        title: "归档",
        posts: [],
        layout: "archive"
      }
    }
  ];
});

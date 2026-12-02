/* 根据 source/_data/albums.yml 为每个相册生成独立页面 */
"use strict";

hexo.extend.generator.register("album-pages", function (locals) {
  var data = (locals && locals.data) || (locals && locals.site && locals.site.data) || {};
  var albums = data.albums || [];
  if (!Array.isArray(albums)) return [];

  return albums
    .filter(function (album) {
      return album && album.slug;
    })
    .map(function (album) {
      return {
        path: "album/" + album.slug + "/index.html",
        layout: "album-detail",
        data: {
          album: album,
          title: album.title,
          description: album.desc || "",
          layout: "album-detail"
        }
      };
    });
});

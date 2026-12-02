/* 主题辅助函数 */
"use strict";

function plainText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    /* 摘要里不要出现代码，否则列表会被代码碎片撑乱 */
    .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
    .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
    /* 行内标签不该产生空格，否则「**加粗**。」会变成「加粗 。」 */
    .replace(/<\/?(a|b|strong|em|i|u|s|del|ins|code|kbd|span|mark|small|sup|sub|abbr)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\s+([，。、；：！？）》」”’…])/g, "$1")
    .replace(/([（《「“‘])\s+/g, "$1")
    .trim();
}

/* 中文按 400 字/分钟，英文混排按字符数近似 */
hexo.extend.helper.register("reading_time", function (content) {
  var text = plainText(content).replace(/\s/g, "");
  var minutes = Math.max(1, Math.round(text.length / 400));
  return minutes + " 分钟";
});

/* 字数：中日韩字符按字计，其余按词计 */
hexo.extend.helper.register("word_count", function (content) {
  var text = plainText(content);
  var cjk = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g) || []).length;
  var rest = text
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g, " ")
    .split(/\s+/)
    .filter(function (word) {
      return /[a-zA-Z0-9]/.test(word);
    }).length;
  return (cjk + rest).toLocaleString("en-US");
});

hexo.extend.helper.register("excerpt_text", function (content, length) {
  var text = plainText(content);
  var limit = length || 90;
  if (text.length <= limit) return text;
  return text.slice(0, limit).replace(/[，。、；：,.;:\s]+$/, "") + "…";
});

hexo.extend.helper.register("plain_text", plainText);

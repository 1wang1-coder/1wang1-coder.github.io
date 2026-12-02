/* paper theme — 少量原生交互，无任何第三方依赖 */
(function () {
  "use strict";

  var doc = document;
  var html = doc.documentElement;

  /* ---------- 移动端导航 ---------- */
  function initRail() {
    var rail = doc.querySelector("[data-rail]");
    var toggle = doc.querySelector("[data-rail-toggle]");
    if (!rail || !toggle) return;

    var close = function () {
      rail.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", function () {
      var open = rail.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    doc.addEventListener("click", function (event) {
      if (!rail.contains(event.target)) close();
    });
  }

  /* ---------- 侧栏快速跳转 ---------- */
  function initJump() {
    var form = doc.querySelector("[data-jump]");
    if (!form) return;
    var input = form.querySelector("input");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = (input.value || "").trim();
      if (!value) return;
      value = value.split(/\s+/)[0];
      if (/^https?:\/\//i.test(value)) {
        window.location.href = value;
        return;
      }
      if (value.charAt(0) !== "/") value = "/" + value;
      window.location.assign(value.replace(/\/{2,}/g, "/"));
    });
  }

  /* ---------- 代码块工具栏 + 复制 ---------- */
  function initCode() {
    var copy = function (button, text, label) {
      button.addEventListener("click", function () {
        var done = function (ok) {
          button.textContent = ok ? "已复制" : "复制失败";
          setTimeout(function () {
            button.textContent = label;
          }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            done(true);
          }, function () {
            done(fallback(text));
          });
        } else {
          done(fallback(text));
        }
      });
    };

    var fallback = function (text) {
      try {
        var area = doc.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        doc.body.appendChild(area);
        area.select();
        var ok = doc.execCommand("copy");
        doc.body.removeChild(area);
        return ok;
      } catch (error) {
        return false;
      }
    };

    var buildToolbar = function (lang, label) {
      var bar = doc.createElement("div");
      bar.className = "code-toolbar";
      bar.innerHTML =
        '<span class="code-toolbar__lang"></span>' +
        '<button class="code-copy" type="button"></button>';
      bar.querySelector(".code-toolbar__lang").textContent = lang;
      var button = bar.querySelector(".code-copy");
      button.textContent = label;
      return { bar: bar, button: button };
    };

    Array.prototype.forEach.call(doc.querySelectorAll("figure.highlight"), function (block) {
      if (block.querySelector(".code-toolbar")) return;
      var pre = block.querySelector("pre");
      if (!pre) return;

      var lang = "";
      Array.prototype.forEach.call(block.classList, function (name) {
        if (name !== "highlight") lang = name;
      });
      lang = lang || "code";

      var label = "复制 " + lang.toUpperCase();
      var built = buildToolbar(lang, label);
      copy(built.button, pre.innerText, label);
      block.insertBefore(built.bar, block.firstChild);
    });

    Array.prototype.forEach.call(doc.querySelectorAll("pre > code"), function (code) {
      var pre = code.parentElement;
      if (!pre || pre.closest("figure.highlight") || pre.closest(".code-standalone")) return;

      var built = buildToolbar("code", "复制代码");
      copy(built.button, code.innerText, "复制代码");

      var wrap = doc.createElement("div");
      wrap.className = "code-standalone";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(built.bar);
      wrap.appendChild(pre);
    });
  }

  /* ---------- 文章目录抽屉 ---------- */
  function initToc() {
    var dock = doc.querySelector("[data-toc]");
    var article = doc.getElementById("article-content");
    if (!dock || !article) return;

    var heads = Array.prototype.filter.call(
      article.querySelectorAll("h2, h3"),
      function (head) {
        return (head.textContent || "").trim().length > 0;
      }
    );

    if (heads.length < 2) return;

    var body = dock.querySelector("[data-toc-body]");
    var panel = dock.querySelector("[data-toc-panel]");
    var toggle = dock.querySelector("[data-toc-toggle]");
    var closeBtn = dock.querySelector("[data-toc-close]");
    var links = [];

    heads.forEach(function (head, index) {
      if (!head.id) head.id = "section-" + index;
      var link = doc.createElement("a");
      link.href = "#" + head.id;
      link.textContent = head.textContent.replace(/^#+\s*/, "");
      link.className = head.tagName === "H3" ? "is-lv3" : "is-lv2";
      link.dataset.target = head.id;
      body.appendChild(link);
      links.push(link);
    });

    dock.hidden = false;

    var setOpen = function (open) {
      panel.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(!panel.classList.contains("is-open"));
    });

    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });

    doc.addEventListener("click", function (event) {
      if (!dock.contains(event.target)) setOpen(false);
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });

    body.addEventListener("click", function (event) {
      if (event.target.tagName === "A") setOpen(false);
    });

    var active = null;
    var frame = 0;

    var sync = function () {
      frame = 0;
      var line = 140;
      var current = heads[0];
      for (var i = 0; i < heads.length; i += 1) {
        if (heads[i].getBoundingClientRect().top - line <= 0) current = heads[i];
        else break;
      }
      if (active === current) return;
      active = current;

      links.forEach(function (link) {
        var on = link.dataset.target === current.id;
        link.classList.toggle("is-on", on);
        if (on && panel.classList.contains("is-open")) {
          var top = link.offsetTop - panel.clientHeight / 2 + link.offsetHeight / 2;
          panel.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
      });
    };

    var onScroll = function () {
      if (frame) return;
      frame = window.requestAnimationFrame(sync);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    sync();
  }

  /* ---------- 站内搜索 ---------- */
  function initSearch() {
    var holder = doc.getElementById("search-index");
    var input = doc.getElementById("search-input");
    var results = doc.getElementById("search-results");
    var status = doc.getElementById("search-status");
    var tpl = doc.getElementById("search-item-tpl");
    if (!holder || !input || !results || !tpl) return;

    var url = holder.dataset.url;
    var root = holder.dataset.root || "/";
    var entries = null;
    var loading = null;

    var decode = function (text) {
      return text
        .replace(/&nbsp;/g, " ")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
    };

    var load = function () {
      if (entries) return Promise.resolve(entries);
      if (loading) return loading;
      loading = fetch(url, { credentials: "same-origin" })
        .then(function (res) { return res.text(); })
        .then(function (text) {
          var xml = new DOMParser().parseFromString(text, "text/xml");
          entries = Array.prototype.map.call(xml.querySelectorAll("entry"), function (node) {
            var pick = function (tag) {
              var el = node.querySelector(tag);
              return el ? el.textContent : "";
            };
            return {
              title: decode(pick("title")),
              url: pick("url"),
              content: decode(pick("content").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
            };
          });
          return entries;
        })
        .catch(function () {
          entries = [];
          return entries;
        });
      return loading;
    };

    var escapeRe = function (str) {
      return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    };

    var mark = function (container, text, query) {
      container.textContent = "";
      if (!query) {
        container.textContent = text;
        return;
      }
      var lower = text.toLowerCase();
      var index = lower.indexOf(query);
      if (index < 0) {
        container.textContent = text;
        return;
      }
      container.appendChild(doc.createTextNode(text.slice(0, index)));
      var em = doc.createElement("mark");
      em.textContent = text.slice(index, index + query.length);
      container.appendChild(em);
      container.appendChild(doc.createTextNode(text.slice(index + query.length)));
    };

    var snippet = function (text, query) {
      if (!text) return "";
      var index = text.toLowerCase().indexOf(query);
      if (index < 0) return text.slice(0, 110) + (text.length > 110 ? "…" : "");
      var start = Math.max(0, index - 40);
      var end = Math.min(text.length, index + query.length + 70);
      return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
    };

    var render = function (query) {
      results.textContent = "";
      if (!query) {
        if (status) status.textContent = "";
        return;
      }

      var hits = entries
        .map(function (entry) {
          var title = entry.title.toLowerCase();
          var content = entry.content.toLowerCase();
          var score = 0;
          if (title.indexOf(query) >= 0) score += 12;
          if (content.indexOf(query) >= 0) score += 2;
          if (entry.url.toLowerCase().indexOf(query) >= 0) score += 1;
          return { entry: entry, score: score };
        })
        .filter(function (item) { return item.score > 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, 20);

      if (status) status.textContent = hits.length ? hits.length + " 条" : "没有结果";

      if (!hits.length) {
        var empty = doc.createElement("p");
        empty.className = "search-empty";
        empty.textContent = "没有找到包含「" + query + "」的内容，换个词试试。";
        results.appendChild(empty);
        return;
      }

      hits.forEach(function (hit) {
        var node = tpl.content.firstElementChild.cloneNode(true);
        node.href = root + hit.entry.url.replace(/^\//, "");
        mark(node.querySelector(".search-item-title"), hit.entry.title, query);
        mark(node.querySelector(".search-item-desc"), snippet(hit.entry.content, query), query);
        node.querySelector(".search-item-meta").textContent = hit.entry.url;
        results.appendChild(node);
      });
    };

    var timer = 0;
    var run = function () {
      var query = (input.value || "").trim().toLowerCase();
      load().then(function () { render(query); });
    };

    input.addEventListener("input", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 140);
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        window.clearTimeout(timer);
        load().then(function () { render((input.value || "").trim().toLowerCase()); });
      }
    });

    load().then(function () {
      if (status) status.textContent = entries.length ? entries.length + " 篇可搜" : "";
    });

    var preset = new URLSearchParams(window.location.search).get("q");
    if (preset) {
      input.value = preset;
      load().then(function () { render(preset.toLowerCase()); });
    }
  }

  /* ---------- 阅读进度 ---------- */
  function initProgress() {
    var bar = doc.querySelector("[data-progress] span");
    if (!bar) return;

    var ticking = false;
    var root = doc.documentElement;

    var update = function () {
      ticking = false;
      var max = root.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + ratio + ")";
    };

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* ---------- 图片预览 ---------- */
  function initLightbox() {
    var dialog = doc.querySelector("[data-lightbox]");
    if (!dialog || typeof dialog.showModal !== "function") return;

    var img = dialog.querySelector("[data-lightbox-img]");
    if (!img) return;

    var open = function (src, alt) {
      img.src = src;
      img.alt = alt || "";
      if (!dialog.open) dialog.showModal();
    };

    doc.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || !target.closest) return;

      var link = target.closest("a.photo, .note-imgs a");
      if (link) {
        var inner = link.querySelector("img");
        if (inner) {
          event.preventDefault();
          open(inner.currentSrc || inner.src, inner.alt);
        }
        return;
      }

      var picture = target.closest("#article-content img");
      if (picture && !picture.closest("a")) {
        open(picture.currentSrc || picture.src, picture.alt);
      }
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target === img) dialog.close();
    });

    dialog.addEventListener("close", function () {
      img.removeAttribute("src");
    });
  }

  function boot() {
    try {
      initRail();
      initJump();
      initCode();
      initToc();
      initSearch();
      initProgress();
      initLightbox();
    } catch (error) {
      html.classList.remove("js");
      if (window.console) console.error(error);
    }
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

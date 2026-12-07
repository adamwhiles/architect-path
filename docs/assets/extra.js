/*
 * Progress tracking for The Architect's Path.
 * Everything is stored in the reader's own browser (localStorage). Nothing is sent anywhere.
 */
(function () {
  "use strict";

  var KEY = "architect-path:done:v1";

  // Sections that count toward progress, in reading order: [path prefix, label].
  var SECTIONS = [
    ["start/", "Start"],
    ["mindset/", "Mindset"],
    ["fundamentals/", "Fundamentals"],
    ["cloud/", "Cloud"],
    ["ai/", "AI"],
    ["practice/", "Practice"]
  ];

  function loadDone() {
    try {
      return new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch (e) {
      return new Set();
    }
  }

  function saveDone(done) {
    try {
      localStorage.setItem(KEY, JSON.stringify(Array.from(done)));
    } catch (e) {
      /* storage unavailable: progress simply will not persist */
    }
  }

  // Path of the site root, so page ids are the same wherever the site is hosted.
  function scopePath() {
    var scope = window.__md_scope ? window.__md_scope.pathname : "/";
    return scope.charAt(scope.length - 1) === "/" ? scope : scope + "/";
  }

  // "/repo/mindset/decision-making/" -> "mindset/decision-making/"
  function pageId(pathname) {
    var root = scopePath();
    var id = pathname.indexOf(root) === 0 ? pathname.slice(root.length) : pathname;
    return id.replace(/index\.html$/, "");
  }

  function sectionOf(id) {
    for (var i = 0; i < SECTIONS.length; i++) {
      if (id.indexOf(SECTIONS[i][0]) === 0) return SECTIONS[i];
    }
    return null;
  }

  // Every chapter, read from the navigation that is present on each page.
  function chapters() {
    var seen = {};
    var list = [];
    document.querySelectorAll(".md-nav--primary a.md-nav__link[href]").forEach(function (a) {
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      var id = pageId(url.pathname);
      if (seen[id] || !sectionOf(id)) return;
      seen[id] = true;
      list.push({ id: id, title: a.textContent.trim(), href: url.pathname });
    });
    return list;
  }

  function markNav(done) {
    document.querySelectorAll(".md-nav--primary a.md-nav__link[href]").forEach(function (a) {
      var url = new URL(a.href, location.href);
      if (url.hash && url.pathname === location.pathname) return; // in-page table of contents
      a.classList.toggle("ap-done", done.has(pageId(url.pathname)));
    });
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderCompleteBox(done) {
    var id = pageId(location.pathname);
    var article = document.querySelector("article.md-content__inner");
    if (!article || !sectionOf(id)) return;

    var old = article.querySelector(".ap-complete");
    if (old) old.remove();

    var box = el("div", "ap-complete");
    var isDone = done.has(id);
    box.classList.toggle("ap-complete--done", isDone);

    var text = el("div", "ap-complete__text");
    text.appendChild(el("strong", null, isDone ? "Chapter complete" : "Finished this chapter?"));
    text.appendChild(
      el(
        "span",
        null,
        isDone
          ? "Nice work. It is counted on your progress dashboard."
          : "Mark it complete once you can answer the check-yourself questions without looking."
      )
    );

    var button = el("button", "md-button" + (isDone ? "" : " md-button--primary"), isDone ? "Mark as not done" : "Mark chapter complete");
    button.type = "button";
    button.addEventListener("click", function () {
      var current = loadDone();
      if (current.has(id)) current.delete(id);
      else current.add(id);
      saveDone(current);
      refresh();
    });

    box.appendChild(text);
    box.appendChild(button);
    article.appendChild(box);
  }

  function bar(fraction) {
    var outer = el("div", "ap-bar");
    var inner = el("div", "ap-bar__fill");
    inner.style.width = Math.round(fraction * 100) + "%";
    outer.appendChild(inner);
    return outer;
  }

  function renderDashboard(done) {
    var host = document.getElementById("ap-progress");
    if (!host) return;
    host.textContent = "";

    var all = chapters();
    if (!all.length) return;
    var completed = all.filter(function (c) { return done.has(c.id); });
    var next = all.filter(function (c) { return !done.has(c.id); })[0];

    var head = el("div", "ap-dash__head");
    var summary = el("div", "ap-dash__summary");
    summary.appendChild(el("strong", null, completed.length + " of " + all.length + " chapters complete"));
    if (next) {
      var cont = el("a", "ap-dash__next", (completed.length ? "Continue: " : "Start with: ") + next.title);
      cont.href = next.href;
      summary.appendChild(cont);
    } else {
      summary.appendChild(el("span", "ap-dash__next", "You have completed the whole path."));
    }
    head.appendChild(summary);
    head.appendChild(bar(completed.length / all.length));
    host.appendChild(head);

    var grid = el("div", "ap-dash__grid");
    SECTIONS.forEach(function (section) {
      var inSection = all.filter(function (c) { return c.id.indexOf(section[0]) === 0; });
      if (!inSection.length) return;
      var doneCount = inSection.filter(function (c) { return done.has(c.id); }).length;
      var row = el("a", "ap-dash__row");
      var firstOpen = inSection.filter(function (c) { return !done.has(c.id); })[0] || inSection[0];
      row.href = firstOpen.href;
      row.appendChild(el("span", "ap-dash__label", section[1]));
      row.appendChild(bar(doneCount / inSection.length));
      row.appendChild(el("span", "ap-dash__count", doneCount + " / " + inSection.length));
      grid.appendChild(row);
    });
    host.appendChild(grid);

    if (completed.length) {
      var reset = el("button", "ap-dash__reset", "Reset my progress");
      reset.type = "button";
      reset.addEventListener("click", function () {
        if (window.confirm("Clear all completed chapters on this device?")) {
          saveDone(new Set());
          refresh();
        }
      });
      host.appendChild(reset);
    }
  }

  function refresh() {
    var done = loadDone();
    markNav(done);
    renderCompleteBox(done);
    renderDashboard(done);
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(refresh);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh);
  } else {
    refresh();
  }
})();

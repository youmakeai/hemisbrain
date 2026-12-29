(function () {
  "use strict";
  if (window.__hemisbrainDevBridge) return;
  window.__hemisbrainDevBridge = true;

  var BASE = "https://youmakeai.github.io/hemisbrain/";
  var VERSION = "20261229a";
  var PAGES_HOST = "youmakeai.github.io";
  var PAGES_PREFIX = "/hemisbrain/";
  var SLUG = "hemisbrain";
  var PERCHANCE_HOST = /^([a-z0-9-]+\.)?perchance\.org$/;
  var SITE_NODES = ".ym-bridge-banner, .ym-bridge-error, a.skip, header.site-header, main#main, #ym-checker-modal, footer.site-footer";

  function slugFromPath(pathname) {
    return String(pathname || "").replace(/^\/+/, "").split("/")[0];
  }

  function checkHost() {
    var h = location.hostname, p = location.pathname;
    var ok = false, where = "";
    if (h === PAGES_HOST) {
      ok = (p === PAGES_PREFIX.slice(0, -1) || p.indexOf(PAGES_PREFIX) === 0);
      where = "pages";
    } else if (h === "localhost" || h === "127.0.0.1") {
      ok = true;
      where = "pages";
    } else if (PERCHANCE_HOST.test(h)) {
      var slug = slugFromPath(p);
      if (!slug || slug === "output") {
        try {
          if (document.referrer) slug = slugFromPath(new URL(document.referrer).pathname);
        } catch (e) {}
      }
      ok = (slug === SLUG);
      where = "perchance";
    }
    return { ok: ok, where: where };
  }

  function stripSitesBridge() {
    document.querySelectorAll(SITE_NODES).forEach(function (el) { el.remove(); });
    document.querySelectorAll('link[rel="stylesheet"]').forEach(function (link) {
      var href = link.getAttribute("href") || "";
      if (href.indexOf("https://youmake.ai/assets/css/") === 0) link.remove();
    });
    ["ym-bridge-boot-styles", "ymc-styles"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });
    document.querySelectorAll('script[src*="assets/js/link-checker.js"], script[src*="assets/js/dev-bridge.js"]').forEach(function (s) {
      if ((s.getAttribute("src") || "").indexOf("youmake.ai") !== -1) s.remove();
    });
  }

  function watchSitesBridge() {
    stripSitesBridge();
    var obs = new MutationObserver(stripSitesBridge);
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }

  function notice(text) {
    var msg = document.createElement("p");
    msg.textContent = text;
    msg.style.cssText = "font:13px sans-serif;color:#888;text-align:center;margin:40px 16px";
    (document.body || document.documentElement).appendChild(msg);
  }

  function block() {
    watchSitesBridge();
    notice("This page is not available here.");
  }

  function fail(msg) {
    stripSitesBridge();
    notice("Hemisbrain could not load from GitHub Pages (" + msg + ").");
    try { console.error("Hemisbrain bridge failed:", msg); } catch (e) {}
  }

  function getText(url) {
    return fetch(url, { cache: "no-store", credentials: "omit" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    });
  }

  function mount(parts) {
    var css = parts[0], markup = parts[1], js = parts[2];
    stripSitesBridge();
    if (!document.getElementById("hb-app-styles")) {
      var style = document.createElement("style");
      style.id = "hb-app-styles";
      style.textContent = css;
      document.head.appendChild(style);
    }
    var doc = new DOMParser().parseFromString(markup, "text/html");
    var frag = document.createDocumentFragment();
    Array.prototype.slice.call(doc.body.childNodes).forEach(function (node) {
      frag.appendChild(document.importNode(node, true));
    });
    document.body.appendChild(frag);
    var script = document.createElement("script");
    script.id = "hb-app-script";
    script.textContent = js;
    document.body.appendChild(script);
    stripSitesBridge();
  }

  function boot() {
    var gate = checkHost();
    if (!gate.ok) {
      block();
      return;
    }
    watchSitesBridge();
    if (document.getElementById("hb-app")) return;
    Promise.all([
      getText(BASE + "app/hemisbrain-app.css?v=" + VERSION),
      getText(BASE + "app/hemisbrain-app.html?v=" + VERSION),
      getText(BASE + "app/hemisbrain-app.js?v=" + VERSION)
    ]).then(mount).catch(function (e) { fail(e && e.message ? e.message : String(e)); });
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();

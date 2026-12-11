/* UNIE core: language, DOM helpers, site header, shared data layer (db), actions. Loaded by every page after i18n.js. */
(function (U) {
  "use strict";

  /* ---------- language ---------- */
  var lang = (navigator.language || "fr").toLowerCase().indexOf("en") === 0 ? "en" : "fr";
  try { var sl = localStorage.getItem("unie-lang"); if (sl === "fr" || sl === "en") lang = sl; } catch (e) {}

  var $ = U.$ = function (s) { return document.querySelector(s); };
  var t = U.t = function (k) { return U.T[lang][k]; };

  /* ---------- helpers ---------- */
  U.el = function (tag, props) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, "");
      else if (v !== false && v != null) n.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (kid) {
        if (kid == null || kid === false) return;
        n.append(kid.nodeType ? kid : document.createTextNode(kid));
      });
    }
    return n;
  };
  U.str = function (v, max) {
    if (v && typeof v === "object") v = v[lang] || v.fr || "";
    return String(v == null ? "" : v).slice(0, max);
  };
  U.catOf = function (c) { return U.CATS.indexOf(c) >= 0 ? c : "other"; };
  U.ago = function (ts) {
    ts = Number(ts) || 0;
    var a = Math.round((Date.now() - ts) / 1000);
    if (a < 60) return t("justNow");
    var rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
    if (a < 3600) return rtf.format(-Math.round(a / 60), "minute");
    if (a < 86400) return rtf.format(-Math.round(a / 3600), "hour");
    return rtf.format(-Math.round(a / 86400), "day");
  };
  U.fmt1 = function (x) { return x.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  U.fillSelect = function (sel, opts) {
    var v = sel.value;
    sel.replaceChildren.apply(sel, opts.map(function (o) { return U.el("option", { value: o[0], text: o[1] }); }));
    if (v) sel.value = v;
  };

  /* ---------- shared state ---------- */
  var S = U.S = {
    mode: "loading", uid: null, canWrite: false, isAdmin: false,
    ideas: [], feedback: [], people: {}, signups: [], slow: false
  };
  var act = U.act = {};
  U.render = function () {};   /* each page replaces this with its own drawing code */
  U.onLang = function () {};   /* each page may refill its selects when the language changes */

  U.tallies = function () {
    var votes = {}, sum = 0, n = 0, dist = [0, 0, 0, 0, 0];
    Object.keys(S.people).forEach(function (uid) {
      var p = S.people[uid] || {};
      var r = Number(p.rating);
      if (r >= 1 && r <= 5) { dist[r - 1]++; sum += r; n++; }
      if (Array.isArray(p.ideas)) p.ideas.forEach(function (id) { if (typeof id === "string") votes[id] = (votes[id] || 0) + 1; });
    });
    return { votes: votes, avg: n ? sum / n : 0, n: n, dist: dist };
  };

  function mineDoc() {
    var p = S.people[S.uid] || {};
    return {
      rating: Number(p.rating) >= 1 ? Number(p.rating) : null,
      ideas: Array.isArray(p.ideas) ? p.ideas.filter(function (x) { return typeof x === "string"; }) : []
    };
  }

  /* ---------- notice banner and page painting ---------- */
  function renderNotice() {
    var n = $("#notice");
    if (!n) return;
    var msg = "";
    if (S.mode === "demo") msg = t("demo");
    else if (S.mode === "live" && !S.canWrite) msg = t("readonly");
    else if (S.slow) msg = t("slow");
    n.textContent = msg;
    n.hidden = !msg;
  }
  U.paint = function () { renderNotice(); U.render(); };

  U.setWrite = function (forms) {
    forms.forEach(function (f) {
      var form = $(f);
      if (!form) return;
      form.querySelectorAll("input,select,textarea,button").forEach(function (c) { c.disabled = !S.canWrite; });
    });
  };

  /* ---------- static texts, header, footer ---------- */
  var titleKey = null;
  U.applyStatic = function () {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (n) { n.placeholder = t(n.dataset.i18nPh); });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    var nav = $(".site-nav");
    if (nav) nav.setAttribute("aria-label", t("navLabel"));
    document.title = titleKey ? "UNIE · " + t(titleKey) : "UNIE";
  };

  function buildChrome(page) {
    var head = $("#site-header");
    if (head) {
      var nav = U.el("nav", { class: "site-nav" });
      U.PAGES.forEach(function (p) {
        nav.append(U.el("a", { href: p.href, "data-i18n": p.label, "aria-current": p.key === page ? "page" : null }));
      });
      var langBox = U.el("div", { class: "lang", role: "group", "aria-label": "Langue / Language" },
        U.el("button", { type: "button", "data-lang": "fr", text: "FR" }),
        U.el("button", { type: "button", "data-lang": "en", text: "EN" }));
      head.className = "site-head";
      head.replaceChildren(U.el("a", { class: "brand", href: "index.html", text: "UNIE", "aria-label": "UNIE" }), nav, langBox);
      langBox.querySelectorAll("[data-lang]").forEach(function (b) {
        b.addEventListener("click", function () {
          lang = b.dataset.lang;
          try { localStorage.setItem("unie-lang", lang); } catch (e) {}
          U.applyStatic();
          U.onLang();
          U.paint();
        });
      });
    }
    var foot = $("#site-footer");
    if (foot) { foot.className = "foot"; foot.setAttribute("data-i18n", "foot"); }
  }

  U.init = function (page) {
    var info = U.PAGES.filter(function (p) { return p.key === page; })[0];
    titleKey = info ? info.title : null;
    buildChrome(page);
    if (U.GROUP_URL.indexOf("https://") === 0) {
      document.querySelectorAll("a[data-group]").forEach(function (a) { a.setAttribute("href", U.GROUP_URL); });
    }
    U.applyStatic();
  };

  /* ---------- forms ---------- */
  function say(sel, ok, key) {
    var m = $(sel);
    m.textContent = t(key);
    m.className = "form-msg" + (ok ? "" : " err");
  }
  U.wireForm = function (formSel, msgSel, build, submit, afterReset) {
    var f = $(formSel);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!S.canWrite) return;
      var data = build();
      if (!data) return;
      var btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      Promise.resolve().then(function () { return submit(data); }).then(function () {
        f.reset();
        if (afterReset) afterReset();
        say(msgSel, true, "thanks");
      }, function () { say(msgSel, false, "failed"); }).then(function () {
        setTimeout(function () { btn.disabled = !S.canWrite; }, 2500);
      });
    });
  };

  /* ---------- WhatsApp message for an application ---------- */
  U.waLink = function (x) {
    var txt = t("suMsgHead") + "\n" + t("suName") + ": " + U.str(x.name, 60) + "\n" + t("suClass") + ": " + U.str(x.cls, 60) +
      "\n" + t("suPhone") + ": " + U.str(x.phone, 20) + (x.why ? "\n" + U.str(x.why, 300) : "");
    var base = U.NOTIFY_NUMBER ? "https://wa.me/" + String(U.NOTIFY_NUMBER).replace(/\D/g, "") : "https://wa.me/";
    return base + "?text=" + encodeURIComponent(txt);
  };

  /* ---------- data layer (REST API backed by SQLite) ---------- */
  var NEED = {};
  var chain = Promise.resolve();
  function enqueue(fn) { var p = chain.then(fn); chain = p.catch(function () {}); return p; }

  function adminToken() {
    var m = /[?&]admin=([^&]+)/.exec(window.location.search);
    if (m) { try { localStorage.setItem("unie-admin", decodeURIComponent(m[1])); } catch (e) {} }
    try { return localStorage.getItem("unie-admin") || ""; } catch (e) { return ""; }
  }
  function clientId() {
    var uid = null;
    try { uid = localStorage.getItem("unie-uid"); } catch (e) {}
    if (!uid) {
      uid = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem("unie-uid", uid); } catch (e) {}
    }
    return uid;
  }
  function api(method, url, body) {
    var headers = { "Content-Type": "application/json" };
    var tok = adminToken();
    if (tok) headers["x-admin-token"] = tok;
    return fetch(url, {
      method: method, headers: headers, cache: "no-store",
      body: body == null ? undefined : JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.status === 204 ? null : r.json();
    });
  }

  function refresh() {
    var need = ["ideas", "feedback", "people", "signups"].filter(function (k) { return NEED[k]; });
    var url = "api/state?need=" + encodeURIComponent(need.join(",")) + "&uid=" + encodeURIComponent(S.uid || "");
    return api("GET", url).then(function (d) {
      if (d.ideas) S.ideas = d.ideas;
      if (d.feedback) S.feedback = d.feedback;
      if (d.people) S.people = d.people;
      if (d.signups) S.signups = d.signups;
      S.canWrite = d.canWrite !== false;
      S.isAdmin = !!d.isAdmin;
      S.slow = false;
      U.paint();
    }, function () {
      S.slow = true;
      U.paint();
      throw new Error("offline");
    });
  }

  function writeMine(next, prev) {
    S.people[S.uid] = next;
    U.paint();
    return enqueue(function () {
      return api("POST", "api/people/" + encodeURIComponent(S.uid), { rating: next.rating, ideas: next.ideas });
    }).then(function () { return refresh(); }, function (err) {
      S.people[S.uid] = prev;
      U.paint();
      throw err;
    });
  }
  act.setRating = function (n) { var c = mineDoc(); return writeMine({ rating: n, ideas: c.ideas }, c).catch(function () {}); };
  act.toggleSupport = function (id) {
    var c = mineDoc(), ids = c.ideas.slice(), i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1); else ids.push(id);
    return writeMine({ rating: c.rating, ideas: ids }, c).catch(function () {});
  };
  act.addIdea = function (d) {
    return enqueue(function () { return api("POST", "api/ideas", d); }).then(refresh);
  };
  act.addFeedback = function (d) {
    return enqueue(function () { return api("POST", "api/feedback", d); }).then(refresh);
  };
  act.addSignup = function (d) {
    return enqueue(function () { return api("POST", "api/signups/" + encodeURIComponent(S.uid), d); }).then(function (saved) {
      if (saved) S.signups = S.signups.filter(function (x) { return x.id !== S.uid; }).concat([saved]);
      U.paint();
      return refresh();
    });
  };
  act.deleteIdea = function (id) {
    return enqueue(function () { return api("DELETE", "api/ideas/" + encodeURIComponent(id)); }).then(refresh).catch(function () {});
  };
  act.deleteFeedback = function (id) {
    return enqueue(function () { return api("DELETE", "api/feedback/" + encodeURIComponent(id)); }).then(refresh).catch(function () {});
  };

  /* Connects the page to the shared SQLite database through the small API in server.js.
     `need` names the collections it uses: {ideas, feedback, people, signups}. */
  U.start = function (need) {
    NEED = need || {};
    S.uid = clientId();
    S.canWrite = false;
    U.paint();
    var timer = setTimeout(function () { S.slow = true; renderNotice(); }, 8000);
    return refresh().then(function () {
      clearTimeout(timer);
      S.mode = "live";
      U.paint();
      setInterval(function () {
        if (document.visibilityState !== "hidden") refresh().catch(function () {});
      }, 5000);
    }, function () {
      clearTimeout(timer);
      S.mode = "live";
      U.paint();
    });
  };
})(window.UNIE);

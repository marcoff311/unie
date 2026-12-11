/* Ideas page: propose an activity, filter by category, support ideas. */
(function (U) {
  "use strict";
  var t = U.t, el = U.el, S = U.S, $ = U.$;
  var filter = "all", sort = "votes";

  function tallySVG(n) {
    var sp = 7, h = 24, x = 3, parts = "", i, maxG = 4;
    var groups = Math.min(Math.floor(n / 5), maxG), rem = n >= 5 * maxG ? 0 : n % 5;
    for (var g = 0; g < groups; g++) {
      for (i = 0; i < 4; i++) parts += '<line x1="' + (x + i * sp) + '" y1="3" x2="' + (x + i * sp) + '" y2="' + (h - 3) + '"/>';
      parts += '<line x1="' + (x - 3) + '" y1="' + (h - 5) + '" x2="' + (x + 3 * sp + 3) + '" y2="5"/>';
      x += 4 * sp + 13;
    }
    for (i = 0; i < rem; i++) parts += '<line x1="' + (x + i * sp) + '" y1="3" x2="' + (x + i * sp) + '" y2="' + (h - 3) + '"/>';
    var w = x + rem * sp + (rem ? 0 : -6);
    var d = document.createElement("div");
    d.innerHTML = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + parts + "</svg>";
    return d.firstChild;
  }

  function renderFilters() {
    var box = $("#ideaFilters");
    box.replaceChildren();
    box.setAttribute("aria-label", t("catLabel"));
    [["all", t("all")]].concat(U.CATS.map(function (c) { return [c, t("cat")[c]]; })).forEach(function (p) {
      box.append(el("button", {
        type: "button", class: "chipbtn", "aria-pressed": String(filter === p[0]), text: p[1],
        onclick: function () { filter = p[0]; renderFilters(); renderIdeas(); }
      }));
    });
  }

  function renderIdeas() {
    var box = $("#ideaList");
    box.replaceChildren();
    if (S.mode === "loading") { box.append(el("p", { class: "lead", text: t("loading") })); return; }
    var d = U.tallies();
    var mineIdeas = (S.people[S.uid] && Array.isArray(S.people[S.uid].ideas)) ? S.people[S.uid].ideas : [];
    var items = S.ideas.filter(function (i) { return filter === "all" || U.catOf(i.cat) === filter; });
    items.sort(function (a, b) {
      if (sort === "votes") { var dv = (d.votes[b.id] || 0) - (d.votes[a.id] || 0); if (dv) return dv; }
      return (Number(b.ts) || 0) - (Number(a.ts) || 0);
    });
    if (!S.ideas.length) {
      box.append(el("div", { class: "empty" }, el("h3", { text: t("emptyIdeasH") }), el("p", { text: t("emptyIdeasP") })));
      return;
    }
    if (!items.length) { box.append(el("div", { class: "empty" }, el("p", { text: t("emptyFilter") }))); return; }
    var ol = el("ol", { class: "list" });
    items.forEach(function (i) {
      var n = d.votes[i.id] || 0, on = mineIdeas.indexOf(i.id) >= 0;
      var tl = el("div", { class: "tallyrow", "aria-label": t("supportCount")(n) });
      if (n > 0) tl.append(tallySVG(n));
      tl.append(el("span", { class: "num", text: String(n) }));
      var meta = el("div", { class: "meta" }, el("span", { class: "chip", text: t("cat")[U.catOf(i.cat)] }), el("span", { text: U.ago(i.ts) }));
      if (S.isAdmin) meta.append(el("button", { type: "button", class: "mod", text: t("del"), onclick: function () { U.act.deleteIdea(i.id); } }));
      ol.append(el("li", { class: "idea" },
        el("div", {}, el("h3", { text: U.str(i.title, 100) }), meta),
        el("div", { class: "vote" }, tl,
          el("button", {
            type: "button", class: "supbtn", "aria-pressed": String(on), disabled: !S.canWrite,
            text: on ? "✓ " + t("supported") : t("support"),
            onclick: function () { U.act.toggleSupport(i.id); }
          }))
      ));
    });
    box.append(ol);
  }

  U.onLang = function () {
    U.fillSelect($("#ideaCat"), U.CATS.map(function (c) { return [c, t("cat")[c]]; }));
    U.fillSelect($("#ideaSort"), [["votes", t("sortVotes")], ["new", t("sortNew")]]);
    $("#ideaSort").setAttribute("aria-label", t("sortLabel"));
  };
  U.render = function () { renderFilters(); renderIdeas(); };

  $("#ideaSort").addEventListener("change", function (e) { sort = e.target.value; renderIdeas(); });
  U.wireForm("#ideaForm", "#ideaMsg", function () {
    var title = $("#ideaTitle").value.trim();
    if (title.length < 3) return null;
    return { title: title, cat: $("#ideaCat").value };
  }, function (d) { return U.act.addIdea(d); });

  U.init("ideas");
  U.onLang();
  U.setWrite(["#ideaForm"]);
  U.render();
  U.start({ ideas: true, people: true }).then(function () { U.setWrite(["#ideaForm"]); U.paint(); });
})(window.UNIE);

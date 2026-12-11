/* Rating page: average, distribution and the viewer's own 1 to 5 star rating. */
(function (U) {
  "use strict";
  var t = U.t, el = U.el, S = U.S, $ = U.$;
  var STAR = "M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52 6.12 20.61l1.12-6.55L2.48 9.42l6.58-.96L12 2.5z";

  function starButton(i, mine, paint, btns) {
    var b = el("button", {
      type: "button", class: "star", "aria-label": t("starLabel")(i), "aria-pressed": String(mine === i), disabled: !S.canWrite,
      onclick: function () { U.act.setRating(i); },
      onmouseenter: function () { if (S.canWrite) paint(i); },
      onfocus: function () { if (S.canWrite) paint(i); },
      onmouseleave: function () { paint(mine); },
      onblur: function () { paint(mine); }
    });
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR + '"/></svg>';
    btns.push(b);
    return b;
  }

  U.render = function () {
    var d = U.tallies(), body = $("#rateBody"), mine = Number((S.people[S.uid] || {}).rating) || 0;
    body.replaceChildren();
    body.append(
      el("div", { class: "rate-head" },
        el("div", { class: "rate-avg", text: d.n ? U.fmt1(d.avg) : "–" }),
        el("div", { class: "rate-meta" }, el("span", { text: t("outOf") }), el("span", { text: t("ratingCount")(d.n) }))),
      el("p", { class: "label-sm", text: t("yourRating") })
    );
    var btns = [];
    function paint(k) { btns.forEach(function (b, i) { b.classList.toggle("on", i < k); }); }
    var row = el("div", { class: "stars", role: "group", "aria-label": t("yourRating") });
    for (var i = 1; i <= 5; i++) row.append(starButton(i, mine, paint, btns));
    paint(mine);
    body.append(row);
    if (mine && S.canWrite) body.append(el("button", { type: "button", class: "linkbtn", text: t("clearRating"), onclick: function () { U.act.setRating(null); } }));

    var list = el("ul", { class: "dist" });
    for (var r = 5; r >= 1; r--) {
      var c = d.dist[r - 1], pct = d.n ? Math.round(c / d.n * 100) : 0, fill = el("span");
      fill.style.width = pct + "%";
      list.append(el("li", {}, el("span", { text: r + " ★" }), el("span", { class: "bar" }, fill), el("span", { class: "n", text: String(c) })));
    }
    body.append(list);
  };

  U.init("rating");
  U.render();
  U.start({ people: true });
})(window.UNIE);

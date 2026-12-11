/* Feedback page: leave a message and read what others wrote. */
(function (U) {
  "use strict";
  var t = U.t, el = U.el, S = U.S, $ = U.$;

  function renderFeedback() {
    var box = $("#fbList");
    box.replaceChildren();
    if (S.mode === "loading") { box.append(el("p", { class: "lead", text: t("loading") })); return; }
    if (!S.feedback.length) { box.append(el("div", { class: "empty" }, el("p", { text: t("emptyFb") }))); return; }
    var list = el("div", { class: "list" });
    S.feedback.slice().sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); }).slice(0, 60).forEach(function (f) {
      var head = el("div", { class: "fb-head" },
        el("strong", { text: U.str(f.name, 40) || t("anon") }),
        el("span", { class: "chip", text: t("cat")[U.catOf(f.cat)] }),
        el("span", { text: U.ago(f.ts) }));
      if (S.isAdmin) head.append(el("button", { type: "button", class: "mod", text: t("del"), onclick: function () { U.act.deleteFeedback(f.id); } }));
      list.append(el("article", { class: "fb" }, head, el("p", { text: U.str(f.text, 500) })));
    });
    box.append(list);
  }

  function updateCount() { $("#fbCount").textContent = t("chars")($("#fbText").value.length); }

  U.onLang = function () {
    U.fillSelect($("#fbCat"), U.CATS.map(function (c) { return [c, t("cat")[c]]; }));
    updateCount();
  };
  U.render = renderFeedback;

  $("#fbText").addEventListener("input", updateCount);
  U.wireForm("#fbForm", "#fbMsg", function () {
    var text = $("#fbText").value.trim();
    if (text.length < 5) return null;
    return { name: $("#fbName").value.trim().slice(0, 40), cat: $("#fbCat").value, text: text };
  }, function (d) { return U.act.addFeedback(d); }, updateCount);

  U.init("feedback");
  U.onLang();
  U.setWrite(["#fbForm"]);
  U.render();
  U.start({ feedback: true }).then(function () { U.setWrite(["#fbForm"]); U.paint(); });
})(window.UNIE);

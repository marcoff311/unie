/* Join page: WhatsApp group button, application form, WhatsApp notification button, and the list of applications for editors. */
(function (U) {
  "use strict";
  var t = U.t, el = U.el, S = U.S, $ = U.$;

  U.render = function () {
    var mine = null;
    S.signups.forEach(function (x) { if (x.id === S.uid) mine = x; });
    $("#suForm").hidden = !!mine;
    var done = $("#suDone");
    done.hidden = !mine;
    done.replaceChildren();
    if (mine) done.append(
      el("h3", { text: t("suDoneH") }),
      el("p", { text: t("suDoneP") }),
      el("a", { class: "btn btnlink", href: U.waLink(mine), target: "_blank", rel: "noopener noreferrer", text: t("suNotify") }));

    var box = $("#suList");
    box.replaceChildren();
    if (!S.isAdmin) return;
    box.append(el("h3", { class: "sulist-h", text: t("suList") + " (" + S.signups.length + ")" }));
    var list = el("div", { class: "list" });
    S.signups.slice().sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); }).forEach(function (x) {
      list.append(el("article", { class: "fb" },
        el("div", { class: "fb-head" },
          el("strong", { text: U.str(x.name, 60) }),
          el("span", { class: "chip", text: U.str(x.cls, 60) }),
          el("span", { text: U.str(x.phone, 20) }),
          el("span", { text: U.ago(x.ts) })),
        x.why ? el("p", { text: U.str(x.why, 300) }) : null));
    });
    box.append(list);
  };

  U.wireForm("#suForm", "#suMsg", function () {
    var name = $("#suName").value.trim(), cls = $("#suClass").value.trim(), ph = $("#suPhone").value.trim();
    if (name.length < 3 || !cls || ph.replace(/\D/g, "").length < 6) return null;
    return { name: name, cls: cls, phone: ph, why: $("#suWhy").value.trim().slice(0, 300) };
  }, function (d) { return U.act.addSignup(d); });

  U.init("join");
  U.setWrite(["#suForm"]);
  U.render();
  U.start({ signups: true }).then(function () { U.setWrite(["#suForm"]); U.paint(); });
})(window.UNIE);

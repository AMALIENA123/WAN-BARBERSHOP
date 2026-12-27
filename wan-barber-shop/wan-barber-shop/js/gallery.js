/* GALLERY PAGE: filters and full-screen viewer */
(function () {
  "use strict";
  var $ = WAN.$, $$ = WAN.$$;
  var items = $$(".gallery > *"), mains = $$("[data-filter]"), subs = $$("[data-sub]"), subRow = $(".sub-filters");
  var cat = "all", sub = "all";

  function apply() {
    items.forEach(function (el) {
      var ok = (cat === "all" || el.dataset.cat === cat) && (cat !== "shop" || sub === "all" || el.dataset.kind === sub);
      el.hidden = !ok; el.classList.remove("enter");
      if (ok) { el.classList.add("seen"); void el.offsetWidth; el.classList.add("enter"); }
    });
    mains.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filter === cat); });
    subs.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sub === sub); });
    subRow.hidden = cat !== "shop";
  }
  mains.forEach(function (b) { b.addEventListener("click", function () { cat = b.dataset.filter; sub = "all"; apply(); }); });
  subs.forEach(function (b) { b.addEventListener("click", function () { sub = b.dataset.sub; apply(); }); });

  /* Links such as gallery.html#before-after open the right filter */
  function fromHash() {
    var map = { "#haircuts": "hair", "#before-after": "before", "#shop": "shop" };
    if (map[location.hash]) { cat = map[location.hash]; sub = "all"; apply(); $(".filters").scrollIntoView(); }
  }
  addEventListener("hashchange", fromHash); fromHash();

  /* Full-screen viewer */
  var box = $(".lightbox"), img = $("img", box), cap = $("p", box), list = [], at = 0;
  function show(i) {
    at = (i + list.length) % list.length;
    var t = $("img", list[at]);
    img.src = list[at].getAttribute("href"); img.alt = t.alt;
    cap.textContent = list[at].dataset.caption + " (" + (at + 1) + " of " + list.length + ")";
  }
  $(".gallery").addEventListener("click", function (e) {
    var a = e.target.closest("a[data-caption]"); if (!a) return;
    e.preventDefault();
    list = $$(".gallery > :not([hidden]) a[data-caption]");
    show(list.indexOf(a)); box.showModal();
  });
  $(".lb-prev").addEventListener("click", function () { show(at - 1); });
  $(".lb-next").addEventListener("click", function () { show(at + 1); });
  $(".lb-close").addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box || e.target === img) box.close(); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
})();

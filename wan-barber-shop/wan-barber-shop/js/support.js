/* SUPPORT PAGES: FAQ finder and review carousel */
(function () {
  "use strict";
  var $ = WAN.$, $$ = WAN.$$;

  var find = $("#faqFind");
  if (find) {
    var rows = $$(".faq details"), none = $(".faq-none");
    find.addEventListener("input", function () {
      var q = find.value.toLowerCase().trim(), n = 0;
      rows.forEach(function (d) { var ok = d.textContent.toLowerCase().indexOf(q) > -1; d.hidden = !ok; if (ok) n++; });
      none.hidden = n > 0;
    });
    function open() { var d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName === "DETAILS") d.open = true; }
    addEventListener("hashchange", open); open();
  }

  var stage = $(".review-stage");
  if (stage) {
    var cards = $$(".review", stage), at = 0;
    function show(i) { at = (i + cards.length) % cards.length; cards.forEach(function (c, n) { c.hidden = n !== at; }); $(".count", stage).textContent = (at + 1) + " of " + cards.length; }
    $("[data-review-prev]").addEventListener("click", function () { show(at - 1); });
    $("[data-review-next]").addEventListener("click", function () { show(at + 1); });
    show(0);
  }
})();

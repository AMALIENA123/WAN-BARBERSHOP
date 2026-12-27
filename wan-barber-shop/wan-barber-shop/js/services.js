/* SERVICES PAGE: pick services, see the total, carry them to the booking form */
(function () {
  "use strict";
  var $ = WAN.$, $$ = WAN.$$, picked = [];
  var bar = $(".basket"), deal = $(".deal", bar);
  function find(id) { return WAN_SERVICES.filter(function (s) { return s.id === id; })[0]; }

  function draw() {
    $$(".pick").forEach(function (b) {
      var on = picked.indexOf(b.dataset.id) > -1;
      b.setAttribute("aria-pressed", on);
      b.textContent = on ? "Added" : "Add to booking";
    });
    bar.hidden = !picked.length;
    document.body.classList.toggle("basket-open", !!picked.length);
    var items = picked.map(find);
    $(".names", bar).textContent = items.map(function (s) { return s.name; }).join(", ");
    $(".total", bar).textContent = "RM" + items.reduce(function (a, s) { return a + s.price; }, 0);
    $(".btn", bar).href = "booking-information.html?services=" + picked.join(",") + "#booking-form";
    deal.hidden = !(picked.indexOf("haircut") > -1 && picked.indexOf("shave") > -1);
  }
  $$(".pick").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = picked.indexOf(b.dataset.id), s = find(b.dataset.id);
      if (i > -1) { picked.splice(i, 1); WAN.toast(s.name + " removed"); }
      else { picked.push(s.id); WAN.toast(s.name + " added, RM" + s.price); }
      draw();
    });
  });
  deal.addEventListener("click", function () {
    picked = picked.filter(function (id) { return id !== "haircut" && id !== "shave" && id !== "combo"; });
    picked.push("combo"); draw(); WAN.toast("Changed to the Haircut & Shave Combo, RM16");
    $(".btn", bar).focus();
  });
  draw();

  /* Highlight the anchor link for the section in view */
  var links = $$(".anchor-bar a");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("current", a.hash === "#" + e.target.id); });
    });
  }, { rootMargin: "-35% 0px -60% 0px" });
  links.forEach(function (a) { io.observe($(a.hash)); });
})();

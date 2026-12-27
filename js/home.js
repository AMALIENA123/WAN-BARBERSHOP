/* HOME PAGE: hero slider, typed tagline, welcome pop-up */
(function () {
  "use strict";
  var $ = WAN.$, $$ = WAN.$$;
  var slides = $$(".slide"), dots = $$(".dot"), pauseBtn = $("[data-pause]"), now = 0, timer = null, paused = WAN.calm;

  function show(i) {
    now = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) { s.classList.toggle("active", n === now); });
    dots.forEach(function (d, n) { d.setAttribute("aria-current", n === now); });
  }
  function run() {
    clearInterval(timer);
    if (!paused) timer = setInterval(function () { show(now + 1); }, 7000);
    pauseBtn.setAttribute("aria-label", paused ? "Play slides" : "Pause slides");
    $(".i-pause", pauseBtn).toggleAttribute("hidden", paused);
    $(".i-play", pauseBtn).toggleAttribute("hidden", !paused);
  }
  $("[data-prev]").addEventListener("click", function () { show(now - 1); run(); });
  $("[data-next]").addEventListener("click", function () { show(now + 1); run(); });
  dots.forEach(function (d, n) { d.addEventListener("click", function () { show(n); run(); }); });
  pauseBtn.addEventListener("click", function () { paused = !paused; run(); });
  show(0); run();

  /* Typed tagline */
  var tag = $("[data-type]"), text = tag.textContent;
  if (!WAN.calm) {
    tag.textContent = ""; tag.classList.add("caret");
    var n = 0, t = setInterval(function () {
      tag.textContent = text.slice(0, ++n);
      if (n >= text.length) { clearInterval(t); setTimeout(function () { tag.classList.remove("caret"); }, 2500); }
    }, 75);
  }

  /* Welcome pop-up: once per browser session */
  var note = $(".notice"), seen;
  try { seen = sessionStorage.getItem("wan-notice"); } catch (e) {}
  function close() { note.hidden = true; try { sessionStorage.setItem("wan-notice", "1"); } catch (e) {} }
  if (!seen) setTimeout(function () { note.hidden = false; }, 5000);
  $(".close", note).addEventListener("click", close);
  $(".btn", note).addEventListener("click", close);
})();

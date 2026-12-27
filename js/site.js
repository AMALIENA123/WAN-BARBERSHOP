/* ==========================================================
   WAN BARBER SHOP: shared script (every page uses this file)
   Menu, search, music, pop-up messages, opening status,
   scroll animation, back to top, floating contact button
   ========================================================== */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PHONE = "60135003018";

  /* Browser storage can be blocked, so every use is guarded */
  function save(key, value) { try { localStorage.setItem("wan-" + key, value); } catch (e) {} }
  function load(key) { try { return localStorage.getItem("wan-" + key); } catch (e) { return null; } }

  /* ---------- Pop-up messages ---------- */
  function toast(text) {
    var box = $(".toasts");
    while (box.children.length > 1) box.firstChild.remove();
    var el = document.createElement("div");
    el.className = "toast";
    var p = document.createElement("p"); p.textContent = text;
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Close message"); b.textContent = "×";
    el.append(p, b); box.append(el);
    function out() { el.classList.add("out"); setTimeout(function () { el.remove(); }, 260); }
    b.addEventListener("click", out);
    setTimeout(out, 6000);
  }

  /* ---------- Send a form through WhatsApp ---------- */
  function whatsapp(lines, message) {
    var url = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(lines.filter(Boolean).join("\n"));
    var win = window.open(url, "_blank");
    if (win) { win.opener = null; toast(message); } else { location.href = url; }
  }
  window.WAN = { $: $, $$: $$, toast: toast, whatsapp: whatsapp, calm: calm };

  /* ---------- Opening status, always in Malaysia time ---------- */
  function shopTime() {
    var d = new Date(Date.now() + 8 * 3600000);
    return { date: d.toISOString().slice(0, 10), mins: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  window.WAN.shopTime = shopTime;
  function status() {
    var m = shopTime().mins;
    if (m >= 900 && m < 1080) return { open: true, text: "Afternoon session is on until 6:00 PM" };
    if (m >= 1200 && m < 1380) return { open: true, text: "Night session is on until 11:00 PM" };
    if (m < 900) return { open: false, text: "Next session starts at 3:00 PM today" };
    if (m < 1200) return { open: false, text: "Next session starts at 8:00 PM tonight" };
    return { open: false, text: "Next session starts at 3:00 PM tomorrow" };
  }
  function paintStatus() {
    var s = status();
    $$("[data-status]").forEach(function (el) { el.textContent = s.text; el.classList.toggle("is-closed", !s.open); });
  }
  paintStatus(); setInterval(paintStatus, 60000);
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Menu ---------- */
  var nav = $(".nav"), menuBtn = $(".menu-toggle");
  function closeSubs(except) {
    $$(".has-sub").forEach(function (li) {
      if (li !== except) { li.classList.remove("open"); $(".sub-toggle", li).setAttribute("aria-expanded", "false"); }
    });
  }
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) { setMenu(false); closeSubs(); } });
  $$(".sub-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.closest(".has-sub"), open = !li.classList.contains("open");
      closeSubs(li); li.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
    });
  });
  matchMedia("(min-width: 1121px)").addEventListener("change", function () { setMenu(false); closeSubs(); });

  /* ---------- Search ---------- */
  var dlg = $(".search-dialog"), input = $("#siteSearch"), results = $(".search-results");
  function openSearch() { setMenu(false); dlg.showModal(); input.value = ""; draw(); input.focus(); }
  function mark(el, text, words) {
    var low = text.toLowerCase(), i = -1, w = "";
    words.some(function (x) { i = low.indexOf(x); w = x; return i > -1; });
    if (i < 0) { el.textContent = text; return; }
    var m = document.createElement("mark"); m.textContent = text.substr(i, w.length);
    el.append(text.slice(0, i), m, text.slice(i + w.length));
  }
  function draw() {
    var words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var list = (window.WAN_SEARCH || []).map(function (r) {
      var t = r.t.toLowerCase(), all = t + " " + r.d.toLowerCase() + " " + (r.k || "").toLowerCase();
      if (!words.every(function (w) { return all.indexOf(w) > -1; })) return null;
      return { r: r, s: words.filter(function (w) { return t.indexOf(w) > -1; }).length };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
    results.textContent = "";
    var note = document.createElement("p"); note.className = "search-note";
    if (!words.length) { note.textContent = "Popular pages"; list = list.filter(function (x) { return x.r.p; }); }
    else if (!list.length) note.textContent = "Nothing found for “" + input.value.trim() + "”. Try “haircut”, “beard”, “price” or “location”.";
    else note.textContent = list.length + (list.length === 1 ? " result" : " results");
    results.append(note);
    list.slice(0, 12).forEach(function (x) {
      var a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("small");
      a.href = x.r.u; mark(b, x.r.t, words); mark(s, x.r.d, words); a.append(b, s); results.append(a);
    });
  }
  $$("[data-search]").forEach(function (b) { b.addEventListener("click", openSearch); });
  input.addEventListener("input", draw);
  $(".search-bar").addEventListener("submit", function (e) { e.preventDefault(); var a = $("a", results); if (a && input.value.trim()) a.click(); });
  $(".search-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("a")) dlg.close(); });

  /* ---------- Background music ----------
     Browsers block sound until the visitor touches the page, so the music
     starts at the first click or key press. The choice is remembered. */
  var audio = $("#bgMusic"), music = $(".music"), wants = load("music") !== "off";
  audio.volume = 0.35;
  function paintMusic() {
    var on = !audio.paused;
    music.setAttribute("aria-pressed", on);
    $("span:last-child", music).textContent = on ? "Music on" : "Music off";
  }
  function play() {
    return audio.play().then(unarm).catch(function () {});
  }
  function first(e) { if (!(e.target.closest && e.target.closest(".music, video"))) play(); }
  function unarm() { ["click", "keydown"].forEach(function (t) { document.removeEventListener(t, first); }); }
  ["play", "pause"].forEach(function (t) { audio.addEventListener(t, paintMusic); });
  music.addEventListener("click", function () {
    wants = audio.paused; save("music", wants ? "on" : "off"); unarm();
    if (wants) play(); else audio.pause();
  });
  if (wants) {
    var at = parseFloat(load("music-time")) || 0;
    if (at) audio.addEventListener("loadedmetadata", function () { audio.currentTime = at % audio.duration; }, { once: true });
    ["click", "keydown"].forEach(function (t) { document.addEventListener(t, first); });
    play();
  }
  addEventListener("pagehide", function () { if (audio.currentTime) save("music-time", audio.currentTime); });
  /* The promo video has its own sound: pause the music while it is audible */
  $$("video").forEach(function (v) {
    var held = false;
    function check() {
      var loud = !v.paused && !v.muted && v.volume > 0;
      if (loud && !audio.paused) { held = true; audio.pause(); }
      else if (!loud && held) { held = false; play(); }
    }
    ["play", "pause", "volumechange", "ended"].forEach(function (t) { v.addEventListener(t, check); });
  });

  /* ---------- Floating contact button ---------- */
  var cBtn = $(".contact-btn"), cMenu = $(".contact-menu");
  function setContact(open) { cMenu.hidden = !open; cBtn.setAttribute("aria-expanded", open); }
  cBtn.addEventListener("click", function () { setContact(cMenu.hidden); });

  /* ---------- Click outside and Escape ---------- */
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".float")) setContact(false);
    if (!e.target.closest(".has-sub")) closeSubs();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!cMenu.hidden) { setContact(false); cBtn.focus(); }
      closeSubs(); if (nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
    }
    if (e.key === "/" && !dlg.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });

  /* ---------- Scroll: barber pole and back to top ---------- */
  var pole = $(".pole i"), top = $(".to-top"), busy = false;
  function onScroll() {
    busy = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    pole.style.setProperty("--p", (max > 0 ? scrollY / max * 100 : 0) + "%");
    pole.style.setProperty("--x", (calm ? 0 : scrollY * 0.25) + "px");
    top.classList.toggle("show", scrollY > 500);
  }
  addEventListener("scroll", function () { if (!busy) { busy = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  top.addEventListener("click", function () { scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });

  /* ---------- Scroll and text animation ---------- */
  $$(".words").forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.textContent = "";
    words.forEach(function (w, i) {
      var o = document.createElement("span"), n = document.createElement("span");
      o.className = "w"; n.textContent = w; n.style.setProperty("--i", i); o.append(n); h.append(o, " ");
    });
  });
  var watch = $$(".reveal, .words");
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    watch.forEach(function (el) { io.observe(el); });
  } else watch.forEach(function (el) { el.classList.add("seen"); });
})();

/* FORMS: booking, enquiry and feedback. Each one opens WhatsApp with the message ready to send */
(function () {
  "use strict";
  var $ = WAN.$, $$ = WAN.$$;
  var SENT = "WhatsApp is open with your message. Press Send there to finish.";

  /* Booking */
  var book = $("#bookingForm");
  if (book) {
    var options = $(".options", book), date = $("#bookingDate"), session = $("#bookingSession"), out = $("output", book);
    WAN_SERVICES.concat({ id: "other", name: "Other services or enquiry" }).forEach(function (s) {
      var l = document.createElement("label"), i = document.createElement("input"), b = document.createElement("b");
      i.type = "checkbox"; i.name = "service"; i.value = s.id;
      l.append(i, s.name); if (s.price) { b.textContent = "RM" + s.price; l.append(b); }
      options.append(l);
    });
    var boxes = $$("input", options);
    var wanted = (new URLSearchParams(location.search).get("services") || "").split(",");
    boxes.forEach(function (b) { b.checked = wanted.indexOf(b.value) > -1; });
    function chosen() {
      return boxes.filter(function (b) { return b.checked; }).map(function (b) {
        return WAN_SERVICES.filter(function (s) { return s.id === b.value; })[0] || { name: "Other services or enquiry", price: 0 };
      });
    }
    function total() { return chosen().reduce(function (a, s) { return a + s.price; }, 0); }
    function check() {
      out.textContent = "RM" + total();
      boxes[0].setCustomValidity(chosen().length ? "" : "Choose at least one service.");
      /* a session that has already ended today cannot be chosen */
      var now = WAN.shopTime(), ends = { afternoon: 1080, night: 1380 }[session.value];
      session.setCustomValidity(ends && date.value === now.date && now.mins >= ends ? "This session has ended today. Choose another session or date." : "");
    }
    date.min = WAN.shopTime().date;
    book.addEventListener("input", check); check();
    if (chosen().length) WAN.toast("Your services are filled in. Add your details to finish.");
    book.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = book.elements, d = date.value.split("-").reverse().join("/");
      WAN.whatsapp([
        "Hi WAN BARBER SHOP, I would like to request an appointment.",
        "", "Name: " + f.name.value.trim(), "Phone: " + f.phone.value.trim(), "Date: " + d,
        "Session: " + session.selectedOptions[0].text,
        "Services: " + chosen().map(function (s) { return s.name + (s.price ? " (RM" + s.price + ")" : ""); }).join(", "),
        total() ? "Estimated total: RM" + total() : "",
        f.notes.value.trim() ? "Notes: " + f.notes.value.trim() : ""
      ], SENT + " The shop will reply to confirm.");
    });
  }

  /* Enquiry (home page) */
  var ask = $("#contactForm");
  if (ask) ask.addEventListener("submit", function (e) {
    e.preventDefault(); var f = ask.elements;
    WAN.whatsapp(["Hi WAN BARBER SHOP, I have an enquiry.", "Name: " + f.fullName.value.trim(), "Email: " + f.email.value.trim(), "Message: " + f.message.value.trim()], SENT);
  });

  /* Feedback (reviews page) */
  var fb = $("#feedbackForm");
  if (fb) fb.addEventListener("submit", function (e) {
    e.preventDefault(); var f = fb.elements;
    WAN.whatsapp(["Hi WAN BARBER SHOP, here is my feedback.", "Name: " + f.feedbackName.value.trim(), "Rating: " + f.rating.value + " out of 5", "Feedback: " + f.feedbackMessage.value.trim()], SENT);
  });
})();

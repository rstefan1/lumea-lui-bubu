/* =====================================================================
   assets/js/scroll-hint.js – the "Vezi tot satul ↓" button at the bottom of the screen.
   It tells children, parents and grandparents that there are more buildings below:
     - shown only when a building is hidden below the screen (less than half of its drawing is seen)
       and the page is at the top; a building that is half seen already tells that there is more;
     - a tap scrolls to that building;
     - it goes away as soon as the page is scrolled (and comes back at the top).
   ===================================================================== */
(function () {
  "use strict";

  var hint = document.getElementById("scroll-hint");
  if (!hint) { return; }
  var places = Array.prototype.slice.call(document.querySelectorAll(".place"));
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the first building whose drawing is more than half below the screen
  function firstHidden() {
    var h = window.innerHeight;
    for (var i = 0; i < places.length; i++) {
      var b = places[i].querySelector(".place__svg").getBoundingClientRect();
      if (b.top + b.height / 2 > h) { return places[i]; }
    }
    return null;
  }

  // small screens: the button would cover the name or the "Intră" of a game (which, cut by the edge, shows there is more)
  function inTheWay() {
    var h = window.innerHeight;
    return places.some(function (place) {
      var b = place.querySelector(".place__info").getBoundingClientRect();
      return b.top < h && b.bottom > h - 72;
    });
  }

  function update() {
    var hidden = !inTheWay() && firstHidden();
    hint.hidden = !hidden && window.scrollY < 40;
    hint.classList.toggle("is-gone", !hidden || window.scrollY > 40);
  }

  hint.addEventListener("click", function () {
    var target = firstHidden();
    if (!target) { return; }
    var top = target.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
  });

  var waiting = false;
  function later() {
    if (waiting) { return; }
    waiting = true;
    window.requestAnimationFrame(function () { waiting = false; update(); });
  }
  window.addEventListener("scroll", later, { passive: true });
  window.addEventListener("resize", later);
  window.addEventListener("load", update);   // after the fonts and the pictures, the sizes are final
  update();
})();

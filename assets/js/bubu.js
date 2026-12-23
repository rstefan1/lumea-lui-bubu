/* =====================================================================
   assets/js/bubu.js – Bubu on the entrance sign: a tap (or a click, or Enter) makes him hop
   and say something else in his bubble. The sentences are in data/bubu.js.
   Nothing runs until somebody taps him.
   ===================================================================== */
(function () {
  "use strict";

  var bubu = document.getElementById("bubu"), bubble = document.getElementById("bubble");
  var says = window.BUBU_SAYS;
  if (!bubu || !bubble || !says) { return; }

  var mode = (document.documentElement.className.match(/(?:^|\s)mode-([a-z0-9-]+)/) || [])[1];
  var lines = (says[mode] || []).concat(says.always || []);
  var next = 0;

  // starts a short CSS animation again, also when it is still running
  function play(el, name) {
    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);
  }

  bubu.addEventListener("click", function () {
    if (!lines.length) { return; }
    bubble.textContent = lines[next];     // "\n" is a new line (white-space: pre, assets/css/village.css)
    next = (next + 1) % lines.length;
    play(bubu, "is-hopping");
    play(bubble, "is-talking");
  });
})();

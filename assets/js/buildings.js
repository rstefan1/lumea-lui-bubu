/* =====================================================================
   assets/js/buildings.js – draws the BUILDINGS of the village from data/places.js.

   Every building is one card in the street:
     .place__scene   the drawing (SVG, 320 x 240, the ground is at the bottom) and the smoke over its chimney
     .place__info    the name of the game, one line about it and the "Intră" button,
                     on a notice board with two posts (.place__posts) and a ribbon ("Nou!")
   With an url the whole card is a link (<a>); without one it is a <div> with "În curând".

   The drawings use these classes, so the color of the building (.place--<color>) and later
   the special modes can change them: b-main / b-dark / b-light (the color of the building),
   b-shingle, b-wall, b-glass, b-post ... (see assets/css/buildings.css).
   They also carry the seasonal shapes of assets/js/season-shapes.js (snow on the roofs and the trees,
   lights along the roofs, ornaments on the fir trees, a red and white bow on the board): hidden, until a mode of the page shows them.
   All the texts of the drawings (GARA, the numbers of the windows) are SVG text: they grow with the drawing.
   ===================================================================== */
(function () {
  "use strict";

  var holder = document.getElementById("village");
  if (!holder) { return; }

  var S = window.SEASON_SHAPES;   // snow, lights and ornaments, hidden until a mode shows them (assets/js/season-shapes.js)
  var COLORS = ["red", "blue", "green", "yellow", "orange", "pink", "teal", "purple"];

  function esc(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // the word on the board of a building (SVG text, centered at x, y)
  function boardText(x, y, size, text, cls) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" class="b-board-text ' + (cls || "") + '" text-anchor="middle" dominant-baseline="central">' + esc(text) + "</text>";
  }

  // a fir tree standing at (x, base), h high
  function pine(x, base, h) {
    var w = h * 0.55;
    return '<rect x="' + (x - 3) + '" y="' + (base - h * 0.18) + '" width="6" height="' + (h * 0.18) + '" class="b-trunk"/>' +
      '<path d="M' + (x - w / 2) + " " + (base - h * 0.15) + " L" + x + " " + (base - h * 0.62) + " L" + (x + w / 2) + " " + (base - h * 0.15) + ' Z" class="b-pine"/>' + S.peak(x, base - h * 0.62, w / 2, h * 0.47, 0.45) +
      '<path d="M' + (x - w * 0.4) + " " + (base - h * 0.45) + " L" + x + " " + (base - h * 0.85) + " L" + (x + w * 0.4) + " " + (base - h * 0.45) + ' Z" class="b-pine"/>' + S.peak(x, base - h * 0.85, w * 0.4, h * 0.4, 0.45) +
      '<path d="M' + (x - w * 0.27) + " " + (base - h * 0.7) + " L" + x + " " + (base - h) + " L" + (x + w * 0.27) + " " + (base - h * 0.7) + ' Z" class="b-pine-light"/>' + S.peak(x, base - h, w * 0.27, h * 0.3, 0.55) +
      S.ornaments(x, base, h, w);
  }

  // a round bush at (x, base)
  function bush(x, base, r) {
    return '<circle cx="' + (x - r * 0.6) + '" cy="' + (base - r * 0.6) + '" r="' + (r * 0.7) + '" class="b-bush"/>' +
      '<circle cx="' + (x + r * 0.6) + '" cy="' + (base - r * 0.6) + '" r="' + (r * 0.7) + '" class="b-bush"/>' +
      '<circle cx="' + x + '" cy="' + (base - r * 0.9) + '" r="' + r + '" class="b-bush-light"/>' +
      S.dome(x - r * 0.6, base - r * 0.6, r * 0.7) + S.dome(x + r * 0.6, base - r * 0.6, r * 0.7) + S.dome(x, base - r * 0.9, r);
  }

  // a haystack standing at (x, base), h high, with the pole sticking out at the top
  function haystack(x, base, h) {
    var w = h * 0.78;
    return '<path d="M' + x + ' ' + (base - h - 8) + ' V' + (base - h + 4) + '" class="b-hay-pole"/>' +
      '<path d="M' + (x - w / 2) + ' ' + base + ' Q' + (x - w * 0.52) + ' ' + (base - h * 0.62) + ' ' + x + ' ' + (base - h) +
      ' Q' + (x + w * 0.52) + ' ' + (base - h * 0.62) + ' ' + (x + w / 2) + ' ' + base + ' Z" class="b-hay"/>' +
      '<path d="M' + (x - w * 0.36) + ' ' + (base - h * 0.32) + ' Q' + x + ' ' + (base - h * 0.4) + ' ' + (x + w * 0.36) + ' ' + (base - h * 0.32) +
      ' M' + (x - w * 0.24) + ' ' + (base - h * 0.62) + ' Q' + x + ' ' + (base - h * 0.69) + ' ' + (x + w * 0.24) + ' ' + (base - h * 0.62) + '" class="b-hay-line"/>' +
      S.line([[x - w * 0.33, base - h * 0.66], [x - w * 0.19, base - h * 0.84], [x, base - h], [x + w * 0.19, base - h * 0.84], [x + w * 0.33, base - h * 0.66]], Math.max(3, h * 0.09));
  }

  // a leafy tree at (x, base)
  function tree(x, base, h) {
    return '<rect x="' + (x - 4) + '" y="' + (base - h * 0.4) + '" width="8" height="' + (h * 0.4) + '" class="b-trunk"/>' +
      '<circle cx="' + (x - h * 0.16) + '" cy="' + (base - h * 0.55) + '" r="' + (h * 0.22) + '" class="b-bush"/>' +
      '<circle cx="' + (x + h * 0.17) + '" cy="' + (base - h * 0.58) + '" r="' + (h * 0.21) + '" class="b-bush"/>' +
      '<circle cx="' + x + '" cy="' + (base - h * 0.78) + '" r="' + (h * 0.24) + '" class="b-bush-light"/>' +
      S.dome(x - h * 0.16, base - h * 0.55, h * 0.22) + S.dome(x + h * 0.17, base - h * 0.58, h * 0.21) + S.dome(x, base - h * 0.78, h * 0.24);
  }

  /* ---------- What the houses of Bucovina have: shingle roofs, carved posts, painted patterns ---------- */

  // the outline of a high roof with the eaves turned a little outwards, from the left eave to the right one:
  // eaves at (l, eave) and (r, eave), ridge from tl to tr at the height "top" (tl = tr: a pointed roof)
  function roofLine(l, r, eave, tl, tr, top, steps) {
    var left = [], right = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
      var y = a * eave + b * (eave - (eave - top) * 0.3) + c * top;
      left.push([a * l + b * (l + (tl - l) * 0.62) + c * tl, y]);
      right.unshift([a * r + b * (r + (tr - r) * 0.62) + c * tr, y]);
    }
    return left.concat(tl === tr ? right.slice(1) : right);
  }
  function points(list) { return list.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L"); }

  // the roof itself, covered with rows of wooden shingles; snow: how thick the snow of the winter months is (0: none)
  function shingles(l, r, eave, tl, tr, top, snow) {
    var rows = Math.max(3, Math.round((eave - top) / 9)), line = roofLine(l, r, eave, tl, tr, top, rows), d = "";
    for (var i = 1; i < rows; i++) {
      var a = line[i], b = line[line.length - 1 - i];
      d += "M" + (a[0] + (i % 2) * 3).toFixed(1) + " " + a[1].toFixed(1) + " H" + b[0].toFixed(1);
    }
    return '<path d="M' + points(line) + ' Z" class="b-shingle"/><path d="' + d + '" class="b-shingle-rows"/>' +
      '<path d="M' + l + " " + eave + " H" + r + '" class="b-eave"/>' + (snow ? S.line(roofLine(l, r, eave, tl, tr, top, 2), snow) : "");
  }

  // a carved wooden post of a porch at x, with two brackets under the eaves
  function post(x, top, bottom) {
    var m = (top + bottom) / 2;
    return '<path d="M' + (x - 9) + " " + top + " H" + (x + 9) + " Q" + (x + 3) + " " + (top + 2) + " " + (x + 2.5) + " " + (top + 10) +
      " V" + (m - 6) + " L" + (x + 5) + " " + m + " L" + (x + 2.5) + " " + (m + 6) + " V" + (bottom - 4) + " H" + (x + 4) + " V" + bottom +
      " H" + (x - 4) + " V" + (bottom - 4) + " H" + (x - 2.5) + " V" + (m + 6) + " L" + (x - 5) + " " + m + " L" + (x - 2.5) + " " + (m - 6) +
      " V" + (top + 10) + " Q" + (x - 3) + " " + (top + 2) + " " + (x - 9) + " " + top + ' Z" class="b-post"/>';
  }

  // the low fence of a porch: boards with a cut-out rhombus between them
  function railing(x0, x1, top, bottom) {
    var holes = "", n = Math.round((x1 - x0) / 11), w = (x1 - x0) / n, m = (top + bottom) / 2 + 1;
    for (var i = 0; i < n; i++) {
      var x = x0 + (i + 0.5) * w;
      holes += "M" + (x - 2.6).toFixed(1) + " " + m + " l2.6 -4.5 l2.6 4.5 l-2.6 4.5 Z";
    }
    return '<rect x="' + x0 + '" y="' + top + '" width="' + (x1 - x0) + '" height="' + (bottom - top) + '" class="b-railing"/><path d="' + holes + '" class="b-dark"/>' +
      '<rect x="' + (x0 - 1) + '" y="' + (top - 2) + '" width="' + (x1 - x0 + 2) + '" height="4" class="b-post"/>' + S.line([[x0, top - 2], [x1, top - 2]], 2.5);
  }

  // a painted band, as on the houses of Ciocanesti: a row of rhombs in the color of the building and black ones between them;
  // from (x, y), long "length", 8 wide, to the right or (down = true) downwards
  function pattern(x, y, length, down) {
    var n = Math.max(1, Math.round(length / 10)), step = length / n, main = "", dark = "";
    function rhomb(at, big, small) {
      return down ? "M" + (x + 4) + " " + (y + at - big).toFixed(1) + " l" + small + " " + big + " l-" + small + " " + big + " l-" + small + " -" + big + " Z"
        : "M" + (x + at - big).toFixed(1) + " " + (y + 4) + " l" + big + " -" + small + " l" + big + " " + small + " l-" + big + " " + small + " Z";
    }
    for (var i = 0; i < n; i++) {
      main += rhomb((i + 0.5) * step, step * 0.42, 3.6);
      if (i) { dark += rhomb(i * step, 1.7, 1.7); }
    }
    return '<path d="' + main + '" class="b-main"/><path d="' + dark + '" class="b-ink"/>';
  }

  // a small window (x, y, w, h) with a painted frame and a pointed crown over it
  function paintedWindow(x, y, w, h, glass) {
    var m = x + w / 2;
    return '<path d="M' + (x - 5) + " " + (y - 3) + " H" + (m - 7) + " L" + m + " " + (y - 9) + " L" + (m + 7) + " " + (y - 3) + " H" + (x + w + 5) + " V" + (y + h + 5) + " H" + (x - 5) + ' Z" class="b-main"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="' + glass + '"/>' +
      '<path d="M' + m + " " + y + " V" + (y + h) + " M" + x + " " + (y + h * 0.42) + " H" + (x + w) + '" class="b-window-bars-light"/>' +
      S.line([[x - 5, y + h + 3], [x + w + 5, y + h + 3]], 2.5);
  }

  // the wooden point on the top of a roof
  function finial(x, y) { return '<path d="M' + x + " " + (y + 3) + " V" + (y - 7) + '" class="b-finial"/><circle cx="' + x + '" cy="' + (y - 3) + '" r="2.4" class="b-post"/>'; }

  // a foundation of river stones
  function stones(x0, x1, base) {
    var out = "", n = Math.round((x1 - x0) / 11), w = (x1 - x0) / n;
    for (var i = 0; i < n; i++) { out += '<ellipse cx="' + (x0 + (i + 0.5) * w).toFixed(1) + '" cy="' + (base - 4) + '" rx="' + (w * 0.52).toFixed(1) + '" ry="' + (i % 2 ? 4.4 : 5) + '" class="b-stone"/>'; }
    return out;
  }

  /* ---------- The railway station, with a train in front of it ----------
     A high shingle roof, a pointed clock tower and a porch with carved posts. */
  function station(p) {
    var sleepers = "";
    for (var x = 4; x < 320; x += 20) { sleepers += '<rect x="' + x + '" y="235" width="11" height="5" class="b-sleeper"/>'; }
    return haystack(300, 210, 40) +
      // platform
      '<rect x="0" y="208" width="320" height="24" class="b-platform"/>' +
      '<rect x="0" y="208" width="320" height="3" class="b-platform-edge"/>' +
      // the station: walls with painted bands, the shingle roof, the tower with the clock
      '<rect x="42" y="126" width="236" height="84" class="b-wall"/>' +
      '<rect x="42" y="200" width="236" height="10" class="b-wall-base"/>' +
      pattern(46, 135, 48) + pattern(226, 135, 48) +
      paintedWindow(200, 160, 20, 24, "b-glass") + paintedWindow(245, 160, 20, 24, "b-glass") + paintedWindow(66, 160, 20, 24, "b-glass") +
      '<path d="M142 210 V172 A18 18 0 0 1 178 172 V210 Z" class="b-main"/>' +
      '<path d="M146 210 V172 A14 14 0 0 1 174 172 V210 Z" class="b-door-wood"/><path d="M160 158 V210" class="b-door-line"/>' +
      shingles(22, 298, 130, 84, 236, 72, 6) + S.lights(roofLine(26, 294, 129, 84, 236, 72, 2)) +
      '<rect x="135" y="58" width="50" height="70" class="b-wall"/>' + pattern(138, 113, 44) +
      '<circle cx="160" cy="92" r="14" class="b-clock"/>' +
      '<path d="M160 92 V82 M160 92 L167 96" class="b-clock-hands"/>' +
      '<path d="M135 128 V62 M185 128 V62" class="b-frame-line"/>' +
      finial(160, 12) + shingles(122, 198, 66, 160, 160, 12, 5) +
      // the board with the name
      '<rect x="98" y="130" width="124" height="22" rx="4" class="b-board-dark"/>' +
      boardText(160, 142, 15, p.sign || "GARA", "b-board-text--light") + S.line([[98, 130], [222, 130]], 3) + S.bow(104, 133, 0.8) +
      // the porch
      post(48, 132, 208) + post(134, 152, 208) + post(186, 152, 208) + post(235, 132, 208) + post(274, 132, 208) +
      railing(190, 272, 191, 208) +
      // track
      '<rect x="0" y="232" width="320" height="4" class="b-rail"/>' + sleepers +
      // the locomotive (front to the right): chimney, boiler, cab, wheels (its steam: SMOKE)
      '<path d="M100 186 L102 168 L96 163 L118 163 L112 168 L114 186 Z" class="b-ink"/>' +
      '<path d="M74 186 Q83 172 92 186 Z" class="b-gold"/>' +
      '<rect x="52" y="184" width="72" height="30" rx="8" class="b-main"/>' +
      '<rect x="70" y="184" width="4" height="30" class="b-gold"/><rect x="96" y="184" width="4" height="30" class="b-gold"/>' +
      '<rect x="118" y="180" width="13" height="34" rx="4" class="b-ink"/>' +
      '<circle cx="132" cy="176" r="4.5" class="b-lamp"/>' +
      '<rect x="16" y="166" width="40" height="48" rx="4" class="b-main"/>' +
      '<rect x="10" y="160" width="52" height="9" rx="4" class="b-dark"/>' +
      '<rect x="24" y="176" width="24" height="18" rx="3" class="b-glass-light"/>' +
      S.line([[12, 160], [60, 160]], 4) + S.line([[54, 184], [70, 184]], 3) + S.line([[100, 184], [118, 184]], 3) +
      '<rect x="12" y="211" width="124" height="7" rx="3" class="b-ink"/>' +
      '<path d="M131 211 L146 232 L131 232 Z" class="b-dark"/>' +
      [30, 56, 82].map(function (cx) {
        return '<circle cx="' + cx + '" cy="222" r="10" class="b-ink"/><circle cx="' + cx + '" cy="222" r="6" class="b-dark"/><circle cx="' + cx + '" cy="222" r="2.5" class="b-gold"/>';
      }).join("") +
      '<circle cx="112" cy="225" r="7" class="b-ink"/><circle cx="112" cy="225" r="2.5" class="b-gold"/>';
  }

  /* ---------- The Advent house: 24 numbered windows (in the mixed order of an Advent calendar) ---------- */
  var ADVENT_ORDER = [13, 4, 21, 8, 17, 1, 10, 24, 6, 15, 2, 19, 22, 11, 5, 18, 9, 14, 3, 20, 16, 7, 23, 12];
  function advent(p) {
    var windows = "";
    ADVENT_ORDER.forEach(function (n, i) {
      var x = 81 + (i % 6) * 27, y = 76 + Math.floor(i / 6) * 27;
      windows += '<rect x="' + x + '" y="' + y + '" width="23" height="22" rx="3" class="b-window-warm" data-day="' + n + '"/>' +
        '<text x="' + (x + 11.5) + '" y="' + (y + 11.5) + '" font-size="11" class="b-number" text-anchor="middle" dominant-baseline="central">' + n + "</text>";
    });
    return haystack(36, 232, 52) + bush(282, 232, 14) +
      '<rect x="68" y="64" width="184" height="168" class="b-main"/>' +
      '<rect x="68" y="64" width="12" height="168" class="b-dark" opacity=".35"/>' +
      '<rect x="202" y="20" width="18" height="34" class="b-chimney"/><rect x="198" y="16" width="26" height="7" class="b-chimney"/>' + S.line([[198, 16], [224, 16]], 4) +
      '<path d="M56 70 L160 12 L264 70 Z" class="b-dark"/>' +
      '<rect x="56" y="66" width="208" height="6" class="b-roof-edge"/>' +
      S.line([[56, 70], [160, 12], [264, 70]], 8) + S.lights([[60, 70], [160, 16], [260, 70]]) +
      '<circle cx="160" cy="46" r="12" class="b-window-warm"/>' +
      '<path d="M160 38 l2.4 5 l5.4 .6 l-4 3.7 l1.1 5.3 l-4.9 -2.7 l-4.9 2.7 l1.1 -5.3 l-4 -3.7 l5.4 -.6 Z" class="b-gold"/>' +
      windows +
      '<rect x="106" y="185" width="108" height="17" rx="4" class="b-board"/>' +
      boardText(160, 193.5, 11, p.sign || "CALENDAR") + S.line([[106, 185], [214, 185]], 3) + S.bow(110, 187, 0.7) +
      '<path d="M146 232 V214 A14 14 0 0 1 174 214 V232 Z" class="b-door"/>' +
      '<circle cx="168" cy="222" r="1.8" class="b-gold"/>';
  }

  /* ---------- The mountain cabin, with fir trees, a trail sign and Bubu's backpack ---------- */
  function cabin(p) {
    var logs = "";
    for (var y = 146; y < 226; y += 10) { logs += '<path d="M86 ' + y + ' H234" class="b-log-line"/>'; }
    return '<path d="M48 160 L168 34 L288 160 Z" class="b-mountain"/>' +
      '<path d="M168 34 L194 62 L181 58 L168 68 L156 58 L142 62 Z" class="b-snowcap"/>' +
      '<path d="M206 160 L262 86 L320 160 Z" class="b-mountain-far"/>' +
      pine(26, 232, 96) + pine(58, 232, 66) + pine(296, 232, 84) +
      // smoke from the chimney (stands still)
      '<circle cx="207" cy="76" r="6" class="b-steam"/><circle cx="215" cy="63" r="8" class="b-steam"/><circle cx="228" cy="50" r="10" class="b-steam"/>' +
      '<rect x="200" y="84" width="14" height="36" class="b-chimney"/>' + S.line([[200, 84], [214, 84]], 3) +
      // log walls, roof, gable with a round window
      '<rect x="86" y="138" width="148" height="94" class="b-logs"/>' + logs +
      '<path d="M104 140 L160 94 L216 140 Z" class="b-gable"/>' +
      '<circle cx="160" cy="120" r="10" class="b-window-warm b-frame-wood"/>' +
      '<path d="M68 144 L160 70 L252 144 L240 146 L160 82 L80 146 Z" class="b-roof-wood"/>' +
      S.line([[68, 144], [160, 70], [252, 144]], 8) + S.lights([[80, 146], [160, 82], [240, 146]], 12) +
      '<rect x="118" y="146" width="84" height="17" rx="4" class="b-board"/>' +
      boardText(160, 154.5, 11.5, p.sign || "CABANA") + S.line([[118, 146], [202, 146]], 3) + S.bow(122, 148, 0.7) +
      // windows with shutters, door
      '<rect x="98" y="174" width="30" height="26" class="b-window-warm"/><path d="M113 174 V200 M98 187 H128" class="b-window-bars"/>' +
      '<rect x="90" y="172" width="8" height="30" class="b-main"/><rect x="128" y="172" width="8" height="30" class="b-main"/>' +
      '<rect x="192" y="174" width="30" height="26" class="b-window-warm"/><path d="M207 174 V200 M192 187 H222" class="b-window-bars"/>' +
      '<rect x="184" y="172" width="8" height="30" class="b-main"/><rect x="222" y="172" width="8" height="30" class="b-main"/>' +
      '<rect x="146" y="180" width="28" height="52" rx="3" class="b-door-wood"/><circle cx="168" cy="208" r="2" class="b-gold"/>' +
      // the backpack leaning by the door
      '<rect x="178" y="210" width="16" height="22" rx="5" class="b-main"/><rect x="181" y="218" width="10" height="8" rx="2" class="b-dark"/>' +
      '<path d="M182 210 Q186 202 190 210" class="b-strap"/>' +
      // the trail sign: white board with a red stripe (a marked mountain trail)
      '<rect x="266" y="170" width="6" height="62" class="b-trunk"/>' +
      '<path d="M246 172 H290 L298 181 L290 190 H246 Z" class="b-trail"/>' +
      '<rect x="252" y="178" width="34" height="6" class="b-trail-mark"/>' + S.line([[246, 172], [290, 172]], 3);
  }

  /* ---------- The post office, with a mailbox in front ---------- */
  function postOffice(p) {
    return haystack(298, 232, 44) +
      '<rect x="52" y="104" width="216" height="128" class="b-wall-post"/>' +
      '<path d="M40 108 L70 72 L250 72 L280 108 Z" class="b-dark"/>' + S.line([[40, 108], [70, 72], [250, 72], [280, 108]], 7) +
      '<path d="M118 74 L160 40 L202 74 Z" class="b-dark"/>' + S.line([[118, 74], [160, 40], [202, 74]], 6) +
      '<circle cx="160" cy="62" r="12" class="b-paper"/>' +
      '<rect x="151" y="56" width="18" height="12" rx="1.5" class="b-main"/><path d="M151 57 L160 63.5 L169 57" class="b-envelope-flap"/>' +
      '<rect x="44" y="104" width="232" height="7" class="b-cornice"/>' + S.lights([[46, 110], [274, 110]]) +
      '<rect x="102" y="118" width="116" height="22" rx="4" class="b-board"/>' +
      boardText(160, 129.5, 15, p.sign || "POȘTA") + S.line([[102, 118], [218, 118]], 3) + S.bow(106, 121, 0.8) +
      '<rect x="72" y="150" width="36" height="44" rx="3" class="b-glass"/><path d="M90 150 V194 M72 170 H108" class="b-window-bars-light"/>' +
      '<rect x="212" y="150" width="36" height="44" rx="3" class="b-glass"/><path d="M230 150 V194 M212 170 H248" class="b-window-bars-light"/>' +
      '<rect x="138" y="150" width="44" height="70" rx="3" class="b-main"/><path d="M160 152 V218" class="b-door-line"/>' +
      '<circle cx="155" cy="188" r="2" class="b-gold"/><circle cx="165" cy="188" r="2" class="b-gold"/>' +
      '<rect x="130" y="220" width="60" height="6" class="b-step"/><rect x="124" y="226" width="72" height="6" class="b-step"/>' +
      // the mailbox on its post (Bubu's letters go here)
      '<rect x="30" y="196" width="7" height="36" class="b-post-pole"/>' +
      '<rect x="14" y="158" width="38" height="44" rx="9" class="b-mailbox"/>' + S.line([[16, 162], [22, 158], [44, 158], [50, 162]], 4) +
      '<rect x="21" y="170" width="24" height="4" rx="2" class="b-ink"/>' +
      '<rect x="24" y="182" width="18" height="12" rx="1.5" class="b-paper"/><path d="M24 183 L33 189 L42 183" class="b-envelope-flap-dark"/>';
  }

  /* ---------- A simple house for any other game: an emoji in the round window, a word on the board ---------- */
  function house(p) {
    return bush(46, 232, 15) + bush(282, 232, 13) +
      '<rect x="84" y="132" width="152" height="100" class="b-light"/>' +
      '<path d="M68 138 L160 60 L252 138 Z" class="b-dark"/>' +
      '<rect x="68" y="134" width="184" height="6" class="b-roof-edge"/>' +
      S.line([[68, 138], [160, 60], [252, 138]], 8) + S.lights([[72, 139], [248, 139]]) +
      '<circle cx="160" cy="108" r="17" class="b-paper"/>' +
      (p.icon ? '<text x="160" y="109" font-size="20" text-anchor="middle" dominant-baseline="central">' + esc(p.icon) + "</text>" : "") +
      '<rect x="116" y="146" width="88" height="17" rx="4" class="b-board"/>' +
      boardText(160, 154.5, 11.5, p.sign || "JOC") + S.line([[116, 146], [204, 146]], 3) + S.bow(120, 148, 0.7) +
      '<rect x="100" y="174" width="30" height="28" class="b-glass"/><rect x="96" y="202" width="38" height="6" class="b-main"/>' + S.line([[96, 202], [134, 202]], 3) +
      '<rect x="190" y="174" width="30" height="28" class="b-glass"/><rect x="186" y="202" width="38" height="6" class="b-main"/>' + S.line([[186, 202], [224, 202]], 3) +
      '<rect x="146" y="178" width="28" height="54" rx="3" class="b-door"/><circle cx="168" cy="206" r="2" class="b-gold"/>';
  }

  /* ---------- The little forest: fir trees and leafy trees, a path with animal tracks on it ---------- */
  function forest(p) {
    // paw prints along the path: [x, y, size, angle]
    var prints = [[150, 228, 1, -8], [168, 218, 1, -4], [152, 207, 0.9, -10], [170, 197, 0.85, -6], [156, 188, 0.75, -12], [171, 180, 0.7, -8]];
    var tracks = prints.map(function (t) {
      return '<g transform="translate(' + t[0] + " " + t[1] + ") rotate(" + t[3] + ") scale(" + t[2] + ')" class="b-tracks">' +
        '<ellipse cx="0" cy="2" rx="4.2" ry="3.6"/><circle cx="-4.4" cy="-3.2" r="1.7"/><circle cx="-1.5" cy="-5.2" r="1.7"/>' +
        '<circle cx="1.6" cy="-5.2" r="1.7"/><circle cx="4.4" cy="-3.2" r="1.7"/></g>';
    }).join("");
    return pine(70, 160, 110) + pine(250, 160, 120) + pine(160, 150, 120) +
      tree(116, 172, 96) + tree(206, 170, 92) +
      // the path going into the forest
      '<path d="M120 240 C140 214 150 196 158 170 L170 170 C178 196 196 214 214 240 Z" class="b-path"/>' +
      tracks +
      pine(28, 236, 120) + pine(298, 236, 110) + pine(92, 238, 86) + pine(236, 238, 92) +
      bush(60, 240, 14) + bush(268, 240, 13) +
      // the board at the edge of the forest
      '<rect x="190" y="196" width="6" height="42" class="b-trunk"/>' +
      '<rect x="162" y="186" width="62" height="18" rx="4" class="b-board"/>' +
      boardText(193, 195, 10, p.sign || "PĂDUREA") + S.line([[162, 186], [224, 186]], 3) + S.bow(166, 188, 0.7);
  }

  /* ---------- The toy workshop: a log house with toys in the big window and in a crate, a fir tree beside it ----------
     Crossed logs at the corners, a foundation of river stones, a high shingle roof and a porch with carved posts.
     All the year it is just the workshop of the village; in December the snow, the lights and the ornaments
     of the modes make it the workshop of Santa Claus. */
  function workshop(p) {
    var joints = "", ends = "";
    for (var y = 138; y < 224; y += 11) {
      joints += "M62 " + (y + 11) + " H238 ";
      ends += '<rect x="' + (y % 2 ? 54 : 56) + '" y="' + (y + 1) + '" width="12" height="9" rx="3.5" class="b-log-end"/><rect x="' + (y % 2 ? 234 : 232) + '" y="' + (y + 1) + '" width="12" height="9" rx="3.5" class="b-log-end"/>';
    }
    return bush(30, 232, 13) +
      // the log walls on their stones
      '<rect x="62" y="136" width="176" height="92" class="b-logs"/><path d="' + joints + '" class="b-log-line"/>' + ends + stones(56, 172, 232) + stones(206, 244, 232) +
      // the roof, the chimney (its smoke: SMOKE), a little gable with a round window
      shingles(36, 264, 139, 106, 188, 76, 7) + finial(106, 76) + finial(184, 76) +
      '<rect x="196" y="70" width="16" height="32" class="b-chimney"/><rect x="193" y="68" width="22" height="6" class="b-chimney"/>' + S.line([[193, 68], [215, 68]], 3) +
      '<path d="M122 128 V116 L150 90 L178 116 V128 Z" class="b-gable"/><circle cx="150" cy="114" r="10" class="b-window-warm b-frame-wood"/><path d="M150 104 V124 M140 114 H160" class="b-window-bars"/>' +
      '<path d="M112 122 L150 86 L188 122 L181 124 L150 95 L119 124 Z" class="b-dark"/>' + S.line([[112, 122], [150, 86], [188, 122]], 5) +
      S.lights(roofLine(40, 260, 138, 106, 188, 76, 2)) +
      '<rect x="72" y="143" width="156" height="17" rx="4" class="b-board"/>' +
      boardText(150, 151.5, 9.5, p.sign || "ATELIERUL DE JUCĂRII") + S.line([[72, 143], [228, 143]], 3) + S.bow(76, 145, 0.7) +
      // the big window with the toys, in a painted frame: a teddy bear, a little train, a ball
      '<rect x="72" y="164" width="88" height="57" rx="2" class="b-paper"/>' + pattern(76, 165, 80) +
      '<rect x="78" y="176" width="76" height="40" class="b-window-warm"/>' +
      '<circle cx="89" cy="190" r="2.6" class="b-teddy"/><circle cx="99" cy="190" r="2.6" class="b-teddy"/>' +
      '<ellipse cx="94" cy="207" rx="7" ry="8" class="b-teddy"/><circle cx="94" cy="195" r="6" class="b-teddy"/>' +
      '<ellipse cx="94" cy="197" rx="2.8" ry="2.2" class="b-teddy-light"/><ellipse cx="94" cy="208" rx="3.6" ry="4.4" class="b-teddy-light"/>' +
      '<rect x="108" y="204" width="13" height="9" rx="1.5" class="b-toy-red"/>' +
      '<rect x="122" y="200" width="14" height="13" rx="1.5" class="b-dark"/><rect x="131" y="195" width="4" height="6" class="b-ink"/>' +
      '<rect x="124" y="202" width="6" height="5" class="b-glass-light"/>' +
      '<circle cx="112" cy="214" r="2.4" class="b-ink"/><circle cx="118" cy="214" r="2.4" class="b-ink"/>' +
      '<circle cx="126" cy="214" r="2.4" class="b-ink"/><circle cx="133" cy="214" r="2.4" class="b-ink"/>' +
      '<circle cx="145" cy="210" r="5" class="b-gold"/><path d="M140 210 H150" class="b-ball-stripe"/>' +
      '<rect x="72" y="215" width="88" height="6" class="b-main"/>' + S.line([[72, 215], [160, 215]], 3) +
      // the door and a small window
      '<rect x="172" y="168" width="34" height="64" rx="3" class="b-main"/><rect x="175" y="171" width="28" height="61" rx="2" class="b-door-wood"/>' +
      '<path d="M189 176 L198 189 L189 202 L180 189 Z" class="b-gable"/><path d="M180 208 H198 M180 214 H198 M180 220 H198" class="b-door-line"/><circle cx="199" cy="204" r="2" class="b-gold"/>' +
      paintedWindow(212, 180, 14, 20, "b-window-warm") +
      // the porch
      post(66, 160, 232) + post(166, 160, 232) + post(236, 160, 232) +
      // a wooden crate of toys by the wall, and the fir tree
      '<circle cx="253" cy="208" r="6" class="b-toy-red"/><circle cx="264" cy="207" r="5.5" class="b-toy-blue"/>' +
      '<rect x="244" y="210" width="28" height="22" class="b-crate"/><path d="M244 217 H272 M244 225 H272" class="b-crate-line"/>' +
      S.line([[244, 210], [272, 210]], 3) +
      pine(298, 232, 92);
  }

  /* ---------- The snow globe: a big glass globe on a white house with painted walls, as in Ciocanesti ----------
     In the glass: a village on a hill, with a painted church like the one of Voronet.
     The snow in the glass is there all the year; the modes put theirs only on the shop and on the trees outside. */
  function snowGlobe(p) {
    // a fir tree in the glass, with snow on its top
    function fir(x, base, h) {
      return '<path d="M' + (x - h * 0.3) + " " + base + " L" + x + " " + (base - h) + " L" + (x + h * 0.3) + " " + base + ' Z" class="b-pine"/>' +
        '<path d="M' + (x - h * 0.13) + " " + (base - h * 0.56) + " L" + x + " " + (base - h) + " L" + (x + h * 0.13) + " " + (base - h * 0.56) + ' Z" class="b-snowcap"/>';
    }
    // a little house in the glass
    function cottage(x, base) {
      return '<rect x="' + (x - 9) + '" y="' + (base - 11) + '" width="18" height="11" class="b-gable"/>' +
        '<rect x="' + (x - 3) + '" y="' + (base - 8) + '" width="6" height="6" class="b-gold"/>' +
        '<path d="M' + (x - 13) + " " + (base - 10) + " L" + x + " " + (base - 22) + " L" + (x + 13) + " " + (base - 10) + ' Z" class="b-snowcap b-snow-edge"/>';
    }
    var flakes = [[112, 60, 2.6], [124, 38, 2.2], [136, 56, 2], [146, 24, 2.4], [177, 20, 2], [184, 34, 2.6], [196, 56, 2.2], [208, 72, 2.6],
      [102, 82, 2.2], [120, 78, 2], [190, 76, 2], [218, 92, 2], [133, 28, 1.8], [206, 44, 1.8]].map(function (f) {
      return '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="' + f[2] + '" class="b-snowcap"/>';
    }).join("");
    return pine(34, 232, 92) + bush(284, 232, 15) +
      // the glass, the hill, the church on its top, the houses and the fir trees
      '<circle cx="160" cy="84" r="74" class="b-globe-sky"/>' +
      '<path d="M91.5 112 Q124 88 160 86 Q196 88 228.5 112 A74 74 0 0 1 91.5 112 Z" class="b-snowcap b-snow-edge"/>' +
      '<rect x="136" y="70" width="50" height="20" class="b-wall"/><path d="M139 90 V82 a4 4 0 0 1 8 0 V90 Z M150 90 V82 a4 4 0 0 1 8 0 V90 Z M172 90 V82 a4 4 0 0 1 8 0 V90 Z" class="b-fresco"/>' +
      '<path d="M161 90 V83 a4 4 0 0 1 8 0 V90 Z" class="b-door-wood"/><path d="M136 75 H186" class="b-fresco-band"/>' +
      '<rect x="153" y="38" width="16" height="18" class="b-wall"/><path d="M158 54 V45 a3 3 0 0 1 6 0 V54 Z" class="b-fresco"/>' +
      '<path d="M122 73 Q138 66 146 51 H176 Q184 66 200 73 Z" class="b-roof-wood"/><path d="M147 41 Q157 36 161 23 Q165 36 175 41 Z" class="b-roof-wood"/>' +
      '<path d="M161 24 V14.5 M157.5 18 H164.5" class="b-globe-cross"/>' +
      fir(119, 106, 30) + fir(206, 108, 32) + cottage(137, 120) + cottage(184, 118) + fir(161, 128, 24) + flakes +
      '<circle cx="160" cy="84" r="74" class="b-globe-edge"/>' +
      // the shop: white walls with painted bands, shingle roof, board, windows and door
      '<rect x="82" y="160" width="156" height="72" class="b-paper"/>' + stones(82, 144, 232) + stones(176, 238, 232) +
      shingles(62, 258, 164, 110, 210, 138, 0) + S.line(roofLine(62, 110, 164, 110, 110, 138, 2).slice(0, 3), 5) + S.line([[210, 138], [230, 154], [258, 164]], 5) +
      S.lights([[66, 162], [90, 153], [110, 138], [160, 142], [210, 138], [230, 153], [254, 162]]) +
      '<rect x="91" y="168" width="138" height="17" rx="4" class="b-board"/>' +
      boardText(160, 176.5, 11, p.sign || "GLOBUL DE ZĂPADĂ") + S.line([[91, 168], [229, 168]], 3) + S.bow(95, 170, 0.7) +
      pattern(92, 188, 40, true) + pattern(220, 188, 40, true) + pattern(133, 188, 40, true) + pattern(179, 188, 40, true) +
      paintedWindow(108, 198, 17, 18, "b-window-warm") + paintedWindow(195, 198, 17, 18, "b-window-warm") +
      '<path d="M143 232 V204 A17 17 0 0 1 177 204 V232 Z" class="b-main"/><path d="M147 232 V204 A13 13 0 0 1 173 204 V232 Z" class="b-door-wood"/>' +
      '<path d="M160 198 L167 208 L160 218 L153 208 Z" class="b-gable"/><circle cx="169" cy="217" r="1.8" class="b-gold"/>' +
      post(86, 166, 232) + post(234, 166, 232);
  }

  var DRAW = { station: station, advent: advent, cabin: cabin, "post-office": postOffice, house: house, forest: forest, workshop: workshop, "snow-globe": snowGlobe };

  // where the door is, when it is not in the middle (160): the path of the road ends there (assets/js/road.js)
  var DOOR = { workshop: 189 };

  /* The smoke over a chimney: three puffs, [x, y, radius] in the units of the drawing, from the chimney up.
     They are not in the SVG: there every step of their movement would paint the whole building again;
     as small elements over it, only the graphics card moves them. With "reduce motion" they stand still, like here. */
  var SMOKE = { station: [[106, 156, 6], [97, 147, 8], [84, 139, 10]], workshop: [[205, 60, 6], [213, 47, 8], [226, 33, 10]] };
  function smoke(type) {
    return (SMOKE[type] || []).map(function (c, i) {
      return '<i class="puff puff--' + (i + 1) + '" style="left:' + ((c[0] - c[2]) / 3.2).toFixed(2) + "%;top:" + ((c[1] - c[2]) / 2.4).toFixed(2) +
        "%;width:" + (c[2] / 1.6).toFixed(2) + "%;height:" + (c[2] / 1.2).toFixed(2) + '%"></i>';
    }).join("");
  }

  var ARROW = '<svg class="place__arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12H19M12.5 5.5L19 12L12.5 18.5"/></svg>';

  function card(p, index) {
    var color = COLORS.indexOf(p.color) >= 0 ? p.color : "red";
    var draw = DRAW[p.type] || house;
    var open = !!p.url;
    var tag = open ? "a" : "div";
    // one on the right, the next one on the left ...: the country road winds between them (assets/js/road.js).
    // The first one is on the right, because the entrance sign of the village stands on the left.
    var side = index % 2 ? " place--left" : " place--right";
    return "<" + tag + ' class="place place--' + color + " place--" + (DRAW[p.type] ? p.type : "house") + side + (open ? "" : " place--soon") + '"' +
      (open ? ' href="' + esc(p.url) + '"' : "") + ' data-door="' + (DOOR[p.type] || 160) + '">' +
      '<span class="place__scene"><span class="place__drawing">' +
        '<svg class="place__svg" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + draw(p) + "</svg>" + smoke(p.type) +
      "</span></span>" +
      '<span class="place__info">' +
        (p.badge ? '<span class="place__badge">' + esc(p.badge) + "</span>" : "") +
        '<span class="place__title">' + esc(p.title) + "</span>" +
        (p.description ? '<span class="place__desc">' + esc(p.description) + "</span>" : "") +
        '<span class="place__btn">' + (open ? "Intră" + ARROW : "În curând") + "</span>" +
        '<span class="place__posts" aria-hidden="true"></span>' +
      "</span>" +
      "</" + tag + ">";
  }

  holder.innerHTML = (window.PLACES || []).filter(function (p) { return p && p.title; }).map(card).join("");
})();

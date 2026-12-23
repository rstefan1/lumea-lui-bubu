/* =====================================================================
   assets/js/road.js – the COUNTRY ROAD that winds down through the middle of the village.

   It is drawn like the road of the landscape at the top (assets/img/landscape.svg), so the two look like one:
     - it starts exactly where the road of the landscape ends, just as wide (same numbers as in
       tools/draw-landscape.py), and winds down between the buildings (one on the left, one on the right);
     - it is packed earth with a puffy edge of grass (of snow in winter) and a width that changes a little, like a real road;
     - the wheel tracks and the grass in the middle are there only here and there, as on a road in the village;
     - tufts of grass and stones in small groups stand on its edges, a few pebbles lie on it;
     - a path with flat stones to step on goes from the road to the door of every building, and at every crossing
       a wooden sign with an arrow in the color of the game points to it;
     - in the free places: the fields and the things of assets/js/scenery.js (only farm animals, fruit trees,
       haystacks and fir trees next to the games; the rest of the village under the last game).
   On phones held upright the road winds along the free side of the buildings.

   Under everything: a soft light with rays behind every game that can be played.

   It is drawn again only when the sizes really change (rotating the phone, another window size);
   nothing in it moves, so it costs nothing afterwards.
   ===================================================================== */
(function () {
  "use strict";

  var village = document.getElementById("village");
  if (!village) { return; }
  var landscape = document.querySelector(".landscape");
  var NS = "http://www.w3.org/2000/svg";

  // the end of the road of the landscape (tools/draw-landscape.py): picture 1600 x 420, shown with "cover"
  // centered at the bottom; the road ends at x = 800, 60 wide
  var PANO_W = 1600, PANO_H = 420, ROAD_END_X = 800, ROAD_END_W = 60;

  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "village-road");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  village.insertBefore(svg, village.firstChild);

  function r(v) { return Math.round(v * 10) / 10; }

  // a small random generator with a fixed start: the road looks the same at every visit
  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  /* ---------- The middle line of the road: a smooth curve through the points (Catmull-Rom) ---------- */
  function handle(a, b, longest) {
    var dx = (b[0] - a[0]) / 6, dy = (b[1] - a[1]) / 6, k = Math.min(1, longest / (Math.hypot(dx, dy) || 1));
    return [dx * k, dy * k];
  }
  function sample(points) {
    var out = [];
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
      // the handles are never longer than a part of the piece itself: a short piece next to a long one makes no loop
      var piece = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 0.4;
      var h1 = handle(p0, p2, piece), h2 = handle(p1, p3, piece);
      var c1 = [p1[0] + h1[0], p1[1] + h1[1]], c2 = [p2[0] - h2[0], p2[1] - h2[1]];
      var n = Math.max(4, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6));
      for (var k = (i ? 1 : 0); k <= n; k++) {
        var t = k / n, u = 1 - t;
        out.push([
          u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0],
          u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]
        ]);
      }
    }
    // distance along the road and the direction across it (the normal) at every point
    var s = 0;
    return out.map(function (p, i) {
      // it starts straight down, like the end of the road of the landscape
      if (!i && points[0][0] === points[1][0]) { return { x: p[0], y: p[1], s: 0, nx: -1, ny: 0 }; }
      var a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      if (i) { s += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); }
      return { x: p[0], y: p[1], s: s, nx: -dy / len, ny: dx / len };
    });
  }

  function line(pts) {
    return "M" + pts.map(function (p) { return r(p[0]) + " " + r(p[1]); }).join(" L");
  }

  // a smooth line through the points (the corners are rounded with curves through the middles)
  function smooth(pts, closed) {
    var d = "M" + r(pts[0][0]) + " " + r(pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      d += " Q" + r(pts[i][0]) + " " + r(pts[i][1]) + " " + r((pts[i][0] + pts[i + 1][0]) / 2) + " " + r((pts[i][1] + pts[i + 1][1]) / 2);
    }
    var last = pts[pts.length - 1];
    return d + " L" + r(last[0]) + " " + r(last[1]) + (closed ? " Z" : "");
  }

  /* A piece of road (the main road or a path to a door), drawn like in a picture book:
     the earth with a lighter middle (it looks rounded), two worn wheel tracks with gaps, a puffy edge of grass
     (of snow in winter), a few stones in small groups, small tufts of grass.
     A path to a door has flat stones to step on instead of wheel tracks.
     opts: phase (where the uneven edge starts), k (the size: 1 on big screens), path (true for a path to a door),
     open(x, y) (true where a path leaves the road: no edge there). */
  function strip(pts, widthAt, opts, random) {
    var k = opts.k || 1, left = [], right = [], lightL = [], lightR = [], ruts = [[], []];
    pts.forEach(function (p) {
      var w = widthAt(p.s) / 2;
      var j = 0.03 * Math.min(1, p.s / 80);     // the uneven edge starts slowly (the road joins the one of the landscape)
      var wl = w * (1 + j * Math.sin(p.s / 13 + opts.phase)), wr = w * (1 + j * Math.sin(p.s / 17 + opts.phase * 2));
      left.push([p.x + p.nx * wl, p.y + p.ny * wl]);
      right.push([p.x - p.nx * wr, p.y - p.ny * wr]);
      lightL.push([p.x + p.nx * w * 0.5, p.y + p.ny * w * 0.5]);
      lightR.push([p.x - p.nx * w * 0.42, p.y - p.ny * w * 0.42]);
      ruts[0].push([p.x + p.nx * w * 0.3, p.y + p.ny * w * 0.3]);
      ruts[1].push([p.x - p.nx * w * 0.3, p.y - p.ny * w * 0.3]);
    });
    // a path ends at the door with a round end; the main road goes on under the fence
    var end = pts[pts.length - 1], round = [], roundLight = [];
    if (opts.path) {
      for (var a = 1; a < 8; a++) {
        var c = Math.cos(a * Math.PI / 8), q = Math.sin(a * Math.PI / 8), half = widthAt(end.s) / 2;
        // (ny, -nx) is the direction of the path
        round.push([end.x + (end.nx * c + end.ny * q) * half, end.y + (end.ny * c - end.nx * q) * half]);
        roundLight.push([end.x + (end.nx * c + end.ny * q) * half * 0.46, end.y + (end.ny * c - end.nx * q) * half * 0.46]);
      }
    }
    var back = right.slice().reverse();
    var shape = left.concat(round, back);
    var light = lightL.concat(roundLight, lightR.slice().reverse());
    var out = '<path d="' + smooth(shape, true) + '" class="vr-ground-shadow" transform="translate(0 3)"/>' +
      '<path d="' + smooth(shape, true) + '" class="vr-earth"/>' +
      '<path d="' + smooth(light, true) + '" class="vr-light"/>';
    if (!opts.path) {
      // the thin rim of the road of the landscape, until the puffy edge takes over
      var first = pts.filter(function (p) { return p.s < 40; }).length;
      out += '<path d="' + line(left.slice(0, first)) + '" class="vr-rim"/><path d="' + line(right.slice(0, first)) + '" class="vr-rim"/>' +
        '<path d="' + smooth(ruts[0]) + '" class="vr-rut"/><path d="' + smooth(ruts[1]) + '" class="vr-rut vr-rut--2"/>';
    } else {
      // flat stones to step on, one after the other, a little to the left and to the right
      var slabs = "", side = 1;
      for (var q1 = 3; q1 < pts.length - 2; q1 += Math.max(3, Math.round(4 * k))) {
        var sp = pts[q1], off = side * 2.5 * k, srx = (8 + random() * 2.5) * k, sry = (4.4 + random()) * k;
        side = -side;
        slabs += '<ellipse cx="' + r(sp.x) + '" cy="' + r(sp.y + off + 1.6 * k) + '" rx="' + r(srx) + '" ry="' + r(sry) + '" class="vr-slab-shade"/>' +
          '<ellipse cx="' + r(sp.x) + '" cy="' + r(sp.y + off) + '" rx="' + r(srx) + '" ry="' + r(sry) + '" class="vr-slab"/>';
      }
      out += slabs;
    }

    var tufts = "", flowers = "";
    // the puffy edge of grass (or snow): a soft band over the edge of the road, with round bumps towards the road
    // and a thin shade under them; it grows slowly where the road comes out of the landscape and at a path to a door
    function away(p, e) { var dx = e[0] - p.x, dy = e[1] - p.y, len = Math.hypot(dx, dy) || 1; return [e[0], e[1], dx / len, dy / len]; }
    function band(run, start, phase) {
      var size = k * (opts.path ? 0.6 : 1), inner = [], outer = [], shade = [], s = 0, whole = 0;
      var at = run.map(function (e, i) { if (i) { whole += Math.hypot(e[0] - run[i - 1][0], e[1] - run[i - 1][1]); } return whole; });
      run.forEach(function (e, i) {
        s = at[i];
        var grow = Math.min(1, s / start, (whole - s) / 16); grow = grow * (2 - grow);
        var bump = 0.5 + 0.5 * Math.sin(s / (9 * size) + 1.1 * Math.sin(s / 47 + phase) + phase);
        var i1 = (1 + 5 * bump) * size * grow, o1 = (6 + 2.5 * Math.sin(s / 19 + phase * 2) + 1.5 * Math.sin(s / 7)) * size * grow;
        inner.push([e[0] - e[2] * i1, e[1] - e[3] * i1]);
        shade.push([e[0] - e[2] * (i1 + 2.4 * size * grow), e[1] - e[3] * (i1 + 2.4 * size * grow) + 0.6 * size]);
        outer.push([e[0] + e[2] * o1, e[1] + e[3] * o1]);
      });
      outer.reverse();
      return ['<path d="' + smooth(shade.concat(outer), true) + '" class="vr-edge-shade"/>', '<path d="' + smooth(inner.concat(outer), true) + '" class="vr-edge"/>'];
    }
    var edges = [left, right].map(function (edge) { return edge.map(function (e, i) { return away(pts[i], e); }); });
    if (opts.path) { edges = [edges[0].concat(round.map(function (e) { return away(end, e); }), edges[1].slice().reverse())]; }
    var under = "", over = "";
    edges.forEach(function (edge, side) {
      var run = [], start = opts.path ? 16 : 120;
      function close() {
        if (run.length > 5) { var parts = band(run, start, opts.phase + side * 2); under += parts[0]; over += parts[1]; }
        run = []; start = 16;
      }
      edge.forEach(function (e) { if (opts.open && opts.open(e[0], e[1])) { close(); } else { run.push(e); } });
      close();
    });
    out += under + over;
    // stones on the grass next to the road, one or two together
    function stone(x, y, w) {
      return '<ellipse cx="' + r(x) + '" cy="' + r(y) + '" rx="' + r(w) + '" ry="' + r(w * 0.72) + '" class="vr-stone"/>' +
        '<ellipse cx="' + r(x - w * 0.25) + '" cy="' + r(y - w * 0.28) + '" rx="' + r(w * 0.45) + '" ry="' + r(w * 0.24) + '" class="vr-stone-light"/>';
    }
    if (!opts.path) {
      edges.forEach(function (edge, side) {
        for (var j = 26 + side * 14 + Math.floor(random() * 10); j < edge.length - 6; j += 30 + Math.floor(random() * 26)) {
          var g = edge[j], gx = g[0] + g[2] * 5 * k, gy = g[1] + g[3] * 5 * k, w = (5 + random() * 1.6) * k;
          if (opts.open(g[0], g[1])) { continue; }
          if (random() < 0.6) { out += stone(gx + (random() < 0.5 ? -1 : 1) * 7.5 * k, gy + 1.8 * k, w * 0.6); }
          out += stone(gx, gy, w);
        }
      });
    }
    // a few pebbles on the road
    for (var i = 0; !opts.path && i < pts.length; i += 11) {
      if (random() < 0.6) { continue; }
      var p = pts[i], o = (random() - 0.5) * widthAt(p.s) * 0.5;
      out += '<ellipse cx="' + r(p.x + p.nx * o) + '" cy="' + r(p.y + p.ny * o) + '" rx="' + r(1.5 + random() * 1.2) + '" ry="' + r(1.1 + random() * 0.7) + '" class="vr-pebble"/>';
    }
    // small groups of 2 or 3 tufts of grass on the edges, sometimes with a flower
    function tuft(x, y, h) {
      tufts += "M" + r(x) + " " + r(y) + " q-2 -" + r(h * 0.5) + " -4 -" + r(h * 0.8) + " M" + r(x) + " " + r(y) + " q0 -" + r(h * 0.6) + " 0 -" + r(h) +
        " M" + r(x) + " " + r(y) + " q2 -" + r(h * 0.5) + " 4 -" + r(h * 0.75);
    }
    [left, right].forEach(function (edge) {
      for (var j = 4 + Math.floor(random() * 6); j < edge.length - 4; j += 22 + Math.floor(random() * 18)) {
        var e = edge[j], n = 2 + Math.floor(random() * 2);
        for (var t = 0; t < n; t++) { tuft(e[0] + (t - 1) * 5, e[1] + 2 + (t % 2) * 2, 7 + random() * 5); }
        if (random() < 0.35) {
          flowers += '<circle cx="' + r(e[0] + 4) + '" cy="' + r(e[1] - 8) + '" r="2.4" class="vr-flower' + (random() < 0.5 ? "" : " vr-flower--2") + '"/>';
        }
      }
    });
    // and a tuft in the middle of the road, now and then (only on the main road)
    if (!opts.path) {
      for (var m = 18; m < pts.length - 6; m += 46 + Math.floor(random() * 26)) { tuft(pts[m].x, pts[m].y + 3, 6 + random() * 3); }
    }
    return out + (tufts ? '<path d="' + tufts + '" class="vr-tuft"/>' : "") + flowers;
  }

  // a wooden sign on a post: an arrow board (in the color of the game) pointing to its building
  function signpost(x, y, dir, color, k) {
    return '<g transform="translate(' + r(x) + " " + r(y) + ") scale(" + r(dir * k) + " " + k + ')">' +
      '<ellipse cx="0" cy="0" rx="8" ry="2.5" class="vr-shadow"/><rect x="-2.5" y="-44" width="5" height="44" rx="1.5" class="vr-sign-post"/>' +
      '<path d="M-14 -44 H10 L20 -36 L10 -28 H-14 Z" fill="' + color + '" class="vr-sign-board"/>' +
      (window.SEASON_SHAPES ? window.SEASON_SHAPES.line([[-14, -44], [10, -44], [16, -39]], 3) : "") +
      '<path d="M-6 -36 H8 M3 -40 L8 -36 L3 -32" class="vr-sign-arrow"/></g>';
  }

  /* The light behind a game: a soft round glow with rays, so the eye goes first to the games.
     It is part of the drawing and does not turn: big things that move are slow on old tablets. */
  var GLOW_COLORS = '<defs><radialGradient id="vr-glow"><stop offset="0.35" class="vr-glow-in"/><stop offset="1" class="vr-glow-out"/></radialGradient>' +
    '<radialGradient id="vr-rays" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0.45" class="vr-rays-in"/><stop offset="1" class="vr-rays-out"/></radialGradient></defs>';
  function glow(x, y, size) {
    var rays = "", n = 18;
    for (var i = 0; i < n; i++) {
      var a = (i + 0.5) / n * 2 * Math.PI, w = 0.075;
      rays += "M0 0L" + r(100 * Math.cos(a - w)) + " " + r(100 * Math.sin(a - w)) + "L" + r(100 * Math.cos(a + w)) + " " + r(100 * Math.sin(a + w)) + "Z";
    }
    return '<g transform="translate(' + r(x) + " " + r(y) + ") scale(" + r(size) / 100 + ')"><circle r="86" fill="url(#vr-glow)"/><path d="' + rays + '" fill="url(#vr-rays)"/></g>';
  }

  /* ---------- Drawing everything ---------- */
  var drawn = "";   // the sizes of the last drawing
  function draw(again) {
    var box = village.getBoundingClientRect();
    var width = box.width, height = box.height;
    var places = Array.prototype.slice.call(village.querySelectorAll(".place"));
    if (!places.length) { svg.innerHTML = ""; return; }
    var phone = places[0].offsetWidth > width * 0.6;    // a phone held upright: one building under the other (assets/css/village.css)
    var road = phone ? 34 : width < 1051 ? 42 : 50;     // usual width of the road
    var random = rng(7);

    // the same sizes as last time (phones say "resize" every time the bar of the browser hides): nothing to draw
    var land = landscape ? landscape.getBoundingClientRect() : null;
    var sizes = [box, land].concat(places.map(function (p) { return p.getBoundingClientRect(); })).map(function (b) {
      return b ? [b.left, b.top - box.top, b.width, b.height].map(Math.round).join(" ") : "";
    }).join("|");
    if (sizes === drawn && again !== true) { return; }
    drawn = sizes;

    // where the road of the landscape ends, and how wide it is there
    var scale = land ? Math.max(land.width / PANO_W, land.height / PANO_H) : 0.8;
    var startX = land ? land.left + (land.width - PANO_W * scale) / 2 + ROAD_END_X * scale - box.left : width / 2;
    var startY = land ? land.bottom - box.top - 3 : 0;
    var startW = ROAD_END_W * scale;

    // the points the road goes through: next to every building, on the side towards the middle
    var points = [[startX, startY], [startX, startY + 30]];
    var doors = [];
    places.forEach(function (place) {
      var pr = place.getBoundingClientRect(), sc = place.querySelector(".place__svg").getBoundingClientRect();
      var doorAt = Number(place.getAttribute("data-door")) || 160;   // where the door is in the drawing (320 wide)
      var onLeft = place.classList.contains("place--left");
      var base = sc.bottom - box.top + 6;                       // just under the building, at its door
      var cross = Math.max(base, startY + 52);                  // where the path to the door leaves the road (never in a sharp bend)
      var x = (onLeft ? pr.right + road * 0.75 : pr.left - road * 0.75) - box.left;
      x = Math.max(road * 0.7, Math.min(width - road * 0.7, x));
      if (phone) {
        // phones: the road goes along the whole building, on its free side
        points.push([x, pr.top - box.top + sc.height * 0.45], [x, pr.bottom - box.top - 30]);
      } else {
        points.push([x, cross]);
      }
      doors.push({ road: [x, cross], door: [sc.left + sc.width * doorAt / 320 - box.left, base - 4], onLeft: onLeft,
        color: getComputedStyle(place).getPropertyValue("--main").trim() || "#d9483b" });
    });
    var last = points[points.length - 1];
    points.push([last[0] + (width / 2 - last[0]) * 0.5, height + 30]);

    var pts = sample(points);
    function widthAt(s) {
      var t = Math.min(1, s / 260), ease = t * t * (3 - 2 * t);    // from the width of the landscape road to the usual one, slowly
      var w = startW + (road - startW) * ease;
      return w * (1 + ease * (0.08 * Math.sin(s / 53) + 0.05 * Math.sin(s / 17 + 1)));
    }

    // the places that are taken (the scenery must not cover them): the drawings of the buildings,
    // their names, lines and buttons, the road and the paths
    function rel(el, pad) {
      var b = el.getBoundingClientRect();
      return { x: b.left - box.left - pad, y: b.top - box.top - pad, w: b.width + 2 * pad, h: b.height + 2 * pad };
    }
    var blocks = [], lines = [{ pts: pts, half: function (p) { return widthAt(p.s) / 2; } }];
    places.forEach(function (place) {
      // a wide free space around every building and its name, so the games stand out
      blocks.push(rel(place.querySelector(".place__svg"), phone ? 14 : 34));
      Array.prototype.forEach.call(place.querySelectorAll(".place__info, .place__posts, .place__badge"), function (el) {
        blocks.push(rel(el, phone ? 10 : 22));
      });
    });

    // a light, soft "yard" under every building: the eye goes to the games first
    // (the classes of the stops let a mode of the page give it other colors)
    var html = '<defs><radialGradient id="vr-yard"><stop offset="0" stop-color="#e4f3c6" class="vr-yard-in"/>' +
      '<stop offset=".65" stop-color="#d6edb4" stop-opacity=".85" class="vr-yard-out"/>' +
      '<stop offset="1" stop-color="#d6edb4" stop-opacity="0" class="vr-yard-out"/></radialGradient></defs>';
    places.forEach(function (place) {
      var b = place.querySelector(".place__svg").getBoundingClientRect();
      html += '<ellipse cx="' + r(b.left + b.width / 2 - box.left) + '" cy="' + r(b.bottom - box.top - b.height * 0.18) + '" rx="' + r(b.width * 0.68) +
        '" ry="' + r(b.height * 0.5) + '" fill="url(#vr-yard)"/>';
    });
    var behindAt = html.length;   // the trees and the patches behind the buildings go here (under the paths and the road)
    // the paths to the doors (under the main road, which covers the place where they meet)
    var size = road / 50;
    doors.forEach(function (d, i) {
      // the path dips only a little, so it stays above the name of the game (.place__info, assets/css/buildings.css)
      var mx = (d.road[0] + d.door[0]) / 2, my = Math.max(d.road[1], d.door[1]) + road * 0.12;
      var pathPts = sample([d.road, [mx, my], d.door]);
      html += strip(pathPts, function () { return road * 0.62; }, { phase: i, k: size, path: true }, random);
      lines.push({ pts: pathPts, half: function () { return road * 0.31 + 6; } });
    });
    var paths = lines.slice(1);
    // is this point of the edge of the road on a path to a door?
    function open(x, y) {
      return paths.some(function (l) { return l.pts.some(function (p) { return Math.hypot(p.x - x, p.y - y) < road * 0.29; }); });
    }
    html += strip(pts, widthAt, { phase: 0.5, k: size, open: open }, random);

    // at every crossing: a wooden sign with an arrow in the color of the game, pointing to the building
    // (not where there is no room for it between the road and the building)
    doors.forEach(function (d, i) {
      var dir = d.onLeft ? -1 : 1;                                   // the building is on this side of the road
      var sx = d.road[0] + dir * (road * 0.55 + 16), sy = d.road[1] - road * 0.31 - 6;
      var b = rel(places[i].querySelector(".place__svg"), 0);
      if (d.onLeft ? sx - 24 < b.x + b.w : sx + 24 > b.x) { return; }
      html += signpost(sx, sy, dir, d.color, 1);
      blocks.push({ x: sx - 26, y: sy - 50, w: 52, h: 54 });
    });

    // the light behind the games that can be played (under the trees, the paths and the road)
    var light = "";
    places.forEach(function (place) {
      if (!place.href) { return; }
      var b = rel(place.querySelector(".place__svg"), 0);
      light += glow(b.x + b.w / 2, b.y + b.h * 0.56, b.w * 0.68);
    });
    if (light) { light = GLOW_COLORS + light; }

    // wide screens: the first building stands on the hill of the landscape, next to the sign;
    // the fields and the things of the village start only where the landscape ends
    var top = Math.max(0, startY);
    if (top) { blocks.push({ x: 0, y: 0, w: width, h: top + 6 }); }

    // the life of the village in the free places (assets/js/scenery.js): fields behind everything, things in front
    if (window.VILLAGE_SCENERY) {
      // where the games end: under it, the rest of the village (houses, the windmill, the ponds ...)
      var lastBottom = places[places.length - 1].getBoundingClientRect().bottom - box.top + 20;
      var scenery = window.VILLAGE_SCENERY.fill({ width: width, height: height, top: top, side: box.left, phone: phone, blocks: blocks, lines: lines,
        gamesEnd: lastBottom, random: rng(11), sceneRandom: rng(17) });
      // behind every game: trees and patches of the season in the background, so the month is seen right away
      var behind = window.VILLAGE_SCENERY.behind({ width: width, lines: lines, random: rng(13),
        scenes: places.map(function (place) { var b = rel(place.querySelector(".place__svg"), 0); return { x: b.x, y: b.y, w: b.w }; }) });
      html = scenery.back + light + html.slice(0, behindAt) + '<g class="vr-scenery vr-behind">' + behind + "</g>" + html.slice(behindAt) +
        '<g class="vr-scenery">' + scenery.front + "</g>";
    }

    svg.setAttribute("viewBox", "0 0 " + r(width) + " " + r(height));
    svg.style.height = height + "px";
    svg.innerHTML = html;
  }

  var waiting = false;
  function later() {
    if (waiting) { return; }
    waiting = true;
    window.requestAnimationFrame(function () { waiting = false; draw(); });
  }
  draw();
  window.addEventListener("resize", later);
  window.addEventListener("load", later);                       // the pictures and the fonts change the sizes
  window.addEventListener("village-mode", function () { draw(true); });   // the mode of the page is loaded (assets/js/modes.js)
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(later); }
  if (window.ResizeObserver) { new ResizeObserver(later).observe(village); }
})();

# lumea-lui-bubu

"Lumea lui Bubu" – a village in Bucovina where every game with Bubu, the plush ladybug, is a building.

Plain static HTML, CSS and JavaScript: no build step.

## Structure

```
index.html              the village
404.html                page for addresses that do not exist
data/places.js          the buildings of the village (one per game)
data/modes.js           the mode of the village (one for every month): by hand or by calendar
assets/js/buildings.js  draws the buildings
assets/js/road.js       the country road between them
assets/js/scenery.js    fields, trees, animals ... in the free places
assets/js/season-shapes.js  snow, lights and ornaments carried (hidden) by the drawings
assets/js/scroll-hint.js  the "Vezi tot satul" button
assets/js/modes.js      turns on the chosen mode, lets the snowflakes fall
assets/css/             village.css, buildings.css
assets/img/landscape.svg  the landscape at the top (drawn by tools/draw-landscape.py)
modes/                  the modes of the village, named after the months (see modes/README.md)
_headers, robots.txt    settings for the web server and search engines
<game>/                 every game in its own folder: a git submodule
```

## The modes

The village looks different every month: snow and decorated fir trees at Christmas, snow in January and February,
the red and white bows of the 1st of March, flowers in April and May, children and balloons in June, the harvest in July,
watermelons in August, the colors of autumn from September, puddles after the rain in November.
`data/modes.js` chooses the mode by date (or keeps one on);
`?mode=<name>` in the address shows one without changing anything. How to change a mode or make a new one:
[modes/README.md](modes/README.md).

## The games

Every game lives in its own public repository and is added here as a git submodule:

```sh
git submodule add https://github.com/rstefan1/<game>.git <game>
git config -f .gitmodules submodule.<game>.branch master
```

then gets a building in `data/places.js` (`url: "<game>/"`). A game must use only relative paths.

The `Makefile` keeps them up to date:

| command        | what it does |
|----------------|--------------|
| `make init`    | downloads the games after a fresh clone |
| `make update`  | takes the newest version of every game (its `master`) and commits it here |
| `make publish` | `make update`, then `git push`: the new versions are published |
| `make status`  | shows which version of every game is published |
| `make serve`   | the site on this computer, at http://localhost:8000 |

A push to a game's own repository does not change the site: only `make update` (or `make publish`) here does.

## Other files

- `_headers`: small security headers and pictures kept a week in the browsers.
- `404.html`: shown for wrong addresses.
- `robots.txt`: search engines may read everything; the sitemap will be added later.

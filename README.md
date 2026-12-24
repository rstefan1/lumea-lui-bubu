# Lumea lui Bubu

**A village in Bucovina where every game with Bubu, the plush ladybug, is a building.**

This is the home of the Bubu games for children. A country road leads from one building to the next, and the village
changes with every month of the year. The site is in Romanian.

![The village in December, with snow, decorated fir trees and children on sleds](docs/december.jpg)

| | |
|---|---|
| ![The village in April, with trees in blossom](docs/april.jpg) | ![The village in October, with copper trees](docs/october.jpg) |

## Highlights

- **A village drawn in code.** Buildings, trees, animals and road are drawn by JavaScript, with a few SVG pictures.
- **Twelve looks, one for every month**, from the snow of January to the lights of December, chosen by the calendar.
- **Easy to grow.** A new game is one entry in a data file.
- **Light on old phones and laptops.** Few things move, and nothing falls when "reduce motion" is on.
- **No dependencies and no build step.** Plain HTML, CSS and JavaScript.
- **Private.** No accounts and no tracking. The only outside request is for the fonts, from Google Fonts.

## The games

| Building | Game | Repository |
|---|---|---|
| The railway station | Bubu în tren | [bubu-train](https://github.com/rstefan1/bubu-train) |
| The toy workshop | Bubu și magia Crăciunului | [bubu-christmas](https://github.com/rstefan1/bubu-christmas) |
| The snow globe | Globul de zăpadă al lui Bubu | [bubu-snow-globe](https://github.com/rstefan1/bubu-snow-globe) |

## Getting started

You need Git, Python 3 and Make. The games are git submodules, downloaded by `make init`.

```sh
git clone https://github.com/rstefan1/lumea-lui-bubu.git
cd lumea-lui-bubu
make init
make serve
```

Open <http://localhost:8000>.

| Command | What it does |
|---|---|
| `make init` | downloads the games after a fresh clone |
| `make serve` | serves the site on this computer |
| `make status` | shows which version of every game is used here |
| `make update` | takes the newest version of every game (its `master`) and commits it here |
| `make publish` | `make update`, then `git push` |

A push to a game's own repository does not change the version used here: only `make update` does.

## Adding a game

A game must use only relative paths. Add its repository as a submodule:

```sh
git submodule add https://github.com/rstefan1/<game>.git <folder>
git config -f .gitmodules submodule.<folder>.branch master
```

Then give it a building in [`data/places.js`](data/places.js), with `url: "<folder>/"`. The file lists the kinds of
buildings and their settings.

## The modes of the village

[`data/modes.js`](data/modes.js) chooses the look of the village by date, or keeps one on. To see a mode without
changing anything, add its name to the address: <http://localhost:8000/?mode=march>.
[`modes/README.md`](modes/README.md) explains how to change a mode or make a new one.

## Project structure

```text
index.html              the village
404.html                page for addresses that do not exist
data/places.js          the buildings of the village (one per game)
data/bubu.js            what Bubu says when somebody taps him
data/modes.js           the mode of the village (one for every month): by hand or by calendar
assets/js/buildings.js  draws the buildings
assets/js/road.js       the country road between them
assets/js/scenery.js    fields, trees, animals ... in the free places
assets/js/season-shapes.js  snow, lights and ornaments carried (hidden) by the drawings
assets/js/bubu.js       lets Bubu hop and talk on the entrance sign
assets/js/scroll-hint.js  the "Vezi tot satul" button
assets/js/modes.js      turns on the chosen mode, lets the snowflakes fall
assets/css/             village.css, buildings.css
assets/img/landscape.svg  the landscape at the top (drawn by tools/draw-landscape.py)
modes/                  the modes of the village, named after the months (see modes/README.md)
robots.txt              settings for search engines
<game>/                 every game in its own folder: a git submodule
```

`_headers` holds the headers sent with the files.

## License

- **Code**, including the drawings it makes: [MIT](LICENSE).
- **Pictures and texts:** [CC BY-NC-ND 4.0](LICENSE-CONTENT.txt). They may be shared with attribution, but not
  sold or published in a modified form.
- **Not covered:** the likeness of Bubu, which is based on a commercially sold plush toy; and the
  games, which have their own licenses in their repositories.

Created by Robert Ștefan.

The fonts, Baloo 2 and Atkinson Hyperlegible, are loaded from Google Fonts and are under the SIL Open Font License 1.1.

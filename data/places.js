/* =====================================================================
   data/places.js – the BUILDINGS of the village (content only, no logic here).
   Every game or corner of the site is one building; the order here is the order in the village.

     type         (required) the drawing of the building:
                    "station"      the railway station with a clock tower and a train
                    "advent"       a tall house with 24 numbered windows
                    "cabin"        a mountain cabin with a trail sign
                    "post-office"  the post office with a mailbox
                    "forest"       a little forest with a path and animal tracks (e.g. a game about tracks)
                    "workshop"     the toy workshop, a log house with toys in the window and a fir tree
                    "snow-globe"   a big glass snow globe on a white house with painted walls
                    "house"        a simple house, for any other game (shows "icon" and "sign")
     title        (required) name shown big under the building
     description  (optional) one short line under the name
     url          address of the game: its folder in this repository (e.g. "train/")
                  or a full address ("https://..."); without url the building shows "În curând"
     color        (optional) "red", "blue", "green", "yellow", "orange", "pink", "teal", "purple"
     sign         (optional) the word on the board of the building (default: GARA, CALENDAR, CABANA, POȘTA, PĂDUREA, ATELIERUL DE JUCĂRII, GLOBUL DE ZĂPADĂ)
     icon         (optional, only for "house") an emoji in the round window, e.g. "🎨"
     badge        (optional) a small ribbon on the building, e.g. "Nou!"
   ===================================================================== */
window.PLACES = [
  {
    type: "station",
    title: "Bubu în tren",
    url: "train/",
    color: "red",
    badge: "Nou!"
  },
  {
    type: "workshop",
    title: "Crăciunul lui Bubu",
    url: "christmas/",
    color: "green",
    badge: "Nou!"
  },
  {
    type: "snow-globe",
    title: "Globul de zăpadă",
    url: "snow-globe/",
    color: "blue",
    badge: "Nou!"
  }
];

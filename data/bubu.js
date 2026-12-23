/* =====================================================================
   data/bubu.js – what BUBU SAYS when somebody taps him on the entrance sign (content only, no logic here).

     always     said in every month
     <month>    said only while the mode of that month is on ("december", "march" ... see data/modes.js), before the others

   Short sentences, one or two lines in the bubble: "\n" starts the second line.
   ===================================================================== */
window.BUBU_SAYS = {
  always: [
    "Alege o căsuță\nși hai la joacă!",
    "Hi, hi, hi!\nMă gâdili!",
    "Mă bucur tare\ncă ai venit!",
    "Drumul te duce\nla fiecare joc!"
  ],
  january:   ["Brr! Ce frig e!\nHai la săniuș!"],
  february:  ["Ai văzut\nprimii ghiocei?"],
  march:     ["Ți-am pregătit\nun mărțișor!"],
  april:     ["Mmm! Ce frumos\nmiros florile!"],
  may:       ["Bâzz! Ai văzut\nalbinuțele?"],
  june:      ["La mulți ani,\ndragi copii!"],
  july:      ["Ce auriu\ne grâul!"],
  august:    ["Poftești o felie\nde pepene?"],
  september: ["Spor la școală\nși la grădiniță!"],
  october:   ["Foșnesc frunzele\nsub piciorușe!"],
  november:  ["Pleosc! Hai să sărim\nprin băltoace!"],
  december:  ["Crăciun fericit!", "Îl aștepți\npe Moș Crăciun?"]
};

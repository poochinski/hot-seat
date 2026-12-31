// The artist shown under each clue in the Songs About Places deck.
const ARTISTS = {
  "Havana": "Camila Cabello",
  "Africa": "Toto",
  "Midnight Train to Georgia": "Gladys Knight & the Pips",
  "Born in the U.S.A.": "Bruce Springsteen",
  "I Took a Pill in Ibiza": "Mike Posner",
  "I Love L.A.": "Randy Newman",
  "Hotel California": "Eagles",
  "Istanbul (Not Constantinople)": "They Might Be Giants",
  "Werewolves of London": "Warren Zevon",
  "No Sleep till Brooklyn": "Beastie Boys",
  "Detroit Rock City": "KISS",
  "Motownphilly": "Boyz II Men",
  "New York, New York": "Frank Sinatra",
  "Sweet Home Alabama": "Lynyrd Skynyrd",
  "Viva Las Vegas": "Elvis Presley",
  "Kokomo": "The Beach Boys",
  "Penny Lane": "The Beatles",
  "Empire State of Mind": "Jay-Z & Alicia Keys",
  "Jackson": "Johnny Cash & June Carter",
  "Walking in Memphis": "Marc Cohn",
  "Georgia on My Mind": "Ray Charles",
  "Party in the U.S.A.": "Miley Cyrus",
  "London Calling": "The Clash",
  "Streets of Philadelphia": "Bruce Springsteen",
  "I Left My Heart in San Francisco": "Tony Bennett",
  "Waterloo": "ABBA"
};

// '"Hotel ______"' -> '"Hotel ______"\n(Eagles)'. Clues with a second line (an artist already,
// or something typed in the editor) and songs not listed here are left alone.
function withArtist(item) {
  const artist = ARTISTS[item.n];
  if (!artist || !item.text || item.text.trim().includes('\n') || item.text.includes(artist)) return item;
  return { ...item, text: `${item.text.trim()}\n(${artist})` };
}

module.exports = { ARTISTS, withArtist };

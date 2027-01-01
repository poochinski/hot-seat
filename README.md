# Hot Seat

A two-team, king-of-the-hill party trivia game. The TV shows the game, the host runs it from an iPad, and everyone plays on their phone.

The main address opens a splash screen with three ways in:

| Screen | Address | Who |
| --- | --- | --- |
| Player | `/player` (or `/play`) | Everyone's phone (scan the QR code on the TV) |
| Host | `/host` | The host's iPad |
| Display | `/display` (or `/tv`) | A laptop plugged into the TV, browser full screen |

Built with React + Vite (client) and Node + Express + Socket.IO (server). One Railway service serves both. No database: the game lives in the server's memory.

## Deploy on Railway

1. In Railway: **New Project → Deploy from GitHub repo → `poochinski/hot-seat`**.
2. Railway runs `npm run build` and then `npm start` from the root `package.json`. No environment variables are needed.
3. **Settings → Networking → Generate Domain** to get the public URL.
4. Open the main URL on the TV laptop and tap **Display**, and on the iPad tap **Host**. Players scan the QR code on the TV (or open the main URL and tap **Player**).

Railway redeploys on every push to `main`. A redeploy restarts the server and ends any game in progress, so don't push during the party.

## Run it locally

```bash
npm run build      # installs server + client and builds the client
npm start          # http://localhost:5000
```

For development, run `npm run dev:server` and `npm run dev:client` (Vite on port 5173 talks to the server on 5000).

`npm test` plays three complete games with bot players, fast-forwarded, and checks the rules hold up (lineups, crown changes, no answers leaking to phones or the TV, reconnects).

`/preview` flips through every TV screen with sample data (arrow keys, or tap the sides). Regenerate the samples with `node server/test/fixtures.js` after changing the engine.

`node server/test/bots.js http://localhost:5000 6` adds six bot players to a running server, so you can watch the TV and host screens on your own.

## How it plays

- **Two teams**, 4–10 players each. Each team has a lineup. The player at the front is on deck.
- **The King** holds the throne. Every challenger comes from the other team. Win and you stay; lose and you go to the back of your line.
- **Three rounds.** Each opens with a title card on the TV and starts when the host taps **Start round**. At the end of any round the host can play one more turn before moving on. **End round now** at the top of the host screen stops a round at any moment: points already scored stay, and the turn being played is dropped.
  - **Round 1, King of the Hill:** head-to-head Spin Trivia on a clock (18 minutes by default; 15 or 20 in the lobby). When time is up, the turn in progress finishes.
  - **Round 2, Team Huddle:** 5 lists (4 or 6 in the lobby). The wheels pick the decade and category; no voting.
  - **Final round, Face-Off:** 6 matches (8 or 10 in the lobby). A slot machine of deck names picks the deck, the host starts the match (or spins again), and the challenger goes first. The crown carries over from Round 1. Skipped turns don't count.
- **Two spin wheels** pick the DECADE and CATEGORY in rounds 1 and 2. Each spin shows 5 of the 8 decades and 4 of the 6 categories, and both wheels change every time. The wheels wait on the TV until the host taps **Spin**; nobody sees the result until it lands. The Face-Off slot machine works the same way.
- **Spin Trivia:** buzzer duel on the two hot-seat phones. Whoever buzzes first says the answer out loud and the host taps it on the iPad (phones don't show answer buttons). The answer clock is for pressure; if it runs out, the host taps what they said or **Out of time**. A wrong answer costs nothing, but the other player gets a steal. If both miss or nobody buzzes, each team gets 20 seconds to talk and lock one answer (+50 each if right).
- **Face-Off:** picture naming with a chess clock (25 s each by default). The host taps ✓ or PASS on the iPad. First clock to zero loses. If every picture gets used first, whoever has more time left wins. Moves the crown.
- **Team Huddle:** both teams talk and type a shared "name as many as you can" list. +25 per correct answer. The host can count close answers the game didn't match.
- **Old vs Young** is switched off for now (the code is still there for a later round).
- **Points in Round 1:** every right answer is 100, steals included. Wrong answers cost nothing. The King stays on the throne until someone beats them.
- **Silent vote:** once a King has 4 straight wins (3, 5 or off in the lobby), everyone not in the seat picks one decade and one category on their phone, in silence. Those slices grow, and voted slices stay on for the next vote unless nobody picks them again (up to 3 decades and 2 categories, so there's always something new). Each team counts as half the crowd. Crowd power: 40% on the first vote, 60% on the second, 75% after that. While the vote is on, each King win pays 50 more than the last: 150, 200, 250… When the King loses, the next King starts over at 100.
- **Quiet rules:** the bench doesn't help unless the screen says HUDDLE. The host has a −50 score button for blurting.

## Host tips

- **Try a game:** in the lobby, the host can practice Spin Trivia, Face-Off or Team Huddle on its own (one turn, with whoever has joined, even just two people). Scores don't count, and it comes straight back to the lobby after.

- After each spin the TV holds on the result ("Question coming up…") while the iPad shows the question and answer. Nothing appears on the TV or phones until the host taps **Show the question** (or **Start the huddle**). **Different question** swaps it before anyone sees it.
- Setting **Buzzers open**: *After a pause* opens them automatically once the question has been up for a few seconds; *When I tap* waits for the host, so you can read the question out loud first.
- Phones keep their seat if they lock or lose Wi-Fi. They rejoin by opening the page again.
- If someone says the answer out loud instead of tapping, the host can tap it for them.
- Host tools (on the iPad): new question, swap the challenger, skip the turn, fix scores, end the round after this turn, end the game, back to the lobby.

## Question editor

Open **/editor** (or tap **Question editor** on the splash page). It works on a laptop, iPad or phone.

- **Spin Trivia:** search, filter by decade and topic, add, edit, delete, or switch a question off without deleting it. The grid at the top shows how many questions each decade and topic has, so you can see what needs more.
- **Team Huddle:** 118 built-in lists across every decade and topic (`huddle.js` and `huddle-more.js`). Add or edit "name as many" lists. One answer per line; other spellings that should count go after ` / ` (a slash with spaces around it), like `Peter / Pete`.
- **Face-Off:** 32 decks built from the Face-Off list: picture decks (3D illustrations), Flags, U.S. States and Geography (outline maps), and fill-in-the-blank decks (Popular Books, Kids' Books, Idioms, Songs About Places, Movie Quotes). Open a deck to rename answers, add "also OK" answers, switch it off, add text clues, or **upload your own pictures** (pick several photos at once from a phone or computer; they're shrunk before upload and saved in the database). Tap a picture to make it the deck's icon.
- **Real photos:** in a deck, **Find photo** on any card searches Wikipedia and Wikimedia Commons (free-to-reuse photos) and saves the one you tap. **Find photos for all** gives every card that isn't already a real photo the best match (3D pictures included), about 2 seconds a card; it starts right away and adds a word from the deck's name ("dog", "bird") so ambiguous answers (Boxer, Turkey) find the right thing. **Paste answers** adds a list of cards at once, handy for new decks like Dogs. Extra cards in `server/data/faceoff-extra.js` are added to decks once, and the server finds their photos in the background after a deploy (marked NEW in the editor until you save the deck; set `HOTSEAT_AUTO_PHOTOS=off` to turn that off). The search runs from the game server, one request a second, as Wikimedia asks; each photo keeps its credit (photographer and license).
- Changes save right away, and the game uses them the next time it picks a question, even mid-game.

### Plainer photos: free stock photo keys (recommended)

Without a key, photo search uses Wikipedia, Wikimedia Commons and Flickr (paintings, maps and old scans are filtered out). For plain stock photos, add one or both free keys on Railway (**hot-seat** service → **Variables**). Never put keys in the code.

- `PEXELS_API_KEY`: sign up at https://www.pexels.com/api/ (200 searches an hour)
- `PIXABAY_API_KEY`: sign up at https://pixabay.com/api/docs/ (the key shows on that page once you're logged in)

Google closed its image search to new apps, so the photo search has a **Google Images** button instead: copy a picture there and paste it into the photo search window.

### Saving edits on Railway (do this once)

Edits are kept in a Postgres database, the same setup as Jaypardy:

1. In the Hot Seat project on Railway, click **+ New → Database → PostgreSQL**.
2. Open the **hot-seat** service → **Variables** → **New Variable** → add a reference: name `DATABASE_URL`, value `${{Postgres.DATABASE_URL}}`.
3. Railway redeploys. On first start the server adds all built-in questions (about 900) and huddle lists to the database. The deploy log says `[db] Postgres ready`.

Without a database the editor still works, but edits are saved to a file that Railway wipes on every redeploy (the editor shows a yellow warning when that's the case). Questions you edit or delete never come back on a redeploy; new questions added to the data files later still get picked up.

Face-Off pictures: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT), [OpenMoji](https://openmoji.org) (CC BY-SA 4.0), [flag-icons](https://github.com/lipis/flag-icons) (MIT), and state/country outlines drawn from US Census and Natural Earth data (public domain).

Spin Trivia questions marked "MillionaireDB" come from the [MillionaireDB question sheet](https://docs.google.com/spreadsheets/d/1-SYaM0xz_f7YLtMnIk6WkyDa78JOsk-mJD37diF-Vuc) by MrMartley64, picked from the easier levels and sorted into decade and topic.

## Adding questions

The easiest way is the question editor above. The built-in lists in `server/data/` are only used to fill a new database:

- `trivia.js` and `trivia-millionaire.js`: `{ d: "'80s", t: 'Movies', q: 'Question?', a: ['Correct', 'Wrong 1', 'Wrong 2', 'Wrong 3'], f: 'Optional fun fact' }`. The first answer is always the correct one; the game shuffles them. Decades: `'50s '60s '70s '80s '90s 2000s 2010s 2020s`. Topics: `Music Movies TV Sports News Pop Culture`.
- `huddle.js`: a prompt plus a list of answers, each with optional `alias` spellings. Matching already ignores "the", plurals, punctuation and one typo.
- `faceoff.js`: Face-Off decks. Each item has an answer (`n`) and either a picture (`img`, files in `client/public/fo/`) or a text clue (`text`), plus optional `alias` answers.


## TV sound

All sound comes from the TV page, after one click on "Click to start the show". The effects and music are made in the browser (`client/src/sound.js`); `client/src/showSounds.js` decides what plays when. The host can pick **All**, **No music** or **Off**, and **Test** it, in the lobby settings or the host tools.

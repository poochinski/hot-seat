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
- **Rounds run on a clock** (20 minutes by default; 15 or 25 in the lobby settings). When time is up, the turn in progress finishes and the round ends. Each round opens with a title card on the TV, and the clock starts when the host taps **Start round**.
  - **Round 1, King of the Hill:** Spin Trivia only.
  - **Round 2, Face-Off & Team Huddle:** the reels pick one or the other each turn (never more than two of the same in a row).
  - **Final round:** still to be decided. For now the game ends after Round 2.
- **The slot machine** picks each turn: GAME · DECADE · TOPIC.
- **Spin Trivia:** buzzer duel on the two hot-seat phones. Wrong answer = −50 and the other player gets a steal. If both miss or nobody buzzes, each team gets 20 seconds to talk and lock one answer (+50 each if right).
- **Face-Off:** picture naming with a chess clock (45 s each by default). The host taps ✓ or PASS on the iPad. First clock to zero loses. Moves the crown.
- **Team Huddle:** both teams talk and type a shared "name as many as you can" list. +25 per correct answer. The host can count close answers the game didn't match.
- **Old vs Young** is switched off for now (the code is still there for a later round).
- **Silent vote:** once a King has 2 straight wins, everyone not in the seat votes on their phone, in silence, to tilt the next spin. Each team counts as half the crowd. Crowd power: 40% at 2 wins, 60% at 3, 75% at 4+.
- **Bounty:** knocking off a King with 2+ wins pays 50 × their streak. **Legend:** 5 straight wins = +250, and the throne empties.
- **Quiet rules:** the bench doesn't help unless the screen says HUDDLE. The host has a −50 score button for blurting.

## Host tips

- After each spin the TV holds on the result ("Question coming up…") while the iPad shows the question and answer. Nothing appears on the TV or phones until the host taps **Show the question** (or **Start the huddle**). **Different question** swaps it before anyone sees it.
- Setting **Buzzers open**: *After a pause* opens them automatically once the question has been up for a few seconds; *When I tap* waits for the host, so you can read the question out loud first.
- Phones keep their seat if they lock or lose Wi-Fi. They rejoin by opening the page again.
- If someone says the answer out loud instead of tapping, the host can tap it for them.
- Host tools (on the iPad): new question, swap the challenger, skip the turn, fix scores, end the round after this turn, end the game, back to the lobby.

## Adding questions

All content lives in `server/data/`:

- `trivia.js`: `{ d: "'80s", t: 'Movies', q: 'Question?', a: ['Correct', 'Wrong 1', 'Wrong 2', 'Wrong 3'], f: 'Optional fun fact' }`. The first answer is always the correct one; the game shuffles them. Decades: `'50s '60s '70s '80s '90s 2000s 2010s 2020s`. Topics: `Music Movies TV Sports News Pop Culture`.
- `huddle.js`: a prompt plus a list of answers, each with optional `alias` spellings. Matching already ignores "the", plurals, punctuation and one typo.
- `faceoff.js`: picture decks. Each picture is an emoji with its name.

Excel / Google Sheets import is on the list for after the first test.

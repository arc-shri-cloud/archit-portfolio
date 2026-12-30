# Party Games

Browser party games at `/partygames/`: the Bollywood Emoji Quiz at `/partygames/emojiquiz/` and Dumb Charades at `/partygames/charades/` Movies Without Vowels at `/partygames/novowels/` Guess the Dialogue at `/partygames/dialogue/` Plot in One Line at `/partygames/plot/`, 3 Characters Only at `/partygames/characters/` and What Am I? (riddles for kids) at `/partygames/whatami/`. Plain HTML, CSS and JavaScript like the rest of the site: no build step.

```
partygames/
  index.html                  the games menu, plus "Join a game room"
  party.css                   shared look (charcoal and gold, light/dark)
  emojiquiz/
    index.html                the quiz page (setup, play, scores)
    questions.js              the question bank: one line per question
    quiz.js                   setup, host mode and solo mode
    room.js                   game room mode (players answer on their phones)
    quiz.css
  charades/
    index.html                Dumb Charades (one phone passed from actor to actor)
    titles.js                 the title list: Bollywood films, Hollywood films and kids' titles
    charades.js               setup, turns, timer and scores
    charades.css
  novowels/
    index.html                Movies Without Vowels (uses charades/titles.js and emojiquiz/quiz.css)
    novowels.js               setup, host mode, solo mode, timer and scores
    novowels.css
  dialogue/
    index.html                Guess the Dialogue (uses emojiquiz/quiz.css)
    dialogues.js              the dialogue list: one line per dialogue, with its film
    dialogue.js               setup, timed word reveals, host mode, solo mode and scores
    dialogue.css
  plot/
    index.html                Plot in One Line (uses emojiquiz/quiz.css)
    plots.js                  the film list: one line per film, with its plot in one silly sentence
    plot.js                   setup, host mode, solo mode, timer and scores
    plot.css
  characters/
    index.html                3 Characters Only (uses emojiquiz/quiz.css)
    films.js                  the film list: one line per film, with three of its characters
    characters.js             setup, timed name reveals, host mode, solo mode and scores
    characters.css
  whatami/
    index.html                What Am I? riddles for kids (uses emojiquiz/quiz.css)
    riddles.js                the riddles: two levels (ages 5 to 8 and 9 to 15), one line per riddle
    whatami.js                setup, host mode, solo mode, read-aloud, timer and scores
    whatami.css
api/party-config.js           hands the game room its Firebase web settings
```

## Dumb Charades

One phone goes to each team's actor in turn. The actor presses and holds to see the title, starts the clock and acts while the team guesses out loud.

- **Who's playing:** Adults (film names only, no songs: Bollywood, Hollywood or Both; Easy, Mixed or Tough and classics), Kids (animals, birds, actions, jobs, sports, cartoons) or Family (each turn picks a kids' title or a film).
- **Points:** 20 if the team gets it in the first half of the time, 10 after. Each turn has one free Pass to a new title. On the result screen the host can take points back, or give 10 for a guess that came in just as time ran out.
- **Titles:** add lines to `charades/titles.js`. Every film answer in the emoji quiz is also used, as a medium Bollywood title. A phone avoids repeating titles until it has shown the whole pile.
- Keeps the screen awake during a game where the browser allows it, and beeps in the last 5 seconds (can be set to Silent).

Keyboard: hold `Space` on the title button to peek, `S` start, `G` got it, `P` pass, `Enter` next.

## Movies Without Vowels

Film names with the vowels and spaces taken out: DLCHHTH is Dil Chahta Hai, 3 DTS is 3 Idiots (numbers keep a space). The full name shows once the answer is revealed.

- **Films:** Bollywood, Hollywood or Both; Easy, Mixed or Tough and classics. It uses the same film list as Dumb Charades (`charades/titles.js`) plus the emoji quiz's film answers, so a film added there shows up here too. Titles that squeeze down to one letter (Up, Uri) are left out.
- **Host a group:** one screen. Everyone shouts; the host taps Reveal, then the team or player who got it first (up to 6).
- **Solo:** type the film (spelling is forgiving, but typing the clue back doesn't count), tap "I know it" and say whether you had it, or open four options.
- **Points:** 20, halved by "Show the gaps" (puts the spaces back: DL CHHT H) and halved by "Show options", so 20, 10 or 5. Timer Off, 30 or 60 seconds, with a beep in the last 5 seconds.

Keyboard on the big screen: `G` show the gaps, `O` options, `Space` reveal, `1`–`6` give points, `0` nobody, `F` full screen.

## Guess the Dialogue

A famous Bollywood dialogue (under 10 words) starts as one blank per word. As the clock runs, the words fill in one at a time in a random order: the first at second 1, the last 2 seconds before time is up, the rest evenly between. So a longer line or a longer timer fills in more slowly.

- **Points:** 20 with no words showing, falling in steps of 5 as words fill in (never below 5). Show the film halves it. In host mode the host presses Space when someone shouts the line, which freezes the points, then taps who got it.
- **Timer:** 30, 45 or 60 seconds. **Solo:** type the line (spelling is forgiving) or press "I know it" and say whether you had it.
- **Adding dialogues:** one line in `dialogue/dialogues.js`: `['the line', 'the film']`, under 10 words.

## Plot in One Line

A whole film squeezed into one silly sentence ("Rich girl on a ship falls for a poor artist, and there was room on that door"). Players name the film.

- **Films:** Bollywood, Hollywood or Both. 10, 20, 30 or All.
- **Host a group:** one screen. The host reads the plot out, everyone shouts, and the host taps Reveal, then the team or player who got it first (up to 6).
- **Solo:** type the film (spelling is forgiving, and short names like DDLJ or K3G count), tap "I know it" and say whether you had it, or open four options.
- **Points:** 20, halved by "First letters" (shows each word's first letter and a dash for every other letter: D _ _   C _ _ _ _ _   H _ _) and halved by "Show options", so 20, 10 or 5. Timer Off, 30 or 60 seconds, with a beep in the last 5 seconds.
- **Adding films:** one line in `plot/plots.js`: `['the film', 'the plot in one line', ['other names']]`. Leave the film's name and its characters' names out of the plot.

Keyboard on the big screen: `L` first letters, `O` options, `Space` reveal, `1`–`6` give points, `0` nobody, `F` full screen.

## 3 Characters Only

Three characters from one Bollywood film appear one at a time: the first at second 1, the second at second 5, the third at second 10. Then there are 20 more seconds to name the film, so each round is 30 seconds.

- **Points:** 20 with one name showing, 10 with two, 5 with all three. In host mode the host presses Space when someone shouts the film, which freezes the points, then taps who got it (up to 6 teams or players).
- **Solo:** type the film (spelling is forgiving, and short names like DDLJ or K3G count) or press "I know it" and say whether you had it. 10, 20, 30 or All films.
- **Adding films:** one line in `characters/films.js`: `['the film', ['first name', 'second name', 'third name'], ['other names']]`. Put the least obvious character first and the giveaway last, and leave out a character whose name is the title.

Keyboard on the big screen: `Space` show the film, `1`–`6` give points, `0` nobody, `F` full screen.

## What Am I? (for kids)

A one-line riddle ("I have a trunk, but I never pack a bag") and the kids guess the animal, thing, place or cartoon.

- **Who's playing:** Ages 5 to 8 (easy clues, and they pick from four big emoji pictures with the name under each), Ages 9 to 15 (harder clues, and they type or shout the answer) or a Mix of both for siblings and cousins.
- **What to guess:** Everything, or just Animals and birds, Food, Things, Places and nature, or Cartoons and heroes. 10, 20, 30 or All.
- **Host a group:** one screen. The host reads the riddle out (or lets the page read it aloud), the kids shout, and the host taps Show the answer, then who got it first (up to 6 teams or players).
- **Solo:** ages 5 to 8 tap a picture and keep trying until they find it; ages 9 to 15 type the answer (spelling is forgiving, "an elephant" and Hindi names like haathi count), tap "I know it", or open four options.
- **Points:** 20, halved by "Another clue" and, for ages 9 to 15, by "Show options". For ages 5 to 8 each wrong picture halves the points instead. Never less than 5 for a right answer. Timer Off, 30 or 60 seconds, with a beep in the last 5 seconds.
- **Read aloud:** each riddle can be read out by the browser's voice (on by default, switch off in setup), and "Read it out" repeats it.
- **Adding riddles:** one line in `whatami/riddles.js`: `['answer', 'emoji', 'first clue', 'second clue', ['other names']]`, under its level and kind. Keep answers different across the whole bank, and keep each emoji different within its level and kind so the four pictures never look alike.

Keyboard on the big screen: `R` read out, `C` another clue, `O` options (ages 9 to 15), `Space` answer, `1`–`6` give points, `0` nobody, `F` full screen.

## No repeats

Every game deals its questions like a shuffled deck, kept on each device: nothing comes back until the whole bank for that setting has been played, across games and page reloads. When the bank runs out a new round of the deck starts, and the newer half of the last round goes to the back so nothing repeats straight after itself.

## Adding questions

Open `emojiquiz/questions.js`, copy a line and change it. The comment at the top explains each field.
Use `+`, `=`, `×`, `&` and `,` between emoji groups (with spaces around them), and `{से}` for Hindi or English letters.

## Game modes

Points: 20 for a right answer, halved for each help used. The hint halves them and Show options halves them, so using both gives 5.

- **Host a group**: one screen (TV or laptop). Teams shout answers; the host can tap Hint or Show options, then Reveal and the team that got it.
- **Solo**: one phone. Tap "I know it" and say whether you had it, or open the four options and pick one. Best score is kept on that phone.
- **Game room**: the big screen shows a 4-letter code and a QR code. Players open `architshrivastava.in/partygames`, tap Join, and type the title on their phone (spelling is forgiving) or open four options for half the points.
  The first three right answers also get 5, 3 and 1 bonus points.

Keyboard on the big screen: `H` hint, `O` show options, `Space` reveal / next, `1`–`4` give points to a team, `0` nobody, `F` full screen.

## Switching on the game room (Firebase)

Host mode and Solo work without this. The game room needs a Firebase Realtime Database (free Spark plan is plenty).

1. In the [Firebase console](https://console.firebase.google.com/), open the project you want to use (the Party Games app's project is fine) or create one.
2. **Build → Realtime Database → Create database**. Pick a location (asia-southeast1 is closest to India) and start in **locked mode**.
3. In the database's **Rules** tab, paste the rules below and **Publish**.
4. **Project settings → General → Your apps → Add app → Web (</>)**. Give it a name like "architshrivastava.in". You don't need Firebase Hosting. Copy the values from the `firebaseConfig` it shows.
5. In **Vercel → archit-portfolio → Settings → Environment Variables**, add these for Production and Preview:

   | Name | Value from firebaseConfig |
   |---|---|
   | `FIREBASE_API_KEY` | apiKey |
   | `FIREBASE_AUTH_DOMAIN` | authDomain |
   | `FIREBASE_DATABASE_URL` | databaseURL |
   | `FIREBASE_PROJECT_ID` | projectId |
   | `FIREBASE_APP_ID` | appId |

6. Deploy again. Opening `/api/party-config` should now show the settings, and Game room will work.

Firebase web settings are meant to be public (every Firebase website ships them to the browser). What protects the data is the rules:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "emojiQuizRooms": {
      "$code": {
        ".validate": "$code.matches(/^[A-Z]{4}$/)",
        ".read": true,
        ".write": "!data.exists() || data.child('createdAt').val() > now - 21600000",
        "players": {
          "$pid": {
            ".validate": "newData.child('name').isString() && newData.child('name').val().length <= 16"
          }
        },
        "answers": {
          "$i": {
            "$pid": {
              ".validate": "(newData.child('c').isNumber() && newData.child('c').val() >= 0 && newData.child('c').val() <= 3) || (newData.child('t').isString() && newData.child('t').val().length <= 60)"
            }
          }
        }
      }
    }
  }
}
```

Rooms can only be changed for 6 hours after they're made. Old rooms stay in the database; they're tiny, but you can delete `emojiQuizRooms` from the console now and then.

## Testing the game room without Firebase

Add `?backend=local` to the quiz address, e.g. `/partygames/emojiquiz/?backend=local`.
Rooms then work between tabs of the same browser only: start a room in one tab and join from another tab with `?join=CODE&backend=local`.

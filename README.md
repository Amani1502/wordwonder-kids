# WordWonder
Kids' word website (ages 4–10): letter drawing, US and Indian voices, English + Hindi meanings, pictures, a game.

## Run it
Unzip, then double-click `index.html`. Or serve it: `python3 -m http.server 8000` and open http://localhost:8000
Internet is needed for new words and photos. No install, no API keys.

## Architecture
    Browser (static site, no server, no database)
    index.html ── header, search, page container
    css/style.css ── sky theme, works on phones
    js/app.js ──── router (#/word/apple) and all pages
         ├── data.js     60 picture words, US/India lists, safety filter
         ├── letters.js  stroke paths, writing animation, finger tracing, stars
         ├── speech.js   device voices (en-US, en-IN, hi-IN)
         ├── art.js      original mascots and floating islands
         └── api.js ──── dictionaryapi.dev (meanings, audio)
                         MyMemory (Hindi for new words)
                         Wikipedia (photos)
                         Datamuse (A–Z lists, spelling help)
    localStorage ── stars, photo setting

Flow: type a word → #/word/<word> → letters drawn → hand-written entry if we have one,
online lookup otherwise → meaning, Hindi, picture.

## Add a word
In `js/data.js` add one line under a topic:
`word|syl-la-bles|emoji|meaning|example|hindi|Wikipedia title (or empty)`

## Put it online
Upload the folder to Netlify, Vercel or GitHub Pages. No build step.

## Limits
- Voices depend on the device; some have no Indian or Hindi voice.
- Free services can be slow, rate limited or offline.
- The safety filter is basic. Have someone check the Hindi before wide use.

# Child homepage

Browser start page for a 9-year-old (trilingual FR / EN / PT), used in Microsoft Edge on a Windows 11 child account with Microsoft Family Safety.

- Live: https://nelson-ph.github.io/child-homepage/ (GitHub Pages, branch `main`, root; `.nojekyll` present — keep it, Jekyll build failed without it).
- Repo: https://github.com/nelson-ph/child-homepage (public). Push to `main` = deploy in ~1 min.

## Child's interests

Drawing / painting, writing stories, fantasy and legends. Content should lean that way.
Parent also wants moral values taught through tales, with African / Caribbean roots (family heritage).

## Design rules (agreed with parent)

- Calm, one screen, not distracting: no animations, no points/streaks/badges, soft colours, big tap targets.
- One language at a time; FR/EN/PT buttons, choice saved in `localStorage` (default from `navigator.language`, fallback FR).
- Content changes on each load (random), so it stays fresh.
- Links open in the same tab (fewer tabs).
- No flag emojis: Windows/Edge shows them as letters. Language buttons use inline SVG flags + text label (FR/EN/PT).
- No external assets, APIs, fonts, analytics. Everything inline in `index.html`, except `vocab.json` and `proverbs.json` (same origin, fetched; page falls back to `W` if they fail, e.g. opened as a local file). Page must still work with JS off (static fallback tile list).
- HTML, not Markdown: browsers show `.md` as raw text.

## Page structure (`index.html`, single file)

1. Greeting (random per language) + language buttons.
2. Search box → Qwant Junior (`https://www.qwantjunior.com/?q=`).
3. Creative prompt box: random "Write a legend: who + where + what" or "Draw: who + where" (`P` object, includes African/Caribbean folk-tale characters: Anansi, Compère Lapin, tortoise, griot, baobab); 🎲 button rerolls. ~2 in 10 loads show a values question (`T[lang].values`), ~2 in 10 a general activity (`T[lang].ideas`).
4. Daily vocabulary (`vocab.json`, see below), shown above the word box. Mon–Sat: next 5 words in file order (date-based, nothing stored, wraps around). Sunday: weekly review, 5 random of that week's 30 words, translations + example hidden in `<details>`, 🎲 for 5 others. Current language word bold, other two languages small, example sentence in current language, prompt to write a sentence. Texts in `T[lang].vocab`.
   Word box below: proverb of the week from `proverbs.json`, every load, same one all week (Monday start), file order, wraps. Labels/quotes in `VL`. If `proverbs.json` fails and `vocab.json` too, it shows the word of the day instead: curated kid-safe list, 10 words per language (`W` object). External random-word API was rejected (English only, unfiltered, extra allow-list domain).
5. Tiles: one random site per subject from `SITES` (`t` subject, `i` emoji, `n` name, `u` URL). Subject `art` is always first, shown wide/pink (`.feature`). 🔄 button reshuffles.
6. One-line safety reminder (password / money / download → ask an adult).

Subjects: math, fr, en, pt, code, world, art, tales (African tales & values). Labels per language in `T[lang].subj` — add one there when adding a subject.

## Animal gallery (`animals.html`)

Separate page (keeps the homepage one calm screen), linked by a last tile on the homepage. Same-origin `fetch("animals.json")` (like `vocab.json`; does not work from `file://`), saved copy in `localStorage` (`animals-json`) shown first, then refreshed. Photos are local files in `img/animals/` (so no new allow-list domain). Router is `#<id>` for the detail view. Emoji shown if a photo fails.

- `data/seed/*.json` = hand-written text (source of truth). `data/taxonomy.json` = category / habitat / tag labels.
- `scripts/build-animals.mjs` (run locally, macOS `sips`) merges them into `animals.json` and downloads photos from Wikimedia Commons with licence and credit. Never edit `animals.json` by hand. See README.
- Tag `endangered` (`"r":1` in seed) = IUCN Vulnerable or worse; shown as "needs protection".
- Photo credits are text, not links, on purpose: commons.wikimedia.org is not on the allow-list.

## Map quiz (`geography.html`)

Own page embedding an iframe of `world-geography.com/<continent>-map-quiz/?embed=1`. Continent of the week (Monday start): africa, americas, europe, asia, oceania, cycling. Homepage tile shows ~1 load in 3 (`Math.random() < 0.34`). Only page with an external asset; `world-geography.com` must be on the allow-list. Quiz UI is English only.

## Other files

- `vocab.json`: trilingual words. Each word: `id` (unique, never reuse), `category` (key of `categories`), `english`, `portuguese` (European PT, nouns with article), `french` (nouns with article), `example` {english, portuguese, french}. Words are interleaved by category so each day mixes topics; append new words in the same mixed order. Order change shifts which words fall on which day.
- `proverbs.json`: African / Caribbean proverbs. Each: `id`, `text`, `origin`, `meaning`, each {english, portuguese, french}. Appending is safe; reordering changes which week shows which.
- `.claude/launch.json`: local static server (`python3 -m http.server 8765`) for testing; `fetch` needs http, not `file://`.

- `bookmarks.html`: Edge-importable favourites, grouped by subject.
- `SETUP-GUIDE.txt`: Edge start-page + Family Safety setup, and the domain allow-list.
- `README.md`: public overview + how to edit/publish.

When adding or removing a site, keep `SITES`, `bookmarks.html` and the allow-list in `SETUP-GUIDE.txt` in sync. Allow-list must also contain `nelson-ph.github.io`.

## Not yet done

- Not tested on the real Edge / Windows child account.

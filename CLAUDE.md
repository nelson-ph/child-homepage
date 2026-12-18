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
- No flag emojis: Windows/Edge shows them as letters. Use text labels.
- No external assets, APIs, fonts, analytics. Everything inline in `index.html`. Page must still work with JS off (static fallback tile list).
- HTML, not Markdown: browsers show `.md` as raw text.

## Page structure (`index.html`, single file)

1. Greeting (random per language) + language buttons.
2. Search box → Qwant Junior (`https://www.qwantjunior.com/?q=`).
3. Creative prompt box: random "Write a legend: who + where + what" or "Draw: who + where" (`P` object, includes African/Caribbean folk-tale characters: Anansi, Compère Lapin, tortoise, griot, baobab); 🎲 button rerolls. ~2 in 10 loads show a values question (`T[lang].values`), ~2 in 10 a general activity (`T[lang].ideas`).
4. Word of the day: curated kid-safe list, 10 words per language (`W` object). External random-word API was rejected (English only, unfiltered, extra allow-list domain). ~1 load in 3 shows a proverb of the day instead (`V` object: African and Caribbean proverbs with origin + meaning).
5. Tiles: one random site per subject from `SITES` (`t` subject, `i` emoji, `n` name, `u` URL). Subject `art` is always first, shown wide/pink (`.feature`). 🔄 button reshuffles.
6. One-line safety reminder (password / money / download → ask an adult).

Subjects: math, fr, en, pt, code, world, art, tales (African tales & values). Labels per language in `T[lang].subj` — add one there when adding a subject.

## Other files

- `bookmarks.html`: Edge-importable favourites, grouped by subject.
- `SETUP-GUIDE.txt`: Edge start-page + Family Safety setup, and the domain allow-list.
- `README.md`: public overview + how to edit/publish.

When adding or removing a site, keep `SITES`, `bookmarks.html` and the allow-list in `SETUP-GUIDE.txt` in sync. Allow-list must also contain `nelson-ph.github.io`.

## Not yet done

- Not tested on the real Edge / Windows child account.

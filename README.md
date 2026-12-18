# Child homepage

Calm, one-screen browser homepage for a 9-year-old (FR / EN / PT).

- Big search box (Qwant Junior).
- 6 tiles: one site per subject, picked at random on each load. "Other ideas" reshuffles.
- Creative prompt (draw / write a legend) built from random pieces; "New idea" button. Sometimes a general activity instead.
- 5 words of the day from `vocab.json` (EN / PT / FR + example sentence, child writes a sentence with each); Sunday = weekly review.
- Proverb of the week from `proverbs.json` (African / Caribbean, with origin and meaning).
- Language buttons (FR/EN/PT); choice remembered in the browser.
- Single `index.html`, no external assets, no tracking. Works without JavaScript (shows a fixed list).

## Why HTML (not Markdown)

Browsers do not render Markdown as a page: a `.md` homepage shows raw text in Edge.
HTML is what the browser displays, and it allows the random tiles and language switch.
Markdown is kept only for this README (GitHub renders it).

## Edit the sites

Open `index.html`, edit the `SITES` list in the `<script>` (`t` = subject, `i` = emoji, `n` = name, `u` = URL).
Keep the allow-list in `SETUP-GUIDE.txt` and `bookmarks.html` in sync.

## Edit the vocabulary

Add entries to `words` in `vocab.json` (`id`, `category`, `english`, `portuguese`, `french`, `example` in the three languages). Proverbs: add to `proverbs.json` (`id`, `text`, `origin`, `meaning`, each in the three languages). Test locally with `python3 -m http.server` (the page cannot read the JSON when opened as a file).

## Publish on GitHub Pages

```
git init && git add . && git commit -m "Child homepage"
gh repo create child-homepage --public --source . --push
gh api repos/{owner}/child-homepage/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```

Then set `https://nelson-ph.github.io/child-homepage/` as the Edge start page and add `nelson-ph.github.io` to the Family Safety allow-list.

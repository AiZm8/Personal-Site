# aizm.dev

My portfolio. This is step 0 of the plan: a plain, fast site with Home, Projects, one page per project, About and a "not found" page. A flat day sky, one paper panel per page, and the train line at the bottom with the train waiting at the current stop. No JavaScript is sent to the browser.

Built with Astro 7 and strict TypeScript, deployed to GitHub Pages by GitHub Actions. The plans it follows (`phase-0-plain-portfolio.md`, `design-language.md`, `portfolio-decisions.md`) live outside this repository.

## Run it

Needs Node 22.23.4 or newer, and not an odd-numbered version. Node 24 is what the deploy uses.

```sh
npm ci                    # install exactly what package-lock.json lists
npm run dev               # http://localhost:4321, reloads as you edit
npm run build             # type check, then build into dist/
npx playwright install chromium   # once, for the tests
npm test                  # 64 browser tests against the built site (run npm run build first)
npm run lhci              # Lighthouse speed and accessibility limits (also needs a build)
```

If an AI coding tool runs these, Astro may start its server in the background and return at once. `ASTRO_DEV_BACKGROUND=0` (or `ASTRO_PREVIEW_BACKGROUND=0`) keeps it in the foreground. The test config already sets the second one.

## Put it on GitHub Pages

1. Create a **public** repository named `<your-username>.github.io`, so the site works at that address before the domain is connected. Push this folder to its `main` branch.
2. In the repository, open Settings, then Pages, and choose **GitHub Actions** as the source.
3. Every push to `main` now runs the checks (types, build, browser tests, Lighthouse) and publishes the site only if they all pass. The workflow is `.github/workflows/deploy.yml`.
4. Connecting `aizm.dev` is in `phase-0-plain-portfolio.md`, section 5.10. If email forwarding is set up at Porkbun, keep its MX records when you point the domain at GitHub.

## Before you share it

These are placeholders or guesses to replace:

| What | Where |
|---|---|
| The résumé | `public/resume.pdf` is a placeholder. Save yours over it with the same name, without your phone number or home address. |
| The GitHub link | `github` in `src/data/site.ts` |
| The email | `hello@aizm.dev` in `src/data/site.ts` works once the forward is set up at Porkbun |
| The MapleStory page | `src/content/projects/maplestory-scraper.md`: the date is a guess, and the repo link is left out until there is a real one (`links: { repo: https://... }`) |
| The words | Home (`src/pages/index.astro`) and About (`src/pages/about.astro`) are drafts from the planning docs. Rewrite them in your own voice. |

## Add a project

One Markdown file in `src/content/projects/`. The file name becomes the address: `my-thing.md` is `/projects/my-thing/`.

```md
---
title: My thing            # at most 60 characters
summary: One sentence.     # at most 140 characters, or the build fails
date: 2026-01-15
order: 2                   # lower comes first, 100 if left out
links:
  repo: https://github.com/you/my-thing
  live: https://example.com
draft: false               # true keeps it off the site
---

## Why I built it

The story, in plain Markdown.
```

## How it fits together

| Path | What it is |
|---|---|
| `src/data/site.ts` | Site details and the list of stops, in the order of travel. The nav and later the world read it. |
| `src/layouts/Base.astro` | The page skeleton: `div#world` (the sky), `nav.line` (the train line), `main#page` (the paper) and the footer. Later steps depend on these staying as they are. |
| `src/components/TrainLine.astro` | The three stops. The current one carries `aria-current="page"`. |
| `src/styles/tokens.css` | Every colour, size and shape token. No colour is written anywhere else. |
| `src/styles/base.css` | Element and component styles |
| `src/world/tempo.ts` | The beat (100 BPM, so 600 ms) and the easing curves, written onto `<html>` by the layout |
| `src/content/projects/` | One file per project |
| `tests/plain.spec.ts` | The acceptance tests, on a phone and a desktop screen |

## Fonts

Lora (for everything you read, renamed "Reading Serif" inside its file because its licence reserves the name for unmodified copies), Anybody (labels) and Zen Maru Gothic (Japanese, from step 3). All three are under the SIL Open Font License, and each family's licence sits next to its files in `src/assets/fonts/`. The small files were made from Google's font repository with `scripts/subset-fonts.py`, which also draws the 艾 favicon. To remake them, put the downloaded fonts in a folder and run:

```sh
pip install fonttools brotli
python3 scripts/subset-fonts.py <folder of downloaded fonts> src/assets/fonts public/favicon.svg
```

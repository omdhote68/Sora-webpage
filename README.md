# SoraSignals landing page (concept)

A redesigned landing page built for the SoraSignals hiring assignment. Not the official site.

**Live link:**(https://sora-webpage.vercel.app/)

## Stack
Plain HTML, CSS and JavaScript. No build step and no framework, so it loads fast and every line is easy to explain.

## Run locally
    python3 -m http.server 8000

Then open http://localhost:8000

## Structure
- `index.html`: page content
- `css/styles.css`: design tokens, layout, light and dark themes
- `js/main.js`: theme, menu, fee calculator, sample scanner

## Design decisions
- The main idea is "a gap is not profit until fees are paid", so the hero is a calculator that shows it.
- One blue for actions; green and red only mean profit and loss; amber shows what fees take.
- The scanner demo covers search, filters, sorting, watchlist, order book depth, execution planner and spread history.
- Accessibility: skip link, visible focus, labelled controls, reduced-motion support.

## Data
All market numbers, fee values and paid-plan prices are sample placeholders.
The slippage model is deliberately simple and for illustration only.

## Deploy
- GitHub Pages: push to a public repo, then Settings > Pages > Deploy from branch `main`, folder `/`.
- Netlify: drag this folder onto https://app.netlify.com/drop

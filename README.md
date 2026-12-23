# Arindam Mahapatra: portfolio

A mosaic-themed portfolio site: each project is one tile. Plain HTML, CSS and JavaScript, with no framework and no build step.

Address once GitHub Pages is on: https://buildbyarindam.github.io/

## Features

- Project tiles and case studies built from one data file. Each case study has its own address (for example `#tessera`).
- Skill filter that lights matching tiles; the choice is kept in the address (`?skills=docker`).
- Skills section where each listed skill links to a project, entry or file.
- "30-second view": a printable summary built from the same data.
- Light and dark themes. Follows the system until the visitor picks.
- Motion is switched off for visitors who ask for reduced motion.
- A custom 404 page.

Without JavaScript the text sections still show, and the Projects section links to GitHub.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page text and structure |
| `styles.css` | All styles, light and dark |
| `app.js` | Tiles, case studies, theme, filter, summary view, copy button, section reveal |
| `projects.js` | All project text |
| `404.html` | Page for missing addresses |
| `assets/` | Fonts, icons and the link preview image |
| `robots.txt`, `sitemap.xml`, `favicon.ico` | Search and browser files |

## Run it on your computer

    python3 -m http.server 8000

Then open http://localhost:8000. Opening `index.html` directly from disk also shows the page, but the 404 page needs a server.

## Add a project

Add one entry to the list in `projects.js`, copying an existing one. The order of the list is the order of the tiles. Use a short lower-case `id` that is not the same as a section id. Set `tile: false` to keep an entry without showing it. Everything in this file is public, shown or not.

The tile layout was designed for five projects. Check it at phone and desktop widths after adding one.

## Publish

In the repository, open Settings > Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

## How it was built

Designed and coded with help from Claude (an AI assistant). [TODO: say what you decided, wrote and checked yourself.]

## Credits

Fonts: Inter and Bricolage Grotesque, SIL Open Font License (licence files in `assets/fonts/`).

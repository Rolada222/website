# MTARISE website V2: how it works

Built by R.G.FORGE (discord channel 1554904443055509504) for MTARISE Construction Ltd. Version 2.0.1, 30 November 2026.

A static site with no server and no database. The `.html` pages in the repo root are **generated**. Edit the
sources here, then rebuild. Do not edit the root pages by hand: the next build overwrites them.

| What | Where |
|---|---|
| Company facts, services, FAQ, projects, reviews | `_build/site.json` |
| Page text (home, about, quote, ...) | `_build/pages/*.html` |
| Header, footer, SEO tags, service pages, case-study pages | `_build/build.py` |
| Look (colours, fonts, layout) | `assets/css/site.css` |
| Menu, forms, before/after slider | `assets/js/site.js` |
| Drawings (illustrative, from the brochure toolkit) | `assets/art/*.svg` |

## Rebuild

    python3 _build/build.py

The build refuses to publish:
- a project without `"client_permission": true` and `"photos_genuine": true`
- a review without `"permission": true`
- unproven claims on any page: years in business, "since 20xx", 500+ / 120+ / 100%, guarantees or warranties,
  RECI / RGII / SEAI, star ratings, awards. Exit code 2 lists the line it found.

## Adding a real project

Put the photos in `images/projects/` (JPG, about 1600 px wide, under 400 KB), then add an entry to `projects` in
`site.json` (the format is in `_projects_help`). Use `before` and `after` photos to get the comparison slider. Rebuild.
The project gets its own page, a card on "Our work" and a sitemap entry.

## Forms

The quote and contact forms open the visitor's email app with the enquiry filled in, addressed to anto@mtarise.com.
On phones, the "Share with my files" button attaches the chosen photos. Nothing is stored on the website. Each
enquiry email includes the first page visited and the referring site or campaign, which shows where enquiries come from.

## Deploy and rollback

- Render publishes the `main` branch. Work on a branch; merge to `main` only after approval.
- Restore point from before V2: git tag `backup-2026-11-30-before-prompt` (commit c6f6a57).
  To roll back the live site, run `git checkout main && git reset --hard backup-2026-11-30-before-prompt && git push --force-with-lease`,
  or revert the merge commit.
- The old chatbot (`chatbot.js`) and the old photos (`images/`) are kept but no longer used.

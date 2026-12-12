# Darshna Vishrolia — banking portfolio

Static, responsive portfolio for financial reporting, compliance risk, and internal audit roles. The site uses HTML, CSS, and JavaScript modules without frontend build dependencies.

## Preview

Run `python3 -m http.server 4173 --bind 127.0.0.1` from this directory, then open http://127.0.0.1:4173. Use a local server because the interactive examples load JavaScript modules.

## Content and maintenance

- `scripts/build_site.py` generates the homepage and four case-study pages. Edit its text and run `python3 scripts/build_site.py`.
- `assets/css/site.css` contains the responsive styles.
- `assets/js/models.mjs` contains the fictional source data and analysis rules.
- `assets/js/site.mjs` connects chart clicks, keyboard actions, navigation. `assets/js/dashboard-view.mjs` owns the dashboard calculations, selection state, SVG layout, and record explanations.
- `assets/files/Darshna_FinAnalyst_Resume.pdf` is the résumé used by the website.
- `assets/downloads/` contains the Excel workbook, CSV inputs, and runnable SQLite examples.
- `scripts/build_workbook.mjs` regenerates the downloads using `@oai/artifact-tool`. Run with Node.js in an environment where that package is installed. The checked-in downloads are sufficient to run the site; the workbook generator is optional for maintenance.
- `scripts/verify.py` checks links, analysis outputs, and exported workbook values. Run after rebuilding the site and workbook.

The homepage and four case pages have page-specific metadata, a sitemap, accessible labels, keyboard focus styles, and reduced-motion support. `page1.html` redirects the previous blank page to selected work.

## Dashboard walkthroughs

Each case page explains the analytical purpose, shows a four-step GIF walkthrough, and places the interactive dashboard after the downloads. The homepage cards show real dashboard previews. Charts act as selectors; clicking the selected item again clears it. All dashboard state is temporary and never changes the source data.

To rebuild the GIFs: run `node scripts/build_dashboard_previews.mjs` with a Node runtime that has a compatible `sharp` installation, then `python3 scripts/encode_dashboard_gifs.py` with Pillow installed, then `python3 scripts/build_site.py`. GIF frames come from the same SVG rendering and calculation code as the live dashboard. They are rendered demonstrations, not recordings of Power BI or Tableau.

Run `node scripts/check_dashboards.mjs` to check chart-selection logic, totals, record details, pagination, missing values, and case-page placement. GIFs play automatically and loop continuously every 7.5 seconds, with click-location pointers and explanatory captions. Case pages load the GIF directly, without a playback button or JavaScript playback dependency.

## Content boundaries

The historical employer is Dena Bank (now Bank of Baroda). SWO-B is the official classification; financial reporting and compliance were the primary rotations. The 500,000+ figure is the zone's customer-ID population, not a count of duplicates or records personally processed.

The first two projects reconstruct duties using fictional data. The KYC case combines confirmed experience with a fictional matching example. The fourth project is explicitly a simulated controls review. The web widgets are custom examples, not native Power BI or Tableau dashboards. No Python skill is claimed on the website or résumé.

The supplied SOQ contains conflicting vacancy references and unconfirmed outcome metrics. Its three-week cleanup and five-week migration accounts may describe one program. Those figures are not presented as verified results. The consolidated review and editable résumé text are available in the local `output/resume/` folder.

## Hosting

The existing `CNAME` is preserved. Deploy the static site through the repository's existing hosting process when publication is authorized. Local edits do not update the public website by themselves.

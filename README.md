# Japan & South Korea Family Trip App

A small, mobile-friendly itinerary app built with plain HTML, CSS, and JavaScript.

## Run it
1. Unzip the folder.
2. Open `index.html` in a browser. (For best results, use a local server such as VS Code Live Server.)
3. Your edits save automatically in that browser.

## What it does
- Includes the full itinerary from the supplied PDF for Dec 20, 2026–Jan 3, 2027.
- Tokyo, Kyoto, and Seoul day views.
- Search and city filters.
- Add, edit, and delete itinerary items.
- Confirmed / Planned / To Do statuses.
- Trip-level checklist.
- Export and import JSON backups.

## Important: sharing with family
This first version stores changes in the browser's local storage. That means it works immediately, but edits do **not** automatically sync to another person's phone or computer yet. Use Export / Import to pass a snapshot between devices.

The next technical step for shared live editing is connecting a Supabase database and adding family sign-in. I have intentionally left that out of this first working version so you can open and use the app right away without creating accounts or configuring credentials.

## Project structure
- `index.html` — page structure
- `css/styles.css` — visual design and responsive layout
- `js/itinerary.js` — original trip data
- `js/app.js` — app behavior (rendering, editing, search, backup)

## Git / GitHub / Netlify
- Put this folder in a Git repository.
- Push the repository to GitHub.
- In Netlify, choose **Add new site → Import an existing project**, connect the GitHub repository, and deploy.
- Build command: leave blank.
- Publish directory: `.`

Every time you push a change to the connected GitHub repository, Netlify can redeploy the site automatically.

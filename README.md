# Marcin Domagała · Engineering portfolio

A static, dependency-free portfolio with project source links, a procedural canvas study and a bilingual guide. Node 20+.

- `npm start` serves the site at http://127.0.0.1:3000.
- `npm test` exercises the guide and its fallback paths.
- `npm run build` copies the deployable site into `build/`.

## How the guide works

The guide maps visitor questions to curated project and experience records in `site/guide.js`. For English questions it can use an already-installed browser language model via the Prompt API. It validates the returned record ID and renders the associated portfolio text and source. Polish queries and browsers without a ready model use weighted local search. No API key, external request, model download or conversation storage is required.

The new application lives in `site/`. Vercel uses the explicit build settings in `vercel.json`.

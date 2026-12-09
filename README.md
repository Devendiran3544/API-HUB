# API HUB

A zero-cost, searchable directory of public APIs powered by the community-maintained [public-apis](https://github.com/public-apis/public-apis) catalogue.

## Features
- Live catalogue sync from the upstream Markdown README
- Search API names, descriptions, and categories
- Filter by authentication, HTTPS, and CORS support
- Browse categories, save favourites, and discover a random API
- Open official API documentation in a new tab
- Export the currently filtered results as JSON or CSV
- Responsive interface; no backend or API key required

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Data and attribution
API records are parsed in the browser from the upstream public-apis README. This project is an independent explorer and is not affiliated with the maintainers of that catalogue. Individual APIs have their own terms, availability, and authentication requirements. Verify details with each provider before use.

Upstream data: https://github.com/public-apis/public-apis  
Upstream licence: MIT (see upstream repository for current terms).

## Deploy
The included GitHub Actions workflow builds the app and publishes the `dist` directory to GitHub Pages. Enable Pages in repository settings and select **GitHub Actions** as the source.

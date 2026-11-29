# The Scam Archive

An English-language crypto case archive with 26 HTML pages, portraits and source citations, an image-stamping lab, an interactive Black Diploma, and a public Solana wallet viewer.

## Run locally

Requires Node.js to regenerate pages and Python 3 for the local web server.

```sh
node build-pages.mjs
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000/>. The checked-in `dist/` directory is ready to serve as a static website.

## Project layout

- `build-pages.mjs` and `templates/home.html` generate the page markup.
- `dist/cases.js` contains the case and source records.
- `dist/app.js`, `dist/wallets.js` and `dist/style.css` provide interactions and styling.
- `dist/config.js` holds public project settings. An empty mint keeps project balances and the draw in specimen mode.
- `dist/assets/people/credits.html` contains the photograph credits, and `dist/assets/licenses/` contains font notices and terms.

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

## Managed site and admin

Use Node.js 24 or newer. Start the archive from the repository root:

```sh
export ADMIN_PASSWORD="$(openssl rand -hex 24)"
printf 'Admin password: %s\n' "$ADMIN_PASSWORD"
node server.mjs
```

Open <http://localhost:8000/admin/> and sign in as `admin`. Keep the generated password in a password manager for future restarts. Set `ADMIN_USER` to use a different username. Sessions expire after 8 hours or when the server restarts. Serve the production site through HTTPS with a reverse proxy and set `ADMIN_COOKIE_SECURE=1` for HTTPS-only admin cookies. The default bind is `127.0.0.1:8000`. Set `BIND_HOST` and `PORT` if the deployment requires different values.

Mount a persistent volume for `data/`, or point `ARCHIVE_DB` to a persistent SQLite file. Back up the database using SQLite's backup facilities. The first run imports the original public articles. Existing article URLs remain stable after title edits. A due scheduled article becomes public on the next site or editor request. Moving an article to draft removes it from the public site. The editorial position controls the managed catalog and featured carousel. The featured flag includes a case on the home page and in the daily dossier rotation.

The wallet settings apply to the public Top Wallets board. Balances and rank come from the existing Solana RPC scan. Configure a suitable read-only RPC endpoint in `dist/config.js` if the default endpoint limits those scans.

The analytics dashboard shows visits per browsing tab after 30 minutes of inactivity, page views, internal link clicks, and outbound link clicks. Clicks count link activation. Analytics uses browser session storage, records daily totals for 30 days, honors Do Not Track and Global Privacy Control, and drops link queries and fragments. The application stores no analytics identifiers or IP addresses. Reverse proxy logs are configured separately.

Serve the managed site with `node server.mjs` to enable all three admin features. The static workflow above still serves the checked-in archive independently.

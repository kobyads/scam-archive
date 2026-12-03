import {createServer} from 'node:http';
import {mkdirSync, readdirSync, readFileSync} from 'node:fs';
import {resolve, dirname, extname} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {renderPages, output} from './build-pages.mjs';
import {adminAuth} from './admin/auth.mjs';
import {articleFrom, seedArticles, walletSettings} from './admin/model.mjs';

const {ADMIN_PASSWORD, ADMIN_USER = 'admin', PORT = '8000', BIND_HOST = '127.0.0.1'} = process.env;
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 24) throw new Error('Set ADMIN_PASSWORD to a random password of at least 24 characters.');
const dbPath = process.env.ARCHIVE_DB || 'data/archive.sqlite';
const filename = dbPath === ':memory:' ? dbPath : resolve(dbPath);
if (filename !== ':memory:') mkdirSync(dirname(filename), {recursive: true, mode: 0o700});
const db = new DatabaseSync(filename);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS editor (id INTEGER PRIMARY KEY, version INTEGER NOT NULL, body TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS analytics (
    day TEXT NOT NULL, kind TEXT NOT NULL, page TEXT NOT NULL, target TEXT NOT NULL,
    count INTEGER NOT NULL, PRIMARY KEY (day, kind, page, target)
  );
`);
db.prepare('INSERT OR IGNORE INTO editor VALUES (1, 0, ?)').run(JSON.stringify({
  articles: seedArticles(), wallets: {mint: null, limit: 20, excluded: []}
}));
const select = db.prepare('SELECT version, body FROM editor WHERE id = 1');
const update = db.prepare('UPDATE editor SET version = version + 1, body = ? WHERE id = 1 AND version = ?');
const count = db.prepare(`INSERT INTO analytics VALUES (?, ?, ?, ?, 1)
  ON CONFLICT(day, kind, page, target) DO UPDATE SET count = count + 1`);
const cutoff = () => new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
const prune = db.prepare('DELETE FROM analytics WHERE day < ?');
prune.run(cutoff());
setInterval(() => prune.run(cutoff()), 3600000).unref();

function editor() {
  while (true) {
    const {version, body} = select.get();
    const state = JSON.parse(body);
    let due = false;
    for (const article of state.articles) {
      if (article.status === 'scheduled' && Date.parse(article.publishAt) <= Date.now()) {
        article.status = 'published';
        due = true;
      }
    }
    if (!due) return {...state, version};
    update.run(JSON.stringify(state), version);
  }
}

let publicSite;
function site() {
  const {version, articles, wallets} = editor();
  if (publicSite?.version === version) return publicSite;
  const published = articles.filter(article => article.status === 'published')
    .sort((a, b) => a.position - b.position || Number(a.id) - Number(b.id))
    .map(({status, publishAt, ...value}) => value);
  const script = ('window.ARCHIVE_MANAGED=true;window.ARCHIVE_CASES=' + JSON.stringify(published) +
    ';window.ARCHIVE_WALLETS=' + JSON.stringify(wallets) + ';').replaceAll('<', '\\u003c');
  publicSite = {version, script, pages: renderPages(published, script)};
  return publicSite;
}

const staticFiles = new Set(readdirSync(output, {recursive: true}).filter(name =>
  name.startsWith('assets/') || ['analytics.js', 'app.js', 'config.js', 'icons.js', 'style.css', 'wallets.js'].includes(name)
));
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8'};
const adminFiles = new Map(['index.html', 'editor.js', 'editor.css', 'login.html', 'login.js'].map(name =>
  [name === 'index.html' ? '/admin/' : '/admin/' + name, {name, body: readFileSync(new URL('./admin/' + name, import.meta.url))}]
));
const auth = adminAuth(ADMIN_USER, ADMIN_PASSWORD, process.env.ADMIN_COOKIE_SECURE === '1');
const editorRequest = req => req.headers['x-archive-editor'] === '1' &&
  req.headers['sec-fetch-site'] !== 'cross-site' && req.headers['content-type'] === 'application/json';
const loginAssets = new Set(['/admin/login.js', '/admin/editor.css']);

function send(res, code, type, body) {
  res.writeHead(code, {'Content-Type': type});
  res.end(body);
}
function json(res, code, body) {
  send(res, code, 'application/json; charset=utf-8', JSON.stringify(body));
}
async function input(req, limit) {
  const data = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > limit) throw new SyntaxError('Request is too large.');
    data.push(part);
  }
  const value = JSON.parse(Buffer.concat(data).toString());
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected an object.');
  return value;
}
const report = db.prepare(`WITH groups AS (
  SELECT kind, page, target, SUM(count) AS count FROM analytics WHERE day >= ? GROUP BY kind, page, target
), ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY kind ORDER BY count DESC, page, target) AS rank FROM groups
) SELECT kind, page, target, count FROM ranked WHERE rank <= 100 ORDER BY kind, rank`);
const totals = db.prepare('SELECT kind, SUM(count) AS count FROM analytics WHERE day >= ? GROUP BY kind');
const trend = db.prepare('SELECT day, kind, SUM(count) AS count FROM analytics WHERE day >= ? GROUP BY day, kind ORDER BY day');
const dimensionCount = db.prepare('SELECT COUNT(*) AS n FROM analytics WHERE day = ? AND kind = ?');
const hasDimension = db.prepare('SELECT 1 FROM analytics WHERE day = ? AND kind = ? AND page = ? AND target = ?');
function analytics(req, event) {
  if (req.headers.dnt === '1' || req.headers['sec-gpc'] === '1') return;
  const current = site();
  if (typeof event.page !== 'string' || !current.pages.has(event.page.slice(1)) || !event.page.startsWith('/')) return;
  let target = '';
  if (event.kind === 'internal') {
    if (typeof event.target !== 'string' || !event.target.startsWith('/') || !current.pages.has(event.target.slice(1))) return;
    target = event.target;
  } else if (event.kind === 'external') {
    const url = typeof event.target === 'string' && URL.parse(event.target);
    if (!url || !['https:', 'http:'].includes(url.protocol)) return;
    target = (url.origin + url.pathname).slice(0, 300);
  } else if (!['visit', 'view'].includes(event.kind)) return;
  const day = new Date().toISOString().slice(0, 10);
  if (dimensionCount.get(day, event.kind).n >= 2500 && !hasDimension.get(day, event.kind, event.page, target)) return;
  count.run(day, event.kind, event.page, target);
}

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  const pathname = URL.parse(req.url, 'http://localhost')?.pathname;
  try {
    if (pathname === '/admin') {
      res.writeHead(302, {Location: '/admin/'});
      return res.end();
    }
    if (pathname?.startsWith('/admin/')) {
      res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
      if (req.method === 'POST' && pathname === '/admin/session') {
        if (!editorRequest(req)) return json(res, 403, {error: 'Недопустимый запрос входа.'});
        const payload = await input(req, 8192);
        const code = auth.login(req, res, payload);
        if (code === 200) return json(res, 200, {ok: true});
        return json(res, code, {error: code === 429
          ? 'Слишком много попыток. Попробуйте через минуту.'
          : 'Неверный логин или пароль.'});
      }
      if (req.method === 'POST' && pathname === '/admin/logout') {
        if (!editorRequest(req)) return json(res, 403, {error: 'Недопустимый запрос выхода.'});
        auth.logout(req, res);
        return json(res, 200, {ok: true});
      }
      if (!auth.authenticated(req) && !loginAssets.has(pathname)) {
        if (req.method === 'GET' && pathname === '/admin/') {
          return send(res, 200, types['.html'], adminFiles.get('/admin/login.html').body);
        }
        return json(res, 401, {error: 'Сессия завершена. Войдите снова.'});
      }
      if (req.method === 'GET' && adminFiles.has(pathname)) {
        const file = adminFiles.get(pathname);
        return send(res, 200, types[extname(file.name)], file.body);
      }
      if (req.method === 'GET' && pathname === '/admin/state') return json(res, 200, editor());
      if (req.method === 'GET' && pathname === '/admin/analytics') {
        const start = cutoff();
        return json(res, 200, {start, totals: totals.all(start), trend: trend.all(start), rows: report.all(start)});
      }
      if (req.method === 'POST' && ['/admin/articles', '/admin/wallets'].includes(pathname)) {
        if (!editorRequest(req)) return json(res, 403, {error: 'Same-origin editor request required.'});
        const payload = await input(req, 512 * 1024);
        const {version, ...state} = editor();
        if (payload.version !== version) return json(res, 409, {error: 'Content changed. Reload the editor before saving.'});
        try {
          if (pathname === '/admin/articles') {
            const index = state.articles.findIndex(article => article.id === payload.article?.id);
            if (payload.article?.id && index === -1) return json(res, 404, {error: 'Article not found.'});
            const article = articleFrom(payload.article, state.articles[index], state.articles);
            if (index === -1) state.articles.push(article);
            else state.articles[index] = article;
          } else state.wallets = walletSettings(payload.wallets);
        } catch (error) {
          return json(res, 400, {error: error.message});
        }
        if (!update.run(JSON.stringify(state), version).changes) return json(res, 409, {error: 'Content changed. Reload before saving.'});
        return json(res, 200, editor());
      }
    } else if (pathname === '/analytics' && req.method === 'POST') {
      if (req.headers['sec-fetch-site'] === 'cross-site') return send(res, 403, 'text/plain', '');
      analytics(req, await input(req, 2048));
      return send(res, 204, 'text/plain', '');
    } else if (req.method === 'GET' || req.method === 'HEAD') {
      const name = pathname === '/' ? 'index.html' : pathname?.slice(1);
      if (name === 'cases.js') {
        return send(res, 200, types['.js'], site().script);
      }
      const html = site().pages.get(name);
      if (html) return send(res, 200, types['.html'], html);
      if (staticFiles.has(name) && types[extname(name)]) {
        if (name.startsWith('assets/')) res.setHeader('Cache-Control', 'public, max-age=3600');
        return send(res, 200, types[extname(name)], readFileSync(new URL(name, output)));
      }
    }
    return send(res, 404, 'text/plain; charset=utf-8', 'Not found');
  } catch (error) {
    if (!res.headersSent && !res.destroyed) json(res, error instanceof SyntaxError ? 400 : 500, {error: 'Request could not be completed.'});
  }
});
server.listen(Number(PORT), BIND_HOST, () => console.log('Scam Archive listening on ' + BIND_HOST + ':' + PORT));

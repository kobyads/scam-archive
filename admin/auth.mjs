import {createHash, randomBytes, timingSafeEqual} from 'node:crypto';

const lifetime = 8 * 60 * 60 * 1000;
const cookieName = 'archive_admin';
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest();

export function adminAuth(user, password, secure) {
  const expected = digest([user, password]);
  const sessions = new Map();
  let failed = 0;
  let resetAt = 0;

  function token(req) {
    const value = (req.headers.cookie || '').split(';').map(part => part.trim())
      .find(part => part.startsWith(cookieName + '='));
    return value?.slice(cookieName.length + 1);
  }
  function cookie(value, seconds) {
    return cookieName + '=' + value + '; Path=/admin/; HttpOnly; SameSite=Lax; Max-Age=' +
      seconds + (secure ? '; Secure' : '');
  }
  function authenticated(req) {
    return (sessions.get(token(req)) ?? 0) > Date.now();
  }
  function login(req, res, input) {
    const now = Date.now();
    if (now >= resetAt) {
      failed = 0;
      resetAt = now + 60000;
    }
    if (failed >= 20) {
      res.setHeader('Retry-After', String(Math.ceil((resetAt - now) / 1000)));
      return 429;
    }
    if (!timingSafeEqual(digest([input.username, input.password]), expected)) {
      failed++;
      return 401;
    }
    sessions.delete(token(req));
    for (const [key, expires] of sessions) if (expires <= now) sessions.delete(key);
    const id = randomBytes(32).toString('hex');
    sessions.set(id, now + lifetime);
    res.setHeader('Set-Cookie', cookie(id, lifetime / 1000));
    return 200;
  }
  function logout(req, res) {
    sessions.delete(token(req));
    res.setHeader('Set-Cookie', cookie('', 0));
  }
  return {authenticated, login, logout};
}

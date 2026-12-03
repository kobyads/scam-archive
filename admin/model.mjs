import {initialCases, slug} from '../build-pages.mjs';

const fields = ['title', 'subtitle', 'date', 'dateLabel', 'sortDate', 'amount', 'metric',
  'category', 'summary', 'source', 'sourceName', 'amountSource', 'body'];
const personFields = ['name', 'role', 'stamp', 'note', 'quote', 'quoteBy', 'source'];

export function seedArticles() {
  return initialCases.map((item, index) => ({
    ...item, slug: slug(item.title), status: 'published', publishAt: null,
    position: (index + 1) * 10, featured: true
  }));
}

function plainFields(input, keys) {
  return Object.fromEntries(keys.map(key => {
    const value = input[key] ?? '';
    if (typeof value !== 'string' || value.length > (key === 'body' ? 30000 : 4000)) {
      throw new Error('Invalid field: ' + key);
    }
    return [key, value.trim()];
  }));
}

function checkLink(link) {
  if (link && !['http:', 'https:'].includes(URL.parse(link)?.protocol)) {
    throw new Error('Source links must start with http:// or https://.');
  }
}

export function articleFrom(input, previous, records) {
  const value = plainFields(input, fields);
  if (!value.title) throw new Error('Enter a title.');
  const id = previous?.id ?? String(Math.max(0, ...records.map(record => Number(record.id))) + 1).padStart(3, '0');
  value.slug = previous?.slug ?? (slug(value.title).slice(0, 100).replace(/-$/, '') || 'file-' + id);
  if (['files'].includes(value.slug) || records.some(record => record.id !== id && record.slug === value.slug)) {
    throw new Error('This article URL is already in use. Choose another title.');
  }
  if (!Array.isArray(input.people) || input.people.length > 50) throw new Error('People must be a list of up to 50 entries.');
  const people = input.people.map(person => plainFields(person, personFields));
  for (const link of [value.source, value.amountSource, ...people.map(person => person.source)]) checkLink(link);
  if (!['draft', 'scheduled', 'published'].includes(input.status)) throw new Error('Invalid publication status.');
  if (input.status !== 'draft' && (!value.summary || !value.source || !value.sourceName ||
      !people.length || people.some(person => !person.name))) {
    throw new Error('Publication needs a summary, primary source, and at least one named person or organization.');
  }
  let publishAt = null;
  if (input.status === 'scheduled') {
    const time = typeof input.publishAt === 'string' ? Date.parse(input.publishAt) : NaN;
    if (!Number.isFinite(time) || time <= Date.now()) throw new Error('Choose a future publication time.');
    publishAt = new Date(time).toISOString();
  }
  if (!Number.isInteger(input.position) || Math.abs(input.position) > 1000000) throw new Error('Invalid editorial position.');
  const year = value.sortDate ? Number(value.sortDate.slice(0, 4)) : null;
  if (value.sortDate && (!/^\d{4}-\d{2}-\d{2}$/.test(value.sortDate) || !Number.isFinite(Date.parse(value.sortDate)) ||
      new Date(value.sortDate).toISOString().slice(0, 10) !== value.sortDate)) throw new Error('Invalid incident date.');
  return {...value, id, year, people, position: input.position, featured: input.featured === true, status: input.status, publishAt};
}

function addressOK(value) {
  if (typeof value !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)) return false;
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let number = 0n;
  for (const char of value) number = number * 58n + BigInt(alphabet.indexOf(char));
  return (value.match(/^1*/)[0].length + (number ? Math.ceil(number.toString(16).length / 2) : 0)) === 32;
}

export function walletSettings(input) {
  if (input.mint !== null && input.mint !== '' && !addressOK(input.mint)) throw new Error('Enter a valid Solana mint.');
  if (!Number.isInteger(input.limit) || input.limit < 1 || input.limit > 100) throw new Error('Wallet limit must be 1–100.');
  if (!Array.isArray(input.excluded) || input.excluded.length > 200 || !input.excluded.every(addressOK)) {
    throw new Error('Enter up to 200 valid excluded owner addresses.');
  }
  return {mint: input.mint, limit: input.limit, excluded: [...new Set(input.excluded)]};
}

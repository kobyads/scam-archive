'use strict';
const $ = selector => document.querySelector(selector);
const articleForm = $('#article-form');
const walletForm = $('#wallet-form');
const articleFields = [
  ['title', 'Заголовок'], ['subtitle', 'Подзаголовок'], ['category', 'Категория', 'category'],
  ['sortDate', 'Дата происшествия', 'date'], ['date', 'Дата для читателя'], ['dateLabel', 'Описание даты'],
  ['amount', 'Сумма'], ['metric', 'Что измеряет сумма'], ['summary', 'Краткое описание', 'textarea'],
  ['body', 'Текст статьи · отделяйте абзацы пустой строкой', 'textarea'],
  ['source', 'Основной источник', 'url'], ['sourceName', 'Название источника'],
  ['amountSource', 'Источник суммы', 'url']
];
const personFields = [
  ['name', 'Имя или название'], ['role', 'Роль'], ['stamp', 'Отметка'], ['source', 'Источник', 'url'],
  ['note', 'Описание', 'textarea'], ['quote', 'Цитата'], ['quoteBy', 'Автор цитаты']
];
const statuses = {draft:'Черновик', scheduled:'Запланирована', published:'Опубликована'};
const events = {visit:'Визиты', view:'Просмотры', internal:'Внутренние переходы', external:'Внешние клики'};
let state, active, stats, saving = false;

function node(tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
}
function notice(message) { $('#notice').textContent = message; }
async function api(path, data) {
  const response = await fetch(path, data === undefined ? {} : {
    method: 'POST', headers: {'Content-Type': 'application/json', 'X-Archive-Editor': '1'},
    body: JSON.stringify({...data, version: state.version})
  });
  if (response.status === 401) location.replace('/admin/');
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
function fields(container, definitions, values) {
  for (const [name, title, type = 'text'] of definitions) {
    const label = node('label', title);
    const input = node(type === 'textarea' ? 'textarea' : type === 'category' ? 'select' : 'input');
    input.name = name;
    if (type === 'category') {
      for (const category of ['Fraud', 'Hack', 'Enforcement']) input.add(new Option(category, category));
    } else if (type === 'textarea') {
      input.rows = name === 'body' ? 8 : 3;
      label.className = 'full';
    } else input.type = type;
    input.value = values[name] ?? (type === 'category' ? 'Fraud' : '');
    input.required = name === 'title';
    label.append(input);
    container.append(label);
  }
}
function addPerson(person = {}) {
  const card = node('fieldset');
  card.className = 'fields';
  card.append(node('legend', 'Фигурант'));
  fields(card, personFields, person);
  const remove = node('button', 'Удалить из статьи');
  remove.type = 'button';
  remove.onclick = () => card.remove();
  card.append(remove);
  $('#people').append(card);
}
function dateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function setSchedule() {
  const scheduled = articleForm.elements.status.value === 'scheduled';
  $('#time-field').hidden = !scheduled;
  articleForm.elements.publishAt.required = scheduled;
}
function edit(article) {
  active = article?.id;
  $('#article-heading').textContent = article?.title || 'Новая статья';
  const preview = $('#article-preview');
  preview.hidden = article?.status !== 'published';
  if (!preview.hidden) preview.href = '/case-' + article.slug + '.html';
  $('#article-fields').replaceChildren();
  fields($('#article-fields'), articleFields, article ?? {});
  $('#people').replaceChildren();
  for (const person of article?.people ?? [{}]) addPerson(person);
  articleForm.elements.status.value = article?.status || 'draft';
  articleForm.elements.publishAt.value = dateInput(article?.publishAt);
  articleForm.elements.position.value = article?.position ?? (Math.max(0, ...state.articles.map(item => item.position)) + 10);
  articleForm.elements.featured.checked = article?.featured ?? true;
  setSchedule();
  articleForm.hidden = false;
  listArticles();
}
function listArticles() {
  const list = $('#article-list');
  const filter = $('#filter').value;
  list.replaceChildren();
  const articles = state.articles.filter(article => !filter || article.status === filter)
    .sort((a, b) => a.position - b.position || Number(a.id) - Number(b.id));
  for (const article of articles) {
    const row = node('li');
    const button = node('button', article.title);
    button.type = 'button';
    button.setAttribute('aria-current', String(active === article.id));
    const status = article.publishAt && article.status === 'scheduled'
      ? new Date(article.publishAt).toLocaleString('ru') : statuses[article.status];
    button.append(node('small', status + ' · позиция ' + article.position));
    button.onclick = () => edit(article);
    row.append(button);
    list.append(row);
  }
  if (!articles.length) list.append(node('li', 'Статей нет.'));
}
async function save(event, path, payload, done) {
  event.preventDefault();
  if (saving) return;
  const button = event.currentTarget.querySelector('[type=submit]');
  saving = true;
  button.disabled = true;
  notice('Сохраняю…');
  try {
    state = await api(path, payload);
    done();
    notice('Сохранено.');
  } catch (error) {
    notice(error.message);
  } finally {
    button.disabled = false;
    saving = false;
  }
}
articleForm.onsubmit = event => {
  const form = articleForm.elements;
  const article = Object.fromEntries(articleFields.map(([key]) => [key, form[key].value]));
  Object.assign(article, {
    id: active, status: form.status.value, position: Number(form.position.value), featured: form.featured.checked,
    publishAt: form.status.value === 'scheduled' && form.publishAt.value ? new Date(form.publishAt.value).toISOString() : null,
    people: [...$('#people').children].map(card => Object.fromEntries([...card.querySelectorAll('[name]')]
      .map(input => [input.name, input.value])))
  });
  save(event, 'articles', {article}, () => edit(article.id
    ? state.articles.find(item => item.id === article.id) : state.articles.at(-1)));
};
function loadWallets() {
  const form = walletForm.elements;
  form.useDefault.checked = state.wallets.mint === null;
  form.mint.value = state.wallets.mint ?? '';
  form.mint.disabled = form.useDefault.checked;
  form.limit.value = state.wallets.limit;
  form.excluded.value = state.wallets.excluded.join('\n');
}
walletForm.elements.useDefault.onchange = () => {
  walletForm.elements.mint.disabled = walletForm.elements.useDefault.checked;
};
walletForm.onsubmit = event => {
  const form = walletForm.elements;
  save(event, 'wallets', {wallets: {
    mint: form.useDefault.checked ? null : form.mint.value.trim(),
    limit: Number(form.limit.value), excluded: form.excluded.value.split(/\s+/).filter(Boolean)
  }}, loadWallets);
};
function table(container, headings, rows) {
  if (!rows.length) return container.replaceChildren(node('p', 'Данных пока нет.'));
  const result = node('table');
  const header = result.createTHead().insertRow();
  for (const label of headings) {
    const cell = node('th', label);
    cell.scope = 'col';
    header.append(cell);
  }
  const body = result.createTBody();
  for (const row of rows) {
    const record = body.insertRow();
    for (const value of row) record.insertCell().textContent = value;
  }
  container.replaceChildren(result);
}
function breakdown() {
  if (!stats) return;
  const kind = $('#event-filter').value;
  const rows = stats.rows.filter(row => row.kind === kind).slice(0, 100);
  const click = kind === 'internal' || kind === 'external';
  table($('#breakdown'), click ? ['Со страницы', 'Ссылка', 'Клики'] : ['Страница', 'Количество'],
    rows.map(row => click ? [row.page, row.target, row.count] : [row.page, row.count]));
}
async function refresh() {
  try {
    stats = await api('analytics');
    const counts = new Map(stats.totals.map(row => [row.kind, row.count]));
    $('#metrics').replaceChildren(...Object.entries(events).map(([key, label]) => {
      const card = node('article');
      card.append(node('strong', counts.get(key) ?? 0), node('span', label));
      return card;
    }));
    const days = new Map();
    for (const row of stats.trend) {
      if (!days.has(row.day)) days.set(row.day, {});
      days.get(row.day)[row.kind] = row.count;
    }
    table($('#trend'), ['День (UTC)', ...Object.values(events)], [...days].reverse()
      .map(([day, counts]) => [day, ...Object.keys(events).map(key => counts[key] ?? 0)]));
    breakdown();
  } catch (error) {
    notice(error.message);
  }
}
for (const button of document.querySelectorAll('[data-panel]')) {
  button.onclick = () => {
    for (const tab of document.querySelectorAll('[data-panel]')) {
      tab.setAttribute('aria-pressed', String(tab === button));
      document.getElementById(tab.dataset.panel).hidden = tab !== button;
    }
    if (button.dataset.panel === 'analytics') refresh();
  };
}
$('#logout').onclick = async () => {
  try {
    const response = await fetch('/admin/logout', {
      method: 'POST', headers: {'Content-Type': 'application/json', 'X-Archive-Editor': '1'}, body: '{}'
    });
    if (!response.ok) throw new Error();
    location.replace('/admin/');
  } catch {
    notice('Не удалось выйти. Попробуйте ещё раз.');
  }
};
$('#refresh').onclick = refresh;
$('#event-filter').onchange = breakdown;
$('#add-person').onclick = () => addPerson();
articleForm.elements.status.onchange = setSchedule;
api('state').then(result => {
  state = result;
  $('#filter').onchange = listArticles;
  $('#new-article').onclick = () => edit();
  listArticles();
  loadWallets();
}).catch(error => notice(error.message));

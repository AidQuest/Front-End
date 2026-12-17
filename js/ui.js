/* UI kit: small functions that return HTML strings (replaces components/ui.jsx),
   plus toasts, a confirm dialog and a few event helpers. */

/* Escape anything the user typed before putting it in HTML. */
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const cx = (...c) => c.filter(Boolean).join(' ');

/* { disabled: true, 'data-act': 'x' }  ->  disabled data-act="x" */
const attrs = (o = {}) =>
  Object.entries(o)
    .filter(([, v]) => v !== false && v != null)
    .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`))
    .join(' ');

/* ---------- Components ---------- */
const Button = (label, opts = {}) => {
  const { variant = 'primary', to, cls, type = 'button', ...rest } = opts;
  const c = cx('btn', `btn-${variant}`, cls);
  return to
    ? `<a class="${c}" href="#${esc(to)}" ${attrs(rest)}>${label}</a>`
    : `<button type="${type}" class="${c}" ${attrs(rest)}>${label}</button>`;
};

const Card = (o = {}, children = '') =>
  `<section class="${cx('card', o.cls)}">` +
  (o.title ? `<h2 class="card-title">${o.title}</h2>` : '') +
  (o.subtitle ? `<p class="card-sub">${o.subtitle || ''}</p>` : '') +
  `${children}</section>`;

const Badge = (content, tone = 'neutral', cls = '') => `<span class="${cx('badge', `badge-${tone}`, cls)}">${content}</span>`;

const Notice = (content, { tone = 'info', title, cls } = {}) =>
  `<div class="${cx('notice', `notice-${tone}`, cls)}">${title ? `<p class="notice-title">${title}</p>` : ''}<div class="notice-body">${content}</div></div>`;

const Item = (title, content, strong = false) =>
  `<div class="${cx('item', strong && 'strong')}"><p class="item-title">${title}</p><p class="item-text">${content}</p></div>`;

/* Form fields. `name` doubles as the data-bind key (see bindFields). */
const fieldAttrs = ({ name, bind = true, ...rest }) =>
  attrs({ name, 'data-bind': name && bind ? name : null, ...rest });

const Input = ({ label, type = 'text', ...rest }) =>
  `<label class="lbl">${label}<input class="field" type="${type}" ${fieldAttrs(rest)} /></label>`;

const Textarea = ({ label, value = '', ...rest }) =>
  `<label class="lbl">${label}<textarea class="field" rows="3" ${fieldAttrs(rest)}>${esc(value)}</textarea></label>`;

const Select = ({ label, options, value, ...rest }) =>
  `<label class="lbl">${label}<select class="field" ${fieldAttrs(rest)}>${options
    .map((o) => {
      const [v, text] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(text)}</option>`;
    })
    .join('')}</select></label>`;

/* Pills: bind with bindPills(el, name, callback) */
const Pills = (name, options, value) =>
  `<div class="pills" data-pills="${name}">${options
    .map((o) => {
      const [key, text] = Array.isArray(o) ? o : [o, o];
      return `<button type="button" class="pill" data-pill="${esc(key)}" aria-pressed="${value === key}">${esc(text)}</button>`;
    })
    .join('')}</div>`;

const Page = (o, children = '') =>
  `<header class="hero hero-bg">${Badge(o.eyebrow, 'info', 'eyebrow upper tracking')}` +
  `<h1 class="title-gradient page-title${o.big ? ' big' : ''}">${o.title}</h1>` +
  `<p class="page-sub">${o.subtitle || ''}</p></header>` +
  `<div class="container">${children}</div>`;

const Split = ({ side = '', width = 'narrow' } = {}, children = '') =>
  `<div class="split split-${width}"><div class="stack-4">${children}</div><aside class="stack-4">${side || ''}</aside></div>`;

const Table = (columns, rows) =>
  `<div class="table-wrap"><table><thead><tr>${columns.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>` +
  rows.map((r) => `<tr class="${r.highlight ? 'hl' : ''}">${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') +
  `</tbody></table></div>`;

const ProgressBar = (value, label) =>
  `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><div class="btn-gradient" style="width:${value}%"></div></div>`;

const Stat = (label, value, note) =>
  Card({ cls: 'tight' }, `<p class="stat-label">${label}</p><p class="stat-value">${value}</p>${note ? `<p class="stat-note">${note}</p>` : ''}`);

/* Answer list used by the quiz and the simulator. `answer` is only passed once the choice is locked. */
const Choices = (options, selected, answer) => {
  const locked = answer !== undefined;
  return `<div class="choices" role="radiogroup">${options
    .map((text, i) => {
      let st = selected === i ? 'selected' : 'idle';
      if (locked) st = i === answer ? 'correct' : i === selected ? 'wrong' : 'idle';
      const tag = { selected: 'Selected', correct: 'Correct', wrong: 'Incorrect' }[st];
      return (
        `<button type="button" role="radio" aria-checked="${selected === i}" ${locked ? 'disabled' : ''} data-choice="${i}" class="choice choice-${st}">` +
        `<span class="choice-key">${String.fromCharCode(65+i)}</span><span class="grow">${esc(text)}</span>${tag ? `<span class="choice-tag">${tag}</span>` : ''}</button>`
      );
    })
    .join('')}</div>`;
};

const Logo = (to = '/') =>
  `<a class="logo" href="#${to}" dir="ltr"><span class="logo-mark">+</span><span class="logo-text title-gradient">AidQuest</span></a>`;

/* lucide icons used by the lesson page */
const ICONS = {
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
};
const Icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------- Components with local state ---------- */
/* A page is { render(): html string, bind(el, draw): attach events }.
   The router calls render() again every time `draw()` is called. */
const component = (render, bind) => ({ render, bind });

/* ---------- Event helpers ---------- */
const on = (el, selector, event, fn) =>
  el.querySelectorAll(selector).forEach((n) => n.addEventListener(event, (e) => fn(e, n)));

/* Keeps s[key] in sync with every [data-bind] field. Keys in `redraw` also re-render the page. */
const bindFields = (el, s, draw, redraw = []) => {
  el.querySelectorAll('[data-bind]').forEach((n) => {
    const key = n.dataset.bind;
    n.addEventListener(n.tagName === 'SELECT' ? 'change' : 'input', () => {
      s[key] = n.value;
      if (redraw.includes(key)) draw();
    });
  });
};

const bindPills = (el, name, fn) =>
  on(el, `[data-pills="${name}"] [data-pill]`, 'click', (e, n) => fn(n.dataset.pill));

const bindChoices = (el, fn) => on(el, '[data-choice]', 'click', (e, n) => fn(Number(n.dataset.choice)));

/* After a re-render, put the caret back where the user was typing. */
const captureFocus = (el) => {
  const a = document.activeElement;
  if (a && el.contains(a) && a.name) return { name: a.name, start: a.selectionStart, end: a.selectionEnd };
  return null;
};
const restoreFocus = (el, f) => {
  if (!f) return;
  const n = el.querySelector(`[name="${f.name}"]`);
  if (!n) return;
  n.focus({ preventScroll: true });
  try {
    if (f.start != null) n.setSelectionRange(f.start, f.end);
  } catch {
    /* some input types don't support selection */
  }
};

/* ---------- Toasts (replaces react-toastify) ---------- */
const showToast = (type, message) => {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.setAttribute('role', 'status');
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2500);
};
const toast = {
  success: (m) => showToast('success', m),
  error: (m) => showToast('error', m),
  info: (m) => showToast('info', m),
};

/* ---------- Confirm dialog (native <dialog>: focus trap + Escape to close) ---------- */
const confirmDialog = ({ title, message, confirmLabel, onConfirm }) => {
  const d = document.createElement('dialog');
  d.className = 'modal';
  d.innerHTML =
    `<h2></h2><p></p><div class="modal-actions">${Button('Cancel', { variant: 'outline', 'data-act': 'cancel' })}` +
    `${Button(esc(confirmLabel), { variant: 'danger', 'data-act': 'ok' })}</div>`;
  d.querySelector('h2').textContent = title;
  d.querySelector('p').textContent = message;
  const close = () => {
    d.close();
    d.remove();
  };
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  d.querySelector('[data-act=cancel]').addEventListener('click', close);
  d.querySelector('[data-act=ok]').addEventListener('click', () => {
    close();
    onConfirm();
  });
  document.body.appendChild(d);
  d.showModal();
};

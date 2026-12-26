'use strict';

const el = id => document.getElementById(id);
const storageKey = 'jp-income-wall.language';
const stateKey = 'jp-income-wall.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  hourlyWage: 1200,
  ytdYen: 820000,
  targetWall: 1300000,
  insMode: '130',
  taxRule: 'reform2025',
  shiftHours: 6,
  inspectGross: 1300000
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatYen(amount) {
  return '¥' + Math.round(amount).toLocaleString('en-US');
}

function formatMan(amount) {
  return (amount / 10000).toFixed(1) + (currentLang() === 'ja' ? '万円' : 'M');
}

function formatManJa(amount) {
  return (amount / 10000).toFixed(1);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'jp-income-wall', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('cliffSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 34, right: 20, bottom: 28, left: 54 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minG = CHART_MIN;
  const maxG = CHART_MAX;
  const minN = 650000;
  const maxN = 2000000;

  const xOf = g => pad.left + ((Math.min(maxG, Math.max(minG, g)) - minG) / (maxG - minG)) * plotW;
  const yOf = n => pad.top + (1 - (Math.min(maxN, Math.max(minN, n)) - minN) / (maxN - minN)) * plotH;

  const nodes = [];
  const { curve } = result;

  // Horizontal gridlines (80万, 100万, 120万, 140万, 160万, 180万, 200万)
  for (let val = 800000; val <= 2000000; val += 200000) {
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, (val / 10000) + '万'));
  }

  // X-axis labels
  for (let val = 800000; val <= 2000000; val += 200000) {
    const x = xOf(val);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, (val / 10000) + '万'));
  }

  // Deadzone shaded region
  if (curve.recoveryGross && curve.recoveryGross > curve.cliffGross) {
    const x1 = xOf(curve.cliffGross);
    const x2 = xOf(Math.min(maxG, curve.recoveryGross));
    nodes.push(svgEl('rect', {
      x: x1, y: pad.top, width: Math.max(2, x2 - x1), height: plotH,
      fill: '#a63429', 'fill-opacity': 0.08
    }));
  }

  // 100% gross reference diagonal
  nodes.push(svgEl('line', {
    x1: xOf(minG), y1: yOf(minG), x2: xOf(maxG), y2: yOf(maxG),
    stroke: '#b7b4a6', 'stroke-width': 1.2, 'stroke-dasharray': '4 4'
  }));

  // 4 classic income wall vertical markers (stagger 103 & 106 labels to avoid overlap)
  const wallLabels = [
    { val: 1030000, text: '103万', labelY: 14, anchor: 'end', dx: -3 },
    { val: 1060000, text: '106万', labelY: 26, anchor: 'start', dx: 3 },
    { val: 1300000, text: '130万', labelY: 14, anchor: 'middle', dx: 0 },
    { val: 1500000, text: '150万', labelY: 14, anchor: 'middle', dx: 0 }
  ];
  for (const w of wallLabels) {
    const x = xOf(w.val);
    const active = w.val === state.targetWall;
    nodes.push(svgEl('line', {
      x1: x, y1: pad.top, x2: x, y2: H - pad.bottom,
      stroke: active ? '#2f5746' : '#c6c3b6',
      'stroke-width': active ? 2 : 1,
      'stroke-dasharray': active ? 'none' : '3 3'
    }));
    nodes.push(svgEl('text', {
      x: x + w.dx, y: w.labelY,
      'text-anchor': w.anchor,
      fill: active ? '#2f5746' : '#5b665e',
      'font-size': active ? 11.5 : 10.5,
      'font-weight': active ? 700 : 500
    }, w.text));
  }

  // Net take-home polyline
  const pts = curve.points.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: pts
  }));

  // Inspected point crosshair + ring
  const inspEval = evaluateIncome(state.inspectGross, state);
  const ix = xOf(inspEval.gross);
  const iy = yOf(inspEval.net);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: iy, r: 6,
    fill: '#fffef9', stroke: '#252f28', 'stroke-width': 2.5
  }));

  // Current YTD dot (when within chart range)
  if (state.ytdYen >= minG && state.ytdYen <= maxG) {
    const yx = xOf(state.ytdYen);
    const yy = yOf(result.ytdEval.net);
    nodes.push(svgEl('circle', {
      cx: yx, cy: yy, r: 5,
      fill: result.status === 'over' || result.status === 'deadzone' ? '#a63429' : '#2f5746',
      stroke: '#fffef9', 'stroke-width': 1.8
    }));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = computeShiftBudget(state);
  state = result.config;

  // Hero card
  const pill = el('statusPill');
  const statusMap = {
    safe: t.statusSafe,
    near: t.statusNear,
    deadzone: t.statusDeadzone,
    over: t.statusOver
  };
  pill.dataset.status = result.status;
  pill.textContent = statusMap[result.status];

  el('safeHoursValue').textContent = result.safeHours.toFixed(1) + ' ' + t.hoursUnit;
  el('shiftsApprox').textContent = t.shiftsApprox
    .replace('{n}', String(Math.floor(result.safeShifts * 10) / 10))
    .replace('{h}', String(state.shiftHours));

  if (result.headroomYen >= 0) {
    el('headroomLabel').textContent = t.headroomLabel;
    el('headroomValue').textContent = (code === 'ja' ? formatManJa(result.headroomYen) + '万円 · ' : '') + formatYen(result.headroomYen);
  } else {
    el('headroomLabel').textContent = t.overByLabel;
    el('headroomValue').textContent = '−' + formatYen(result.overYen);
  }

  // Segmented active states
  for (const btn of document.querySelectorAll('[data-wall]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.wall) === state.targetWall));
  }
  for (const btn of document.querySelectorAll('[data-ins]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.ins === state.insMode));
  }
  for (const btn of document.querySelectorAll('[data-shift]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.shift) === state.shiftHours));
  }
  for (const btn of document.querySelectorAll('[data-tax-rule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxRule === state.taxRule));
  }

  // Inputs sync (avoid clobbering active typing unless out of sync)
  const wageInput = el('wage');
  if (document.activeElement !== wageInput) wageInput.value = String(state.hourlyWage);
  const ytdInput = el('ytd');
  const ytdMan = +(state.ytdYen / 10000).toFixed(1);
  if (document.activeElement !== ytdInput) ytdInput.value = String(ytdMan);
  el('ytdRange').value = String(Math.min(200, ytdMan));
  el('ytdEquiv').textContent = t.ytdYenEquiv.replace('{yen}', Math.round(state.ytdYen).toLocaleString('en-US'));

  // Inspector & breakdown
  const inspMan = Math.round(state.inspectGross / 10000);
  el('inspectGross').value = String(inspMan);
  el('inspectVal').textContent = code === 'ja' ? inspMan + '万円' : '¥' + (inspMan / 100).toFixed(2) + 'M';

  const insp = evaluateIncome(state.inspectGross, state);
  el('bdGross').textContent = formatYen(insp.gross);
  el('bdNet').textContent = formatYen(insp.net);
  el('bdTaxIns').textContent = '−' + formatYen(insp.totalDeduction);
  el('bdRecovery').textContent = result.curve.recoveryGross
    ? (code === 'ja' ? Math.round(result.curve.recoveryGross / 10000) + '万円〜' : formatYen(result.curve.recoveryGross))
    : t.recoveryNone;

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-wall]')) {
  btn.onclick = () => {
    const wall = Number(btn.dataset.wall);
    state = normalizeConfig({ ...state, targetWall: wall, inspectGross: wall });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-ins]')) {
  btn.onclick = () => {
    const mode = btn.dataset.ins;
    const nextWall = mode === '106' && state.targetWall === 1300000 ? 1060000
      : mode === '130' && state.targetWall === 1060000 ? 1300000
      : state.targetWall;
    state = normalizeConfig({ ...state, insMode: mode, targetWall: nextWall, inspectGross: nextWall });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-shift]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, shiftHours: Number(btn.dataset.shift) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tax-rule]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxRule: btn.dataset.taxRule });
    saveState();
    render();
  };
}

function updateWage(next) {
  state = normalizeConfig({ ...state, hourlyWage: next });
  saveState();
  render();
}

el('wageDown').onclick = () => updateWage(state.hourlyWage - 50);
el('wageUp').onclick = () => updateWage(state.hourlyWage + 50);
el('wage').oninput = () => {
  const v = Number(el('wage').value);
  if (Number.isFinite(v) && v >= 500) updateWage(v);
};
el('wage').onblur = () => { el('wage').value = String(state.hourlyWage); };

function updateYtdMan(man) {
  state = normalizeConfig({ ...state, ytdYen: Math.round(man * 10000) });
  saveState();
  render();
}

el('ytdDown').onclick = () => updateYtdMan(Math.max(0, state.ytdYen / 10000 - 5));
el('ytdUp').onclick = () => updateYtdMan(Math.min(300, state.ytdYen / 10000 + 5));
el('ytd').oninput = () => {
  const v = Number(el('ytd').value);
  if (Number.isFinite(v) && v >= 0) updateYtdMan(v);
};
el('ytd').onblur = () => { el('ytd').value = String(+(state.ytdYen / 10000).toFixed(1)); };
el('ytdRange').oninput = () => updateYtdMan(Number(el('ytdRange').value));

el('inspectGross').oninput = () => {
  state = normalizeConfig({ ...state, inspectGross: Number(el('inspectGross').value) * 10000 });
  saveState();
  render();
};

// Direct click/drag scrubbing on the SVG chart
function scrubSvg(clientX) {
  const svg = el('cliffSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const t = Math.max(0, Math.min(1, (svgX - 54) / (640 - 54 - 20)));
  const man = Math.round(80 + t * 120);
  state = normalizeConfig({ ...state, inspectGross: man * 10000 });
  saveState();
  render();
}

el('cliffSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = computeShiftBudget(state);
  const targetEval = evaluateIncome(state.targetWall, state);
  const text = t.summaryTemplate
    .replace('{mode}', state.insMode === '106' ? t.insMode106 : t.insMode130)
    .replace('{wall}', code === 'ja' ? String(state.targetWall / 10000) : (state.targetWall / 1000000).toFixed(2))
    .replace('{wage}', state.hourlyWage.toLocaleString('en-US'))
    .replace('{ytd}', code === 'ja' ? (state.ytdYen / 10000).toFixed(1) : (state.ytdYen / 1000000).toFixed(2))
    .replace('{hours}', res.safeHours.toFixed(1))
    .replace('{shifts}', String(Math.floor(res.safeShifts * 10) / 10))
    .replace('{shiftH}', String(state.shiftHours))
    .replace('{net}', Math.round(targetEval.net).toLocaleString('en-US'));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

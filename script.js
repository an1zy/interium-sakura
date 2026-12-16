'use strict';

const SITE_CONFIG = {
  configUrl: './files/SAKURA_LEGIT_CONFIG.json',
  configFileName: 'Sakura LEGIT CONFIG.json',
  configLabel: 'Sakura LEGIT CONFIG.json (20,2 КБ)',
  configFolderPath: '%appdata%\\INTERIUM\\Counter-Strike 2 [V2]\\config',
  supportUrl: 'https://t.me/an1zy',
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// --- Toast ---
const toastEl = document.getElementById('toast');
const toastText = document.getElementById('toast-text');
let toastTimer;

function showToast(msg) {
  clearTimeout(toastTimer);
  toastText.textContent = msg;
  toastEl.classList.add('is-open');
  toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2600);
}

// --- Wire config ---
const cfgBtn = document.getElementById('btn-download-cfg');
const specFile = document.getElementById('spec-file');
const pathCode = document.getElementById('cfg-path');
cfgBtn.href = SITE_CONFIG.configUrl;
cfgBtn.download = SITE_CONFIG.configFileName;
specFile.textContent = SITE_CONFIG.configLabel;
pathCode.textContent = SITE_CONFIG.configFolderPath;

cfgBtn.addEventListener('pointermove', (e) => {
  if (reducedMotion.matches) return;
  const r = cfgBtn.getBoundingClientRect();
  cfgBtn.style.setProperty('--lx', `${e.clientX - r.left}px`);
  cfgBtn.style.setProperty('--ly', `${e.clientY - r.top}px`);
});
cfgBtn.addEventListener('click', () => showToast('Загрузка Sakura Legit началась'));

// --- Copy path ---
const copyBtn = document.getElementById('copy-path');
const copyLabel = document.getElementById('copy-label');
const copyIconUse = copyBtn.querySelector('use');
let copyTimer;

copyBtn.addEventListener('click', async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(SITE_CONFIG.configFolderPath);
    } else {
      const range = document.createRange();
      range.selectNodeContents(pathCode);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
      sel.removeAllRanges();
    }
    clearTimeout(copyTimer);
    copyBtn.classList.add('is-copied');
    copyLabel.textContent = 'Скопировано';
    copyIconUse.setAttribute('href', '#ic-check');
    showToast('Путь к папке конфигов скопирован');
    copyTimer = setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      copyLabel.textContent = 'Копировать';
      copyIconUse.setAttribute('href', '#ic-copy');
    }, 2400);
  } catch {
    showToast('Скопируй путь вручную');
  }
});

// --- Live Visible / Invisible Sakura Chams Comparator ---
const comparator = document.getElementById('chams-comparator');
const slider = document.getElementById('comp-slider');
const presetButtons = Array.from(document.querySelectorAll('.comp-presets button'));

function setSplit(pct) {
  const clamped = Math.max(4, Math.min(96, Number(pct)));
  const width = comparator.getBoundingClientRect().width || 560;
  comparator.style.setProperty('--split', `${clamped}%`);
  comparator.style.setProperty('--split-px', `${(width * clamped) / 100}px`);
  slider.value = String(clamped);
  presetButtons.forEach((btn) => {
    const target = Number(btn.dataset.split);
    btn.classList.toggle('is-active', Math.abs(target - clamped) <= 3);
  });
}

slider.addEventListener('input', () => setSplit(slider.value));
presetButtons.forEach((btn) => btn.addEventListener('click', () => setSplit(btn.dataset.split)));
new ResizeObserver(() => setSplit(slider.value)).observe(comparator);
setSplit(50);

// --- Strict Legit Anti-Ban Checklist Persistence ---
const rulesKey = 'interium.sakura.legit.rules.v1';
const rulesList = document.getElementById('rules-list');
const ruleInputs = Array.from(rulesList.querySelectorAll('input[type="checkbox"]'));
const rulesCount = document.getElementById('rules-count');

function updateRules() {
  const checked = ruleInputs.filter((i) => i.checked).map((i) => i.value);
  rulesCount.textContent = `${checked.length} из ${ruleInputs.length}`;
  return checked;
}

try {
  const saved = JSON.parse(localStorage.getItem(rulesKey) || '[]');
  if (Array.isArray(saved)) {
    ruleInputs.forEach((i) => { i.checked = saved.includes(i.value); });
  }
} catch { /* ignore */ }
updateRules();

rulesList.addEventListener('change', () => {
  const checked = updateRules();
  try {
    localStorage.setItem(rulesKey, JSON.stringify(checked));
  } catch { /* ignore */ }
});

// --- Gallery Lightbox ---
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightbox-img');
const lbCap = document.getElementById('lightbox-caption');
const lbClose = document.getElementById('lightbox-close');

document.querySelectorAll('.shot-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    lbImg.src = trigger.dataset.full;
    lbImg.alt = trigger.dataset.caption || '';
    lbCap.textContent = trigger.dataset.caption || '';
    lightbox.showModal();
  });
});

lbClose.addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.close();
});

// --- Drifting Sakura Petals Canvas ---
const canvas = document.getElementById('petals-canvas');
const toggleBtn = document.getElementById('petals-toggle');
const ctx = canvas.getContext('2d');
let active = true;
let rafId = 0;
let petals = [];

function initPetals() {
  const w = (canvas.width = window.innerWidth);
  const h = (canvas.height = window.innerHeight);
  const count = Math.min(34, Math.max(14, Math.floor((w * h) / 48000)));
  petals = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    rx: 2.8 + Math.random() * 3.4,
    ry: 1.5 + Math.random() * 1.9,
    vy: 0.35 + Math.random() * 0.55,
    vx: -0.25 + Math.random() * 0.55,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.018,
    phase: Math.random() * Math.PI * 2,
    a: 0.18 + Math.random() * 0.36,
  }));
}

function drawPetals(now) {
  if (!active || reducedMotion.matches) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const t = now * 0.0007;
  for (const p of petals) {
    p.y += p.vy;
    p.x += p.vx + Math.sin(t + p.phase) * 0.35;
    p.rot += p.vrot;
    if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
    if (p.x < -10) p.x = w + 10;
    if (p.x > w + 10) p.x = -10;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 198, 224, ${p.a})`;
    ctx.fill();
    ctx.restore();
  }
  rafId = requestAnimationFrame(drawPetals);
}

function setPetals(enabled) {
  active = enabled && !reducedMotion.matches;
  canvas.hidden = !active;
  toggleBtn.setAttribute('aria-pressed', String(active));
  toggleBtn.title = active ? 'Выключить лепестки' : 'Включить лепестки';
  cancelAnimationFrame(rafId);
  if (active) {
    initPetals();
    rafId = requestAnimationFrame(drawPetals);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

let savedPetals = true;
try {
  savedPetals = localStorage.getItem('interium.sakura.petals') !== 'off';
} catch {
  savedPetals = true;
}

setPetals(savedPetals);
window.addEventListener('resize', () => { if (active) initPetals(); });
toggleBtn.addEventListener('click', () => {
  const next = !active;
  setPetals(next);
  try { localStorage.setItem('interium.sakura.petals', next ? 'on' : 'off'); } catch { /* ignore */ }
});

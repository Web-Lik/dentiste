/* ============================================================================
   SIMULATEUR DE SOURIRE — 100 % dans le navigateur (MediaPipe Face Landmarker)
   ----------------------------------------------------------------------------
   Pourquoi les photos ne sont ni envoyées, ni enregistrées :
   ce site est la vitrine de démonstration d'un cabinet dentaire. En publicité
   médicale, on ne montre pas un résultat avant / après qui ferait croire à un
   soin garanti : la simulation reste indicative et ne remplace pas un diagnostic.
   Une photo de visage est aussi une donnée personnelle, protégée au Maroc par
   la loi 09-08 relative à la protection des personnes physiques dans le
   traitement des données à caractère personnel. La photo est donc lue en mémoire
   (URL d'objet), traitée localement par WebAssembly dans l'onglet, puis effacée
   au clic sur « Supprimer ma photo ». Aucun envoi, aucun stockage, aucun
   localStorage : seule la langue choisie est enregistrée.
   ========================================================================== */

import { CLINIC, STR, waLink } from './data.js';
import { getLang } from './lang.js';

/* MediaPipe est chargé à la demande depuis un CDN, uniquement après consentement. */
const MP_VERSION = '1.5.0';
const MP_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}`;
const MP_BUNDLE = `${MP_BASE}/vision_bundle.mjs`;
const MP_WASM = `${MP_BASE}/wasm`;
const MP_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

/* Contour intérieur des lèvres (Face Mesh MediaPipe, 468 points). */
const INNER_LIP = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];

const MAX_DIM = 1280; // côté le plus long de l'image de travail
const MAX_BYTES = 25 * 1024 * 1024;
const DEFAULT_STRENGTH = 60;

/* ------------------------------------------------------------------ utilitaires */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function rgbToHsl(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  if (s <= 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = h / 360;
  const f = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [f(hk + 1 / 3), f(hk), f(hk - 1 / 3)];
}

/** Flou boîte séparable sur un tableau de flottants (rayon en pixels). */
function boxBlur(arr, w, h, radius) {
  const r = Math.max(1, Math.round(radius));
  const win = r * 2 + 1;
  const tmp = new Float32Array(arr.length);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += arr[row + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / win;
      sum += arr[row + clamp(x + r + 1, 0, w - 1)] - arr[row + clamp(x - r, 0, w - 1)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      arr[y * w + x] = sum / win;
      sum += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x];
    }
  }
}

/* ------------------------------------------------------------------ MediaPipe (paresseux) */

let landmarkerPromise = null;

function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await import(/* @vite-ignore */ MP_BUNDLE);
      const fileset = await vision.FilesetResolver.forVisionTasks(MP_WASM);
      return vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MP_MODEL, delegate: 'CPU' },
        runningMode: 'IMAGE',
        numFaces: 1,
      });
    })().catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  return landmarkerPromise;
}

/* ------------------------------------------------------------------ géométrie de la bouche */

function mouthGeometry(landmarks, W, H) {
  const pts = INNER_LIP.map((i) => ({ x: landmarks[i].x * W, y: landmarks[i].y * H }));
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let sx = 0;
  let sy = 0;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
    sx += p.x;
    sy += p.y;
  }
  const cx = sx / pts.length;
  const cy = sy / pts.length;
  const width = maxX - minX;
  const height = maxY - minY;

  // Ouverture trop petite = lèvres fermées ou sourire à peine visible : on le dit honnêtement.
  if (width < W * 0.05 || height < 5 || height < width * 0.11) return null;

  // Léger agrandissement autour du centre pour couvrir le bord des dents.
  const poly = pts.map((p) => ({
    x: cx + (p.x - cx) * 1.08,
    y: cy + (p.y - cy) * 1.16,
  }));
  let dMinX = Infinity;
  let dMaxX = -Infinity;
  let dMinY = Infinity;
  let dMaxY = -Infinity;
  for (const p of poly) {
    dMinX = Math.min(dMinX, p.x);
    dMaxX = Math.max(dMaxX, p.x);
    dMinY = Math.min(dMinY, p.y);
    dMaxY = Math.max(dMaxY, p.y);
  }
  return { poly, minX: dMinX, maxX: dMaxX, minY: dMinY, maxY: dMaxY, width, height };
}

/**
 * Construit le masque de la zone des dents :
 * polygone des lèvres intérieures (flouté) × couleur « dent » (clair, peu saturé, teinte jaune)
 * × bord adouci. Le masque est calculé une seule fois par photo.
 */
function computeMouthMask(sourceCanvas, geom) {
  const pad = Math.max(4, Math.round(geom.width * 0.08));
  const x0 = clamp(Math.floor(geom.minX - pad), 0, sourceCanvas.width - 1);
  const y0 = clamp(Math.floor(geom.minY - pad), 0, sourceCanvas.height - 1);
  const x1 = clamp(Math.ceil(geom.maxX + pad), x0 + 1, sourceCanvas.width);
  const y1 = clamp(Math.ceil(geom.maxY + pad), y0 + 1, sourceCanvas.height);
  const rw = x1 - x0;
  const rh = y1 - y0;

  const mc = document.createElement('canvas');
  mc.width = rw;
  mc.height = rh;
  const mctx = mc.getContext('2d', { willReadFrequently: true });
  mctx.fillStyle = '#ffffff';
  mctx.beginPath();
  geom.poly.forEach((p, i) => {
    const x = p.x - x0;
    const y = p.y - y0;
    if (i === 0) mctx.moveTo(x, y);
    else mctx.lineTo(x, y);
  });
  mctx.closePath();
  mctx.fill();
  const mData = mctx.getImageData(0, 0, rw, rh).data;

  const sctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const srcData = sctx.getImageData(x0, y0, rw, rh).data;

  const soft = new Float32Array(rw * rh);
  for (let i = 0; i < rw * rh; i++) soft[i] = mData[i * 4 + 3] / 255;
  boxBlur(soft, rw, rh, Math.max(1.5, geom.width * 0.022));

  const weight = new Float32Array(rw * rh);
  for (let i = 0; i < rw * rh; i++) {
    if (soft[i] < 0.01) continue;
    const r = srcData[i * 4] / 255;
    const g = srcData[i * 4 + 1] / 255;
    const b = srcData[i * 4 + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = max > 0 ? (max - min) / max : 0;
    const [hue] = rgbToHsl(r, g, b);

    // Teinte : on garde le jaune des dents, on écarte le rouge des lèvres et des gencives.
    let gate;
    if (sat < 0.1) gate = 1;
    else gate = smooth(16, 32, hue) * (1 - smooth(72, 105, hue));

    // Luminance et saturation : les dents sont claires et peu saturées, l'intérieur de la bouche est sombre.
    const teeth = smooth(0.36, 0.6, lum) * (1 - smooth(0.34, 0.62, sat));
    weight[i] = soft[i] * teeth * gate;
  }

  // Deuxième flou : transition douce, sans bord de patch visible.
  boxBlur(weight, rw, rh, Math.max(1, geom.width * 0.018));
  for (let i = 0; i < rw * rh; i++) {
    // Bord légèrement resserré et uniformisé, puis limité au polygone adouci.
    weight[i] = clamp(smooth(0.14, 0.72, weight[i]) * Math.min(1, soft[i] * 1.6), 0, 1);
  }

  return { x: x0, y: y0, w: rw, h: rh, weight, srcData };
}

/**
 * Améliore la zone des dents : luminance levée, jaune atténué (saturation réduite,
 * teinte ramenée vers un blanc chaud), léger reflet sur le haut des dents.
 * `strength` va de 0 (aucun changement) à 1.
 */
function processMouth(mask, strength) {
  const { w: rw, h: rh, weight, srcData } = mask;
  const out = new Uint8ClampedArray(srcData);
  if (strength <= 0) return out;

  for (let y = 0; y < rh; y++) {
    const row = y * rw;
    const topBias = Math.max(0, 1 - y / (rh * 0.55)); // reflet doux sur la partie haute
    for (let x = 0; x < rw; x++) {
      const i = row + x;
      const m = weight[i];
      if (m < 0.004) continue;
      const t = strength * m;
      const r = srcData[i * 4] / 255;
      const g = srcData[i * 4 + 1] / 255;
      const b = srcData[i * 4 + 2] / 255;

      const [h, s, l] = rgbToHsl(r, g, b);

      let l2 = l + (1 - l) * 0.36 * t;
      l2 = Math.min(0.985, l2 + 0.03 * t * topBias);
      const s2 = s * (1 - 0.55 * t);
      let h2 = h;
      if (h >= 15 && h <= 80) h2 = h + (52 - h) * 0.35 * t;

      const [rr, gg, bb] = hslToRgb(h2, s2, l2);
      out[i * 4] = Math.round(clamp(rr, 0, 1) * 255);
      out[i * 4 + 1] = Math.round(clamp(gg, 0, 1) * 255);
      out[i * 4 + 2] = Math.round(clamp(bb, 0, 1) * 255);
    }
  }
  return out;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image'));
    img.src = url;
  });
}

/* ------------------------------------------------------------------ interface */

export function initSimulator() {
  const stage = document.getElementById('stage');
  if (!stage) return;

  // MediaPipe (TFLite) écrit ses journaux d'information (« INFO: Created TensorFlow Lite ... »)
  // via console.error. On filtre ces lignes d'information pour garder une console propre.
  const nativeConsoleError = console.error.bind(console);
  console.error = (...args) => {
    if (typeof args[0] === 'string' && /^(INFO|WARNING):/.test(args[0])) return;
    nativeConsoleError(...args);
  };

  const el = {
    consent: document.getElementById('consent'),
    input: document.getElementById('photoInput'),
    addBtn: document.getElementById('addPhotoBtn'),
    demoBtn: document.getElementById('demoBtn'),
    errorDemoBtn: document.getElementById('errorDemoBtn'),
    clearBtn: document.getElementById('clearBtn'),
    strength: document.getElementById('strength'),
    strengthOut: document.getElementById('strengthOut'),
    stateIdle: document.getElementById('stateIdle'),
    stateLoading: document.getElementById('stateLoading'),
    stateError: document.getElementById('stateError'),
    loadingText: document.getElementById('loadingText'),
    errorText: document.getElementById('errorText'),
    result: document.getElementById('result'),
    before: document.getElementById('beforeCanvas'),
    after: document.getElementById('afterCanvas'),
    divider: document.getElementById('divider'),
    sr: document.getElementById('simSr'),
    actions: document.getElementById('simActions'),
    simWa: document.getElementById('simWa'),
  };

  const state = {
    source: null,
    mask: null,
    W: 0,
    H: 0,
    ready: false,
    objectUrl: null,
    strength: DEFAULT_STRENGTH,
    split: 50,
    errKey: null,
    loadingKey: 'loading',
  };
  let jobId = 0;
  let dragging = false;
  let srTimer = 0;

  const t = (key) => STR.sim[key][getLang()];

  /* ---------- état visuel ---------- */

  function setState(name, loadingKey) {
    el.stateIdle.hidden = name !== 'idle';
    el.stateLoading.hidden = name !== 'loading';
    el.stateError.hidden = name !== 'error';
    el.result.hidden = name !== 'result';
    stage.classList.toggle('has-result', name === 'result');
    el.actions.hidden = name !== 'result';
    el.clearBtn.hidden = name !== 'result';
    el.strength.disabled = name !== 'result';
    if (name === 'loading') {
      state.loadingKey = loadingKey || 'loading';
      el.loadingText.textContent = t(state.loadingKey);
    }
    if (name === 'error') {
      el.errorText.textContent = state.errKey ? t(state.errKey) : '';
    }
  }

  function syncButtons() {
    const on = el.consent.checked;
    el.addBtn.disabled = !on;
    el.input.disabled = !on;
    el.demoBtn.disabled = !on;
    el.errorDemoBtn.disabled = !on;
  }

  function wipeCanvas() {
    for (const c of [el.before, el.after]) {
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      c.width = 0;
      c.height = 0;
    }
    state.source = null;
    state.mask = null;
    state.W = 0;
    state.H = 0;
    state.ready = false;
  }

  function revokeUrl() {
    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = null;
    }
  }

  /* ---------- rendu ---------- */

  function renderAfter() {
    if (!state.ready || !state.source) return;
    const ctx = el.after.getContext('2d');
    ctx.clearRect(0, 0, state.W, state.H);
    ctx.drawImage(state.source, 0, 0);
    if (state.mask) {
      const pixels = processMouth(state.mask, state.strength / 100);
      ctx.putImageData(new ImageData(pixels, state.mask.w, state.mask.h), state.mask.x, state.mask.y);
    }
  }

  function updateStrengthUi() {
    el.strengthOut.textContent = `${state.strength} %`;
    el.strength.setAttribute('aria-valuetext', `${state.strength} %`);
  }

  function setSplit(value, announce) {
    const p = Math.round(clamp(value, 0, 100));
    state.split = p;
    el.result.style.setProperty('--split', `${p}%`);
    el.result.classList.toggle('is-start', p <= 2);
    el.result.classList.toggle('is-end', p >= 98);
    el.divider.setAttribute('aria-valuenow', String(p));
    el.divider.setAttribute('aria-valuetext', STR.sim.srDividerValue[getLang()](p));
    if (announce) updateSr();
  }

  function updateSr() {
    const lang = getLang();
    if (state.ready) el.sr.textContent = STR.sim.srResult[lang](state.strength, state.split);
    else if (!el.stateError.hidden && state.errKey) el.sr.textContent = t(state.errKey);
  }

  function scheduleSr() {
    clearTimeout(srTimer);
    srTimer = window.setTimeout(updateSr, 350);
  }

  function syncStaticTexts() {
    const lang = getLang();
    el.divider.setAttribute('aria-label', t('srDivider'));
    el.divider.setAttribute('aria-valuetext', STR.sim.srDividerValue[lang](state.split));
    el.simWa.href = waLink(t('discuss'));
    if (!el.stateLoading.hidden) el.loadingText.textContent = t(state.loadingKey);
    if (!el.stateError.hidden && state.errKey) el.errorText.textContent = t(state.errKey);
    if (state.ready) updateSr();
  }

  /* ---------- traitement d'une photo ---------- */

  function fail(key) {
    revokeUrl();
    wipeCanvas();
    state.errKey = key;
    setState('error');
    el.sr.textContent = t(key);
  }

  async function analyze(blob, isDemo) {
    const job = ++jobId;
    const needModel = !landmarkerPromise;
    setState('loading', needModel ? 'loadingModel' : 'loading');
    // Note : le premier chargement (bundle CDN, WASM, modèle) peut prendre une vingtaine de secondes.
    el.sr.textContent = '';

    // URL d'objet : la photo reste en mémoire, dans cet onglet uniquement.
    const url = URL.createObjectURL(blob);
    revokeUrl();
    state.objectUrl = url;

    let img;
    try {
      img = await loadImage(url);
    } catch (e) {
      if (job === jobId) fail('errFile');
      return;
    }
    if (job !== jobId) return;

    let landmarker;
    try {
      landmarker = await getLandmarker();
    } catch (e) {
      if (job === jobId) fail('errLoad');
      return;
    }
    if (job !== jobId) return;

    // Redimensionnement de travail (côté le plus long : 1280 px).
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    const scale = Math.min(1, MAX_DIM / Math.max(nw, nh));
    const W = Math.max(1, Math.round(nw * scale));
    const H = Math.max(1, Math.round(nh * scale));
    const source = document.createElement('canvas');
    source.width = W;
    source.height = H;
    source.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, W, H);

    let res;
    try {
      res = landmarker.detect(source);
    } catch (e) {
      if (job === jobId) fail('errGeneric');
      return;
    }
    if (job !== jobId) return;

    const landmarks = res && res.faceLandmarks && res.faceLandmarks[0];
    if (!landmarks || landmarks.length < 468) {
      fail('errNoFace');
      return;
    }
    const geom = mouthGeometry(landmarks, W, H);
    if (!geom) {
      fail('errNoSmile');
      return;
    }

    const mask = computeMouthMask(source, geom);

    state.source = source;
    state.mask = mask;
    state.W = W;
    state.H = H;
    state.ready = true;
    state.errKey = null;

    for (const c of [el.before, el.after]) {
      c.width = W;
      c.height = H;
    }
    el.before.getContext('2d').drawImage(source, 0, 0);
    el.sr.dataset.demo = isDemo ? '1' : '0';
    renderAfter();
    setSplit(50, false);
    setState('result');
    updateStrengthUi();
    updateSr();
  }

  /* ---------- actions ---------- */

  function clearPhoto(announce) {
    jobId += 1;
    revokeUrl();
    wipeCanvas();
    el.input.value = '';
    state.errKey = null;
    state.strength = DEFAULT_STRENGTH;
    el.strength.value = String(DEFAULT_STRENGTH);
    updateStrengthUi();
    setState('idle');
    if (announce) el.sr.textContent = t('srCleared');
  }

  async function useDemoFace() {
    if (!el.consent.checked) return;
    const job = ++jobId;
    setState('loading', landmarkerPromise ? 'loading' : 'loadingModel');
    el.sr.textContent = '';
    try {
      const resp = await fetch(CLINIC.demoFace);
      if (!resp.ok) throw new Error('demo');
      const blob = await resp.blob();
      if (job !== jobId) return;
      await analyze(blob, true);
    } catch (e) {
      if (job === jobId) fail('errLoad');
    }
  }

  function onFile(file) {
    if (!file || !el.consent.checked) return;
    const okType = (file.type && file.type.indexOf('image/') === 0) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name || '');
    if (!okType) {
      fail('errFile');
      return;
    }
    if (file.size > MAX_BYTES) {
      fail('errSize');
      return;
    }
    analyze(file, false);
  }

  /* ---------- séparation avant / après ---------- */

  function splitFromPointer(e) {
    const rect = el.result.getBoundingClientRect();
    if (!rect.width) return;
    setSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  }

  el.result.addEventListener('pointerdown', (e) => {
    if (!state.ready) return;
    dragging = true;
    try {
      el.result.setPointerCapture(e.pointerId);
    } catch (err) {
      /* capture facultative */
    }
    splitFromPointer(e);
    e.preventDefault();
    el.divider.focus({ preventScroll: true });
  });
  el.result.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    splitFromPointer(e);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    updateSr();
  };
  el.result.addEventListener('pointerup', endDrag);
  el.result.addEventListener('pointercancel', endDrag);

  el.divider.addEventListener('keydown', (e) => {
    if (!state.ready) return;
    const step = e.shiftKey ? 10 : 2;
    let next = state.split;
    if (e.key === 'ArrowLeft') next -= step;
    else if (e.key === 'ArrowRight') next += step;
    else if (e.key === 'PageDown') next -= 10;
    else if (e.key === 'PageUp') next += 10;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 100;
    else return;
    e.preventDefault();
    setSplit(next, true);
  });

  /* ---------- écouteurs ---------- */

  el.consent.addEventListener('change', syncButtons);

  el.addBtn.addEventListener('click', () => {
    if (!el.consent.checked) return;
    el.input.value = '';
    el.input.click();
  });

  el.input.addEventListener('change', () => {
    onFile(el.input.files && el.input.files[0]);
  });

  el.demoBtn.addEventListener('click', useDemoFace);
  el.errorDemoBtn.addEventListener('click', useDemoFace);

  el.clearBtn.addEventListener('click', () => {
    clearPhoto(true);
    el.addBtn.focus();
  });

  el.strength.addEventListener('input', () => {
    if (!state.ready) return;
    state.strength = clamp(parseInt(el.strength.value, 10) || 0, 0, 100);
    updateStrengthUi();
    renderAfter();
    scheduleSr();
  });

  document.addEventListener('nour:lang', syncStaticTexts);

  /* ---------- démarrage ---------- */
  syncButtons();
  updateStrengthUi();
  el.strength.value = String(DEFAULT_STRENGTH);
  setSplit(50, false);
  syncStaticTexts();
}

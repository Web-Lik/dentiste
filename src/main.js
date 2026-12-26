/* ============================================================================
   CLINIQUE DENTAIRE NOUR — SCRIPT PRINCIPAL
   Langue, en-tête, menu mobile, FAQ accessible, formulaire de rendez-vous
   (message WhatsApp pré-rempli, aucun envoi vers un serveur), simulateur, mouvement.
   ========================================================================== */

import './style.css';
import { STR, buildBookingMessage, waLink } from './data.js';
import { applyLang, getLang, setLang } from './lang.js';
import { initSimulator } from './simulator.js';
import { initMotion } from './motion.js';

/* ---------- 1. Langue (FR / AR, RTL) ---------- */
applyLang(getLang());

document.querySelectorAll('button[data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.lang !== getLang()) setLang(btn.dataset.lang);
  });
});

/* ---------- 2. En-tête : état « défilé » ---------- */
const header = document.getElementById('entete');
const onScroll = () => {
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- 3. Menu mobile ---------- */
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
const desktop = window.matchMedia('(min-width: 1024px)');

function setMenu(open) {
  if (!menuBtn || !menu) return;
  menuBtn.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  document.documentElement.classList.toggle('menu-open', open);
  if (open) {
    const first = menu.querySelector('a');
    if (first) first.focus({ preventScroll: true });
  }
}

if (menuBtn && menu) {
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuBtn.focus();
    }
  });
  const onBreakpoint = (e) => {
    if (e.matches) setMenu(false);
  };
  if (desktop.addEventListener) desktop.addEventListener('change', onBreakpoint);
  else if (desktop.addListener) desktop.addListener(onBreakpoint);
}

/* ---------- 4. FAQ : accordéon accessible (un seul volet ouvert) ---------- */
const faqButtons = Array.from(document.querySelectorAll('.faq__btn'));
faqButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    faqButtons.forEach((other) => {
      const panel = document.getElementById(other.getAttribute('aria-controls'));
      const open = other === btn && !isOpen;
      other.setAttribute('aria-expanded', String(open));
      if (panel) panel.hidden = !open;
    });
  });
});

/* ---------- 5. Formulaire de rendez-vous → WhatsApp (aucun envoi serveur) ---------- */
const form = document.getElementById('rdvForm');
if (form) {
  const fields = {
    nom: document.getElementById('f-nom'),
    tel: document.getElementById('f-tel'),
    motif: document.getElementById('f-motif'),
    creneau: document.getElementById('f-creneau'),
  };
  const preview = document.getElementById('waPreview');
  const status = document.getElementById('formStatus');
  const fallback = document.getElementById('formFallback');
  const fallbackLink = document.getElementById('formFallbackLink');

  const optionText = (select) => {
    const opt = select.options[select.selectedIndex];
    return opt && opt.value ? opt.textContent.trim() : '';
  };

  function values() {
    return {
      nom: fields.nom.value.trim(),
      tel: fields.tel.value.trim(),
      motif: optionText(fields.motif),
      creneau: optionText(fields.creneau),
    };
  }

  function updatePreview() {
    if (!preview) return;
    preview.textContent = buildBookingMessage(getLang(), values());
  }

  function clearError(name) {
    const input = fields[name];
    const err = document.getElementById(`err-${name}`);
    input.removeAttribute('aria-invalid');
    if (err) {
      err.hidden = true;
      err.textContent = '';
    }
  }

  function setError(name, key) {
    const input = fields[name];
    const err = document.getElementById(`err-${name}`);
    input.setAttribute('aria-invalid', 'true');
    if (err) {
      err.textContent = STR.form.errors[key][getLang()];
      err.hidden = false;
    }
  }

  function validate() {
    const v = values();
    const bad = [];
    if (v.nom.length < 2) bad.push(['nom', 'nom']);
    const digits = v.tel.replace(/[^\d+]/g, '');
    if (digits.replace(/\D/g, '').length < 8) bad.push(['tel', 'tel']);
    if (!fields.motif.value) bad.push(['motif', 'motif']);
    if (!fields.creneau.value) bad.push(['creneau', 'creneau']);
    return bad;
  }

  Object.entries(fields).forEach(([name, input]) => {
    input.addEventListener('input', () => {
      clearError(name);
      updatePreview();
    });
    input.addEventListener('change', () => {
      clearError(name);
      updatePreview();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ['nom', 'tel', 'motif', 'creneau'].forEach(clearError);
    const bad = validate();
    if (bad.length) {
      bad.forEach(([name, key]) => setError(name, key));
      fields[bad[0][0]].focus();
      if (status) status.hidden = true;
      if (fallback) fallback.hidden = true;
      return;
    }
    const lang = getLang();
    const message = buildBookingMessage(lang, values());
    const url = waLink(message);
    if (preview) preview.textContent = message;
    if (fallbackLink) fallbackLink.href = url;
    if (status) {
      status.textContent = STR.form.statusSent[lang];
      status.hidden = false;
    }
    if (fallback) fallback.hidden = false;
    window.open(url, '_blank', 'noopener');
  });

  document.addEventListener('nour:lang', () => {
    updatePreview();
    ['nom', 'tel', 'motif', 'creneau'].forEach((name) => {
      if (fields[name].getAttribute('aria-invalid') === 'true') setError(name, name);
    });
    if (status && !status.hidden) status.textContent = STR.form.statusSent[getLang()];
  });

  updatePreview();
}

/* ---------- 6. Liens WhatsApp directs (démo, même numéro) ---------- */
const infosWa = document.getElementById('infosWa');
const rdvWaDirect = document.getElementById('rdvWaDirect');
const waInit = {
  fr: 'Bonjour, je souhaite des informations sur la Clinique Dentaire Nour.',
  ar: 'السلام عليكم، أريد معلومات عن عيادة النور لطب الأسنان.',
};
function syncDirectWa() {
  const url = waLink(waInit[getLang()]);
  if (infosWa) infosWa.href = url;
  if (rdvWaDirect) rdvWaDirect.href = url;
}
syncDirectWa();
document.addEventListener('nour:lang', syncDirectWa);

/* ---------- 7. Simulateur de sourire ---------- */
initSimulator();

/* ---------- 8. Mouvement ---------- */
initMotion();

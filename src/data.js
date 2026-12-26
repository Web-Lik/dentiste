/* ============================================================================
   CLINIQUE DENTAIRE NOUR — DONNÉES ET TEXTES DYNAMIQUES (FR / AR)
   Tous les numéros, prix et horaires sont des valeurs de DÉMONSTRATION.
   Le texte statique de la page est dans index.html (data-fr / data-ar).
   Ce fichier ne contient que ce que le JavaScript fabrique ou traduit.
   ========================================================================== */

export const CLINIC = {
  phoneDisplay: '+212 600 000 000',
  phoneHref: 'tel:+212600000000',
  // Numéro WhatsApp de démonstration : même numéro que le téléphone affiché.
  whatsapp: '212600000000',
  waBase: 'https://wa.me/212600000000',
  // Visage de démonstration : utilisé uniquement quand le visiteur n'a pas de photo ou en cas d'échec.
  demoFace: '/images/visage-demo-900.webp',
  agencyPill: 'https://wa.me/212619529213',
};

/** Lien WhatsApp avec message pré-rempli. */
export function waLink(text) {
  return `${CLINIC.waBase}?text=${encodeURIComponent(text)}`;
}

export const STR = {
  meta: {
    title: {
      fr: 'Clinique Dentaire Nour — Fès | Soins dentaires, urgences le jour même',
      ar: 'عيادة النور لطب الأسنان — فاس | علاجات الأسنان والطوارئ في نفس اليوم',
    },
    desc: {
      fr: 'Clinique Dentaire Nour à Fès : Dr Salma Bennani, soins dentaires pour toute la famille, urgences le jour même et devis écrit avant tout soin. Simulateur de sourire en ligne.',
      ar: 'عيادة النور لطب الأسنان بفاس: الدكتورة سلمى بناني، علاجات الأسنان لكل أفراد الأسرة، استقبال الطوارئ في نفس اليوم، وتقدير مكتوب قبل أي علاج. محاكي ابتسامة على الإنترنت.',
    },
  },

  sim: {
    idle: {
      fr: 'Ajoutez une photo pour commencer.',
      ar: 'أضف صورة للبدء.',
    },
    loading: {
      fr: 'Lecture de la photo…',
      ar: 'جارٍ قراءة الصورة…',
    },
    loadingModel: {
      fr: 'Chargement du simulateur (première fois)…',
      ar: 'جارٍ تحميل المحاكي (المرة الأولى)…',
    },
    errNoFace: {
      fr: 'Aucun visage détecté sur cette photo. Utilisez une photo de face, avec un sourire visible et une lumière de face.',
      ar: 'لم نعثر على وجه في هذه الصورة. استعمل صورة أمامية بابتسامة واضحة وإضاءة من الأمام.',
    },
    errNoSmile: {
      fr: 'Le visage est bien détecté, mais le sourire n’est pas assez visible. Reprenez la photo de face, en souriant, dents visibles.',
      ar: 'ظهر الوجه بوضوح، لكن الابتسامة ليست واضحة بما يكفي. أعد التقاط الصورة من الأمام مع الابتسامة وإظهار الأسنان.',
    },
    errLoad: {
      fr: 'Le simulateur n’a pas pu se charger. Vérifiez votre connexion, puis réessayez. Vous pouvez aussi nous écrire sur WhatsApp.',
      ar: 'تعذّر تحميل المحاكي. تحقق من اتصالك ثم أعد المحاولة. يمكنك أيضاً مراسلتنا عبر واتساب.',
    },
    errFile: {
      fr: 'Ce fichier n’est pas une image lisible. Choisissez une photo JPEG, PNG ou WebP.',
      ar: 'هذا الملف ليس صورة مقروءة. اختر صورة JPEG أو PNG أو WebP.',
    },
    errSize: {
      fr: 'Cette photo est trop lourde (25 Mo maximum). Choisissez une image plus légère.',
      ar: 'هذه الصورة كبيرة جداً (25 ميغابايت كحد أقصى). اختر صورة أخف.',
    },
    errGeneric: {
      fr: 'La photo n’a pas pu être traitée. Réessayez avec une autre image.',
      ar: 'تعذّرت معالجة الصورة. أعد المحاولة بصورة أخرى.',
    },
    srDivider: {
      fr: 'Curseur avant / après.',
      ar: 'فاصل قبل / بعد.',
    },
    srDividerValue: {
      fr: (p) => `Faisceau à ${p} % depuis la gauche : à gauche la photo d’origine, à droite la simulation.`,
      ar: (p) => `الفاصل عند ${p} % من اليسار: على اليسار الصورة الأصلية، وعلى اليمين المحاكاة.`,
    },
    srResult: {
      fr: (s, p) =>
        `Simulation appliquée : blanchiment réglé à ${s} %. Curseur avant / après à ${p} % depuis la gauche : à gauche la photo d’origine, à droite la simulation.`,
      ar: (s, p) =>
        `تم تطبيق المحاكاة: درجة التبييض ${s} %. الفاصل بين قبل وبعد عند ${p} % من اليسار: على اليسار الصورة الأصلية، وعلى اليمين المحاكاة.`,
    },
    srCleared: {
      fr: 'Photo supprimée. Le simulateur est vide.',
      ar: 'تم حذف الصورة. المحاكي فارغ.',
    },
    srStrength: {
      fr: (s) => `Force de la simulation : ${s} %.`,
      ar: (s) => `قوة المحاكاة: ${s} %.`,
    },
    discuss: {
      fr: 'Bonjour, j’ai testé le simulateur de sourire sur le site de la Clinique Dentaire Nour. J’aimerais en parler avec vous.',
      ar: 'السلام عليكم، جرّبت محاكي الابتسامة على موقع عيادة النور لطب الأسنان، وأريد التحدث معكم في النتيجة.',
    },
  },

  form: {
    intro: {
      fr: 'Bonjour, je souhaite prendre rendez-vous à la Clinique Dentaire Nour.',
      ar: 'السلام عليكم، أريد حجز موعد في عيادة النور لطب الأسنان.',
    },
    labels: {
      nom: { fr: 'Nom', ar: 'الاسم' },
      tel: { fr: 'Téléphone', ar: 'الهاتف' },
      motif: { fr: 'Motif', ar: 'السبب' },
      creneau: { fr: 'Créneau', ar: 'الوقت المفضل' },
    },
    empty: '—',
    statusSent: {
      fr: 'WhatsApp s’est ouvert dans un nouvel onglet avec ce message. S’il ne s’ouvre pas, utilisez le lien ci-dessous.',
      ar: 'فُتح واتساب في نافذة جديدة مع هذه الرسالة. إذا لم يُفتح، استعمل الرابط أدناه.',
    },
    errors: {
      nom: { fr: 'Indiquez votre nom.', ar: 'اكتب اسمك.' },
      tel: { fr: 'Indiquez un numéro de téléphone valide (au moins 8 chiffres).', ar: 'اكتب رقم هاتف صحيحاً (8 أرقام على الأقل).' },
      motif: { fr: 'Choisissez un motif.', ar: 'اختر سبب الزيارة.' },
      creneau: { fr: 'Choisissez un créneau.', ar: 'اختر الوقت المفضل.' },
    },
  },
};

/** Message WhatsApp de prise de rendez-vous (FR ou AR). */
export function buildBookingMessage(lang, { nom, tel, motif, creneau }) {
  const e = STR.form.empty;
  if (lang === 'ar') {
    return [
      STR.form.intro.ar,
      `${STR.form.labels.nom.ar}: ${nom || e}`,
      `${STR.form.labels.tel.ar}: ${tel || e}`,
      `${STR.form.labels.motif.ar}: ${motif || e}`,
      `${STR.form.labels.creneau.ar}: ${creneau || e}`,
    ].join('\n');
  }
  return [
    STR.form.intro.fr,
    `${STR.form.labels.nom.fr} : ${nom || e}`,
    `${STR.form.labels.tel.fr} : ${tel || e}`,
    `${STR.form.labels.motif.fr} : ${motif || e}`,
    `${STR.form.labels.creneau.fr} : ${creneau || e}`,
  ].join('\n');
}

# Clinique Dentaire Nour — Design DNA

Modèle vitrine Web Lik pour un cabinet dentaire de quartier à Fès : « Clinique Dentaire Nour », Dr Salma Bennani.
Fiction assumée (site de démonstration), français + arabe fusha (RTL), mode clair uniquement.

## 1. Direction

Chaleur calme, clinique mais humaine : sable et crème, un seul accent bleu-vert profond (#0f4a46), argile en second,
texte graphite. Photographie pleine largeur (les quatre images fournies uniquement), grands titres Fraunces, beaucoup
de blanc, grille de 8 px. Pas de dégradé décoratif, pas de violet, pas d'emoji, pas de lorem.

| Rôle | Jeton | Valeur |
| --- | --- | --- |
| Fond principal | `--sand` | `#f4ecdc` |
| Fond alterné | `--sand-2` / `--cream` / `--cream-2` | `#eee3d1` / `#fbf7ee` / `#f5eee1` |
| Texte | `--ink` / `--ink-2` / `--ink-3` | `#1f2724` / `#3c4743` / `#5a6661` |
| Accent unique | `--teal` / `--teal-deep` / `--teal-soft` | `#0f4a46` / `#0b3835` / `#d9e6e2` |
| Argile (secondaire) | `--clay` / `--clay-deep` / `--clay-light` / `--clay-btn` | `#c9866a` / `#9a5238` / `#ecc3a8` / `#d99b7e` |
| Texte sur accent | `--on-teal` / `--on-teal-2` | `#f8f2e6` / `#cfe0da` |
| Texte sur bouton argile | `--on-clay` | `#17211f` |

Contrastes AA vérifiés (≥ 4,5:1) : encre sur sable/crème 12–14:1 ; encre secondaire 8–9:1 ; encre tertiaire 4,7–5,6:1 ;
teal sur sable/crème 7,9–9,4:1 ; argile foncé sur sable/crème 4,5–5,4:1 ; crème sur teal 9,0:1 ; argile clair sur teal
6,2:1 ; encre sur bouton argile 7,0:1. Voile du hero renforcé (vertical + latéral, inversé en RTL) pour garder le
texte lisible sur le mur clair.

## 2. Typographie (auto-hébergée, woff2, Fontsource / SIL OFL)

- Titres FR : **Fraunces** variable (100–900 + italique), graisse 540, interlettrage −0,028 em.
- Texte FR : **Instrument Sans** variable (400–700).
- Titres AR : **Aref Ruqaa** 700, lignes 1,5–1,6, aucun interlettrage.
- Texte AR : **IBM Plex Sans Arabic** 400/500/600, lignes 1,8–1,85.
- Le mot-signe « Nour » reste en Fraunces latine dans les deux langues. Chiffres latins, téléphone en `dir="ltr"`.
- Préchargement des deux polices principales (`preload`), `font-display: swap`.

## 3. Sections

| # | Section | Détails |
| --- | --- | --- |
| 1 | En-tête fixe | Mot-signe « Nour » + point argile, navigation (Soins, Sourire, La clinique, Infos, Contact), bascule FR/AR, téléphone, bouton « Prendre rendez-vous » → ancre `#rendez-vous`. En dessous de 1024 px : bouton menu plein écran (Échap ferme, focus rendu au bouton). |
| 2 | Hero | Photo d'accueil pleine hauteur, voile, titre « La première visite ne fait pas mal. Elle tient en trente minutes. » (version AR équivalente), ligne de preuve (urgences le jour même, devis écrit avant tout soin), deux boutons, mention fictive, bandeau de trois faits. |
| 3 | Soins | Six traitements : consultation et détartrage, composite, blanchiment, couronne céramique, traitement de racine, implant. Icônes SVG au trait dessinées à la main, une phrase concrète, prix « à partir de » en DH (démonstration), durée. Survol discret (bordure, icône), révélation en cascade. |
| 4 | Votre sourire | Introduction pleine hauteur épinglée sur bureau (ligne 1 visible, ligne 2 se lève, étapes en fondu), puis panneau du simulateur. |
| 5 | La clinique | Citation à la première personne de la docteure, paragraphe de présentation, photo de la salle de soins, portrait, photo d'accueil, protocole de stérilisation en quatre étapes. |
| 6 | Le premier rendez-vous | Frise 01 / 02 / 03 : vous arrivez (5 min), on regarde puis on explique (20 min), vous repartez avec un plan et un devis (5 min) ; ligne animée en `scaleX` + encart « à apporter ». |
| 7 | Infos pratiques | Adresse « Fès, Maroc », horaires, téléphone, WhatsApp, paiement, stationnement ; plan stylisé en SVG (rues, repère, étiquette « Fès, Maroc », mention démonstration), aucun iframe. |
| 8 | FAQ | Six questions (douleur, durée, mutuelle, enfants, urgence, paiement en plusieurs fois), accordéon `aria-expanded` / `aria-controls`, un seul volet ouvert, icône + / −. |
| 9 | Rendez-vous | Formulaire (nom, téléphone, motif, préférence de créneau) avec validation accessible (`aria-invalid`, messages liés), aperçu du message WhatsApp affiché avant l'envoi, bouton « Envoyer sur WhatsApp » (ouvre `wa.me` avec le message, lien de secours), bouton d'appel direct. Aucun POST. |
| 10 | Pied de page | Nom, navigation, téléphone, horaires, « © 2026 Clinique Dentaire Nour », crédit « Template Web Lik · Site de démonstration » avec le petit logo, mention données fictives. |

## 4. Simulateur de sourire (`src/simulator.js`)

- **Consentement** : case « J'accepte que ma photo soit traitée dans mon navigateur pour cette simulation. » tant
  qu'elle n'est pas cochée, le champ fichier, le bouton « Ajouter ma photo » et les boutons de démonstration sont
  désactivés ; `onFile` vérifie aussi le consentement.
- **Moteur** : `@mediapipe/tasks-vision@1.5.0` importé dynamiquement depuis jsDelivr après consentement ;
  `FilesetResolver.forVisionTasks` sur le WASM du même paquet ; `FaceLandmarker` en mode IMAGE, délégué CPU, un visage ;
  modèle `face_landmarker.task` (float16) depuis `storage.googleapis.com`. Le tout tourne dans la page.
- **Chaîne de traitement** : image redimensionnée à 1280 px maximum → 20 points du contour intérieur des lèvres →
  polygone dilaté (1,08 × 1,16) et légèrement flouté → porte de couleur (luminance 0,36–0,60, saturation bornée, teinte
  16–105°) → deux flous boîte → par pixel : luminance `l + (1 − l) × 0,36 × force` (+ 0,03 d'éclat en haut des dents),
  saturation `× (1 − 0,55 × force)`, teinte ramenée vers 52°, puis retour sRGB. Résultat : `putImageData` dans la zone
  du masque uniquement ; aucun pixel hors masque n'est modifié.
- **Contrôle de sourire** : ouverture des lèvres ≥ 11 % de leur largeur et largeur ≥ 5 % de l'image, sinon message
  « pas de sourire visible ».
- **Affichage** : canvas « avant » et canvas « après » superposés, `clip-path: inset(0 0 0 var(--split))` sur le canvas
  « après », poignée `role="slider"` (0–100, pas 2, Maj = 10, Page, Début/Fin) + glisser pointer. Étiquettes Avant /
  Après, ligne, bouton central.
- **Force** : curseur 0–100, 60 par défaut, valeur annoncée (`aria-valuetext`).
- **Vie privée** : photo lue via `URL.createObjectURL`, jamais envoyée, jamais écrite dans `localStorage` ni
  `sessionStorage` ni IndexedDB. « Supprimer ma photo » vide les canvas (`width = 0`), révoque l'URL d'objet, vide le
  champ fichier et remet l'état initial. Seule la langue est enregistrée (`nour-lang`).
- **Échec** : fichier invalide, trop lourd (> 25 Mo), visage absent, sourire absent, chargement impossible → message
  clair + bouton « Essayer avec un visage de démonstration » (photo `visage-demo-900.webp`).
- **Après résultat** : « Discuter de ce résultat avec la clinique » (WhatsApp prérempli, numéro de démo) et « Prendre
  rendez-vous » (ancre). Mention « Simulation indicative… » au-dessus et au-dessous du résultat, FR et AR.
- **Lecteurs d'écran** : `aria-live` sur `#simSr` (résultat, position de la poignée, effacement), canvas `aria-hidden`.
- **Honnêteté** : commentaire d'en-tête sur la publicité médicale et la loi marocaine 09-08 (données personnelles).

## 5. Mouvement (`src/motion.js`)

- GSAP + ScrollTrigger, `transform` et `opacity` seulement (la ligne de la frise utilise `scaleX`).
- Entrée du hero : image `scale 1,07 → 1`, éléments en fondu + montée en cascade, en-tête qui descend.
- Révélations uniques (`once: true`) sur `[data-reveal]` et les groupes `[data-reveal-group]`, créées après
  l'épinglage pour mesurer juste.
- Un moment épinglé : `.smile-intro` sur bureau (≥ 1024 px), `end: +=75%`, scrub.
- `prefers-reduced-motion: reduce` : `initMotion` sort avant GSAP, aucun épinglage, tout est visible.
- Défilement fluide : `scroll-behavior: smooth` en CSS, `scroll-padding-top` pour l'en-tête.

## 6. Langue et accessibilité

- FR par défaut, AR fusha complète via `data-fr` / `data-ar` (+ `data-fr-aria/alt/ph/title`), script en tête qui pose
  `lang` et `dir` avant le premier rendu (préférence `nour-lang`, sinon langue du navigateur).
- Propriétés logiques (`padding-inline`, `inset-inline`, `text-align: start`), voile du hero inversé en RTL, plan et
  photos inchangés.
- Repères sémantiques (`header`, `nav`, `main`, `section` avec `aria-labelledby`, `footer`), un seul `h1`, focus visible
  (`outline` sur `--focus`, clair sur fond sombre), cibles ≥ 44 px sur mobile.
- Formulaires : `<label for>` réels, `aria-describedby`, erreurs `role` liées, statut `role="status"`.
- FAQ : boutons `aria-expanded`, volets `role="region"` + `aria-labelledby`, `hidden`.
- Menu mobile : `aria-expanded`, `aria-controls`, focus au premier lien, Échap.
- Simulateur : `role="group"`, descriptions, `aria-valuetext`, messages d'erreur `role="alert"`.

## 7. Performance

- Photos webp : accueil 1248/800 px, portrait 880/600 px, salle de soins 1248/800 px, visage de démonstration 900 px
  (45 Ko) ; hero en `fetchpriority="high"`, les autres en `loading="lazy"`, `width`/`height` + `srcset`/`sizes`.
- Polices woff2 locales préchargées, `display: swap`.
- JS initial ≈ 53 Ko gzip (GSAP compris), CSS ≈ 8 Ko gzip ; MediaPipe n'est chargé qu'au premier usage (une fois).
- Aucune police tierce, aucun script tiers au chargement, aucune iframe.

## 8. La pastille Web Lik

Inchangée : lien fixe en bas à gauche (`inset-inline-start: 16px`, `inset-block-end: 16px`, `z-index: 95`), « Tu veux
un site comme ça ? », jamais fusionnée avec le pied de page ni déplacée par le bouton WhatsApp. Clic :
`https://wa.me/212619529213` avec le message prérempli « Bonjour Web Lik, j'ai vu la maquette Clinique Dentaire Nour
et je veux un site comme ça. ». Sous 768 px, le hero garde 88 px de marge basse pour ne pas la laisser passer sur la
ligne de crédit du praticien.

## 9. Vérifications (Playwright headless, build de production)

- **Responsive + langue** : 360, 390, 768, 1024, 1440, 1920 px × FR/AR → `scrollWidth` = largeur d'écran, aucun élément
  hors cadre, aucune erreur console, aucune révélation restée cachée, pastille entièrement visible.
- **Simulateur** : 43 contrôles — consentement, photo souriante (luminance 208,6 → 217,3 ; saturation 48 → 30 ;
  bbox bouche [376, 524, 511, 552] sur 900 × 900 ; 0,33 % des pixels), force 0 / 60 / 100, clavier (flèches, Début, Fin),
  glisser souris, `clip-path: inset(0 0 0 28%)`, texte lecteur d'écran, stockage vide, requêtes réseau limitées au site
  local + CDN MediaPipe + modèle, « Supprimer ma photo » (canvas 0, état initial), photo sans visage → message + démo,
  bascule AR (libellés et annonce en arabe), mouvement réduit.
- **Formulaire** : envoi vide → 4 erreurs + focus, aperçu complet, WhatsApp ouvert avec le message, aucune requête
  réseau supplémentaire.
- **FAQ / menu / mouvement réduit** : un seul volet ouvert, Échap ferme le menu, aucun GSAP si mouvement réduit.

## 10. Photos

Uniquement les quatre images fournies, recadrées et compressées en webp par nos soins :
`clinique-reception-*` (hero, section clinique), `dr-salma-bennani-*` (portrait), `salle-de-soins-*` (salle de soins),
`visage-demo-900.webp` (uniquement le repli du simulateur). Logo Web Lik repris du portfolio (`weblik-logo.png`).

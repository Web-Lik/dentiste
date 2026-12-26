# Clinique Dentaire Nour — modèle vitrine Web Lik

Site de démonstration pour un cabinet dentaire fictif à Fès (Maroc) : « Clinique Dentaire Nour », Dr Salma Bennani.
Une seule page longue, en français et en arabe (fusha, RTL), avec un simulateur de sourire qui tourne entièrement dans le navigateur.

**Démonstration uniquement.** Nom, téléphone (+212 600 000 000), adresse « Fès, Maroc », horaires, prix et photos sont fictifs ou d'illustration. Aucune donnée réelle, aucun avis, aucune récompense, aucun paiement.

## Lancer le projet

```bash
npm install
npm run dev       # http://127.0.0.1:5178
npm run build     # dossier dist/
npm run preview   # http://127.0.0.1:4178
```

Vite 8, modules ES natifs, GSAP + ScrollTrigger. Aucun framework, aucun backend.

## Contenu de la page

1. En-tête (mot-signe, navigation, FR/AR, téléphone, « Prendre rendez-vous »)
2. Hero photo pleine largeur + bandeau de trois faits
3. Soins : six traitements, icônes SVG au trait, « à partir de » (prix de démonstration)
4. « Votre sourire » : simulateur de blanchiment (MediaPipe Face Landmarker, 100 % local)
5. La clinique : portrait, salle de soins, accueil, protocole de stérilisation
6. Le premier rendez-vous : frise en trois étapes
7. Infos pratiques : adresse, horaires, téléphone, WhatsApp, paiement, stationnement, plan SVG
8. FAQ : six questions, accordéon accessible
9. Rendez-vous : formulaire qui prépare un message WhatsApp (aucun envoi vers un serveur)
10. Pied de page + pastille agence indépendante

## Simulateur de sourire

- MediaPipe `@mediapipe/tasks-vision@1.5.0` est chargé à la demande depuis jsDelivr (bundle, WASM) et le modèle
  `face_landmarker` depuis `storage.googleapis.com`, uniquement après consentement et une fois la photo choisie.
- La photo est lue en mémoire (URL d'objet), dessinée sur deux canvas, traitée localement, puis effacée au clic sur
  « Supprimer ma photo » (canvas vidés, URL d'objet révoquée). Aucun envoi, aucun `localStorage` de la photo.
- Le blanchiment agit sur les pixels des dents détectés entre les lèvres : luminance levée, saturation jaune réduite,
  teinte ramenée vers un blanc naturel, léger éclat, bords adoucis. Curseur de force 0–100 (60 par défaut).
- Poignée avant / après : glisser à la souris ou au doigt, flèches, Page préc./suiv., Début/Fin.
- Sans visage : message clair + proposition d'un visage de démonstration (`public/images/visage-demo-900.webp`).
- Wording honnête au-dessus et au-dessous du résultat, en français et en arabe ; commentaire sur la loi 09-08 en tête
  de `src/simulator.js`.

## Structure

```
index.html            page complète (FR statique, textes AR dans data-ar / data-ar-aria / data-ar-alt)
src/data.js           constantes de la clinique, textes dynamiques FR/AR, message WhatsApp
src/lang.js           bascule FR/AR (texte, attributs, titre, meta), choix gardé (nour-lang)
src/main.js           en-tête, menu mobile, FAQ, formulaire, liens WhatsApp, initialisation
src/simulator.js      simulateur (consentement, MediaPipe, masque, blanchiment, poignée, effacement)
src/motion.js         GSAP : entrée du hero, révélations, moment épinglé du sourire (bureau)
src/style.css         jetons, grille 8 px, RTL, mouvement réduit, polices auto-hébergées
public/fonts/         Fraunces, Instrument Sans, Aref Ruqaa, IBM Plex Sans Arabic (woff2)
public/images/        photos recadrées et compressées en webp + logo Web Lik
```

## Vérifications faites (Playwright headless, build de production)

- 360, 390, 768, 1024, 1440, 1920 px en FR et en AR : aucun débordement horizontal, aucune erreur console, images et
  polices chargées, pastille visible.
- Simulateur : consentement obligatoire, photo avec visage (blanchiment mesuré : luminance 208,6 → 217,3, saturation
  48 → 30, 0,33 % des pixels), force 0 = aucun pixel modifié, force 100 plus forte, poignée souris + clavier, effacement
  complet, photo sans visage → message + visage de démonstration, aucune requête réseau contenant la photo.
- Formulaire : validation, aperçu du message avant envoi, ouverture WhatsApp avec le message complet, aucun POST.
- FAQ (un seul volet ouvert), menu mobile (Échap ferme), `prefers-reduced-motion: reduce` (aucun GSAP, tout visible).
- Contrastes : toutes les paires texte / fond principales ≥ 4,5:1 (AA).

Détail complet dans `DESIGN-DNA.md`.

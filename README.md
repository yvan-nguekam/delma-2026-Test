# DELMA 2026 — site d'invitation de mariage

Site d'invitation de mariage en une page : portes de velours à ouvrir, enveloppe et cartes d'invitation, compte à rebours, programme, RSVP, liste de cadeaux, livre d'or et galerie photos. Bilingue français / anglais, responsive (mobile, tablette, ordinateur).

HTML, CSS et JavaScript simples : **aucune installation, aucune compilation**.

## Démarrer le projet

### 1. Prérequis

Un seul de ces outils suffit pour faire tourner le site en local :

- **Python 3** (déjà installé sur macOS et la plupart des Linux) : vérifier avec `python3 --version`
- **ou Node.js** : vérifier avec `node --version`
- **ou VS Code** avec l'extension *Live Server*

Ainsi que **Git** pour récupérer le projet (`git --version`).

### 2. Récupérer le projet

```bash
git clone https://github.com/<pseudo>/<depot>.git
cd <depot>
```

(ou télécharger le ZIP depuis GitHub : bouton *Code → Download ZIP*, puis le décompresser)

### 3. Lancer le serveur local

Depuis le dossier du projet, au choix :

```bash
# Avec Python
python3 -m http.server 8000

# ou avec Node.js
npx serve -l 8000
```

Avec VS Code : ouvrir le dossier, puis clic droit sur `index.html` → *Open with Live Server*.

### 4. Ouvrir le site

Aller sur **http://localhost:8000** dans le navigateur.

- Ajouter `#invitation` à l'adresse (http://localhost:8000/#invitation) pour passer l'animation d'ouverture.
- Ne pas ouvrir `index.html` par double-clic : la musique YouTube et certaines fonctions ne marchent pas depuis un fichier.

### 5. Tester sur téléphone

Le téléphone et l'ordinateur doivent être sur le même Wi-Fi. Trouver l'adresse IP de l'ordinateur (macOS : *Réglages Système → Wi-Fi → Détails*), puis ouvrir `http://<adresse-ip>:8000` sur le téléphone.

### 6. Arrêter le serveur

Dans le terminal où il tourne : **Ctrl + C**.

## Fonctionnalités

| Section | Description |
|---|---|
| Ouverture | Deux portes de velours fermées par un nœud ; un clic sur le sceau les ouvre et lance la musique |
| Accueil | Noms des mariés, date, lieu, compte à rebours |
| L'invitation | La mariée, l'enveloppe, le marié ; l'enveloppe s'ouvre sur 4 cartes (imprimables) |
| Notre histoire | Texte + vidéo et photo |
| Programme | Une carte par célébration (civil, religieux, réception), ajout au calendrier (.ics), code vestimentaire |
| RSVP | Fenêtre « Confirmer ma présence » avec choix des célébrations |
| Cadeaux | Ce qui compte, puis idées de cadeaux |
| Livre d'or | Formulaire + messages qui défilent |
| Photos | Code QR, envoi de photos par les invités, galerie plein écran |
| Musique | Bouton en bas à droite : lecture / pause |

## Personnaliser

Tout se règle en haut de `assets/js/wedding.js` :

| Constante | Rôle |
|---|---|
| `MUSIC_YOUTUBE` | Identifiant de la vidéo YouTube (après `v=` dans l'adresse). `''` pour utiliser un fichier audio |
| `MUSIC_YOUTUBE_START` | Seconde à laquelle la musique commence |
| `MUSIC_FILE` | Fichier audio utilisé si `MUSIC_YOUTUBE` est vide (ex. `assets/audio/ma-musique.mp3`) |
| `SITE_URL` | Adresse du site en ligne (utilisée par les codes QR) |
| `OPEN_RSVP` | `true` : tout visiteur peut répondre. `false` : seulement avec un lien personnel `?i=…` |
| `PHOTOS`, `ALBUM` | Photos de chaque section et de la galerie |
| `MAIN_DEFAULTS` | Dates, heures, lieux, date limite de réponse, code vestimentaire |
| `EVENT_TEXT` | Titres et descriptions des célébrations |
| `T` | Tous les textes du site, en français (`fr`) et en anglais (`en`) |

Les noms des mariés et de leurs parents se trouvent aussi directement dans `index.html`.

Après une modification, augmenter le numéro `?v=` des fichiers CSS/JS dans `index.html` pour que les navigateurs rechargent la nouvelle version.

## Photos et médias

Les placer dans les dossiers ci-dessous avec ces noms (ou changer les noms dans `PHOTOS` / `ALBUM`). Tant qu'une photo manque, le monogramme D&E s'affiche à sa place.

- `assets/img/photos/` : `couple-studio-accueil.jpg` (accueil), `plage-main-dans-la-main.jpg` (histoire), `plage-noix-de-coco.jpg` (civil), `couple-velours.jpg` (religieux), `plage-dans-ses-bras.jpg` (réception), `save-the-date.jpg` (RSVP), puis pour la galerie : `plage-promenade.jpg`, `coucher-de-soleil.jpg`, `couple-en-pied.jpg`, `dans-les-vagues.jpg`, `sur-les-rochers.jpg`
- `assets/video/kribi.mp4` + `kribi.jpg` : vidéo de « Notre histoire »
- `assets/img/icon-192.png`, `icon-512.png` : icônes de l'application
- `assets/img/og/wedding.jpg` (1200 × 630) : image affichée quand le lien est partagé sur WhatsApp, Facebook…

## Enregistrement des réponses

`assets/js/config.js` choisit où sont enregistrés les RSVP, messages du livre d'or et photos des invités :

- **Vide (par défaut) — mode démo** : tout reste dans le navigateur du visiteur (localStorage). Pratique pour tester, mais **les mariés ne reçoivent pas les réponses**.
- **Avec Supabase** : créer un projet gratuit sur [supabase.com](https://supabase.com), une table `kv` (`key text primary key`, `value text`), puis renseigner `supabaseUrl` et `supabaseAnonKey`.

## Mettre en ligne

Le site est statique : il fonctionne tel quel sur GitHub Pages, Netlify ou Vercel.

**GitHub Pages** : dans le dépôt, *Settings → Pages → Source : Deploy from a branch → `main` / `(root)`*. Le site sera publié sur `https://<pseudo>.github.io/<depot>/`. Penser ensuite à mettre cette adresse dans `SITE_URL`.

## Dépannage

- **Pas de musique** : ouvrir `http://localhost:8000/test-music.html`, cliquer sur « Jouer » et lire le message affiché. Désactiver les bloqueurs de pub pour le site ; vérifier que l'onglet n'est pas en sourdine.
- **Modification invisible** : recharger avec Cmd+Shift+R (ou augmenter `?v=` dans `index.html`).

## Structure

```
index.html              toutes les sections de la page
test-music.html         page de test de la musique YouTube
site.webmanifest        installation sur l'écran d'accueil
assets/css/wedding.css  styles
assets/js/wedding.js    textes, réglages et logique
assets/js/storage.js    enregistrement (démo / Supabase)
assets/js/config.js     clés Supabase
assets/img/             icônes et photos
```

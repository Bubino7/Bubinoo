# Bubinoo Portfolio

React + TypeScript application built with Vite.

## Firebase setup

Tento projekt využíva Firebase (Firestore, Auth, Analytics). Pre lokálny vývoj je potrebné nastaviť environment premenné:

1. Skopírujte `.env.example` do `.env`:
   ```bash
   cp .env.example .env
   ```
2. Získajte prístupové údaje k Firebase z konzoly ([Firebase Console](https://console.firebase.google.com/)) a doplňte ich do vášho lokálneho `.env` súboru.
3. Premenné sú validované pri spustení. Ak niektorá chýba, aplikácia vypíše čitateľnú chybu do konzoly.

## Run project

Follow these steps to run the project locally:

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Build for production**
   ```bash
   npm run build
   ```
   The production-ready files will be in the `dist` folder.

## Deploy na Firebase Hosting

Pre nasadenie aplikácie na Firebase Hosting postupujte podľa týchto krokov:

1. **Prihláste sa do Firebase CLI** (ak ešte nie ste):
   ```bash
   firebase login
   ```

2. **Vyberte správny projekt** (ak ich máte viac):
   ```bash
   firebase use <VAS_FIREBASE_PROJECT_ID>
   ```

3. **Vytvorte produkčný build aplikácie**:
   ```bash
   npm run build
   ```

4. **Nasaďte aplikáciu na Firebase Hosting**:
  ```bash
  firebase deploy --only hosting
  ```

## Project Structure
```text
src/
├── app/                  # Application root (Router, global context)
├── components/           # Generic / layout components
│   └── shared/           # Reusable UI elements (Navbar, PageContainer, Section)
├── features/             # Feature-specific logic & components
│   ├── intro3d/          # R3F 3D intro scene 
│   ├── leaderboard/      # Firebase-connected leaderboard
│   └── projects/         # Projects grid & filtering
├── pages/                # Route-level components
└── styles/               # Global CSS & Design System variables
```

## Implementation Roadmap

### Phase 1: Intro Scene (3D Mini-game)
- [ ] `src/features/intro3d/TODO.md` / `IntroScene.tsx`:
  - `INTRO-01`: load logo model / fallback geometry
  - `INTRO-02`: spawn football + bounce in animation
  - `INTRO-03`: camera dolly/track transition behind ball
  - `INTRO-04`: render goal + goalkeeper placeholder rig
  - `INTRO-05`: clickable left/right zones for user kick choice
  - `INTRO-06`: trigger goalkeeper left/right jump animation
  - `INTRO-07`: ball catch event + transition to /home
  - `INTRO-08`: add loading manager + progress UI
  - `INTRO-09`: mobile fallback (reduced effects / skip intro)
  - `INTRO-10`: performance budget (texture sizes, DPR clamp, shadows)

### Phase 2: Leaderboard 
- [ ] `src/features/leaderboard/TODO.md` / `leaderboard.api.ts`:
  - `LB-01`: Firestore collection schema for scores
  - `LB-02`: submit score with basic validation
  - `LB-03`: fetch top N scores sorted desc
  - `LB-04`: admin highscore seed/read
  - `LB-05`: anti-spam/rate-limit strategy
  - `LB-06`: optimistic UI + error states

### Phase 3: Home & Scroll Effects
- [ ] `src/pages/HomePage.tsx` / `HighlightsPage.tsx`:
  - `HOME-01`: hero section with character asset
  - `HOME-02`: timeline sections for life/career
  - `HOME-03`: integrate GSAP ScrollTrigger
  - `HOME-04`: YouTube highlights embed section
  - `HOME-05`: shader-art section placeholder
  - `HOME-06`: reduced-motion accessibility fallback

## Definition of Done (DoD)
* **Intro 3D:** Renderuje sa plynulo na mobile (60fps), zvládne resize canvasu a úspešne prepojí užívateľa do `/home` po interakcii (alebo cez skip).
* **Leaderboard:** Dokáže bezpečne odoslať skóre (Firebase), načíta top 10 a korektne zobrazí chybové stavy.
* **Home / UI:** Komponenty používajú spoločné CSS premenné, plynulé animácie nenarúšajú UX a je zabezpečená podpora pre zníženú pohyblivosť (reduced-motion).
* **Code Quality:** Všetky props sú striktne typované (TS), v konzoli nie sú warningy a mŕtvy kód je odstránený.


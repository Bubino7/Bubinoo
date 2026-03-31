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

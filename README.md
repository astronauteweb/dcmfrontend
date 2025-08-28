# DouxCeMoman – Frontend Spécifications & Guide

Ce document résume les technologies utilisées, la structure du projet, et explique comment lancer et développer le frontend.

---

## 1) Spécifications techniques

- **Langage**: TypeScript
- **Framework UI**: React 18
- **Bundler/Dev Server**: Vite 5
- **Styles**: Tailwind CSS + PostCSS + Autoprefixer
- **Formulaires/Validation**: React Hook Form + Zod (+ @hookform/resolvers)
- **Routing**: React Router DOM 6
- **Date/Calendrier**: date-fns, react-datepicker
- **Animations/ICônes**: framer-motion, lucide-react
- **Tests**: Vitest, Testing Library (react + jest-dom), jsdom
- **Qualité**: ESLint (+ plugins React Hooks, React Refresh), typescript-eslint

Scripts (`package.json`):
```bash
npm run dev       # Démarrer le serveur Vite (développement)
npm run build     # Construire la version production
npm run preview   # Prévisualiser la build locale
npm run lint      # Linter le code
npm run test      # Lancer la suite de tests (Vitest)
```

---

## 2) Structure du projet

```
DouxCeMoman020625/
├─ index.html
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ api.ts                  # Base URL de l'API backend
│  ├─ pages/                  # Pages (React Router)
│  │  ├─ Home.tsx
│  │  ├─ About.tsx
│  │  ├─ Contact.tsx
│  │  └─ Reservation.tsx      # Formulaire connecté au backend
│  ├─ components/             # Composants UI/Layout
│  ├─ data/                   # Données statiques (ex: navigation, services)
│  ├─ __tests__/              # Tests unitaires/integ (Testing Library + Vitest)
│  └─ test/
│     └─ setup.ts             # Setup tests (jsdom, matchers, etc.)
├─ tailwind.config.js         # Config Tailwind
├─ postcss.config.js          # Config PostCSS
├─ vite.config.ts             # Config Vite
├─ vitest.config.ts           # Config Vitest
├─ tsconfig*.json             # Config TypeScript
└─ package.json
```

Points clés:
- `src/api.ts` exporte `API_BASE_URL` (ex: `http://localhost:8000`).
- `src/pages/Reservation.tsx` envoie les réservations au backend (`POST /reservations/`).

---

## 3) Lancer le projet en local

Prérequis: Node.js 18+ (recommandé) et npm.

Installation des dépendances:
```bash
npm install
```

Démarrer le serveur de dev Vite:
```bash
npm run dev
```
Vite affiche l’URL locale (par défaut): `http://localhost:5173`.

Accès utiles:
- Frontend: http://localhost:5173
- Backend (Swagger): http://localhost:8000/docs

Si besoin, ajuster `API_BASE_URL` dans `src/api.ts`.

---

## 4) Intégration Backend

- Backend FastAPI: `http://localhost:8000` (CORS autorisé pour `http://localhost:5173`).
- Endpoints principaux: `/reservations/` (CRUD).
- Formulaire `Reservation.tsx` mappe les champs vers le schéma backend (name/email/service/date/notes).

---

## 5) Tests

- Lancer les tests:
```bash
npm run test
```
- Les tests se trouvent dans `src/__tests__/`. Le setup global est dans `src/test/setup.ts`.

---

## 6) Dépannage (Windows/PowerShell)

Si `npm` est bloqué par la politique d’exécution:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```
Puis relancer `npm run dev` dans le même terminal.

---

## 7) Bonnes pratiques

- Centraliser les appels réseau dans `src/api.ts` (ou un client dédié) si l’app grandit.
- Garder les schémas Zod au plus proche des modèles backend.
- Utiliser les tests pour valider la logique des formulaires et les appels API.

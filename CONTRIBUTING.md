# Contribuer à DouxCeMoman – Frontend

## Pré-requis
- Node.js 18+
- npm
- Git

## Mise en place locale
```bash
npm install
npm run dev
```
- Front: http://localhost:5173
- API backend: http://localhost:8000 (voir `src/api.ts`)

## Branches & commits
- Branche par défaut: `main`
- Conventions: `feat/...`, `fix/...`, `chore/...`
- Commits: `type(scope): message` (ex: `feat(reservation): add form validations`)

## Qualité & tests
- Lint: `npm run lint`
- Tests: `npm run test` (Vitest + Testing Library)
- Garder `src/api.ts` comme point central d’API

## Pull Requests
- Décrire le contexte, la solution, et comment tester
- Mettre des captures si UI
- Lier une issue (ex: Fixes #ID)

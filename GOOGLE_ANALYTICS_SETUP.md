# Configuration Google Analytics avec Consentement RGPD

## 📊 État actuel

✅ **Code implémenté** : Le tracking Google Analytics est déjà en place
❌ **Non activé** : Nécessite la configuration de `VITE_GA_ID`
✅ **Bannière de consentement** : Bannière custom élégante (conforme RGPD)

## 🚀 Activation de Google Analytics

### 1. Créer un compte Google Analytics

1. Aller sur [Google Analytics](https://analytics.google.com/)
2. Créer une propriété **Google Analytics 4 (GA4)**
3. Configurer un flux de données Web
4. Récupérer votre **ID de mesure** (format : `G-XXXXXXXXXX`)

### 2. Configurer les variables d'environnement

**Développement** (créer `.env.local`) :
```bash
VITE_GA_ID=G-XXXXXXXXXX
```

**Production** (sur le serveur) :
```bash
# Dans /website/douxcemomanfrontend/.env
VITE_GA_ID=G-XXXXXXXXXX
```

### 3. Redéployer

```bash
# Sur le serveur de production
cd /website/douxcemomanfrontend
git pull origin main
npm run build
sudo systemctl restart nginx
```

## 🍪 Gestion du consentement (RGPD)

### Bannière de cookies personnalisée

Une bannière élégante et moderne est déjà intégrée (`src/components/CookieBanner.tsx`) :

- **Affichage automatique** : Modal au premier chargement
- **Design** : Intégré à la charte graphique du site (couleurs brand)
- **Choix utilisateur** : Accepter / Refuser
- **Stockage** : localStorage `cookie_consent`
- **Tracking conditionnel** : Google Analytics ne se charge que si l'utilisateur accepte

### Personnalisation

Modifier `src/components/CookieBanner.tsx` pour ajuster :
- Textes et messages
- Design et couleurs
- Position de la bannière

## 📝 Conformité RGPD

### ✅ Ce qui est conforme

1. **Consentement préalable** : GA ne se charge qu'après acceptation
2. **Choix granulaire** : L'utilisateur peut refuser
3. **Transparence** : Lien vers la politique de confidentialité dans la bannière

### ⚠️ À faire

1. **Mettre à jour la page Legal** (`/legal`) avec :
   - Liste des cookies utilisés
   - Finalité de Google Analytics
   - Durée de conservation des données
   - Droits RGPD (accès, suppression, etc.)

2. **Configurer GA4** pour respecter le RGPD :
   - Activer l'anonymisation IP (activé par défaut en GA4)
   - Définir la durée de conservation des données (14 mois max recommandé)
   - Désactiver le partage de données avec Google

## 🧪 Test

### En développement

1. Créer `.env.local` avec votre `VITE_GA_ID`
2. Lancer `npm run dev`
3. Ouvrir le site, accepter les cookies
4. Vérifier dans la console : `window.gtag` doit être défini
5. Vérifier dans GA4 : Temps réel > Événements

### En production

1. Ouvrir le site en navigation privée
2. Accepter les cookies
3. Naviguer sur plusieurs pages
4. Vérifier dans GA4 après quelques minutes

## 📊 Événements trackés

**Automatique** :
- ✅ Pages vues (toutes les routes)
- ✅ Titre de page
- ✅ Navigation SPA (sans rechargement)

**À ajouter si besoin** :
```typescript
// Dans votre composant
import ReactGA from 'react-ga4';

// Événement personnalisé
ReactGA.event({
  category: 'Réservation',
  action: 'Clic bouton réserver',
  label: 'Massage prénatal'
});
```

## 🔒 Sécurité

- ✅ CSP mis à jour pour autoriser GA et Tarteaucitron
- ✅ Scripts chargés depuis CDN sécurisés (HTTPS)
- ✅ Pas de données sensibles envoyées à GA

## 📚 Ressources

- [Documentation Tarteaucitron.js](https://tarteaucitron.io/fr/)
- [Documentation GA4](https://developers.google.com/analytics/devguides/collection/ga4)
- [RGPD et Analytics](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience)

# Guide de Déploiement - Doux ce Moman Frontend

## Configuration VPS Ubuntu 24.04

### 1. Prérequis système

```bash
# Installation de Node.js et npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Vérification des versions
node --version
npm --version
```

### 2. Configuration de l'application

```bash
# Clonage du repository
git clone https://github.com/astronauteweb/douxcemomanfrontend.git
cd douxcemomanfrontend

# Installation des dépendances
npm install

# Configuration des variables d'environnement
cp .env.example .env
nano .env
```

### 3. Variables d'environnement

Créez le fichier `.env` :

```env
# URL de l'API backend
VITE_API_URL=https://api.votre-domaine.com

# Mode de production
NODE_ENV=production
```

### 4. Build de production

```bash
# Build de l'application
npm run build

# Le dossier 'dist' contient les fichiers statiques à servir
```

### 5. Configuration Nginx pour le frontend

Créez le fichier de configuration :

```bash
sudo nano /etc/nginx/sites-available/douxcemoman-frontend
```

Contenu :

```nginx
server {
    listen 80;
    server_name votre-domaine.com www.votre-domaine.com;
    
    root /path/to/douxcemomanfrontend/dist;
    index index.html;

    # Gestion des routes SPA
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache pour les assets statiques
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Sécurité
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

Activation :

```bash
sudo ln -s /etc/nginx/sites-available/douxcemoman-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6. SSL avec Let's Encrypt

```bash
sudo certbot --nginx -d votre-domaine.com -d www.votre-domaine.com
```

### 7. Script de déploiement automatique

Créez un script `deploy.sh` :

```bash
#!/bin/bash
cd /path/to/douxcemomanfrontend
git pull origin main
npm install
npm run build
sudo systemctl reload nginx
echo "Déploiement terminé !"
```

Rendez-le exécutable :

```bash
chmod +x deploy.sh
```

## Configuration complète avec sous-domaines

### Backend sur api.votre-domaine.com

```nginx
server {
    listen 80;
    server_name api.votre-domaine.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Frontend sur votre-domaine.com

```nginx
server {
    listen 80;
    server_name votre-domaine.com www.votre-domaine.com;
    
    root /path/to/douxcemomanfrontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Variables d'environnement mises à jour

```env
# Frontend .env
VITE_API_URL=https://api.votre-domaine.com

# Backend .env
CORS_ORIGINS=https://votre-domaine.com,https://www.votre-domaine.com
```

## Vérification du déploiement

```bash
# Test du frontend
curl https://votre-domaine.com

# Test de l'API
curl https://api.votre-domaine.com/api/health

# Vérification des logs Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

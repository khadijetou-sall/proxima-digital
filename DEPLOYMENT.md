# Guide de déploiement Proxima Digital sur Hostinger VPS

## Architecture
```
Domaine (https://votre-domaine.com)
        │
    ┌───┴───┐
    │ Nginx │  (Reverse proxy + SSL + fichiers statiques)
    └───┬───┘
        │
   ┌────┴────┐
   │  PM2    │  (Gestionnaire de processus Node.js)
   └────┬────┘
        │
   ┌────┴────┐
   │ Express │  (API REST + serveur frontend)
   └────┬────┘
        │
   ┌────┴────┐
   │ MongoDB │  (MongoDB Atlas - cloud)
   └─────────┘
```

## Phase 1 : Créer les comptes nécessaires

### 1.1 MongoDB Atlas (gratuit)
1. Va sur https://www.mongodb.com/atlas
2. Crée un compte gratuit
3. Crée un cluster **M0 (gratuit)** 
4. Configure :
   - Cloud Provider & Region : choisir le même que ton VPS (Europe)
   - Cluster Tier : M0 Sandbox (gratuit)
5. Dans **Security > Database Access** :
   - Crée un utilisateur avec mot de passe (note les identifiants)
6. Dans **Security > Network Access** :
   - Ajoute `0.0.0.0/0` (Allow from anywhere) - ou l'IP de ton VPS
7. Clique sur "Connect" > "Drivers" :
   - Copie la chaîne de connexion (mongodb+srv://...)

### 1.2 Stripe (si tu utilises les paiements)
1. Va sur https://dashboard.stripe.com/
2. Récupère tes clés API (Publishable + Secret)
3. Configure le Webhook pour l'URL : `https://votre-domaine.com/api/payments/webhook`

### 1.3 Hostinger VPS
1. Achète un VPS Hostinger (minimum 1 Go RAM, 1 CPU)
2. Choisis **Ubuntu 22.04 LTS** comme OS
3. Note l'IP et le mot de passe root

## Phase 2 : Configuration du VPS

```bash
# Connexion SSH
ssh root@IP_DE_TON_VPS

# Copier-coller les commandes ci-dessous :
```

```bash
# Mise à jour du système
apt update && apt upgrade -y

# Installation Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Installation Nginx
apt install -y nginx
systemctl enable nginx

# Installation PM2
npm install -g pm2
pm2 startup systemd

# Installation Certbot (SSL)
apt install -y certbot python3-certbot-nginx

# Création des répertoires
mkdir -p /var/www/proxima-digital/logs
mkdir -p /var/www/proxima-digital/uploads
```

## Phase 3 : Transférer les fichiers du projet

### Option A : Via Git (recommandé)

```bash
# Sur ton VPS
cd /var/www/proxima-digital
git clone <URL_DE_TON_REPO> .
```

### Option B : Via SCP (depuis ton PC)

```bash
# Sur ton PC, dans le dossier client/
# 1. D'abord build le frontend
npm install
npm run build

# 2. Transfère tout le projet
scp -r ./* root@IP_DE_TON_VPS:/var/www/proxima-digital/
scp -r ./server/uploads/* root@IP_DE_TON_VPS:/var/www/proxima-digital/uploads/
```

## Phase 4 : Configurer les variables d'environnement

```bash
# Sur le VPS
cd /var/www/proxima-digital/server

# Copie le fichier d'exemple
cp .env.example .env

# Édite le fichier avec nano
nano .env
```

**Contenu du `.env` production :**
```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/proxima-digital?retryWrites=true&w=majority
JWT_SECRET=proxima_digital_jwt_secret_key_2026
ADMIN_SECRET=proxima_admin_secret_2026
CORS_ORIGIN=https://votre-domaine.com,https://www.votre-domaine.com

# SMTP (Gmail) - optionnel mais recommandé
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=digitalproxima317@gmail.com
SMTP_PASS=ton_mot_de_passe_application
SMTP_FROM=digitalproxima317@gmail.com

# Stripe - seulement si tu utilises les paiements
STRIPE_SECRET_KEY=sk_test_votre_cle_stripe
STRIPE_WEBHOOK_SECRET=whsec_votre_secret_webhook
```

## Phase 5 : Installer les dépendances

```bash
cd /var/www/proxima-digital

# Installer les dépendances frontend (pour le build)
npm install

# Re-build le frontend (au cas où)
npm run build

# Installer les dépendances backend
cd server
npm install
cd ..
```

## Phase 6 : Configurer Nginx

```bash
# Crée le fichier de configuration
nano /etc/nginx/sites-available/proxima-digital
```

**Contenu :** (adapte les noms de domaine)
```nginx
server {
    listen 80;
    server_name votre-domaine.com www.votre-domaine.com;

    root /var/www/proxima-digital/dist;
    index index.html;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;
    gzip_min_length 1000;

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        client_max_body_size 100M;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 100M;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
# Active le site et désactive le site par défaut
ln -sf /etc/nginx/sites-available/proxima-digital /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test la config Nginx
nginx -t

# Recharge Nginx
systemctl reload nginx
```

## Phase 7 : SSL (HTTPS) avec Certbot

```bash
# Remplace par ton vrai domaine
certbot --nginx -d votre-domaine.com -d www.votre-domaine.com

# Suis les instructions (email, accept, etc.)
# Le SSL sera automatiquement renouvelé
```

## Phase 8 : Démarrer l'application

```bash
cd /var/www/proxima-digital

# Crée le dossier logs
mkdir -p logs

# Démarre l'app avec PM2
pm2 start ecosystem.config.js

# Sauvegarde la config PM2 (pour redémarrage automatique)
pm2 save

# Vérifie que tout tourne
pm2 status
pm2 logs proxima-digital
```

## Phase 9 : Configurer le domaine

1. Dans Hostinger hPanel, va dans **DNS Zone Editor**
2. Ajoute un enregistrement **A** :
   - Type : A
   - Name : @ (ou ton sous-domaine)
   - Value : IP de ton VPS
   - TTL : 3600 (ou Auto)
3. Ajoute un second enregistrement **A** pour www :
   - Type : A
   - Name : www
   - Value : IP de ton VPS
   - TTL : 3600
4. Attends 5-30 minutes pour la propagation DNS

## Phase 10 : Vérification

```bash
# Test l'API
curl https://votre-domaine.com/api/health
# Réponse attendue : {"status":"ok"}

# Test le frontend
# Ouvre https://votre-domaine.com dans le navigateur
```

## Commandes utiles (maintenance)

```bash
# Voir les logs
pm2 logs proxima-digital

# Redémarrer
pm2 restart proxima-digital

# Arrêter
pm2 stop proxima-digital

# Mettre à jour le code
cd /var/www/proxima-digital
git pull
npm install
npm run build
cd server && npm install && cd ..
pm2 restart proxima-digital

# Voir l'utilisation des ressources
htop  # (installer avec apt install htop)
```

## Dépannage

### Port déjà utilisé
```bash
sudo lsof -i :5000
sudo kill -9 <PID>
```

### Permission refusée pour uploads
```bash
chmod -R 755 /var/www/proxima-digital/server/uploads
chown -R www-data:www-data /var/www/proxima-digital/server/uploads
```

### Nginx ne démarre pas
```bash
journalctl -xeu nginx.service
nginx -t  # Vérifie la syntaxe
```

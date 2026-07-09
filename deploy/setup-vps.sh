#!/bin/bash
# Script d'installation et de déploiement de Proxima Digital sur Hostinger VPS
# À exécuter EN ROOT sur le VPS

set -e

echo "========================================"
echo "  PROXIMA DIGITAL - Installation VPS"
echo "========================================"

# -------------------------------
# 1. MISE À JOUR DU SYSTÈME
# -------------------------------
echo "[1/8] Mise à jour du système..."
apt update && apt upgrade -y

# -------------------------------
# 2. INSTALLATION DE NODE.JS 20
# -------------------------------
echo "[2/8] Installation de Node.js 20 LTS..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
node -v
npm -v

# -------------------------------
# 3. INSTALLATION DE NGINX
# -------------------------------
echo "[3/8] Installation de Nginx..."
apt install -y nginx
systemctl enable nginx
systemctl start nginx

# -------------------------------
# 4. INSTALLATION DE PM2
# -------------------------------
echo "[4/8] Installation de PM2..."
npm install -g pm2
pm2 startup systemd

# -------------------------------
# 5. CRÉATION DES RÉPERTOIRES
# -------------------------------
echo "[5/8] Création des répertoires..."
mkdir -p /var/www/proxima-digital
mkdir -p /var/www/proxima-digital/logs

# -------------------------------
# 6. INSTALLATION DE CERTBOT (SSL)
# -------------------------------
echo "[6/8] Installation de Certbot pour SSL..."
apt install -y certbot python3-certbot-nginx

# -------------------------------
# 7. CONFIGURATION NGINX
# -------------------------------
echo "[7/8] Configuration Nginx..."
# Le fichier nginx.conf doit être copié manuellement après édition du domaine
# cp /root/deploy/nginx.conf /etc/nginx/sites-available/proxima-digital
# ln -sf /etc/nginx/sites-available/proxima-digital /etc/nginx/sites-enabled/
# rm -f /etc/nginx/sites-enabled/default
# nginx -t && systemctl reload nginx

echo "========================================"
echo "  SERVER PRÊT !"
echo "========================================"
echo ""
echo "Prochaines étapes :"
echo "  1. Transférer les fichiers du projet vers /var/www/proxima-digital/"
echo "  2. Copier et éditer /var/www/proxima-digital/deploy/nginx.conf"
echo "  3. Configurer le domaine et le SSL"
echo "  4. Installer les dépendances et démarrer l'application"
echo ""
echo "Voir le guide complet dans DEPLOYMENT.md"
echo "========================================"

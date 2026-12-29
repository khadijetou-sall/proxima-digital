# Proxima Digital

Site de l’agence, avec demande de devis, suivi client et espace admin. Next.js, hébergé sur Vercel.

| Adresse | À quoi ça sert |
| --- | --- |
| `/` | Accueil, à propos, audit, services, réalisations, contact |
| `/devis` | Le client remplit son cahier des charges et l’envoie sur WhatsApp |
| `/suivi/…` | Page personnelle du client : devis à accepter, avancement |
| `/suivi/…/FA-…` | Une facture (ou un reçu, `RE-…`), à imprimer ou garder en PDF |
| `/votre-idee` | Aide aux porteurs de projet |
| `/client` | Espace client : créer un compte, se connecter, ses projets, ses devis, l’avancement |
| `/client/compte` | Le client change son nom, son e-mail ou son mot de passe |
| `/newsletter/arret` | Se désinscrire de la newsletter |
| `/admin` | Demandes, devis, factures, reçus, comptes clients, newsletter, réalisations, tarifs, réglages |

## Travailler dessus

`npm install`, puis `npm run dev`. Chaque envoi sur la branche de production met le site à jour.

Les données (demandes, devis, photos) sont dans un stockage privé Vercel Blob relié au projet. Rien de privé n’est dans ce dépôt.

## Mot de passe perdu

1. Dans Vercel, ouvrir le projet, puis Storage, et supprimer `acces/comptes/khadijetou.json`.
2. Dans `lib/comptes.js`, remplacer `CREATION` par l’empreinte SHA-256 d’une nouvelle clé et une nouvelle date de fin.
3. Ouvrir `/admin/creer?cle=LA_CLE` et choisir le mot de passe.

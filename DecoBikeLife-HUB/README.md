# DecoBikeLife HUB 🏍️

Plateforme VIP exclusive pour la communauté BikeLife.

## 🚀 Déploiement sur GitHub Pages

### Étapes :

1. **Crée un repo GitHub** nommé `decobikelife-hub`
2. **Upload tous les fichiers** dans ce repo
3. Va dans **Settings → Pages**
4. Source : `Deploy from branch` → `main` → `/ (root)`
5. Ton site sera disponible sur : `https://TON-PSEUDO.github.io/decobikelife-hub`

## 📁 Structure des fichiers

```
decobikelife-hub/
├── index.html          ← Site principal
├── css/
│   └── style.css       ← Tous les styles
├── js/
│   └── app.js          ← Logique complète
└── README.md
```

## ⚙️ Configuration requise

### 1. Ton email PayPal
Dans `js/app.js`, ligne ~190, remplace :
```js
const PAYPAL_EMAIL = 'ton-email@paypal.com';
```
Par ton vrai email PayPal.

### 2. Mot de passe Admin
Dans `js/app.js`, fonction `initDB()`, tu peux changer :
```js
password: 'Deco@BikeLife2024!##SECRET'
```
⚠️ Note : Garde ce mot de passe secret, ne le partage jamais.

## 👑 Compte Admin

- **Utilisateur :** `DecoBikeAdmin`
- **Mot de passe :** `Deco@BikeLife2024!##SECRET`

> ⚠️ Change le mot de passe dans `js/app.js` avant de déployer !

## 💎 Prix VIP configurés

| Plan | Prix |
|------|------|
| Mensuel | 5.99€/mois |
| Trimestriel | 13.99€ / 3 mois |
| Annuel | 20€ / an |
| Lifetime | 40€ (unique) |

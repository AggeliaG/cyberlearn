# 🛡️ CyberLearn

Application interactive d'apprentissage de la cybersécurité.

## Modules

| Module | Contenu |
|--------|---------|
| 🌐 Sécurité réseau | OSI/TCP-IP, pare-feu, VPN |
| 🔐 Cryptographie | Symétrique, asymétrique, hachage, signatures |
| 🕸 Sécurité web | SQL injection, XSS, CSRF, OWASP |
| 🎭 Ingénierie sociale | Phishing, manipulation, sensibilisation |
| 🖥 Sécurité des systèmes | Durcissement Linux, permissions, logs |

Chaque module contient 3 leçons avec exemples de code et un quiz de 5 questions.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvre automatiquement `http://localhost:5173`.

## Build pour la production

```bash
npm run build
```

Les fichiers sont générés dans `dist/`.

## Déploiement

### GitHub Pages (automatique)

Le workflow `.github/workflows/deploy.yml` déploie automatiquement sur GitHub Pages à chaque push sur `main`.

Pour l'activer :
1. Va dans **Settings > Pages** du repo
2. Source : **GitHub Actions**

### Autres plateformes

Le dossier `dist/` est un site statique. Il fonctionne sur Netlify, Vercel, Cloudflare Pages ou tout serveur HTTP.

## Stack

- **Vite** — build et dev server
- **Vanilla JS** — pas de framework, modules ES natifs
- **CSS custom properties** — thème clair/sombre automatique

## Licence

MIT

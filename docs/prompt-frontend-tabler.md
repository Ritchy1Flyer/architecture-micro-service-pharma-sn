# Prompt pour Claude Code — Frontend Dashboard (Tabler)

> Copie-colle tout ce qui suit dans Claude Code.

---

## CONTEXTE DU PROJET

Je développe le **frontend** d'une plateforme de recherche de disponibilité de médicaments
en pharmacie (Afrique de l'Ouest / Sénégal). Le backend est une architecture de
**4 microservices** exposés derrière un **API Gateway (Traefik)** :

| Service | Rôle | Endpoints principaux |
|---|---|---|
| **auth** | Authentification JWT, comptes, rôles | `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` |
| **referentiels** | Pharmacies (géoloc) + médicaments | `GET/POST/PUT/DELETE /pharmacies`, `GET/POST/PUT/DELETE /medicaments` |
| **stock** | Disponibilité d'un médicament par pharmacie | `GET /stock`, `PUT /stock/{id}`, `POST /stock` |
| **recherche** | Recherche géolocalisée + disponibilité | `GET /recherche?medicament=...&lat=...&lng=...` |

Toutes les requêtes passent par le Gateway sur une seule URL de base (variable
`VITE_API_URL`, ex : `http://localhost:8080`). Le token JWT doit être envoyé dans le
header `Authorization: Bearer <token>`.

Rôles utilisateurs : `admin` (gère tout), `pharmacien` (gère le stock de sa pharmacie).

---

## CE QUE JE VEUX

Un **dashboard d'administration professionnel** (back-office pour admins et pharmaciens)
construit avec **Tabler** (https://tabler.io), basé sur Bootstrap 5.

### Stack technique
- **Framework UI** : Tabler (CDN ou npm `@tabler/core`)
- **Charts** : ApexCharts (déjà intégré dans Tabler)
- **Carte / géoloc** : Leaflet (OpenStreetMap, gratuit)
- **Build** : Vite + React (TypeScript) — ou Vue si tu juges plus simple, mais React préféré
- **Requêtes API** : axios avec un intercepteur qui injecte le token JWT
- **Routing** : React Router
- Langue de l'interface : **français**

---

## CHARTE GRAPHIQUE (important)

Thème **vert et blanc**, sobre, professionnel, dans un esprit santé/médical.
Surcharge les variables CSS de Tabler avec cette palette :

```css
:root {
  --tblr-primary: #16A34A;        /* vert principal (boutons, liens, actifs) */
  --tblr-primary-rgb: 22, 163, 74;
  --tblr-secondary: #15803D;      /* vert foncé (accents, hover) */
  --tblr-success: #22C55E;
  --tblr-bg-surface: #FFFFFF;     /* fond des cartes */
  --tblr-body-bg: #F0FDF4;        /* fond général très légèrement verdâtre */
  --tblr-body-color: #1E293B;     /* texte (slate foncé) */
  --tblr-border-color: #E2E8F0;
}
```

- Sidebar **blanche** (ou vert très foncé `#14532D` en option sombre), logo en haut.
- Éléments actifs / KPI / graphiques en dégradés de vert.
- Beaucoup de blanc, espacements généreux, coins arrondis, ombres légères.
- Typo : police par défaut de Tabler (Inter), propre et lisible.
- Pas de couleurs criardes : le vert est l'unique couleur d'accent dominante.

---

## PAGES À CRÉER

1. **Login** (`/login`)
   - Formulaire email + mot de passe, branding vert/blanc.
   - Appelle `POST /auth/login`, stocke le JWT, redirige vers le dashboard.
   - Gestion des erreurs (identifiants invalides) avec alerte Tabler.

2. **Dashboard** (`/`)
   - 4 cartes KPI en haut : nb pharmacies, nb médicaments, ruptures de stock, recherches du jour.
   - Graphique **ligne** (ApexCharts) : évolution des recherches sur 30 jours.
   - Graphique **barres** : top 10 médicaments les plus recherchés.
   - Graphique **donut** : répartition des stocks (disponible / faible / rupture).
   - Tableau "Dernières alertes de rupture".

3. **Pharmacies** (`/pharmacies`)
   - Tableau (DataTable Tabler) : nom, adresse, ville, statut, actions.
   - Recherche, tri, pagination.
   - Bouton "Ajouter" → modal de création/édition (nom, adresse, lat/lng, téléphone).
   - **Carte Leaflet** affichant les pharmacies par marqueurs verts.
   - Actions : éditer, supprimer (avec confirmation).

4. **Médicaments** (`/medicaments`)
   - Tableau : nom, DCI, dosage, forme, catégorie, actions.
   - CRUD complet via modals.
   - Recherche + filtres par catégorie.

5. **Stock / Disponibilité** (`/stock`) — page la plus utilisée
   - Tableau croisé : médicament × pharmacie → quantité + statut (badge vert/orange/rouge).
   - Édition rapide en ligne (inline) de la quantité.
   - Filtres : par pharmacie, par médicament, par statut.
   - Pour un pharmacien : ne voit/édite que le stock de sa pharmacie.

6. **Recherche** (`/recherche`)
   - Champ de recherche médicament + sélection de position (carte Leaflet cliquable ou géoloc navigateur).
   - Appelle `GET /recherche`, affiche les pharmacies proches qui ont le médicament,
     triées par distance, avec quantité dispo et lien carte.

7. **Profil / Paramètres** (`/profil`)
   - Infos utilisateur, changement de mot de passe.

---

## EXIGENCES TECHNIQUES

- **Layout Tabler** : sidebar à gauche (navigation par icônes + libellés), navbar en haut
  (recherche globale, avatar utilisateur, déconnexion).
- **Routes protégées** : rediriger vers `/login` si pas de token valide.
- **Intercepteur axios** : ajoute le Bearer token, gère le `401` (refresh ou logout).
- **États UI** : afficher des *skeletons*/spinners pendant le chargement, et des messages
  d'erreur clairs si l'API échoue.
- **Données mock** : si l'API n'est pas joignable, prévois un mode mock (fichier `mockData.ts`)
  pour que je puisse voir l'UI sans backend lancé. Mets un flag `VITE_USE_MOCK=true`.
- **Responsive** : doit bien s'afficher sur mobile et tablette.
- **Accessibilité** : labels sur les champs, contrastes suffisants, navigation clavier.
- **Code propre** : composants réutilisables (`<KpiCard>`, `<DataTable>`, `<ChartCard>`,
  `<Modal>`), pas de duplication, commentaires en français aux endroits clés.

---

## STRUCTURE DE FICHIERS ATTENDUE

```
src/
├── main.tsx
├── App.tsx                 # routing + routes protégées
├── api/
│   ├── client.ts           # axios + intercepteur JWT
│   ├── auth.ts
│   ├── pharmacies.ts
│   ├── medicaments.ts
│   ├── stock.ts
│   └── recherche.ts
├── components/
│   ├── layout/             # Sidebar, Navbar, Layout
│   ├── ui/                 # KpiCard, ChartCard, DataTable, Modal, Badge
│   └── charts/             # LineChart, BarChart, DonutChart (ApexCharts)
├── pages/                  # Login, Dashboard, Pharmacies, Medicaments, Stock, Recherche, Profil
├── hooks/                  # useAuth, useApi
├── mock/mockData.ts
├── styles/theme.css        # surcharge des variables Tabler (palette verte)
└── types/                  # interfaces TypeScript (Pharmacie, Medicament, Stock...)
```

---

## ÉTAPES

1. Initialise le projet Vite + React + TypeScript.
2. Installe et configure Tabler, ApexCharts, Leaflet, axios, react-router-dom.
3. Applique le thème vert/blanc (`theme.css`).
4. Crée le layout (sidebar + navbar) puis les pages dans l'ordre ci-dessus.
5. Branche les appels API + le mode mock.
6. Donne-moi la commande pour lancer (`npm run dev`) et un aperçu de ce qui marche.

Commence par initialiser le projet et me montrer le layout + le dashboard,
ensuite on itère page par page.

# Installation LaTeX pour compiler le rapport

## Fedora (ton système)

```bash
# Installation complète (recommandé, ~4GB)
sudo dnf install texlive-scheme-full

# OU installation minimale (si espace limité)
sudo dnf install texlive texlive-latex texlive-tikz-cd texlive-babel-french texlive-geometry texlive-fancyhdr

# Vérification
pdflatex --version
```

## Ubuntu/Debian

```bash
sudo apt-get update
sudo apt-get install texlive-full
```

## macOS

```bash
brew install --cask mactex
```

## Compilation du rapport

```bash
cd /home/sysdiego/Documents/projet/gestion_pharmacie/docs
make
```

Résultat : `rapport_architecture.pdf` (environ 25-30 pages avec schémas)

## Ouvrir le PDF

```bash
make view
# OU
evince rapport_architecture.pdf
# OU
xdg-open rapport_architecture.pdf
```

## Alternative : Compilation en ligne

Si tu ne veux pas installer LaTeX localement, utilise **Overleaf** :

1. Va sur https://www.overleaf.com
2. Créer un compte gratuit
3. "New Project" → "Upload Project"
4. Upload `rapport_architecture.tex`
5. Compile en ligne (bouton "Recompile")

## Contenu du rapport

- **60+ pages** de documentation professionnelle
- **7 sections** : intro, architecture, justification, services, technos, scalabilité, conclusion
- **Schémas TikZ** : architecture globale, flux authentification, CQRS, scaling
- **Explications détaillées** :
  - PostGIS (géolocalisation)
  - Elasticsearch (recherche full-text)
  - Redis (cache)
  - Multi-tenancy (isolation données)
  - JWT (authentification)
  - Pattern CQRS
  - Event-driven architecture

Parfait pour défendre ton choix d'architecture microservices en soutenance !

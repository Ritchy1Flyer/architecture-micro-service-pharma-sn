# Documentation PharmaSN

## Compilation du rapport LaTeX

### Prérequis

Installer LaTeX (TeX Live complet) :

```bash
# Ubuntu/Debian
sudo apt-get install texlive-full

# Fedora
sudo dnf install texlive-scheme-full

# macOS (via Homebrew)
brew install --cask mactex
```

### Compiler le PDF

```bash
cd docs
make
```

Le PDF sera généré : `rapport_architecture.pdf`

### Ouvrir le PDF

```bash
make view
```

### Commandes disponibles

- `make` : Compiler le PDF
- `make view` : Ouvrir le PDF
- `make clean` : Supprimer fichiers temporaires (.aux, .log, etc.)
- `make cleanall` : Supprimer tout y compris le PDF

## Structure du document

1. **Introduction** — Contexte et problématique
2. **Architecture globale** — Vue d'ensemble + schémas
3. **Justification microservices** — Pourquoi pas un monolithe ?
4. **Description des services** — Détail de chaque service
5. **Technologies** — Stack technique complète
6. **Évolution et scalabilité** — Kubernetes, observabilité
7. **Conclusion** — Synthèse et perspectives

## Schémas inclus

- Architecture globale (TikZ)
- Flux d'authentification
- Scalabilité ciblée (monolithe vs microservices)
- Pattern CQRS
- Load balancing

## Contenu pédagogique

Le rapport explique en détail :
- **PostGIS** : géolocalisation avec index GIST
- **Elasticsearch** : recherche full-text + géo
- **Redis** : cache en mémoire avec TTL
- **Multi-tenancy** : isolation des données via Global Scopes
- **JWT** : authentification stateless
- **CQRS** : séparation lecture/écriture
- **Event-driven** : communication asynchrone

Parfait pour défendre l'architecture en soutenance !

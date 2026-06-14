# Service integration — Import CSV + API externes

Importe données (CSV) et connecte API externes pharmacies vers nos services (anti-corruption layer).

## Fonctions

- Import CSV stocks → API stock (schedule 6h)
- Import CSV médicaments → API catalogue (schedule 6h)
- Adaptateurs API externes pharmacies (placeholder, à implémenter par pharmacie)

## Fichiers CSV

Placer dans `/app/data/` :
- `import_stocks.csv` : colonnes `medicament_id`, `quantite`, `prix_unitaire`
- `import_medicaments.csv` : colonnes `dci`, `dosage`, `forme`, etc.

## Stack

Python 3.11 · pandas · requests · schedule

## Variables

`STOCK_API_URL`, `CATALOGUE_API_URL`, `JWT_TOKEN` (token admin pour imports)

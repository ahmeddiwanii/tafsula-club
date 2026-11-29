# Rapport Overleaf — Tafsula

## Contenu du dossier

| Fichier / dossier | Rôle |
|-------------------|------|
| `main.tex` | Rapport LaTeX complet (FR + abstract EN) |
| `figures/*.png` | 7 diagrammes UML rendus |
| `README_OVERLEAF.md` | Ce guide |

## Import Overleaf (2 minutes)

1. Zippez **tout** ce dossier `overleaf-rapport` (avec `main.tex` + `figures/`).
2. Sur [overleaf.com](https://www.overleaf.com) → **New Project** → **Upload Project**.
3. Compiler avec **pdfLaTeX**.
4. Remplacez les placeholders en tête de `main.tex` :
   - `\StudentName`, `\StudentId`, `\University`, `\Department`
   - `\Supervisor`, `\CompanyTutor`, `\DefenseDate`

## Images seules (si besoin hors Overleaf)

Aussi disponibles dans `../uml/figures/` :

- `use_case_diagram.png`
- `class_diagram_core.png`
- `class_diagram_events.png`
- `class_diagram_teams.png`
- `sequence_login.png`
- `sequence_join_club.png`
- `sequence_event_register.png`

## Régénérer les PNG

```bash
cd docs/uml
java -jar plantuml.jar -tpng -o figures *.puml
copy figures\*.png ..\overleaf-rapport\figures\
```

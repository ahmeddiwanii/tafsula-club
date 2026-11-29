# Tafsula — Integration Project Report (Overleaf)

## How to use this in Overleaf

1. Go to Overleaf → **New Project → Upload Project**.
2. Upload this whole folder as a `.zip` (zip it first, or upload `main.tex` and then
   create the `chapters/` and `figures/` folders manually and upload the files into them).
3. Set `main.tex` as the main document (Overleaf usually detects this automatically).
4. Compile with **pdfLaTeX** (not XeLaTeX/LuaLaTeX — the `listings`/`graphicx` setup
   here is tuned for pdfLaTeX).

## Screenshots included

`chapters/06_implementation.tex` references real dashboard captures in `figures/`:

- Public: `screenshot_landing.png`, `screenshot_public_events.png`, `screenshot_login.png`, `screenshot_home_assistant.png`
- HR: `screenshot_hr_home.png`, `screenshot_hr_members.png`, `screenshot_hr_recruitment.png`, `screenshot_hr_events.png`, `screenshot_hr_teams.png`, `screenshot_hr_contacts.png`
- Member: `screenshot_member_home.png`, `screenshot_member_tasks.png`, `screenshot_member_contacts.png`
- Admin: `screenshot_admin_home.png`, `screenshot_admin_join_requests.png`

To refresh them locally: start the app, then run
`ONLY=screenshot_hr_contacts.png,screenshot_member_contacts.png,screenshot_home_assistant.png node scripts/capture-report-screenshots.mjs`
(or `FORCE_ALL=1` for every shot).

## Filling in your own details

- Title page (`chapters/00_titlepage.tex`): academic year is set to 2025–2026 —
  change if needed.
- Dedication / Acknowledgments: personalize freely, they're generic right now.
- Sprint dates: `chapters/05_methodology_sprints.tex` lists sprints by number and
  content only (no calendar dates), since the exact schedule wasn't specified —
  add date ranges per sprint if your teacher wants them.

## Structure

```
main.tex                        <- compile this
chapters/00_titlepage.tex       <- cover page (ISET logo, your name, supervisor)
chapters/00_dedication.tex
chapters/00_acknowledgments.tex
chapters/00_abstract.tex
chapters/01_general_introduction.tex
chapters/02_project_context.tex
chapters/03_requirements_analysis.tex   <- use case diagram goes here
chapters/04_system_design.tex           <- class + sequence diagrams go here
chapters/05_methodology_sprints.tex     <- Sprint 0 through Sprint 6
chapters/06_implementation.tex          <- screenshots go here
chapters/07_testing_validation.tex
chapters/08_general_conclusion.tex
chapters/09_bibliography.tex
chapters/10_appendices.tex
figures/                        <- all PNGs (diagrams + logo + screenshots)
```

Already compiled once with pdfLaTeX in this environment: 48 pages, no errors.

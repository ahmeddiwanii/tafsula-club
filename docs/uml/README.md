# Tafsula UML (rapport de stage)

PlantUML sources for Overleaf / local rendering. **DISC models excluded.**

| File | Diagram |
|------|---------|
| `use_case_diagram.puml` | Use cases by actor (incl. contacts + AI assistant) |
| `class_diagram_core.puml` | Identity & clubs |
| `class_diagram_events.puml` | Events module |
| `class_diagram_teams.puml` | Teams, tasks, club life |
| `class_diagram_contacts.puml` | Networking contacts + visibility |
| `sequence_login.puml` | Login + role redirect |
| `sequence_join_club.puml` | Join club + HR approval |
| `sequence_event_register.puml` | Public event registration |
| `sequence_contacts.puml` | Member adds contact → HR shares |
| `sequence_assistant.puml` | Home Gemini assistant grounding |

Render example:

```bash
plantuml -tpng docs/uml/*.puml
```

Or paste into [PlantUML server](https://www.plantuml.com/plantuml) / Overleaf `plantuml` package.

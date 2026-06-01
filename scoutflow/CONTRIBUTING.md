# Contributing to ScoutFlow

## Commits — Conventional Commits

Formato: `type(scope): descripción`

| Tipo | Cuándo usarlo |
|------|--------------|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `refactor` | Refactor sin cambio de comportamiento |
| `style` | Cambios de CSS/estilos |
| `docs` | Documentación |
| `test` | Tests |
| `chore` | Tareas de mantenimiento, deps |
| `prompt` | Cambios en templates de prompts LLM |

Ejemplos:
```
feat(players): añadir módulo de contexto familiar
fix(reports): corregir validación Zod en respuesta de Claude
prompt(scouting): mejorar instrucciones de idioma en informe básico
chore(deps): actualizar @anthropic-ai/sdk a 0.28.0
```

## Ramas

- `main` — producción, protegida
- `develop` — integración, base para PRs
- `feat/*` — nuevas funcionalidades
- `fix/*` — correcciones

## Pull Requests

- Título en formato Conventional Commits
- Descripción con: qué cambia, por qué, cómo probarlo
- Al menos un reviewer antes de merge

## Issues — Labels

- `feature` — nueva funcionalidad
- `bug` — algo roto
- `tech-debt` — deuda técnica
- `ai-prompt` — mejoras de prompts LLM
- `infra` — infraestructura / CI
- `legal/gdpr` — aspectos legales
- `milestone:mvp` — bloquea el MVP

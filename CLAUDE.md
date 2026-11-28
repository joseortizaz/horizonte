# Proyéctate (repo horizonte)

Juego web/PWA de proyecto de vida para jóvenes de 15+. Autor: José Manuel Ortiz.

- App: `apps/game` — Vite + React 19 + TypeScript, Phaser 4, inkjs, Supabase. Despliegue en Vercel (Root Directory `apps/game`) al hacer push a `main`.
- Base de datos: `supabase/migrations` (una migración nueva por cambio; aplicar con `npx supabase db push --remote`). Funciones en `supabase/functions`.
- Guion: `apps/game/src/narrativa/historias/horizonte.ink`.

## Reglas clave

- Responder en español. Textos del juego en español neutro en género.
- No renombrar lo heredado de "Horizonte": carpeta, `horizonte.ink`, claves de localStorage `horizonte:*`.
- RLS en toda tabla; funciones `security definer` con `set search_path = ''`; secretos solo en Vault o secretos de Edge Functions, nunca en el repo.
- No debilitar el protocolo de riesgo (`riesgo/`, `clasificar_riesgo*`, `revisar_diario_riesgo`) sin consultar.
- Comprobar tipos antes de terminar: `cd apps/game; npx tsc -p tsconfig.app.json --noEmit`.
- José usa PowerShell en Windows: dar comandos compatibles.

Detalle en `.claude/skills/`: `proyectate-core`, `proyectate-escenarios`, `proyectate-arte`.

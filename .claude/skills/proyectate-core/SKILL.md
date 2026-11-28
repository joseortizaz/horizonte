---
name: proyectate-core
description: Contexto base de Proyéctate (proyectate.app) — juego de proyecto de vida para jóvenes 15+. Úsala para cualquier cambio de código, base de datos, despliegue o protocolo de riesgo en el repo horizonte.
---

# Proyéctate — contexto base

Juego web (PWA) gamificado para que jóvenes de 15+ construyan su proyecto de vida. Autor: José Manuel Ortiz (psicólogo y desarrollador, Narnia Tech Solution, R. D.). Público y textos en español dominicano neutro; tuteo.

## Stack real (no asumir otro)

- `apps/game`: Vite 8 + React 19 + TypeScript ~7, **Phaser 4.2.1**, inkjs 2.4 (el `.ink` se compila en el navegador con `inkjs/full`), `@supabase/supabase-js`.
- Una sola app. Rutas: `/` (juego), `/autorizacion` (consentimiento del tutor), `/orientador` (panel del orientador, dentro de la misma app).
- Sin Next.js, sin Tailwind, sin Tiled, sin Capacitor. CSS propio en `App.css` / `index.css`.
- Backend: Supabase (proyecto `nyehcedasdpgydjkdryk`): Postgres con RLS, Auth, Edge Functions (`avisar-alerta`, `recordatorio-diario`, ambas `verify_jwt = false` en `supabase/config.toml`), pg_cron, pg_net, Vault. Correo con Resend.
- Despliegue: Vercel, Root Directory `apps/game`. Se publica al hacer push a `main`.

## Mapa del repo

```
apps/game/src/
  App.tsx            orquesta juego + diálogos + eventos del guion (mostrarPaso)
  game/              PhaserGame.tsx, EventBus.ts, estado.ts, scenes/, arte/
  narrativa/         motor.ts (Ink), DialogoPanel.tsx, historias/horizonte.ink
  avatar/            creador de avatar (vectorial e ilustrado por capas)
  bitacora/ diario/  Bitácora del joven; Diario de rutas (metas WOOP)
  oficios/           Acto II: talleres, minijuegos (juegos/), mapa de intereses
  riesgo/            PantallaApoyo, recursos, mensajes de acompañamiento
  evaluacion/        cuestionario del piloto
  panel/             panel del orientador
  consentimiento/    textos legales (legal.ts) y flujo de autorización
supabase/migrations/ supabase/functions/
public/personajes/ public/fondos/
```

## Nombres heredados — NO renombrar

El proyecto se llamó "Horizonte". Se conservan a propósito: la carpeta/repo `horizonte`, `narrativa/historias/horizonte.ink`, y las claves de localStorage `horizonte:*` (renombrarlas borra el progreso guardado de los jóvenes). Solo los textos visibles dicen "Proyéctate".

## Forma de trabajar con José

- Trabaja en Windows, PowerShell dentro de VS Code. Dale comandos de PowerShell, no de bash (`;` en vez de `&&` si hay dudas; nada de `export`).
- Él hace `git add/commit/push` y `npx supabase db push --remote`. Entrégale los comandos exactos.
- El SQL suelto va en el **SQL Editor de Supabase**, nunca en PowerShell.
- Tiene dos cuentas de GitHub; el repo usa `git config credential.https://github.com.username joseortizaz`.
- Antes de entregar, revisa tipos en `apps/game`: `npx tsc -p tsconfig.app.json --noEmit`.

## Reglas de base de datos (obligatorias)

- Cada cambio es una migración nueva `supabase/migrations/AAAAMMDDHHMMSS_nombre.sql`. Nunca editar una migración ya aplicada.
- Tablas nuevas: `enable row level security`; `revoke all ... from anon, authenticated` y luego conceder solo lo necesario (grants por columna para `update`).
- Funciones `security definer` siempre con `set search_path = ''` y nombres calificados (`public.tabla`, `auth.uid()`); validar `auth.uid()` dentro.
- Secretos (URLs y claves de funciones, Resend) viven en Vault (`avisos_url`, `avisos_secreto`) o en secretos de Edge Functions. **Nunca** en archivos del repo ni en el chat.
- Probar la lógica SQL en un Postgres local con stub de `auth.uid()` antes de entregarla.

## Protocolo de riesgo (no debilitar)

- Los textos libres (Bitácora, Diario, cuestionario) pasan por clasificación de riesgo en el servidor (`clasificar_riesgo*`, `revisar_diario_riesgo`, umbral en `riesgo_config`). Nivel `alto` siempre genera alerta; en el Diario se suman puntos en 14 días.
- Si el nivel es `moderado` o `alto`, la UI muestra `PantallaApoyo` antes de continuar. Las alertas avisan al orientador por correo (`avisar-alerta`).
- Cualquier cambio en umbrales, palabras o textos de apoyo se consulta con José (psicólogo) y el comité.

## Privacidad

- El panel del orientador ve etapas y alertas, no el contenido íntimo del Diario salvo lo que el protocolo exige.
- Resultados del cuestionario del piloto: solo promedios de grupo con n ≥ 5; exportación individual solo para admin.
- Los correos (recordatorios) no muestran contenido de las rutas.
- Contacto oficial: Soporte Proyéctate, contacto@proyectate.app, WhatsApp +1 829 374 8878 (`consentimiento/legal.ts`).

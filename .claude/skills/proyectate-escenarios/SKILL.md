---
name: proyectate-escenarios
description: Cómo añadir o modificar regiones, actos, diálogos Ink, misiones, minijuegos e insignias en Proyéctate, manteniendo la conexión Ink ↔ React ↔ Phaser. Úsala al tocar horizonte.ink, escenas o eventos del guion.
---

# Proyéctate — escenarios, guion y minijuegos

Lee primero `proyectate-core`. Esta skill cubre cómo se conecta el guion con el juego.

## Regiones

| id | Escena Phaser | Marca de posición `mundo` |
|---|---|---|
| `raices` (Acto I, Isla de las Raíces) | `PuertoScene` | 3 |
| `oficios` (Acto II, Archipiélago de los Oficios) | `ArchipielagoScene` | 10 |

Planificadas: Ciudad de los Vínculos, Bosque del Pulso, Mercado de las Mareas, Cumbre del Sentido, Puerto del Mañana. Cada región nueva usa una marca `mundo` nueva para no confundir posiciones guardadas.

## Flujo Ink → juego

1. `PuertoScene`/`ArchipielagoScene` emiten `hablar` con el nombre de un nudo (`knot`) al pulsar E cerca de un `Interactivo`.
2. `narrativa/motor.ts` avanza la historia; `DialogoPanel` muestra cada paso.
3. Etiquetas por línea:
   - `# hablante: Nombre` (sin etiqueta = narración; `companero` = el compañero elegido).
   - `# evento: tipo` o `# evento: tipo:valor`.
4. `App.tsx → mostrarPaso` reacciona a cada evento. Tipos actuales: `mision-marea`, `mision-recuerdos`, `recoger`, `ocultar`, `encender-faro`, `insignia`, `viajar`, `minijuego`, `taller-completado`, `mision-brisa`, `mision-talleres`, `fin-acto-1`, `fin-acto-2`. Un evento nuevo requiere su rama en `mostrarPaso`.
5. Al cerrar el diálogo, `cerrarDialogo` puede abrir un minijuego (`TallerOficio`) o ejecutar un viaje.

## Reglas del guion

- Todo en `narrativa/historias/horizonte.ink` (no renombrar). Variables globales con `VAR` al inicio, en snake_case español.
- Cada personaje tiene nudo de primer encuentro y de reencuentro; tras completar su misión no debe repetirse el primer diálogo (bug ya corregido con Marea: vigilar en personajes nuevos).
- Lenguaje neutro en género, cálido, sin sermones; concordancia de número ("1 islita" / "2 islitas").
- Al terminar: compilar con inkjs y recorrer los caminos nuevos.

## EventBus (Phaser ↔ React)

`hablar`, `dialogo-abierto`, `dialogo-cerrado`, `pausar`, `reanudar`, `resolver`, `encender-faro`, `faro-encendido(id)`, `posicion`, `escena-lista(region)`, `cambiar-escena({escena, partida, resueltos})`, `vela-cambiada`. Toda escena quita sus listeners en `shutdown`.

## Añadir una región (checklist)

1. Escena nueva en `game/scenes/` siguiendo `ArchipielagoScene`: mundo 2190×1222, vista 1600×1000, `Interactivo` (sprite + radio), controles WASD/flechas + E, emitir `escena-lista` con el id de región.
2. Registrarla en `PhaserGame.tsx` y en `ESCENAS` de `App.tsx`.
3. Ampliar `RESUELTOS` en `App.tsx` (qué variables Ink marcan cada interactivo como resuelto).
4. Nudos en `horizonte.ink`: llegada, guía, mentores/personajes, Eco, faro, despedida con `fin-acto-N`.
5. Viaje: muelle en la región anterior y de vuelta (`viajar:<region>`; bandera `llegaEnBarca`).
6. Migración: etapas nuevas en `etapa_joven` y conteo en `mis_grupos`; tablas propias con RLS.
7. Panel del orientador: añadir etapa a `ETAPAS` y su clase CSS.
8. Arte provisional dibujado con gráficos hasta que José entregue las ilustraciones (ver `proyectate-arte`).

## Minijuegos (patrón de talleres)

- Componente en `oficios/juegos/` que recibe `onTerminar(desempeno, extra)`.
- `TallerOficio.tsx` lo envuelve y añade la reflexión (disfrute 1–4, habilidad 1–4) y llama a `guardar_taller`.
- Resultado alimenta el mapa de intereses (`MapaOficios`, en la Bitácora) y la sugerencia de ruta en el Diario. Términos de campos neutros, nunca etiquetas que encasillen.

## Insignias

Se otorgan con `# evento: insignia:<id>`; `ORIGEN_INSIGNIA` en `App.tsx` dice de qué región viene cada una.

## Pruebas

- Ink: compilar con `inkjs/full` en Node y ejecutar nudos con elecciones simuladas.
- Juego: build con esbuild + Playwright con Supabase simulado; probar navegación, E en cada interactivo, viaje ida y vuelta y cada minijuego de punta a punta.

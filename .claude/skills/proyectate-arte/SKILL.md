---
name: proyectate-arte
description: Integrar en Proyéctate las ilustraciones que José genera (personajes, compañeros, fondos, objetos, barca): recorte de fondo, recoloreo por zonas, avatar por capas, escalas y verificación. Úsala cuando comparta imágenes para el juego.
---

# Proyéctate — integración de arte

José genera las ilustraciones fuera (Gemini u otra herramienta) a partir de prompts que le prepares, y las comparte en el chat. Tú las limpias, ajustas e integras.

## Prompts para José

- Estilo: ilustración 2D cálida, contornos suaves, paleta caribeña; personaje de frente o 3/4 consistente con los existentes.
- Fondo blanco liso, sin sombras de suelo coloreadas, una figura por imagen (o una hoja con piezas separadas por espacio).
- Fondos de región: misma composición en versión "apagado" y "encendido" (faro), con mar que llegue a los bordes.

## Limpieza

1. **Recorte**: flood-fill desde los bordes sobre blanco y grises neutros (las sombras grises también salen); suavizar el borde alfa 1–2 px.
2. **Brillos y neblina** (Eco, faro, magia): "des-mezclar del blanco" — alfa = 1 − min(R,G,B)/255 y recuperar color; subir opacidad si queda muy transparente (Eco).
3. Recortar al contenido y guardar PNG con transparencia en `apps/game/public/personajes/` (fondos JPG en `public/fondos/`).

## Avatar ilustrado por capas

- Cuerpos (`cuerpo-a`, `cuerpo-b`, `cuerpo-silla`) y cabezas por peinado, más gorra, audífonos y lentes, con metadatos en `avatar/piezas.ts` (anclas, `altoReferencia` 453.9).
- Cada pieza tiene una imagen `-zonas`: R = piel, G = cabello, B = sudadera. El recoloreo usa la razón de luminancia sobre el color de referencia para conservar sombras.
- Al añadir piezas: verificar que no queden restos de otra figura, extensiones de cuello ni manchas blancas (inpainting de lentes).

## Barca

- `barca.png` + `barca-vela.png`; la vela se colorea con el diseño del joven mediante un mapa UV (parche de Coons) en `game/arte/barcaIlustrada.ts`. El avatar va de pie sobre la cubierta (`CUBIERTA`).

## Escalas en escena

`ALTO_JUGADOR` 190, `ALTO_MAREA` 200, `ALTO_ECO` 200, `ALTO_RECUERDO` 66; compañeros: gota 85, chispa 105, pluma 90, coral 62 (Coral va por el suelo). Fondos a 2190×1222 (`game/arte/isla.ts`). Al cambiar un fondo, recalcular `LUGARES` y la elipse caminable `ISLA`.

## Entrega

- Escribir los archivos en el repo de José y decirle qué carpetas cambiaron para que haga commit y push.
- Verificar siempre con una composición de prueba (personaje sobre el fondo real a escala) antes de decirle que está listo.
- Mientras no haya arte, usar marcadores dibujados con gráficos/SVG (`personaSvg`, `faroPequenoSvg`) para no bloquear el desarrollo.

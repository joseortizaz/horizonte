# Proyéctate — mejoras futuras: volver a las islas

Opciones para que el joven regrese a regiones ya terminadas. Se retoman después de la
retroalimentación del grupo focal y del comité. Registrado el 14 de diciembre de 2026.

## Ya implementado (opción A, señalización)

- Desde el principio, la barca de cada región lleva a las regiones ya abiertas.
- Al terminar, Aurora recuerda que la barca lleva a cualquier isla, y el mensaje del pie lo repite.
- En una región ya terminada (faro encendido e insignia de su guía), el mensaje del pie no repite
  la misión: invita a pasear, conversar o volver a la barca.
- Tras la ceremonia, un "!" sobre la barca del Puerto del Mañana; desaparece al usarla
  (se recuerda en el dispositivo con `horizonte:barca-puerto-vista`).
- El panel del orientador no retrocede: la etapa se calcula por insignias, no por la región actual.

## Opción B — Mapa de los faros

Un botón en la barra superior, disponible al terminar el juego, con los siete faros; al tocar uno
se viaja allí sin buscar la barca.

- Esfuerzo: moderado (componente React + `viajar(region)`, que ya existe). Sin cambios de base de datos.
- A decidir: si se muestra solo al terminar o también durante el juego para regiones ya abiertas.

## Opción C — Revisar respuestas con historial

Permitir rehacer algunas actividades guardando cada versión con su fecha, para comparar
"antes y ahora" en el Proyecto de Vida.

- Candidatas: visión a 5 y 10 años, plan B, red de apoyo, hábitos, metas por áreas.
- Hoy cada actividad sobrescribe la anterior: haría falta una tabla de versiones (o columnas de
  historial) con RLS y funciones nuevas; las migraciones existentes no se editan.
- Cada texto reescrito vuelve a pasar por la revisión de riesgo: más alertas posibles.
- Decisiones del comité:
  - qué actividades se abren;
  - si el panel ve que hubo una revisión (solo fechas, nunca el contenido);
  - cómo afecta a los datos del piloto (usar la primera versión, la última o ambas).
- Momento natural para proponerla: cuando se abre la carta al yo futuro, al año.

## Opción D — Algo nuevo que hacer en cada visita

- Una línea nueva por guía después del final (Yaya invita a respirar, Brisa pregunta si has
  explorado algún oficio, Celeste pregunta por tu red).
- Reflexiones breves y opcionales, rotativas, conectadas con el Diario.
- Esfuerzo: contenido de guion (Ink) y revisión clínica de los textos.

## Riesgos a vigilar en cualquier opción

- Un mundo vacío: volver y no encontrar nada nuevo decepciona.
- Confusión de progreso: "7 / 7 faros" junto a mensajes de misión ya cumplida.
- Privacidad y protocolo de riesgo: ningún cambio debe debilitarlos.

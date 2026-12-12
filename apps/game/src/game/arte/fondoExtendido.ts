import * as Phaser from 'phaser'

// Cuando la pantalla es más ancha (o más alta) que la ilustración, alrededor de ella
// se ponen copias en espejo, un poco más oscuras, para que no se vea una franja lisa.
// Devuelve un contenedor con la ilustración y sus copias (sirve para animar su opacidad).
export function fondoExtendido(escena: Phaser.Scene, clave: string, ancho: number, alto: number) {
  const contenedor = escena.add.container(0, 0)
  for (const fila of [-1, 0, 1]) {
    for (const columna of [-1, 0, 1]) {
      const copia = escena.add
        .image(columna * ancho, fila * alto, clave)
        .setOrigin(0)
        .setDisplaySize(ancho, alto)
        .setFlip(columna !== 0, fila !== 0)
      if (columna !== 0 || fila !== 0) copia.setTint(0xc8c8c8)
      contenedor.add(copia)
    }
  }
  return contenedor
}

// La cámara no sale de la ilustración, salvo lo justo para llenar una pantalla más grande que ella
// (entonces la ilustración queda centrada y se ven las copias en espejo a los lados).
export function limitarCamara(escena: Phaser.Scene, ancho: number, alto: number) {
  const ajustar = () => {
    const camara = escena.cameras.main
    const extraX = Math.max(0, (camara.width / camara.zoom - ancho) / 2)
    const extraY = Math.max(0, (camara.height / camara.zoom - alto) / 2)
    camara.setBounds(-extraX, -extraY, ancho + 2 * extraX, alto + 2 * extraY)
  }
  ajustar()
  escena.scale.on('resize', ajustar)
  escena.events.once(Phaser.Scenes.Events.SHUTDOWN, () => escena.scale.off('resize', ajustar))
}

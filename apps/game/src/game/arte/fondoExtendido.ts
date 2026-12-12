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

// La cámara nunca muestra nada fuera de la ilustración: si la pantalla es más ancha
// (o más alta) que ella, se acerca un poco (zoom) hasta que la ilustración la llene.
// Devuelve una función para dejar textos fijos en pantalla (el nombre de la región),
// que se recolocan para que el zoom no los mueva ni los agrande.
export function limitarCamara(escena: Phaser.Scene, ancho: number, alto: number) {
  const fijos: { objeto: Phaser.GameObjects.Text; x: number; y: number }[] = []
  const ajustar = () => {
    const camara = escena.cameras.main
    const zoom = Math.max(1, camara.width / ancho, camara.height / alto)
    camara.setZoom(zoom)
    camara.setBounds(0, 0, ancho, alto)
    // Los objetos fijos (scrollFactor 0) se escalan desde el centro de la cámara: se compensa
    const cx = camara.width / 2
    const cy = camara.height / 2
    for (const f of fijos) f.objeto.setPosition(cx - (cx - f.x) / zoom, cy - (cy - f.y) / zoom).setScale(1 / zoom)
  }
  ajustar()
  escena.scale.on('resize', ajustar)
  escena.events.once(Phaser.Scenes.Events.SHUTDOWN, () => escena.scale.off('resize', ajustar))
  return (objeto: Phaser.GameObjects.Text, x: number, y: number) => {
    fijos.push({ objeto, x, y })
    ajustar()
  }
}

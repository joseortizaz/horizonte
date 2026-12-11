import { Compiler } from 'inkjs/full'
import type { Story } from 'inkjs/full'
import fuente from './historias/horizonte.ink?raw'

// Envuelve el motor de Ink para que React lo use de forma sencilla.
// Por ahora el guion se compila al abrir el juego; más adelante se
// compilará antes, al construir la app, para que cargue más rápido.

export interface Linea {
  texto: string
  hablante: string | null
}

export interface PasoDialogo {
  lineas: Linea[]
  opciones: string[]
  eventos: string[]
  terminado: boolean
}

export class Narrativa {
  private historia: Story
  private nombreCompanero: string

  constructor(estadoGuardado: string | null, nombreCompanero: string) {
    this.nombreCompanero = nombreCompanero
    this.historia = new Compiler(fuente).Compile()
    if (estadoGuardado) {
      try {
        this.historia.state.LoadJson(estadoGuardado)
      } catch {
        console.warn('No se pudo cargar el estado de la narrativa; se empieza de cero.')
      }
    }
  }

  // Empieza la conversación de un personaje (el nombre de su nudo en Ink)
  iniciar(nudo: string): PasoDialogo {
    try {
      this.historia.ChoosePathString(nudo)
    } catch (error) {
      return this.pasoDeEmergencia(nudo, error)
    }
    return this.avanzar(nudo)
  }

  elegir(indice: number): PasoDialogo {
    try {
      this.historia.ChooseChoiceIndex(indice)
    } catch (error) {
      return this.pasoDeEmergencia('elección', error)
    }
    return this.avanzar('elección')
  }

  // Si el guion falla, se cierra la conversación con normalidad en vez de congelar el juego
  private pasoDeEmergencia(donde: string, error: unknown, previo?: Partial<PasoDialogo>): PasoDialogo {
    console.error(`Error en el guion (${donde}):`, error)
    // Ink queda bloqueado tras un error: se limpia para que las demás conversaciones sigan funcionando
    this.historia.ResetErrors()
    this.historia.state.ForceEnd()
    const lineas = previo?.lineas?.length ? previo.lineas : [{ texto: '…', hablante: null }]
    return { lineas, opciones: [], eventos: previo?.eventos ?? [], terminado: true }
  }

  fijarVariable(nombre: string, valor: boolean | number | string) {
    this.historia.variablesState.$(nombre, valor)
  }

  leerVariable(nombre: string) {
    return this.historia.variablesState.$(nombre)
  }

  guardarEstado(): string {
    return this.historia.state.ToJson()
  }

  private avanzar(donde: string): PasoDialogo {
    const lineas: Linea[] = []
    const eventos: string[] = []

    try {
      this.leerLineas(lineas, eventos)
    } catch (error) {
      return this.pasoDeEmergencia(donde, error, { lineas, eventos })
    }

    const opciones = this.historia.currentChoices.map((opcion) => opcion.text)
    return { lineas, opciones, eventos, terminado: opciones.length === 0 }
  }

  private leerLineas(lineas: Linea[], eventos: string[]) {
    while (this.historia.canContinue) {
      const texto = (this.historia.Continue() ?? '').trim()
      let hablante: string | null = null

      for (const etiqueta of this.historia.currentTags ?? []) {
        const [clave, ...resto] = etiqueta.split(':')
        const valor = resto.join(':').trim()
        if (clave.trim() === 'hablante') {
          hablante = valor === 'companero' ? this.nombreCompanero : valor
        }
        if (clave.trim() === 'evento') eventos.push(valor)
      }

      if (texto) lineas.push({ texto, hablante })
    }
  }
}

// ======================================================
//  PROYÉCTATE — Guion principal
//  Acto I: Prólogo e Isla de las Raíces (borrador 1)
//
//  Cada personaje u objeto tiene su propio nudo (=== nombre ===).
//  Etiquetas:
//    # hablante: Nombre     → quién dice la línea (sin etiqueta = narración)
//    # hablante: companero  → el compañero que eligió el jugador
//    # evento: id           → avisa al juego que pasó algo
// ======================================================

// --- Progreso de la historia ---
VAR prologo_visto = false
VAR conoce_a_marea = false
VAR recuerdos = 0
VAR tiene_concha = false
VAR tiene_huella = false
VAR tiene_semilla = false
VAR eco_resuelto = false
VAR insignia_autoconocimiento = false

// --- Lo que el jugador va descubriendo de sí (alimenta la Bitácora) ---
VAR motivo_llegada = ""      // respuestas | no-se | otros
VAR persona_importante = ""  // familia | docente | amistad | yo
VAR valor_raiz = ""          // perseverancia | empatia | autonomia | responsabilidad
VAR fuente_orgullo = ""      // estudios | ayudar | crear | valentia
VAR interes = ""             // artistico | investigador | social | realista | emprendedor
VAR respuesta_eco = ""       // dudar | firme | cuestionar
VAR valor_guia = ""          // vinculos | pasion | superacion | contribucion
VAR curiosidad = 0

// --- Acto II: Archipiélago de los Oficios ---
VAR llegada_oficios_vista = false
VAR conoce_a_brisa = false
VAR talleres_visitados = 0
VAR taller_realista = false
VAR taller_investigador = false
VAR taller_artistico = false
VAR taller_social = false
VAR taller_emprendedor = false
VAR taller_convencional = false
VAR eco_oficios_resuelto = false
VAR respuesta_eco_oficios = ""   // ceder | separar | preguntar
VAR insignia_curiosidad = false

// --- Acto III: Ciudad de los Vínculos ---
VAR llegada_vinculos_vista = false
VAR conoce_a_celeste = false
VAR mediaciones = 0
VAR respuestas_asertivas = 0    // de 0 a 9: cuántas veces eligió la forma asertiva al mediar
VAR escuche_dani = false
VAR escuche_leo = false
VAR mediacion_amistad = false
VAR escuche_yuli = false
VAR escuche_rosa = false
VAR mediacion_familia = false
VAR escuche_sami = false
VAR escuche_andy = false
VAR mediacion_pareja = false
VAR eco_vinculos_resuelto = false
VAR respuesta_eco_vinculos = ""  // callar | valentia | elegir
VAR red_apoyo_hecha = false
VAR insignia_empatia = false

// --- Acto IV: Bosque del Pulso ---
VAR llegada_pulso_vista = false
VAR conoce_a_yaya = false
VAR estaciones = 0
VAR reto_sueno = false
VAR reto_calma = false
VAR reto_pantallas = false
VAR reto_sustancias = false
VAR ultima_facilidad = 0        // 1 me cuesta · 2 a veces · 3 casi siempre (lo dice el joven tras cada reto)
VAR respuestas_pulso_saludables = 0
VAR eco_pulso_resuelto = false
VAR respuesta_eco_pulso = ""    // aguantar | descansar | respeto
VAR habitos_elegidos = false
VAR insignia_autocuidado = false

// --- Acto V: Mercado de las Mareas ---
VAR llegada_mareas_vista = false
VAR conoce_a_perla = false
VAR puestos = 0
VAR puesto_vitrina = false
VAR puesto_alcancia = false
VAR puesto_suerte = false
VAR puesto_cyber = false
VAR respuestas_mercado_sabias = 0
VAR simulacion_hecha = false
VAR ahorro_simulacion = 0        // lo pone el juego al terminar las Cuatro Mareas
VAR meta_simulacion_lograda = false
VAR eco_mareas_resuelto = false
VAR respuesta_eco_mareas = ""    // aparentar | valor | esperar
VAR meta_ahorro_hecha = false
VAR insignia_prudencia = false

// --- Acto VI: Cumbre del Sentido ---
VAR llegada_cumbre_vista = false
VAR conoce_a_sol = false
VAR miradores = 0
VAR mirador_valores = false
VAR mirador_fortalezas = false
VAR mirador_aporte = false
VAR mirador_tormenta = false
VAR valor_principal = ""         // lo pone el juego tras el reto de los valores (en palabras)
VAR fortaleza_principal = ""     // lo pone el juego tras el reto de las fortalezas
VAR causa_principal = ""         // lo pone el juego tras el reto del aporte
VAR reencuadres = 0              // de 0 a 4: lo pone el juego tras el reto de la tormenta
VAR eco_cumbre_resuelto = false
VAR respuesta_eco_cumbre = ""    // rendirse | levantarse | aportar
VAR escudo_hecho = false
VAR insignia_proposito = false

// --- Acto VII: Puerto del Mañana ---
VAR llegada_manana_vista = false
VAR conoce_a_aurora = false
VAR piezas = 0
VAR pieza_vela = false
VAR pieza_casco = false
VAR pieza_timon = false
VAR pieza_brujula = false
VAR eco_manana_resuelto = false
VAR respuesta_eco_manana = ""    // azar | construir | pedir
VAR carta_escrita = false
VAR insignia_vision = false

// --- Variables que el juego actualiza desde fuera ---
VAR faro_encendido = false
VAR faro_oficios_encendido = false
VAR faro_vinculos_encendido = false
VAR faro_pulso_encendido = false
VAR faro_mareas_encendido = false
VAR faro_cumbre_encendido = false
VAR faro_manana_encendido = false
VAR ultimo_disfrute = 0   // 1 a 4: cuánto disfrutó el último minijuego

-> DONE


// ======================================================
//  PRÓLOGO — llegada a la isla
// ======================================================
=== prologo ===
~ prologo_visto = true
La barca toca la arena con un golpe suave. Todo a tu alrededor es blanco, espeso, silencioso.
En tu mano hay una brújula. Su aguja no apunta a ningún lado.
¡Eh, despierta! Llegamos. Bueno... creo que llegamos. # hablante: companero
Soy tu compañero de viaje. No sé muy bien cómo vine a parar contigo, pero aquí estoy. # hablante: companero

+ [¿Dónde estamos?]
    Es una isla. Hay un letrero medio borrado que dice "Raíces". # hablante: companero
+ [¿Por qué mi brújula no funciona?]
    ~ curiosidad += 1
    Dicen que las brújulas se apagan cuando la Bruma se le mete a uno en la cabeza. # hablante: companero
+ [Tengo un mal presentimiento...]
    Es normal sentirse así en un lugar nuevo. Vamos con calma, que yo voy contigo. # hablante: companero

- Mira, en la orilla hay alguien con un bastón. Quizá sepa dónde estamos. # hablante: companero
Muévete con las flechas, con WASD o tocando la pantalla. Acércate a las personas y a los destellos para interactuar. # evento: mision-marea
-> DONE


// ======================================================
//  MAREA — la guardiana de la isla
// ======================================================
=== marea ===
{ conoce_a_marea:
    -> reencuentro
}
~ conoce_a_marea = true
// Si ya encendió el faro sin pasar por aquí, Marea lo reconoce y lo despide
{ faro_encendido:
    -> primer_encuentro_faro
}
Vaya, vaya... Un Navegante con la brújula en blanco. # hablante: Marea
{ recuerdos > 0:
    Aunque veo que ya empezaste a buscar por tu cuenta: llevas {recuerdos} de tres Recuerdos. # hablante: Marea
}
Hacía muchas mareas que nadie llegaba a la Isla de las Raíces. # hablante: Marea
¿Qué te trajo hasta aquí? # hablante: Marea

+ [Vine a buscar respuestas.]
    ~ motivo_llegada = "respuestas"
    ~ curiosidad += 1
    Respuestas... Primero tendrás que aprender a hacer buenas preguntas. # hablante: Marea
+ [La verdad, no lo sé. Simplemente llegué.]
    ~ motivo_llegada = "no-se"
    No saber también es un buen comienzo. A la Bruma no le gusta la gente que se atreve a admitirlo. # hablante: Marea
+ [Me dijeron que tenía que venir.]
    ~ motivo_llegada = "otros"
    Ah... un Eco. Muchos llegan empujados por voces ajenas. Aquí aprenderás a distinguir cuál es la tuya. # hablante: Marea

- La Bruma cubre esta isla desde hace mucho tiempo. Dicen que se disipa cuando alguien enciende el faro. # hablante: Marea
Pero el faro no se enciende con fuerza, sino con memoria. # hablante: Marea
{ recuerdos > 0:
    Esos destellos que encontraste son Recuerdos. Son tuyos, aunque todavía no lo sepas. # hablante: Marea
- else:
    Por la isla hay tres Recuerdos perdidos. Son tuyos, aunque todavía no lo sepas. # hablante: Marea
}

+ [¿Recuerdos míos? ¿Cómo pueden estar aquí?]
    Esta isla guarda lo que te formó: personas, momentos, gustos. Todo lo que traes contigo sin darte cuenta. # hablante: Marea
+ [¿Y si no me gusta lo que encuentre?]
    ~ curiosidad += 1
    Entonces sabrás qué quieres cambiar. Eso también es una raíz. # hablante: Marea

- { recuerdos == 3:
    Y tú ya los tienes todos. El faro te espera al noreste: llévaselos. # hablante: Marea
- else:
    Busca los destellos entre la Bruma. # hablante: Marea
    Y ten cuidado con los Ecos: repiten lo que otros esperan de ti, hasta que crees que es tu propia voz. # hablante: Marea # evento: mision-recuerdos
}
-> DONE

// Primer encuentro cuando el faro ya está encendido
= primer_encuentro_faro
Así que fuiste tú quien encendió el faro... # hablante: Marea
Soy Marea, la guardiana de esta isla. Pocas veces alguien llega tan lejos sin que nadie le muestre el camino. # hablante: Marea
Dime, ¿qué te trajo hasta aquí? # hablante: Marea

+ [Vine a buscar respuestas.]
    ~ motivo_llegada = "respuestas"
    ~ curiosidad += 1
+ [La verdad, no lo sé. Simplemente llegué.]
    ~ motivo_llegada = "no-se"
    No saber también es un buen comienzo. # hablante: Marea
+ [Me dijeron que tenía que venir.]
    ~ motivo_llegada = "otros"
    Muchos llegan empujados por voces ajenas. Lo importante es que el faro lo encendiste tú. # hablante: Marea

- -> despedida

= reencuentro
{
- faro_encendido && not insignia_autoconocimiento:
    -> despedida
- faro_encendido:
    El faro brilla y tu brújula ya señala algo. Revisa tu rumbo en tu Diario de Navegación cada semana. # hablante: Marea
    Cuando estés listo, la barca de la orilla sur te llevará al Archipiélago de los Oficios. # hablante: Marea
- recuerdos == 3:
    Ya tienes los tres Recuerdos. El faro te espera al noreste. # hablante: Marea
- recuerdos > 0:
    Llevas {recuerdos} de tres Recuerdos. Sigue buscando entre la Bruma. # hablante: Marea
- else:
    Los destellos están entre la Bruma. Camina sin prisa y mira con atención. # hablante: Marea
}
-> DONE

= despedida
¡Lo lograste! Mira cómo brilla el faro. # hablante: Marea
{ motivo_llegada == "respuestas":
    Querías respuestas... y acabas de encontrar las primeras. # hablante: Marea
- else:
    ¿Lo sientes? Tu brújula ya no está en blanco. # hablante: Marea
}
Hoy hiciste algo que mucha gente evita: mirarte por dentro con honestidad. # hablante: Marea
~ insignia_autoconocimiento = true
Eso tiene un nombre: Autoconocimiento. Llévalo contigo. # hablante: Marea # evento: insignia:autoconocimiento
Y ahora que tu brújula se mueve, úsala. En tu Diario de Navegación puedes trazar tus primeras rutas: lo que quieres lograr en tu vida, más allá de esta isla. # hablante: Marea
Más allá de la Bruma hay otras islas. En cada una descubrirás algo nuevo de ti. # hablante: Marea
Cuando estés listo, la barca de la orilla sur te estará esperando, Navegante. # hablante: Marea # evento: fin-acto-1
-> DONE


// ======================================================
//  RECUERDO 1 — La concha (las personas que nos forman)
// ======================================================
=== recuerdo_concha ===
Entre las piedras brilla una concha. Al tocarla, escuchas una voz conocida, lejana.
Es el recuerdo de alguien que te enseñó algo importante.
¿Quién fue? # hablante: companero

+ [Alguien de mi familia.]
    ~ persona_importante = "familia"
+ [Un maestro o una maestra.]
    ~ persona_importante = "docente"
+ [Un amigo o una amiga.]
    ~ persona_importante = "amistad"
+ [Aprendí casi todo por mi cuenta.]
    ~ persona_importante = "yo"

- { persona_importante == "yo":
    Eso dice mucho de ti: sabes buscar tus propios caminos. # hablante: companero
- else:
    Esa persona es parte de tus raíces. Lo que te enseñó viaja contigo. # hablante: companero
}
¿Y qué fue lo más valioso que aprendiste? # hablante: companero

+ [A no rendirme.]
    ~ valor_raiz = "perseverancia"
+ [A tratar bien a los demás.]
    ~ valor_raiz = "empatia"
+ [A pensar por mi cuenta.]
    ~ valor_raiz = "autonomia"
+ [A cumplir con lo que me toca.]
    ~ valor_raiz = "responsabilidad"

- Guardas la concha. La Bruma se aclara un poco.
~ tiene_concha = true
~ recuerdos += 1
-> recuerdo_guardado("concha")


// ======================================================
//  RECUERDO 2 — La huella (los logros propios)
// ======================================================
=== recuerdo_huella ===
En una roca hay una huella del tamaño exacto de tu pie.
Al verla recuerdas un momento en que te sentiste orgulloso u orgullosa de ti.
¿De qué se trataba? # hablante: companero

+ [Algo que logré en los estudios.]
    ~ fuente_orgullo = "estudios"
+ [Algo que hice por otra persona.]
    ~ fuente_orgullo = "ayudar"
+ [Algo que creé: un dibujo, una canción, un proyecto...]
    ~ fuente_orgullo = "crear"
+ [Un reto que superé aunque me daba miedo.]
    ~ fuente_orgullo = "valentia"

- No importa lo grande que fue, sino lo que dice de ti. ¿Qué dice? # hablante: companero

+ [Que soy capaz.]
+ [Que me importan los demás.]
+ [Que puedo con más de lo que creo.]

- Lo voy a recordar. Y tú también deberías. # hablante: companero
La huella se ilumina y se desprende de la roca como una piedra pequeña. La guardas.
~ tiene_huella = true
~ recuerdos += 1
-> recuerdo_guardado("huella")


// ======================================================
//  RECUERDO 3 — La semilla (los intereses)
// ======================================================
=== recuerdo_semilla ===
Una semilla dorada late bajo la arena, como si tuviera corazón.
Esta semilla brilla con eso que te hace perder la noción del tiempo. ¿Qué es? # hablante: companero

+ [Crear: arte, música, escribir, diseñar.]
    ~ interes = "artistico"
+ [Entender cómo funcionan las cosas: ciencia, tecnología, números.]
    ~ interes = "investigador"
+ [Estar con gente: ayudar, enseñar, escuchar.]
    ~ interes = "social"
+ [Usar las manos y el cuerpo: deporte, construir, reparar.]
    ~ interes = "realista"
+ [Organizar, liderar, emprender proyectos.]
    ~ interes = "emprendedor"

- Eso que te apasiona puede convertirse en un camino. Algún día lo exploraremos en el Archipiélago de los Oficios. # hablante: companero
Guardas la semilla. Todavía está tibia.
~ tiene_semilla = true
~ recuerdos += 1
-> recuerdo_guardado("semilla")


// Final común de los tres recuerdos
=== recuerdo_guardado(id) ===
{ recuerdos:
- 3: ¡Los tres! Vamos al faro, al noreste de la isla. # hablante: companero # evento: recoger:{id}
- else: Llevamos {recuerdos} de tres. Sigamos buscando. # hablante: companero # evento: recoger:{id}
}
-> DONE


// ======================================================
//  EL ECO — la voz de las expectativas ajenas
// ======================================================
=== eco ===
Una figura gris, hecha de niebla, te corta el paso. Habla con muchas voces a la vez.
¿Para qué buscas recuerdos? Eso no sirve para nada. # hablante: Eco
Mejor haz lo que todos esperan de ti. Es más fácil. # hablante: Eco

+ [Tal vez tengas razón...]
    ~ respuesta_eco = "dudar"
    ¿Ves? Ni siquiera tú confías en ti. # hablante: Eco
    No le hagas caso. Los Ecos repiten frases que escuchamos tantas veces que parecen nuestras. # hablante: companero
    ¿Esa voz es tuya, o de alguien más? # hablante: companero
    ++ [No es mía. La he escuchado de otros.]
    ++ [No lo sé... pero no quiero que decida por mí.]
    -- Entonces respóndele con tu propia voz. # hablante: companero
    -> responder
+ [Esa voz no es mía.]
    ~ respuesta_eco = "firme"
    -> responder
+ [¿Y quién eres tú para decirme eso?]
    ~ respuesta_eco = "cuestionar"
    ~ curiosidad += 1
    -> responder

= responder
+ [Voy a decidir mi propio camino.]
+ [Puedo escuchar consejos, pero la decisión es mía.]
+ [Prefiero equivocarme por mí que acertar por otros.]

- El Eco tiembla, se deshace en jirones y se pierde entre la Bruma.
~ eco_resuelto = true
Eso fue valiente. Cada vez que respondes con tu voz, la Bruma pierde fuerza. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO
// ======================================================
=== faro ===
{ faro_encendido && valor_guia == "":
    // Partidas de las primeras versiones: el faro se encendió sin esta pregunta
    El faro brilla con fuerza. Su luz te hace pensar en algo que quedó pendiente.
    Con todo lo que recordaste... ¿qué quieres que guíe tu camino? # hablante: companero
    -> elegir_guia
}
{ faro_encendido:
    El faro brilla con fuerza. Desde aquí se ve toda la isla, sin Bruma.
    -> DONE
}
{ recuerdos < 3:
    El faro está frío y en silencio. En su puerta hay tres huecos: uno con forma de concha, otro de huella y otro de semilla.
    Parece que necesita tus tres Recuerdos. Llevamos {recuerdos} de tres. # hablante: companero
    -> DONE
}
Colocas la concha, la huella y la semilla en sus huecos. El faro tiembla.
Antes de encenderlo, piensa en algo: con todo lo que recordaste... ¿qué quieres que guíe tu camino? # hablante: companero
-> elegir_guia

= elegir_guia

+ [Las personas que me importan.]
    ~ valor_guia = "vinculos"
+ [Hacer lo que me apasiona.]
    ~ valor_guia = "pasion"
+ [Superarme cada día.]
    ~ valor_guia = "superacion"
+ [Ayudar a que el mundo sea un poco mejor.]
    ~ valor_guia = "contribucion"

- { faro_encendido:
    Buena brújula. La anoté en tu Bitácora. # hablante: companero
    -> DONE
}
Una luz dorada sube por la torre. La Bruma se retira como la marea cuando baja. # evento: encender-faro
~ faro_encendido = true
Tu brújula... ¡mira! La aguja empezó a moverse. # hablante: companero
{ conoce_a_marea:
    Volvamos con Marea. Querrá verlo. # hablante: companero
- else:
    En la orilla hay alguien con un bastón: Marea, la guardiana de la isla. Querrá verlo. # hablante: companero
}
-> DONE


// ######################################################
//  ACTO II — ARCHIPIÉLAGO DE LOS OFICIOS (borrador 1)
//  Seis islitas, una por tipo de interés (modelo de Holland):
//  realista · investigador · artístico · social · emprendedor · convencional
//  En cada una, un mentor propone un minijuego. Al terminar,
//  el joven dice cuánto lo disfrutó y cómo sintió que le salió.
// ######################################################

// ======================================================
//  LA BARCA — viajar entre regiones
// ======================================================
=== muelle_raices ===
{ not insignia_autoconocimiento:
    Una barca pequeña se mece junto al muelle. Todavía no es momento de zarpar. # hablante: companero
    { faro_encendido:
        Antes, habla con Marea. Seguro tiene algo que decirte. # hablante: companero
    - else:
        La Bruma no deja ver el horizonte. Primero hay que encender el faro. # hablante: companero
    }
    -> DONE
}
{ faro_oficios_encendido:
    La barca está lista. ¿A dónde vamos? # hablante: companero
- else:
    La barca está lista. Al norte, entre la niebla que se disipa, se ven varias islitas. # hablante: companero
    { llegada_oficios_vista:
        ¿Volvemos al Archipiélago de los Oficios? # hablante: companero
    - else:
        Es el Archipiélago de los Oficios. Dicen que en cada islita vive alguien que ama lo que hace. # hablante: companero
    }
}
+ [Zarpar al Archipiélago de los Oficios.]
    Sueltas la cuerda. El viento empuja la vela. # evento: viajar:oficios
+ { faro_oficios_encendido } [Zarpar a la Ciudad de los Vínculos.]
    Sueltas la cuerda y pones rumbo a las luces de la costa. # evento: viajar:vinculos
+ { faro_vinculos_encendido } [Zarpar al Bosque del Pulso.]
    Sueltas la cuerda y remontas el río hacia los árboles altos. # evento: viajar:pulso
+ { faro_pulso_encendido } [Zarpar al Mercado de las Mareas.]
    Sueltas la cuerda y pones rumbo al puerto de los toldos de colores. # evento: viajar:mareas
+ { faro_mareas_encendido } [Zarpar a la Cumbre del Sentido.]
    Sueltas la cuerda y pones rumbo a la montaña que asoma entre las nubes. # evento: viajar:cumbre
+ { faro_cumbre_encendido } [Zarpar al Puerto del Mañana.]
    Pones rumbo al puerto del amanecer, donde se construyen los barcos. # evento: viajar:manana
+ [Todavía no.]
    Aquí estaré cuando quieras. # hablante: companero
- -> DONE

=== muelle_oficios ===
{ faro_oficios_encendido:
    Desde este muelle se puede volver a la Isla de las Raíces... o seguir hacia la costa, donde brillan las luces de una ciudad. # hablante: companero
- else:
    Desde este muelle se puede volver a la Isla de las Raíces. # hablante: companero
}
+ [Volver a la Isla de las Raíces.]
    Pones rumbo al sur. # evento: viajar:raices
+ { faro_oficios_encendido } [Ir a la Ciudad de los Vínculos.]
    Pones rumbo a la costa. Las luces de la ciudad se hacen más grandes. # evento: viajar:vinculos
+ { faro_vinculos_encendido } [Ir al Bosque del Pulso.]
    Pones rumbo al río que se pierde entre los árboles. # evento: viajar:pulso
+ { faro_pulso_encendido } [Ir al Mercado de las Mareas.]
    Pones rumbo al puerto de los toldos de colores. # evento: viajar:mareas
+ { faro_mareas_encendido } [Ir a la Cumbre del Sentido.]
    Pones rumbo a la montaña que asoma entre las nubes. # evento: viajar:cumbre
+ { faro_cumbre_encendido } [Ir al Puerto del Mañana.]
    Pones rumbo al puerto del amanecer, donde se construyen los barcos. # evento: viajar:manana
+ [Seguir explorando el archipiélago.]
- -> DONE

=== muelle_vinculos ===
La barca espera amarrada al muelle del malecón. # hablante: companero
+ [Volver a la Isla de las Raíces.]
    Pones rumbo a la isla. # evento: viajar:raices
+ [Ir al Archipiélago de los Oficios.]
    Pones rumbo a las islitas. # evento: viajar:oficios
+ { faro_vinculos_encendido } [Ir al Bosque del Pulso.]
    Remontas el río hacia los árboles altos. # evento: viajar:pulso
+ { faro_pulso_encendido } [Ir al Mercado de las Mareas.]
    Pones rumbo al puerto de los toldos de colores. # evento: viajar:mareas
+ { faro_mareas_encendido } [Ir a la Cumbre del Sentido.]
    Pones rumbo a la montaña que asoma entre las nubes. # evento: viajar:cumbre
+ { faro_cumbre_encendido } [Ir al Puerto del Mañana.]
    Pones rumbo al puerto del amanecer, donde se construyen los barcos. # evento: viajar:manana
+ [Seguir en la ciudad.]
- -> DONE

=== muelle_pulso ===
{ faro_pulso_encendido:
    La barca espera amarrada al embarcadero. Río abajo, en la costa, se ven los toldos de colores de un mercado. # hablante: companero
- else:
    La barca espera amarrada al embarcadero del río. # hablante: companero
}
+ [Volver a la Isla de las Raíces.]
    Pones rumbo a la isla. # evento: viajar:raices
+ [Ir al Archipiélago de los Oficios.]
    Pones rumbo a las islitas. # evento: viajar:oficios
+ [Ir a la Ciudad de los Vínculos.]
    Pones rumbo a la costa. # evento: viajar:vinculos
+ { faro_pulso_encendido } [Ir al Mercado de las Mareas.]
    Bajas por el río hasta el mar. Al fondo, los toldos del mercado ondean con el viento. # evento: viajar:mareas
+ { faro_mareas_encendido } [Ir a la Cumbre del Sentido.]
    Pones rumbo a la montaña que asoma entre las nubes. # evento: viajar:cumbre
+ { faro_cumbre_encendido } [Ir al Puerto del Mañana.]
    Pones rumbo al puerto del amanecer, donde se construyen los barcos. # evento: viajar:manana
+ [Seguir en el bosque.]
- -> DONE

=== muelle_mareas ===
{ faro_mareas_encendido:
    La barca espera en el muelle. A lo lejos, una montaña altísima asoma entre las nubes. # hablante: companero
- else:
    La barca espera amarrada al muelle del mercado, subiendo y bajando con la marea. # hablante: companero
}
+ [Volver a la Isla de las Raíces.]
    Pones rumbo a la isla. # evento: viajar:raices
+ [Ir al Archipiélago de los Oficios.]
    Pones rumbo a las islitas. # evento: viajar:oficios
+ [Ir a la Ciudad de los Vínculos.]
    Pones rumbo a la costa. # evento: viajar:vinculos
+ [Ir al Bosque del Pulso.]
    Remontas el río hacia los árboles altos. # evento: viajar:pulso
+ { faro_mareas_encendido } [Ir a la Cumbre del Sentido.]
    Pones rumbo a la montaña que asoma entre las nubes. # evento: viajar:cumbre
+ { faro_cumbre_encendido } [Ir al Puerto del Mañana.]
    Pones rumbo al puerto del amanecer, donde se construyen los barcos. # evento: viajar:manana
+ [Seguir en el mercado.]
- -> DONE

=== muelle_cumbre ===
{ faro_cumbre_encendido:
    La barca espera en el embarcadero. Desde la cima se veía un último puerto, allá donde sale el sol. # hablante: companero
- else:
    La barca espera amarrada al embarcadero del lago, al pie de la montaña. # hablante: companero
}
+ [Volver a la Isla de las Raíces.]
    Pones rumbo a la isla. # evento: viajar:raices
+ [Ir al Archipiélago de los Oficios.]
    Pones rumbo a las islitas. # evento: viajar:oficios
+ [Ir a la Ciudad de los Vínculos.]
    Pones rumbo a la costa. # evento: viajar:vinculos
+ [Ir al Bosque del Pulso.]
    Remontas el río hacia los árboles altos. # evento: viajar:pulso
+ [Ir al Mercado de las Mareas.]
    Pones rumbo al puerto de los toldos de colores. # evento: viajar:mareas
+ { faro_cumbre_encendido } [Ir al Puerto del Mañana.]
    Pones rumbo al puerto del amanecer, donde se construyen los barcos. # evento: viajar:manana
+ [Seguir en la montaña.]
- -> DONE

=== muelle_manana ===
La barca espera amarrada en el Puerto del Mañana, entre barcos nuevos que huelen a madera. # hablante: companero
+ [Volver a la Isla de las Raíces.]
    Pones rumbo a la isla. # evento: viajar:raices
+ [Ir al Archipiélago de los Oficios.]
    Pones rumbo a las islitas. # evento: viajar:oficios
+ [Ir a la Ciudad de los Vínculos.]
    Pones rumbo a la costa. # evento: viajar:vinculos
+ [Ir al Bosque del Pulso.]
    Remontas el río hacia los árboles altos. # evento: viajar:pulso
+ [Ir al Mercado de las Mareas.]
    Pones rumbo al puerto de los toldos de colores. # evento: viajar:mareas
+ [Ir a la Cumbre del Sentido.]
    Pones rumbo a la montaña que asoma entre las nubes. # evento: viajar:cumbre
+ [Seguir en el puerto.]
- -> DONE


// ======================================================
//  LLEGADA Y BRISA — la cartógrafa
// ======================================================
=== llegada_oficios ===
~ llegada_oficios_vista = true
La barca toca la madera de un muelle. Alrededor, seis islitas salpican el mar, cada una con su propio humo, sus luces y sus ruidos.
¡Mira! En una suenan martillos; en otra, alguien canta; en otra hay un telescopio enorme. # hablante: companero
En el muelle, una mujer con un mapa enrollado bajo el brazo te saluda. # evento: mision-brisa
-> DONE

=== brisa ===
{ conoce_a_brisa:
    -> brisa_reencuentro
}
~ conoce_a_brisa = true
¡Una brújula que se mueve! Hacía tiempo que no veía una. Soy Brisa; dibujo los mapas de este archipiélago. # hablante: Brisa
Cada islita es un oficio distinto. En todas vive alguien que te puede enseñar lo que hace... si te animas a probarlo. # hablante: Brisa
¿Ya sabes a qué te quieres dedicar? # hablante: Brisa

+ [Tengo una idea, pero no estoy seguro.]
    Una idea es un buen comienzo. Aquí podrás probarla, y quizás descubrir otras. # hablante: Brisa
+ [No tengo ni idea.]
    Mejor así: vienes con los ojos abiertos. Nadie descubre lo que le gusta sin probar cosas. # hablante: Brisa
+ [Sí, lo tengo clarísimo.]
    ¡Qué bien! Aun así, date permiso de visitar otras islas. A veces lo que nos gusta tiene parientes inesperados. # hablante: Brisa

- No se trata de acertar, sino de fijarte en dos cosas: qué disfrutas y qué se te da bien. No siempre coinciden. # hablante: Brisa
Cuando hayas visitado al menos cuatro islitas, ve al faro de la roca central. Dicen que solo se enciende cuando uno ha mirado varios caminos. # hablante: Brisa # evento: mision-talleres
-> DONE

= brisa_reencuentro
{
- faro_oficios_encendido && not insignia_curiosidad:
    -> brisa_despedida
- faro_oficios_encendido:
    Tu mapa ya tiene varios caminos marcados. Míralo en tu Bitácora cuando quieras. # hablante: Brisa
- talleres_visitados >= 4:
    Ya visitaste {talleres_visitados} islitas. El faro de la roca central te espera. # hablante: Brisa
- talleres_visitados > 0:
    Llevas {talleres_visitados} de seis islitas. Sigue explorando: cada una te mostrará algo distinto de ti. # hablante: Brisa
- else:
    Navega hacia cualquier islita y busca su muelle. No hay un orden correcto. # hablante: Brisa
}
-> DONE

= brisa_despedida
¡El faro brilla! Desde aquí se ven todas las islitas a la vez. # hablante: Brisa
Probaste {talleres_visitados} oficios distintos. Eso pide algo que no todos tienen: atreverse a explorar sin saber qué vas a encontrar. # hablante: Brisa
~ insignia_curiosidad = true
Eso tiene un nombre: Curiosidad. Llévala contigo. # hablante: Brisa # evento: insignia:curiosidad
En tu Bitácora dibujé tu mapa: lo que disfrutaste y lo que se te dio bien. # hablante: Brisa
Y un consejo de cartógrafa: los mapas se comprueban caminando. Busca a alguien que trabaje en lo que te llamó la atención y pregúntale cómo es su día. # hablante: Brisa
Puedes anotarlo como una ruta en tu Diario de Navegación. # hablante: Brisa # evento: fin-acto-2
-> DONE


// ======================================================
//  LOS SEIS MENTORES
//  Cada uno: presentación → minijuego → cierre (lo llama el juego)
// ======================================================

// ---------- REALISTA: el astillero de Don Fermín ----------
=== mentor_realista ===
{ taller_realista:
    Ese bote ya flota gracias a ti. Vuelve cuando quieras a darle unos martillazos. # hablante: Don Fermín
    -> DONE
}
Aquí huele a madera recién cortada. Un hombre de manos grandes lija el casco de un bote.
¡Llegas justo! Soy Fermín, carpintero de ribera: construyo y reparo barcos. # hablante: Don Fermín
A este bote le faltan clavos en el casco. Hay que darles en el momento justo, ni antes ni después. ¿Me ayudas? # hablante: Don Fermín # evento: minijuego:realista
-> DONE

=== cierre_realista ===
~ taller_realista = true
~ talleres_visitados += 1
{ ultimo_disfrute >= 3:
    Se nota que te gusta ver cómo las cosas toman forma con tus manos. # hablante: Don Fermín
- else:
    No a todos les llama el martillo, y está bien. Pero ahora sabes cómo se siente. # hablante: Don Fermín
}
En este oficio se trabaja con el cuerpo, con herramientas y con cosas que se pueden tocar: construir, reparar, cultivar, moverse. # hablante: Don Fermín
Hay mucha gente así: electricistas, mecánicos, técnicos en refrigeración, chefs, agrónomos, atletas, ingenieros civiles. # hablante: Don Fermín
-> cierre_comun("realista")

// ---------- INVESTIGADOR: el observatorio de Ana Luz ----------
=== mentor_investigador ===
{ taller_investigador:
    Las estrellas siguen ahí, esperando nuevas preguntas. # hablante: Ana Luz
    -> DONE
}
En lo alto de la islita, una cúpula blanca se abre al cielo. Una mujer anota números en una libreta.
Hola. Soy Ana Luz, investigadora. Paso las noches buscando patrones: en las estrellas, en las mareas, en los números. # hablante: Ana Luz
Te propongo un reto: en cada serie hay una regla escondida. Descúbrela y dime qué viene después. # hablante: Ana Luz # evento: minijuego:investigador
-> DONE

=== cierre_investigador ===
~ taller_investigador = true
~ talleres_visitados += 1
{ ultimo_disfrute >= 3:
    ¿Sentiste ese cosquilleo cuando la regla aparece? A eso le llamo la alegría de entender. # hablante: Ana Luz
- else:
    A veces los acertijos cansan. Lo importante es que te diste cuenta. # hablante: Ana Luz
}
Quienes disfrutan este oficio hacen preguntas y buscan respuestas con paciencia: observan, comparan, prueban. # hablante: Ana Luz
Médicos, programadores, biólogos, analistas de datos, farmacéuticos, economistas... todos investigan a su manera. # hablante: Ana Luz
-> cierre_comun("investigador")

// ---------- ARTÍSTICO: el taller de colores de Kiko ----------
=== mentor_artistico ===
{ taller_artistico:
    Tu vela sigue siendo la más bonita del archipiélago. # hablante: Kiko
    -> DONE
}
Las paredes de esta islita están cubiertas de murales. Un joven con las manos manchadas de pintura te sonríe.
¡Pasa, este es mi taller! Soy Kiko: diseño, pinto murales y a veces hago música. # hablante: Kiko
Tu barca tiene la vela en blanco. Aquí no hay respuestas correctas: diséñala como tú quieras. # hablante: Kiko # evento: minijuego:artistico
-> DONE

=== cierre_artistico ===
~ taller_artistico = true
~ talleres_visitados += 1
{ ultimo_disfrute >= 3:
    Se te iluminó la cara mientras creabas. Eso no se finge. # hablante: Kiko
- else:
    Crear desde cero puede dar vértigo. ¡Y aun así lo hiciste! # hablante: Kiko
}
En este oficio se expresa lo que uno ve y siente: con colores, sonidos, palabras, movimientos o imágenes. # hablante: Kiko
Diseñadores, músicos, arquitectos, escritores, fotógrafos, animadores, publicistas... # hablante: Kiko
Mira tu barca: ahora lleva tu vela. # hablante: Kiko
-> cierre_comun("artistico")

// ---------- SOCIAL: la escuela de Doña Altagracia ----------
=== mentor_social ===
{ taller_social:
    Los vecinos todavía hablan de lo bien que los escuchaste. # hablante: Doña Altagracia
    -> DONE
}
Bajo un gran árbol hay bancos, una pizarra y un botiquín. Una señora de voz suave atiende a la gente que llega.
Qué bueno que llegas, mi amor. Soy Altagracia: aquí enseño a leer a los niños y curo raspones. # hablante: Doña Altagracia
Hoy vienen varios vecinos con problemas. ¿Me ayudas a atenderlos? Lo más importante es escuchar bien. # hablante: Doña Altagracia # evento: minijuego:social
-> DONE

=== cierre_social ===
~ taller_social = true
~ talleres_visitados += 1
{ ultimo_disfrute >= 3:
    Tienes paciencia y buen corazón para la gente. Eso vale oro. # hablante: Doña Altagracia
- else:
    Atender a otros cansa a veces, y está bien reconocerlo. # hablante: Doña Altagracia
}
En este oficio uno trabaja con personas: enseñar, cuidar, acompañar, escuchar. # hablante: Doña Altagracia
Maestros, enfermeras, psicólogos, trabajadores sociales, terapeutas, entrenadores, orientadores... # hablante: Doña Altagracia
-> cierre_comun("social")

// ---------- EMPRENDEDOR: el mercadito de Yaritza ----------
=== mentor_emprendedor ===
{ taller_emprendedor:
    ¡Volviste! El puesto sigue funcionando gracias a tus ideas. # hablante: Yaritza
    -> DONE
}
En esta islita hay toldos de colores y gente regateando. Una muchacha organiza cajas de frutas a toda velocidad.
¡Hey! Soy Yaritza. Empecé vendiendo jugos en una mesita y ahora tengo tres puestos. # hablante: Yaritza
Te presto un puesto por tres días. Tú decides cuántos jugos preparar y a qué precio venderlos. ¿Te atreves? # hablante: Yaritza # evento: minijuego:emprendedor
-> DONE

=== cierre_emprendedor ===
~ taller_emprendedor = true
~ talleres_visitados += 1
{ ultimo_disfrute >= 3:
    ¡Tienes olfato para los negocios! Te brillan los ojos cuando hay que decidir. # hablante: Yaritza
- else:
    Arriesgar no es para todo el mundo, y saberlo también es ganancia. # hablante: Yaritza
}
En este oficio se convence, se organiza y se toman decisiones con riesgo: liderar equipos, vender ideas, iniciar proyectos. # hablante: Yaritza
Emprendedores, gerentes, abogados, vendedores, publicistas, políticos, organizadores de eventos... # hablante: Yaritza
-> cierre_comun("emprendedor")

// ---------- CONVENCIONAL: la capitanía de Ramón ----------
=== mentor_convencional ===
{ taller_convencional:
    Desde que ordenaste esas cajas, no se ha perdido ni un paquete. # hablante: Ramón
    -> DONE
}
En la capitanía del puerto todo tiene su lugar: mapas en sus tubos, libros en sus estantes. Un señor con lentes revisa una lista.
Buenas. Soy Ramón, capitán de puerto. Me encargo de que cada carga llegue a su destino. # hablante: Ramón
Acaba de llegar un barco y hay que repartir la carga en el muelle correcto. ¿Me echas una mano? # hablante: Ramón # evento: minijuego:convencional
-> DONE

=== cierre_convencional ===
~ taller_convencional = true
~ talleres_visitados += 1
{ ultimo_disfrute >= 3:
    Te gusta que las cosas queden bien hechas y en su sitio. Eso escasea, ¿sabes? # hablante: Ramón
- else:
    Ordenar no es lo más emocionante para todos. Pero ahora sabes cómo es. # hablante: Ramón
}
En este oficio se trabaja con datos, orden y precisión: registrar, calcular, organizar, cuidar los detalles. # hablante: Ramón
Contadores, administradores, secretarios ejecutivos, bibliotecarios, auditores, técnicos en logística... # hablante: Ramón
-> cierre_comun("convencional")

// Final común de cada taller
=== cierre_comun(id) ===
{
- talleres_visitados >= 4 && not faro_oficios_encendido:
    Ya visitamos {talleres_visitados} islitas. ¡El faro de la roca central nos espera! # hablante: companero # evento: taller-completado:{id}
- talleres_visitados == 6:
    ¡Visitamos las seis islitas! # hablante: companero # evento: taller-completado:{id}
- talleres_visitados == 1:
    ¡Primera islita visitada! ¿Cuál probamos ahora? # hablante: companero # evento: taller-completado:{id}
- else:
    Llevamos {talleres_visitados} islitas. ¿Cuál probamos ahora? # hablante: companero # evento: taller-completado:{id}
}
-> DONE


// ======================================================
//  EL ECO DE LOS OFICIOS — "eso no da dinero"
// ======================================================
=== eco_oficios ===
La niebla se arremolina sobre el agua y toma forma. Esta vez el Eco habla con voces que conoces: de casa, de la escuela, de la calle.
¿Para qué pruebas tantas cosas? Eso no da dinero. # hablante: Eco
Y además, eso no es para alguien como tú. Estudia lo que te digan y ya. # hablante: Eco

+ [Quizás tenga razón. Mejor hago lo que esperan de mí.]
    ~ respuesta_eco_oficios = "ceder"
    Escuchar a quienes te quieren es importante. Pero hay una diferencia entre un consejo y una orden. # hablante: companero
    Puedes escuchar su preocupación y, aun así, elegir tú. # hablante: companero
+ [El dinero importa, pero no es lo único que importa.]
    ~ respuesta_eco_oficios = "separar"
    ¡Eso! Se puede pensar en el dinero sin dejar que decida todo. Muchos oficios dan para vivir si uno se prepara bien. # hablante: companero
+ [¿Quién dijo que no es para mí? ¿Según quién?]
    ~ respuesta_eco_oficios = "preguntar"
    Buena pregunta. Muchos "eso no es para ti" vienen de miedos o prejuicios, no de lo que tú puedes hacer. # hablante: companero

- La niebla tiembla. El Eco repite "no da dinero, no es para ti"... cada vez más bajito, hasta que se deshace.
~ eco_oficios_resuelto = true
Los Ecos de este archipiélago hablan de dinero y de lo que "le toca" a cada quien. Ahora ya sabes reconocerlos. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO DE LOS OFICIOS
// ======================================================
=== faro_oficios ===
{ faro_oficios_encendido:
    El faro ilumina las seis islitas. Cada una es un camino posible. # hablante: companero
    -> DONE
}
{ talleres_visitados < 4:
    El faro está apagado. En su puerta hay seis huecos con forma de herramienta, pincel, estrella, corazón, moneda y llave. # hablante: companero
    Brisa dijo que hay que visitar al menos cuatro islitas. Llevamos {talleres_visitados}. # hablante: companero
    -> DONE
}
{ not eco_oficios_resuelto:
    Algo se mueve en la niebla, alrededor del faro... # hablante: companero
    -> eco_oficios
}
Pones la mano sobre la puerta. Las islitas que visitaste se encienden una a una en tu memoria.
De todo lo que probaste, ¿qué te sorprendió más de ti? # hablante: companero
+ [Que me gustó algo que nunca había probado.]
+ [Que lo que creía que me gustaba sí me gusta de verdad.]
+ [Que disfrutar algo y hacerlo bien no siempre van juntos.]
- Una luz cálida sube por la torre y se derrama sobre el mar. # evento: encender-faro
~ faro_oficios_encendido = true
¡Mira cómo brillan todas las islitas! Vamos a contárselo a Brisa, en el muelle. # hablante: companero
-> DONE


// ######################################################
//  ACTO III — CIUDAD DE LOS VÍNCULOS (borrador 1)
//  Familia, amistades y relaciones.
//  En tres barrios hay un conflicto entre dos personas. El jugador escucha
//  a cada una y luego las ayuda a conversar, en tres pasos:
//  abrir la conversación → entender lo que cada quien necesita → llegar a un acuerdo.
//  En cada paso hay una opción asertiva, una pasiva y una agresiva (sin marcarlas).
//  En el malecón (noviazgo) no se media "entre iguales": se acompaña a Sami
//  y se habla con honestidad con Andy, porque el control no es un malentendido.
// ######################################################

// ======================================================
//  LLEGADA Y CELESTE — la cartera de la ciudad
// ======================================================
=== llegada_vinculos ===
~ llegada_vinculos_vista = true
La barca se arrima al muelle del malecón. Calles, balcones, música que sale de una ventana, gente que se saluda de lejos.
¡Cuánta gente! Aquí todo el mundo parece conocerse... y también discutir un poco. # hablante: companero
Desde la plaza, una mujer con un bolso lleno de cartas levanta la mano. # evento: mision-celeste
-> DONE

=== celeste ===
{ conoce_a_celeste:
    -> celeste_reencuentro
}
~ conoce_a_celeste = true
¡Llegaste en buen momento! Soy Celeste, la cartera. Llevo años repartiendo cartas en esta ciudad. # hablante: Celeste
Las cartas van de una persona a otra, como los hilos que nos unen. Y últimamente hay hilos enredados. # hablante: Celeste
En la cancha, dos amigos ya no se hablan. En el barrio de las casas, una madre y su hija discuten cada noche. Y en el malecón hay una pareja que me preocupa. # hablante: Celeste
¿Te animas a escucharlos? No se trata de decir quién tiene la razón, sino de ayudar a que se escuchen. # hablante: Celeste
+ [Me animo.]
    Así me gusta. # hablante: Celeste
+ [No sé si sabré hacerlo.]
    Nadie nace sabiendo. Basta con escuchar de verdad: eso ya es mucho. # hablante: Celeste
- Escucha a las dos personas de cada conflicto antes de intentar ayudar. Cuando resuelvas los tres, sube al faro de la colina. # hablante: Celeste # evento: mision-vinculos
-> DONE

= celeste_reencuentro
{
- faro_vinculos_encendido && not insignia_empatia:
    -> celeste_despedida
- faro_vinculos_encendido:
    Ya no se me enredan tantas cartas. Gracias a ti, la ciudad conversa mejor. # hablante: Celeste
- mediaciones >= 3:
    ¡Los tres hilos desenredados! Sube al faro de la colina. # hablante: Celeste
- mediaciones > 0:
    {mediaciones == 1: Ya ayudaste en un conflicto. Faltan dos.|Ya ayudaste en dos conflictos. Falta uno.} # hablante: Celeste
- else:
    Empieza por donde quieras: la cancha, el barrio de las casas o el malecón. # hablante: Celeste
}
-> DONE

= celeste_despedida
¡Mira cómo brilla el faro! Desde la colina se ven todas las ventanas encendidas. # hablante: Celeste
Hoy escuchaste antes de opinar, y ayudaste a otros a decir lo que necesitaban sin hacerse daño. # hablante: Celeste
~ insignia_empatia = true
Eso tiene un nombre: Empatía. Ponerse en el lugar de otra persona sin dejar de ser tú. # hablante: Celeste # evento: insignia:empatia
Y lo que dibujaste en el faro, tu red de apoyo, quedó en tu Bitácora. Cuídala: los hilos también se riegan, como las plantas. # hablante: Celeste
Un último consejo de cartera: escríbele o habla esta semana con alguien de tu red. A veces un "gracias" desenreda más que mil discusiones. # hablante: Celeste
Puedes anotarlo como una ruta en tu Diario de Navegación. # hablante: Celeste # evento: fin-acto-3
-> DONE


// ======================================================
//  BARRIO DE LA CANCHA — amistad y presión de grupo
//  Dani no quiso "capear" la clase con el grupo y se burlaron en el chat.
//  Leo, su mejor amigo, se rio de los memes para no quedar mal.
// ======================================================
=== dani ===
{ mediacion_amistad:
    Leo y yo volvimos a jugar juntos. Y en el chat ya nadie me dice aburrido... bueno, casi nadie. # hablante: Dani
    -> DONE
}
{ not escuche_dani:
    ~ escuche_dani = true
    Dani patea una pelota contra la pared, una y otra vez.
    ¿Tú también vienes a decirme que soy un aburrido? # hablante: Dani
    El grupo quería capear la clase de mañana para irse a la playa. Yo dije que no, que tengo examen y que no me da la gana meterme en un lío. # hablante: Dani
    Desde entonces me mandan memes en el chat. Y Leo, que es mi mejor amigo desde primero, se rio de todos. # hablante: Dani
    Eso es lo que más me duele. Los demás, me da igual. Leo no. # hablante: Dani
- else:
    Si Leo quiere hablar, que hable. Yo no voy a rogar. # hablante: Dani
}
-> oferta_amistad

=== leo ===
{ mediacion_amistad:
    Al final le dije al grupo que yo tampoco iba. Y no pasó nada malo, ¿sabes? # hablante: Leo
    -> DONE
}
{ not escuche_leo:
    ~ escuche_leo = true
    Leo mira el celular sentado en las gradas, sin escribir nada.
    Dani está bravo conmigo por unos memes. Fue una broma, todo el mundo se reía. # hablante: Leo
    Si yo no me río, el grupo me deja fuera también. Llevo un año tratando de que me acepten. # hablante: Leo
    Además, Dani podía haber ido. Una clase no es para tanto. # hablante: Leo
    ...Aunque sí, me siento mal. Pero no sé cómo arreglarlo sin quedar como el flojo del grupo. # hablante: Leo
- else:
    No sé ni qué decirle a Dani. # hablante: Leo
}
-> oferta_amistad

=== oferta_amistad ===
{ not (escuche_dani && escuche_leo):
    { escuche_dani:
        Escuchamos a Dani. ¿Y si hablamos también con Leo? Está en las gradas. # hablante: companero
    - else:
        Ya sabemos qué piensa Leo. Falta escuchar a Dani, junto a la pared de la cancha. # hablante: companero
    }
    -> DONE
}
Ya escuchamos a los dos. ¿Los ayudamos a conversar? # hablante: companero
+ [Sí, vamos a reunirlos.]
    -> mediacion_amistad_conversa
+ [Todavía no.]
    Cuando quieras. Siguen aquí. # hablante: companero
    -> DONE

= mediacion_amistad_conversa
Dani y Leo se sientan en las gradas, cada uno en una punta. Nadie habla.
+ [«Leo, te pasaste. Pídele perdón ahora mismo.»]
    Leo cruza los brazos. "¿Y por qué yo? Si fue una broma."
    Cuando empiezas acusando, la otra persona se defiende en vez de escuchar. # hablante: companero
+ [«¿Qué tal si cada uno cuenta cómo lo vivió, sin interrumpir?»]
    ~ respuestas_asertivas += 1
    Dani respira hondo y empieza. Leo, por primera vez, no mira el celular. # hablante: companero
+ [«Mejor no me meto. Ustedes sabrán.»]
    Los dos se quedan mirando al piso. Sin alguien que abra la puerta, el silencio sigue. # hablante: companero
- Dani cuenta lo de los memes. Leo cuenta lo del grupo. Al final, los dos están algo más tranquilos.
¿Qué crees que necesita cada uno? # hablante: companero
+ [Dani necesita saber que la amistad con Leo es real, y Leo necesita sentir que pertenece a algún lugar.]
    ~ respuestas_asertivas += 1
    Eso es. Detrás de cada enfado hay algo que la persona necesita. # hablante: companero
+ [Dani necesita dejar de ser tan delicado.]
    Dani se levanta, dolido. Minimizar lo que alguien siente casi nunca ayuda. # hablante: companero
    Lo que necesita es saber si su amistad con Leo es real. Y Leo, sentir que pertenece a algún lugar. # hablante: companero
+ [No sé, eso es cosa de ellos.]
    A veces ayudar es solo ponerle nombre a lo que pasa: Dani necesita saber que la amistad es real; Leo, sentir que pertenece. # hablante: companero
- Leo se rasca la cabeza. "Pero si le doy la espalda al grupo, me quedo solo."
+ [«Ve con el grupo. Si no, te van a dejar fuera.»]
    Dani baja la mirada. Esa respuesta le pide a Leo que siga haciendo algo que no quiere. # hablante: companero
    Ceder a la presión trae paz un rato, pero te aleja de quien eres. # hablante: companero
+ [«Ese grupo no sirve. Bórralos a todos.»]
    Leo se pone a la defensiva: "Tampoco son malas personas."
    Cambiar a alguien a la fuerza no funciona. Mejor ayudarlo a decidir por sí mismo. # hablante: companero
+ [«Puedes decir que no a algo y seguir siendo parte del grupo. Y un amigo de verdad no te pide que te burles de otro.»]
    ~ respuestas_asertivas += 1
    Leo se queda pensando. "...Tienes razón. Si me aceptan solo cuando me río de Dani, no me están aceptando a mí."
- Leo le extiende la mano a Dani. "Perdóname por los memes. Mañana voy a clase contigo."
Dani duda un segundo y le choca la mano. "Y después, partido. Tú pagas el agua."
~ mediacion_amistad = true
~ mediaciones += 1
-> cierre_mediacion("amistad")


// ======================================================
//  BARRIO DE LAS CASAS — familia y convivencia
//  Yuli (16) llegó tarde sin avisar y su mamá, Rosa, le quitó el celular.
//  Yuli cuida a su hermanito todas las tardes y siente que nadie lo valora.
// ======================================================
=== yuli ===
{ mediacion_familia:
    Ahora le escribo a mi mamá cuando salgo. Y los sábados me toca salir a mí; ella cuida a Nico. # hablante: Yuli
    -> DONE
}
{ not escuche_yuli:
    ~ escuche_yuli = true
    Yuli está sentada en la acera, frente a su casa, con los ojos rojos.
    Mi mamá me quitó el celular por una semana. Llegué una hora tarde, sí. Pero estaba en casa de una amiga, no en la calle. # hablante: Yuli
    Todas las tardes cuido a mi hermanito Nico mientras ella trabaja. Le ayudo a hacer la tarea, le doy de comer... # hablante: Yuli
    Y la única vez que salgo, me castiga. Es como si nada de lo que hago contara. # hablante: Yuli
- else:
    No pienso entrar. Total, ella no me va a escuchar. # hablante: Yuli
}
-> oferta_familia

=== rosa ===
{ mediacion_familia:
    Gracias por lo del otro día. En esta casa se habla mejor desde entonces. # hablante: Rosa
    -> DONE
}
{ not escuche_rosa:
    ~ escuche_rosa = true
    Una señora con uniforme de trabajo barre el frente de la casa con fuerza, como si barriera algo más.
    Soy Rosa, la mamá de Yuli. Anoche eran las diez y ella no aparecía. No contestaba el teléfono. # hablante: Rosa
    Este barrio de noche no es seguro. Yo me imaginé lo peor. Cuando llegó, me salió todo de golpe. # hablante: Rosa
    Trabajo doble turno. Sin ella no podría con Nico. Ya sé que me ayuda mucho... pero no me lo pone fácil. # hablante: Rosa
- else:
    Si quiere hablar, que entre. La puerta está abierta. # hablante: Rosa
}
-> oferta_familia

=== oferta_familia ===
{ not (escuche_yuli && escuche_rosa):
    { escuche_yuli:
        Escuchamos a Yuli. Su mamá está barriendo frente a la casa. # hablante: companero
    - else:
        Ya conocemos la versión de Rosa. Yuli está sentada en la acera. # hablante: companero
    }
    -> DONE
}
Ya escuchamos a las dos. ¿Las ayudamos a conversar? # hablante: companero
+ [Sí, vamos a reunirlas.]
    -> mediacion_familia_conversa
+ [Todavía no.]
    Cuando quieras. # hablante: companero
    -> DONE

= mediacion_familia_conversa
Rosa deja la escoba. Yuli se levanta de la acera. Se miran de lejos.
+ [«Rosa, usted exageró. Devuélvale el celular.»]
    Rosa se pone seria. "¿Y tú quién eres para decirme cómo criar a mi hija?"
    Tomar partido de entrada hace que la otra parte se cierre. # hablante: companero
+ [«Mejor me voy, esto es asunto de familia.»]
    Yuli vuelve a sentarse. A veces una persona de fuera ayuda justamente porque no está metida en la pelea. # hablante: companero
+ [«Las dos se quieren y las dos están cansadas. ¿Pueden contarse lo que sintieron anoche?»]
    ~ respuestas_asertivas += 1
    Rosa suspira. Yuli asiente. Por primera vez desde anoche, ninguna levanta la voz. # hablante: companero
- Rosa cuenta el miedo que pasó. Yuli cuenta lo cansada que está.
¿Qué necesita cada una? # hablante: companero
+ [Yuli necesita ser más obediente.]
    Yuli aprieta los labios. Reducirlo a obedecer deja fuera lo que ella siente. # hablante: companero
    Rosa necesita saber que su hija está a salvo. Yuli necesita que se reconozca lo que hace y tener un poco de libertad. # hablante: companero
+ [Rosa necesita saber que su hija está a salvo. Yuli necesita que se reconozca lo que hace y tener un poco de libertad.]
    ~ respuestas_asertivas += 1
    Rosa mira a Yuli. "No sabía que te sentías así."
+ [Necesitan que alguien decida por ellas.]
    Las soluciones duran más cuando las deciden quienes las van a cumplir. # hablante: companero
    Rosa necesita saber que su hija está a salvo. Yuli necesita que se reconozca lo que hace y tener un poco de libertad. # hablante: companero
- "¿Y entonces qué hacemos?", pregunta Rosa.
+ [«Que Yuli no salga más, así se acaba el problema.»]
    Yuli se enoja otra vez. Un acuerdo que solo pide a una parte no es un acuerdo. # hablante: companero
+ [«¿Qué tal un trato? Yuli avisa por mensaje dónde está y a qué hora vuelve, y un día a la semana Rosa cuida a Nico para que Yuli salga.»]
    ~ respuestas_asertivas += 1
    Las dos se miran y casi sonríen. "Trato hecho", dicen al mismo tiempo. # hablante: companero
+ [«Hagan lo que quieran, pero no peleen.»]
    Sin un acuerdo concreto, la próxima pelea es cuestión de tiempo. # hablante: companero
- Al final quedan en algo: Yuli avisará por mensaje dónde está y cuándo vuelve; Rosa cuidará a Nico los sábados para que Yuli salga.
Rosa le devuelve el celular. "Para que me escribas", le dice, y la abraza.
~ mediacion_familia = true
~ mediaciones += 1
-> cierre_mediacion("familia")


// ======================================================
//  EL MALECÓN — noviazgo sano
//  Andy revisa el celular de Sami y se molesta si sale con sus amistades.
//  Aquí no se busca un punto medio: celos que controlan no son amor.
// ======================================================
=== sami ===
{ mediacion_pareja:
    Hablé con mi tía, como me dijiste. Me sentí mucho más acompañada. Y Andy está yendo a hablar con el orientador. # hablante: Sami
    -> DONE
}
{ not escuche_sami:
    ~ escuche_sami = true
    Sami mira el mar con el celular en la mano. La pantalla se enciende una y otra vez.
    Es Andy. Si no le contesto rápido, se pone mal. # hablante: Sami
    Me pidió la clave del celular "para que no haya secretos". Ahora revisa mis mensajes y se molesta si hablo con mis amigos. # hablante: Sami
    Dice que es porque me quiere mucho. Y yo también lo quiero... pero últimamente estoy cansada y no veo a nadie. # hablante: Sami
- else:
    ¿Tú crees que es normal? Ya no sé. # hablante: Sami
}
-> oferta_pareja

=== andy ===
{ mediacion_pareja:
    Me di cuenta de que lo que yo llamaba cuidar era controlar. Estoy aprendiendo a confiar. # hablante: Andy
    -> DONE
}
{ not escuche_andy:
    ~ escuche_andy = true
    Andy camina de un lado a otro del malecón, mirando el celular.
    Sami no me contesta. Seguro está con esos amigos suyos. # hablante: Andy
    Si no tiene nada que esconder, ¿por qué le molesta que vea su celular? Es lo que hacen las parejas. # hablante: Andy
    Es que me da miedo que me deje. Cuando no sé dónde está, me pongo mal. # hablante: Andy
- else:
    Solo quiero saber dónde está. ¿Es mucho pedir? # hablante: Andy
}
-> oferta_pareja

=== oferta_pareja ===
{ not (escuche_sami && escuche_andy):
    { escuche_sami:
        Escuchamos a Sami. Andy está más allá, en el malecón. # hablante: companero
    - else:
        Ya escuchamos a Andy. Sami está mirando el mar, junto a la baranda. # hablante: companero
    }
    -> DONE
}
Esto es distinto a los otros conflictos. Aquí no hay dos versiones de un malentendido: revisar el celular y prohibir amistades es controlar. # hablante: companero
Podemos acompañar a Sami y hablarle claro a Andy. ¿Vamos? # hablante: companero
+ [Sí, vamos.]
    -> mediacion_pareja_conversa
+ [Todavía no.]
    Aquí estaremos. # hablante: companero
    -> DONE

= mediacion_pareja_conversa
Te sientas al lado de Sami. "¿Tú qué piensas?", te pregunta.
+ [«Eso es amor. Si te cela es porque le importas.»]
    Sami asiente, pero se le apaga la mirada. # hablante: companero
    Ese es un mito muy común. Los celos que controlan no son una prueba de amor: el amor sano se basa en la confianza. # hablante: companero
+ [«Revisarte el celular y alejarte de tus amigos no es cuidarte. Mereces confianza y tener tu propia vida.»]
    ~ respuestas_asertivas += 1
    Sami se queda callada un rato. "Nadie me lo había dicho así."
+ [«Déjalo hoy mismo. No hay nada más que hablar.»]
    Sami se encoge. "No es tan fácil..."
    Decidir por otra persona, aunque sea con buena intención, la deja sola con la decisión. Mejor acompañar. # hablante: companero
- Andy se acerca. "¿Qué le estás diciendo a mi pareja?"
+ [«Eres un tóxico. Deja a Sami en paz.»]
    Andy se enfurece y se va. Un insulto cierra la puerta justo cuando más falta hace abrirla. # hablante: companero
    Andy vuelve al rato, más calmado. Lo intentamos de nuevo, sin insultos. # hablante: companero
+ [«Sentir celos le pasa a cualquiera. Controlar a alguien, no está bien. Si tienes miedo, háblalo sin revisar ni prohibir.»]
    ~ respuestas_asertivas += 1
    Andy baja el celular. "Es que... tengo miedo de que me deje."
+ [«Nada, nada. Sigan como estaban.»]
    Sami te mira, decepcionada. Callar ante el control hace que parezca normal. # hablante: companero
- Andy confiesa que su miedo viene de antes, de otras cosas. Sami le dice que lo quiere, pero que necesita respirar.
Sami te mira: "¿Y si después sigue igual?"
+ [«Puedes contárselo a una persona adulta de confianza. No tienes que resolverlo sin ayuda.»]
    ~ respuestas_asertivas += 1
    Sami asiente. "Mi tía siempre me escucha. Voy a hablar con ella."
+ [«Aguanta un poco más, seguro cambia.»]
    Esperar a que el otro cambie solo, sin ayuda ni límites, suele alargar el problema. # hablante: companero
    Lo mejor es contárselo a una persona adulta de confianza. # hablante: companero
+ [«Eso es problema tuyo.»]
    Sami se aleja un paso. Nadie debería pasar por algo así sin compañía. # hablante: companero
    Lo mejor es contárselo a una persona adulta de confianza. # hablante: companero
- Andy promete devolverle la privacidad a Sami y hablar con el orientador del liceo sobre sus miedos.
Si alguna vez vives algo parecido, no tienes que guardártelo: cuéntaselo a alguien de confianza. Y si te sientes en peligro, pide ayuda enseguida. # hablante: companero
~ mediacion_pareja = true
~ mediaciones += 1
-> cierre_mediacion("pareja")


// Final común de cada conflicto
=== cierre_mediacion(id) ===
{
- mediaciones >= 3:
    ¡Desenredamos los tres hilos! El faro de la colina nos espera. # hablante: companero # evento: mediacion-completada:{id}
- mediaciones == 1:
    Un hilo menos enredado. Quedan dos conflictos en la ciudad. # hablante: companero # evento: mediacion-completada:{id}
- else:
    Ya van dos. Queda un conflicto por resolver. # hablante: companero # evento: mediacion-completada:{id}
}
-> DONE


// ======================================================
//  EL ECO DE LOS VÍNCULOS — "no necesitas a nadie"
//  Aparece en la plaza tras dos conflictos resueltos.
// ======================================================
=== eco_vinculos ===
La niebla se arremolina en medio de la plaza y toma forma. Esta vez el Eco habla bajito, casi como un secreto.
Puedes con todo sin que nadie te ayude. No necesitas a nadie. # hablante: Eco
Si le cuentas a alguien lo que te pasa, se va a burlar o lo va a contar. Pedir ayuda es de débiles. # hablante: Eco
+ [Tiene razón. Mejor me lo guardo todo.]
    ~ respuesta_eco_vinculos = "callar"
    Guardarse las cosas a veces protege... pero cargarlo todo sin ayuda pesa demasiado. # hablante: companero
    No hay que contárselo a todo el mundo. Basta con alguien de confianza. # hablante: companero
+ [Pedir ayuda también es de valientes.]
    ~ respuesta_eco_vinculos = "valentia"
    ¡Eso! Hace falta valor para decir "no puedo solo con esto". # hablante: companero
+ [No a todo el mundo. Pero sí a quien me ha demostrado que puedo confiar.]
    ~ respuesta_eco_vinculos = "elegir"
    Exacto. La confianza se elige y se construye poco a poco. # hablante: companero
- El Eco repite "no necesitas a nadie"... pero su voz se mezcla con la música de la plaza hasta que ya no se escucha.
~ eco_vinculos_resuelto = true
Este Eco quiere que te aísles. Ahora ya sabes reconocerlo. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO DE LOS VÍNCULOS — en la colina
//  Antes de encenderlo, el jugador dibuja su red de apoyo (pantalla aparte).
// ======================================================
=== faro_vinculos ===
{ faro_vinculos_encendido:
    El faro ilumina las ventanas de toda la ciudad. Detrás de cada una hay alguien con quien contar. # hablante: companero
    -> DONE
}
{ mediaciones < 3:
    El faro está apagado. En su puerta hay tres nudos de cuerda, muy apretados. # hablante: companero
    Celeste dijo que primero hay que ayudar en los tres conflictos. Llevamos {mediaciones}. # hablante: companero
    -> DONE
}
{ not eco_vinculos_resuelto:
    Algo se mueve en la niebla de la plaza... Mejor resolver eso antes de subir. # hablante: companero
    -> DONE
}
Los tres nudos de la puerta se aflojan solos. Dentro, en la pared, hay círculos dibujados, unos dentro de otros.
Este faro se enciende con los hilos de quien lo visita. ¿Con quién cuentas tú? # hablante: companero
No hace falta escribir nombres: basta con decir quién es para ti. # hablante: companero # evento: red-apoyo
-> DONE

// Lo llama el juego cuando el jugador termina su red de apoyo
=== faro_vinculos_luz ===
Cada círculo de la pared se ilumina, uno tras otro. La luz sube por la torre y se derrama sobre la ciudad. # evento: encender-faro
~ faro_vinculos_encendido = true
¡Mira! Se encendieron todas las ventanas. Vamos a contárselo a Celeste, en la plaza. # hablante: companero
-> DONE


// ######################################################
//  ACTO IV — BOSQUE DEL PULSO (borrador 1)
//  Salud, hábitos y bienestar.
//  El compañero llega sin energía. En cuatro estaciones del bosque hay
//  un guardián y un reto corto; cada estación le devuelve un poco de energía.
//  Sueño (rutina de la noche) · Calma (respiración guiada) ·
//  Pantallas (notificaciones) · Sustancias (dilema conversado, prevención).
//  Al final, en el faro, el joven elige un hábito pequeño para su Diario.
//  Nada de peso, dietas ni calorías: el bosque habla de descanso, calma,
//  pantallas y presión del grupo.
// ######################################################

// ======================================================
//  LLEGADA Y YAYA — la guardabosques
// ======================================================
=== llegada_pulso ===
~ llegada_pulso_vista = true
La barca entra en un río ancho, bajo árboles tan altos que tapan el sol. Huele a tierra mojada.
Uf... no sé qué me pasa. Me siento sin pilas, como un celular al uno por ciento. # hablante: companero
Junto al embarcadero, una mujer con sombrero de ala ancha te hace señas con un silbato. # evento: mision-yaya
-> DONE

=== yaya ===
{ conoce_a_yaya:
    -> yaya_reencuentro
}
~ conoce_a_yaya = true
¡Bienvenida la gente nueva! Soy Yaya, guardabosques. Cuido este bosque desde que era bien joven. # hablante: Yaya
Este es el Bosque del Pulso. Late como un corazón: cuando quienes lo visitan están cansados o estresados, el bosque se apaga un poco. # hablante: Yaya
Y veo que tu compañero viene apagado también. # hablante: Yaya
Es verdad... nadie puede andar a mil todo el tiempo. # hablante: companero
En el bosque hay cuatro estaciones: el Claro del Descanso, la Cascada de la Calma, el Sendero de las Pantallas y la Fogata. En cada una, alguien te espera con un reto. # hablante: Yaya
No son exámenes. Son pistas para cuidarte. Cuando pases por las cuatro, sube al faro de la roca. # hablante: Yaya # evento: mision-pulso
-> DONE

= yaya_reencuentro
{
- faro_pulso_encendido && not insignia_autocuidado:
    -> yaya_despedida
- faro_pulso_encendido:
    El bosque late fuerte otra vez. Vuelve cuando necesites respirar un rato. # hablante: Yaya
- estaciones >= 4:
    ¡Las cuatro estaciones! Sube al faro de la roca: allí elegirás tu propio hábito. # hablante: Yaya
- estaciones > 0:
    Llevas {estaciones} de cuatro estaciones. Tu compañero ya tiene mejor cara. # hablante: Yaya
- else:
    Empieza por donde quieras. Los senderos están marcados con piedras de colores. # hablante: Yaya
}
-> DONE

= yaya_despedida
¡Escucha! El bosque vuelve a latir con fuerza. # hablante: Yaya
Descansaste, respiraste, pusiste límites a las pantallas y aprendiste a decir que no. Eso tiene un nombre. # hablante: Yaya
~ insignia_autocuidado = true
Autocuidado: tratarte con el mismo cariño con el que tratarías a alguien que quieres. # hablante: Yaya # evento: insignia:autocuidado
El hábito que elegiste quedó en tu Bitácora. Un consejo de guardabosques: empieza pequeño. Un árbol no crece en un día, pero crece todos los días. # hablante: Yaya
Puedes anotarlo como una ruta en tu Diario de Navegación. # hablante: Yaya # evento: fin-acto-4
-> DONE


// ======================================================
//  CLARO DEL DESCANSO — sueño
// ======================================================
=== lucio ===
{ reto_sueno:
    Esta noche dormiré como un tronco. Ojalá tú también. # hablante: Don Lucio
    -> DONE
}
Un señor mayor se mece en una hamaca entre dos árboles. Bosteza sin pena.
Buenas, buenas. Soy Lucio, el guardián del Claro del Descanso. # hablante: Don Lucio
¿Sabías que a tu edad el cuerpo necesita entre ocho y diez horas de sueño? Mientras duermes, el cerebro ordena lo que aprendiste en el día. # hablante: Don Lucio
Pero muchos muchachos se acuestan tardísimo, con el celular en la cara, y luego no hay quien los levante. # hablante: Don Lucio
Te propongo un reto: arma una buena rutina para la noche. ¿Te animas? # hablante: Don Lucio # evento: reto:sueno
-> DONE

=== cierre_sueno ===
~ reto_sueno = true
~ estaciones += 1
{ ultima_facilidad <= 1:
    Si te cuesta dormir bien, le pasa a mucha gente. Empieza por un solo cambio, el más fácil para ti. # hablante: Don Lucio
- else:
    ¡Vas bien! Cuidar el sueño es cuidar todo lo demás. # hablante: Don Lucio
}
Dormir bien ayuda a concentrarte, a tener paciencia y hasta a estar de mejor humor. # hablante: Don Lucio
-> cierre_estacion("sueno")


// ======================================================
//  CASCADA DE LA CALMA — emociones y estrés
// ======================================================
=== marisol ===
{ reto_calma:
    Cuando lo necesites, respira como lo hicimos: inhala en cuatro, suelta en seis. # hablante: Marisol
    -> DONE
}
Junto a la cascada, una muchacha con los ojos cerrados respira despacio. Abre uno y sonríe.
Hola. Soy Marisol, la guardiana de la Cascada de la Calma. # hablante: Marisol
El estrés no es malo en sí: es la forma en que el cuerpo se prepara para un reto. El problema es cuando no se apaga nunca. # hablante: Marisol
Con el estrés, la respiración se vuelve corta y rápida. Y si la haces lenta a propósito, el cuerpo entiende que puede calmarse. # hablante: Marisol
¿Probamos juntos una respiración? Inhalas en cuatro tiempos y sueltas el aire en seis. # hablante: Marisol # evento: reto:calma
-> DONE

=== cierre_calma ===
~ reto_calma = true
~ estaciones += 1
{ ultima_facilidad <= 1:
    Calmarse cuesta, sobre todo cuando pasan muchas cosas. Por eso se practica, como un deporte. # hablante: Marisol
- else:
    ¡Qué bien que ya tengas formas de calmarte! # hablante: Marisol
}
Puedes usar esta respiración antes de un examen, después de una discusión o cuando no puedas dormir. # hablante: Marisol
Y si alguna vez el estrés o la tristeza no se van, no lo cargues sin ayuda: cuéntaselo a alguien de tu red de apoyo. # hablante: Marisol
-> cierre_estacion("calma")


// ======================================================
//  SENDERO DE LAS PANTALLAS — pantallas y redes
// ======================================================
=== joel ===
{ reto_pantallas:
    Ahora reviso el celular cuando yo quiero, no cuando él me llama. # hablante: Joel
    -> DONE
}
En medio del sendero, un muchacho con audífonos camina mirando el celular... y casi choca con un árbol.
¡Ay! Disculpa. Soy Joel. Antes era el youtuber más famoso del bosque. Ahora soy el guardián del Sendero de las Pantallas. # hablante: Joel
Llegué a pasar diez horas al día con el celular. Dormía mal, estaba de mal humor y no sabía por qué. # hablante: Joel
Las redes no son malas. Pero están diseñadas para que no las sueltes. Hay que aprender a manejarlas, no que ellas te manejen a ti. # hablante: Joel
A ver qué harías con estas notificaciones. # hablante: Joel # evento: reto:pantallas
-> DONE

=== cierre_pantallas ===
~ reto_pantallas = true
~ estaciones += 1
{ ultima_facilidad <= 1:
    A mí también me costaba un montón. Lo que me ayudó fue silenciar notificaciones, una por una. # hablante: Joel
- else:
    ¡Manejas mejor el celular que yo a tu edad! # hablante: Joel
}
Silenciar, poner límites de tiempo, dejar el celular lejos al dormir... Pequeños cambios, gran diferencia. # hablante: Joel
-> cierre_estacion("pantallas")


// ======================================================
//  LA FOGATA — vapeo, alcohol y presión del grupo
//  Prevención: no se dan detalles de consumo. Se practica decir que no
//  y qué hacer si alguien se siente mal.
// ======================================================
=== rafa ===
{ reto_sustancias:
    La próxima vez que me ofrezcan, ya tengo mi frase lista. ¿Y tú? # hablante: Rafa
    -> DONE
}
Alrededor de una fogata, un muchacho con una guitarra toca algo suave. Deja de tocar cuando te acercas.
Siéntate. Soy Rafa, el guardián de la Fogata. Aquí hablamos de lo que pasa en las fiestas... y de lo que nadie cuenta. # hablante: Rafa
Imagínate esto: estás en un cumpleaños. Alguien saca un vape de sabor a mango y te lo pasa. "Pruébalo, es solo vapor, no hace nada." # hablante: Rafa
+ [«Bueno, si es solo vapor...»]
    Ese es el truco: muchos vapes tienen nicotina, que engancha rápido, sobre todo a tu edad. Que huela a mango no lo hace inofensivo. # hablante: Rafa
+ [«No, gracias. No me llama.»]
    ~ respuestas_pulso_saludables += 1
    Así de simple. No hace falta dar explicaciones largas: un "no, gracias" firme es suficiente. # hablante: Rafa
+ [«¿Estás loco? Eso es de drogadictos.»]
    Decir que no está bien, pero insultar a quien te ofrece suele armar un pleito. Se puede decir que no sin atacar. # hablante: Rafa
- Sigamos. Más tarde, unos amigos sacan una botella de ron. "Dale, un trago nada más, no seas aguafiestas." # hablante: Rafa
+ [«Paso. Mejor pongo la música.»]
    ~ respuestas_pulso_saludables += 1
    ¡Eso! Cambiar de tema o proponer otra cosa es una de las mejores salidas. # hablante: Rafa
+ [«Bueno, uno para que me dejen tranquilo.»]
    Mucha gente empieza así: no porque quiera, sino para que dejen de insistir. Tienes derecho a decir que no las veces que haga falta. # hablante: Rafa
+ [Irme sin decir nada.]
    ~ respuestas_pulso_saludables += 1
    Irte también es una opción válida. Si un lugar no te hace sentir bien, puedes salir de ahí. Avísale a alguien de confianza para que sepa dónde estás. # hablante: Rafa
- Una cosa más. Tu amigo Beto tomó de más. Está mareado, vomita y casi no responde. ¿Qué haces? # hablante: Rafa
+ [Dejarlo dormir solo para que se le pase.]
    Eso puede ser peligroso. Nunca dejes solo a alguien que casi no responde. # hablante: Rafa
    Lo correcto es avisar de inmediato a una persona adulta y, si no responde o le cuesta respirar, llamar al 911. Mientras tanto, acuéstalo de lado. # hablante: Rafa
+ [Avisar a una persona adulta de inmediato y, si casi no responde, llamar al 911. Acostarlo de lado y no dejarlo solo.]
    ~ respuestas_pulso_saludables += 1
    Exacto. Pedir ayuda no es "chivatear": puede salvarle la vida. # hablante: Rafa
+ [Darle café para que se despierte.]
    Es un mito: el café no le quita el alcohol al cuerpo. # hablante: Rafa
    Lo correcto es avisar de inmediato a una persona adulta y, si no responde o le cuesta respirar, llamar al 911. Mientras tanto, acuéstalo de lado. # hablante: Rafa
- Rafa vuelve a tomar la guitarra.
Nadie tiene que probar nada para pertenecer. Los amigos de verdad respetan tu "no". # hablante: Rafa
~ reto_sustancias = true
~ estaciones += 1
-> cierre_estacion("sustancias")


// Final común de cada estación: el compañero recupera energía
=== cierre_estacion(id) ===
{
- estaciones >= 4:
    ¡Tengo la batería llena! Gracias por cuidarme... y por cuidarte. El faro de la roca nos espera. # hablante: companero # evento: estacion-completada:{id}
- estaciones == 3:
    Ya casi estoy al cien. ¡Queda una estación! # hablante: companero # evento: estacion-completada:{id}
- estaciones == 2:
    ¡Mitad de la batería! Me siento mucho mejor. # hablante: companero # evento: estacion-completada:{id}
- else:
    ¡Uy, siento un poco más de energía! Sigamos. # hablante: companero # evento: estacion-completada:{id}
}
-> DONE


// ======================================================
//  EL ECO DEL PULSO — "aguántate, no te quejes"
//  Aparece en el centro del bosque tras tres estaciones.
// ======================================================
=== eco_pulso ===
Entre los árboles, la niebla se enreda en las ramas y toma forma.
Descansar es de flojos. Si te sientes mal, aguántate y no se lo digas a nadie. # hablante: Eco
Además, todo el mundo vapea y toma. Si no lo haces, te vas a quedar sin amigos. # hablante: Eco
+ [Tiene razón. Mejor aguanto y sigo como todos.]
    ~ respuesta_eco_pulso = "aguantar"
    Aguantar y callar parece fuerte, pero el cuerpo y la mente pasan factura. # hablante: companero
    Descansar y pedir ayuda no te hace débil: te permite seguir. # hablante: companero
+ [Descansar también es parte de rendir.]
    ~ respuesta_eco_pulso = "descansar"
    ¡Claro! Hasta los atletas tienen días de descanso. Sin descanso no hay energía. # hablante: companero
+ [No todo el mundo lo hace. Y quien me quiere, me respeta igual.]
    ~ respuesta_eco_pulso = "respeto"
    Eso es. "Todo el mundo lo hace" casi nunca es verdad. # hablante: companero
- El Eco repite "aguántate, aguántate"... pero el canto de los pájaros lo tapa hasta que se apaga.
~ eco_pulso_resuelto = true
Este Eco quiere que te descuides. Ahora ya sabes reconocerlo. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO DEL PULSO — sobre la roca del bosque
//  Antes de encenderlo, el joven elige un hábito pequeño (pantalla aparte).
// ======================================================
=== faro_pulso ===
{ faro_pulso_encendido:
    El faro late despacio, como un corazón tranquilo. # hablante: companero
    -> DONE
}
{ estaciones < 4:
    El faro está apagado. En la puerta hay cuatro piedras: una luna, una gota, un celular y una llama. # hablante: companero
    Yaya dijo que primero hay que pasar por las cuatro estaciones. Llevamos {estaciones}. # hablante: companero
    -> DONE
}
{ not eco_pulso_resuelto:
    Algo se mueve en la niebla, entre los árboles... Mejor resolver eso antes de subir. # hablante: companero
    -> DONE
}
Las cuatro piedras de la puerta brillan. Dentro hay una pared llena de semillas, cada una con una palabra escrita.
Este faro se enciende con una promesa pequeña. Elige un hábito que quieras sembrar, solo uno o dos. # hablante: companero # evento: habitos
-> DONE

// Lo llama el juego cuando el jugador termina de elegir su hábito
=== faro_pulso_luz ===
La semilla que elegiste se ilumina. La luz sube por la torre y late sobre el bosque. # evento: encender-faro
~ faro_pulso_encendido = true
¡El bosque está latiendo otra vez! Vamos a contárselo a Yaya, en el embarcadero. # hablante: companero
-> DONE


// ======================================================
//  ACTO V — MERCADO DE LAS MAREAS
//  El dinero entra y sale como la marea. Cuatro puestos (necesidades y deseos,
//  ahorro, apuestas y préstamos, estafas), la simulación de las Cuatro Mareas
//  y, en el faro, una meta de ahorro que va al Diario.
//  Prevención: no se pregunta cuánto dinero tiene el joven ni su familia.
// ======================================================
=== llegada_mareas ===
~ llegada_mareas_vista = true
La barca entra en un puerto lleno de toldos de colores. Huele a frituras, a fruta madura y a sal.
Pregoneros cantan precios, una bocina pone bachata y las olas suben y bajan bajo los tablones del muelle.
¡Cuánta gente! Aquí todo el mundo vende o compra algo. # hablante: companero
Junto a un puesto de pescado, una señora con un collar de perlas y una libreta te llama con la mano. # evento: mision-perla
-> DONE

=== perla ===
{ conoce_a_perla:
    -> perla_reencuentro
}
~ conoce_a_perla = true
¡Llegó gente nueva al mercado! Yo soy Doña Perla. Llevo cuarenta años vendiendo pescado en este muelle. # hablante: Doña Perla
Este es el Mercado de las Mareas. Aquí el dinero hace lo mismo que el mar: entra y sale. # hablante: Doña Perla
Quien no lo cuida se queda varado cuando baja la marea. Y quien aprende a manejarlo navega tranquilo, aunque tenga poquito. # hablante: Doña Perla
Hay cuatro puestos que te conviene visitar: La Vitrina de Kiara, La Alcancía de Don Ramón, la Esquina de Nando y el Cyber de Vale. # hablante: Doña Perla
Cada quien tiene algo que contarte. Y cuando pases por los cuatro, vuelve conmigo: te tengo una prueba. # hablante: Doña Perla # evento: mision-mercado
-> DONE

= perla_reencuentro
{
- faro_mareas_encendido && not insignia_prudencia:
    -> perla_despedida
- faro_mareas_encendido:
    La marea está alta y el mercado brilla. Vuelve cuando quieras revisar tu meta. # hablante: Doña Perla
- simulacion_hecha:
    Ya pasaste las Cuatro Mareas. Ahora sube al faro del espigón: allí se pone una meta de verdad. # hablante: Doña Perla
- puestos >= 4:
    -> perla_simulacion
- puestos > 0:
    Llevas {puestos} de cuatro puestos. Se te ve más despierto el ojo para los negocios. # hablante: Doña Perla
- else:
    Empieza por el puesto que quieras. Los toldos de colores te guían. # hablante: Doña Perla
}
-> DONE

= perla_simulacion
¡Los cuatro puestos! Ahora te toca la prueba de las Cuatro Mareas. # hablante: Doña Perla
Vas a manejar tu propio dinero durante cuatro semanas de juego. Cada semana entra una cantidad, hay gastos que no se pueden saltar... y tentaciones. # hablante: Doña Perla
La meta es ahorrar para algo que quieras. A ver cómo te va. # hablante: Doña Perla # evento: simulacion
-> DONE

= perla_despedida
¡Mira el mar! La marea subió y todo el mercado brilla. # hablante: Doña Perla
Aprendiste a separar lo que necesitas de lo que quieres, a apartar antes de gastar, a decirle que no a la suerte fácil y a desconfiar de lo que parece regalado. # hablante: Doña Perla
~ insignia_prudencia = true
Eso se llama prudencia: pensar antes de gastar y cuidar hoy lo que vas a necesitar mañana. # hablante: Doña Perla # evento: insignia:prudencia
Tu meta de ahorro quedó en tu Diario de Navegación. Revísala cada semana, aunque sea para echarle un pesito. # hablante: Doña Perla # evento: fin-acto-5
-> DONE


// Lo llama el juego al terminar la simulación (con ahorro_simulacion y meta_simulacion_lograda)
=== cierre_simulacion ===
~ simulacion_hecha = true
{ meta_simulacion_lograda:
    ¡Llegaste a la meta con RD${ahorro_simulacion}! Eso no es suerte: es tomar buenas decisiones una semana tras otra. # hablante: Doña Perla
- else:
    Juntaste RD${ahorro_simulacion}. No llegaste a la meta esta vez, y eso también enseña: ahora sabes en qué se te fue el dinero. # hablante: Doña Perla
}
En la vida pasa igual: lo que se ahorra no es lo que sobra, es lo que se aparta primero. # hablante: Doña Perla
Ahora sube al faro del espigón. Allí te vas a poner una meta de ahorro de verdad, la tuya. # hablante: Doña Perla # evento: simulacion-completada
-> DONE



// ======================================================
//  LA VITRINA — necesidades y deseos
// ======================================================
=== kiara ===
{ puesto_vitrina:
    Antes de comprar, pregúntate: ¿lo necesito o lo quiero? Y si lo quiero, ¿puedo esperar? # hablante: Kiara
    -> DONE
}
En un puesto lleno de tenis y gorras brillantes, una muchacha acomoda la vitrina mientras graba un video con el celular.
¡Hola! Soy Kiara. Vendo de todo lo que está de moda... y por eso sé cómo funciona el truco. # hablante: Kiara
Mira este video: un influencer dice que "si no tienes estos tenis, no estás en nada". Cuestan RD$6,500. ¿Qué te dices? # hablante: Kiara
+ [«Tengo que tenerlos ya, como sea.»]
    Ese es justo el truco: hacerte sentir que te falta algo. Mañana sale otro modelo y otra vez te van a hacer sentir igual. # hablante: Kiara
+ [«¿Los necesito o los quiero? Mis tenis todavía sirven.»]
    ~ respuestas_mercado_sabias += 1
    ¡Esa es la pregunta! Querer algo no tiene nada de malo. Pero saber que es un deseo te deja decidir con calma. # hablante: Kiara
+ [«Que me los compren en mi casa, cueste lo que cueste.»]
    En muchas casas el dinero viene contado para la comida, la luz y los pasajes. Pedir está bien; exigir algo que aprieta a tu familia, no tanto. # hablante: Kiara
- Otra. Te sale un anuncio: "¡Oferta solo por hoy! 50 % de descuento. Quedan 3 unidades." # hablante: Kiara
+ [Comprar ya, antes de que se acabe.]
    "Solo por hoy" y "quedan 3" son frases para que compres sin pensar. Casi siempre la oferta vuelve, o aparece otra. # hablante: Kiara
+ [Esperar dos días. Si todavía lo quiero, veo si me alcanza.]
    ~ respuestas_mercado_sabias += 1
    ¡La regla de las 48 horas! La mitad de las veces, al tercer día ya ni te acuerdas de lo que querías. # hablante: Kiara
+ [Comprar dos, porque está barato.]
    Lo barato que no necesitas sale caro. Ahorrar no es comprar en oferta: es no gastar en lo que no hacía falta. # hablante: Kiara
- Kiara apaga el celular y te guiña un ojo.
Las necesidades son lo que te hace falta para vivir, estudiar y estar bien. Los deseos son lo demás. Darse gustos está bien... con un plan. # hablante: Kiara
~ puesto_vitrina = true
~ puestos += 1
-> cierre_puesto("vitrina")


// ======================================================
//  LA ALCANCÍA — ahorro y presupuesto
// ======================================================
=== ramon ===
{ puesto_alcancia:
    Págate a ti primero: aparta el ahorro antes de gastar. # hablante: Don Ramón
    -> DONE
}
Detrás de un mostrador con plátanos, yuca y aguacates, un señor cuenta monedas y las echa en una alcancía con forma de cerdito.
Buenas. Soy Ramón. Con este puesto crié a tres hijos, y te digo una cosa: no es cuánto ganas, es cuánto cuidas. # hablante: Don Ramón
Imagínate que te ganas RD$1,000 ayudando el fin de semana en el colmado de tu tío. ¿Qué haces con ellos? # hablante: Don Ramón
+ [Me lo gasto todo este fin de semana. Para eso trabajé.]
    Disfrutar lo que te ganas está bien. Pero si todo se va, el lunes estás igual que antes... y la meta que tenías sigue lejos. # hablante: Don Ramón
+ [Aparto una parte para ahorrar primero y gasto el resto con calma.]
    ~ respuestas_mercado_sabias += 1
    ¡Eso! Se llama "págate a ti primero". Lo que apartas al principio no se te escapa entre los dedos. # hablante: Don Ramón
+ [Lo guardo todo y no me doy ni un gusto.]
    Ahorrar todo está bien a veces. Pero un plan que no te deja ni un gustito es difícil de cumplir. Mejor uno que puedas sostener. # hablante: Don Ramón
- Ahora, otra. Se te rompe el cargador del celular y lo necesitas para la escuela. # hablante: Don Ramón
+ [Lo pago con lo que tenía guardado para emergencias.]
    ~ respuestas_mercado_sabias += 1
    Para eso es un fondo de emergencias: un ahorrito para lo que no se planea. Luego lo vuelves a llenar poco a poco. # hablante: Don Ramón
+ [Le pido prestado a alguien y ya veré cómo pago.]
    A veces no queda otra. Pero cada préstamo es un gasto de tu futuro. Por eso conviene tener un ahorrito apartado. # hablante: Don Ramón
+ [Me quedo sin cargador hasta que alguien me regale uno.]
    Esperar también es una opción, pero lo que necesitas para estudiar es una necesidad, no un lujo. Un fondo de emergencias te saca de apuros. # hablante: Don Ramón
- Ramón le da una palmadita a su cerdito.
Una regla sencilla: de lo que te entra, una parte para ahorrar, otra para lo necesario y otra para tus gustos. Anótalo y revísalo cada semana. # hablante: Don Ramón
~ puesto_alcancia = true
~ puestos += 1
-> cierre_puesto("alcancia")


// ======================================================
//  LA ESQUINA DE NANDO — apuestas y préstamos
//  Prevención: apostar es ilegal para menores. No se enseña a apostar;
//  se muestra por qué la casa siempre gana y qué hacer si alguien no puede parar.
// ======================================================
=== nando ===
{ puesto_suerte:
    La suerte fácil sale cara. Lo que se gana trabajando y ahorrando, se queda. # hablante: Nando
    -> DONE
}
En una esquina, donde antes había una banca, un muchacho vende jugos naturales en una carretilla pintada.
¿Un jugo de chinola? Soy Nando. Aquí mismo había una banca. Y yo me pasaba el día en ella... y en una app de apuestas en el celular. # hablante: Nando
Llegué a deber más de lo que ganaba en un mes. Ahora vendo jugos y le cuento mi historia a quien quiera oírla. # hablante: Nando
Tu pana te dice: "Hay una app de apuestas de fútbol. Yo metí RD$200 y gané RD$2,000. Dale, prueba con poquito." # hablante: Nando
+ [«Pásame el link. Con poquito no pierdo nada.»]
    Así empecé yo. Esas apps te dejan ganar al principio para que sigas. A la larga, la casa siempre gana. Además, apostar es ilegal antes de los 18. # hablante: Nando
+ [«¿Y cuánto ha perdido que no te cuenta?»]
    ~ respuestas_mercado_sabias += 1
    ¡Ahí está! Todo el mundo cuenta cuando gana. Nadie cuenta las veces que perdió, que son muchísimas más. # hablante: Nando
+ [«No, gracias. Si quiero dinero, prefiero ganarlo de otra forma.»]
    ~ respuestas_mercado_sabias += 1
    Eso. Las apuestas no son una forma de ganar dinero: son una forma de perderlo con emoción. # hablante: Nando
- Otra situación. Te hace falta dinero y un prestamista del barrio te dice: "Te presto RD$1,000 hoy y me devuelves RD$1,500 en dos semanas." # hablante: Nando
+ [Acepto. Ya veré cómo pago.]
    Son RD$500 de intereses en solo dos semanas: la mitad de lo que te prestaron. Si no pagas a tiempo, la deuda crece... y esa gente no siempre cobra con buenas maneras. # hablante: Nando
+ [Le pregunto cuánto pagaría en total y busco otra salida.]
    ~ respuestas_mercado_sabias += 1
    Siempre pregunta cuánto vas a devolver en total. Y antes de un préstamo, habla con tu familia o busca otra salida. # hablante: Nando
+ [Pido prestado a otra persona para pagarle al primero.]
    Así se arma una bola de nieve: una deuda para tapar otra. Así fue como yo terminé debiendo tanto. # hablante: Nando
- Nando te sirve un vaso de jugo.
Si un día sientes que no puedes parar de apostar, o ves a alguien de tu familia así, no es falta de voluntad: es un problema que tiene ayuda. Cuéntaselo a una persona adulta de confianza o a tu orientador. # hablante: Nando
~ puesto_suerte = true
~ puestos += 1
-> cierre_puesto("suerte")


// ======================================================
//  EL CYBER DE VALE — estafas digitales
// ======================================================
=== vale ===
{ puesto_cyber:
    Recuerda: si suena demasiado bueno para ser verdad, casi siempre es mentira. Y los códigos no se comparten con nadie. # hablante: Vale
    -> DONE
}
En un local lleno de celulares abiertos y cables, una muchacha con lentes de aumento arregla una pantalla rota.
¡Ey! Soy Vale. Arreglo celulares... y cada semana me llega alguien llorando porque lo estafaron. Vamos a ver si a ti te pasa. # hablante: Vale
Te llega este mensaje: "¡Felicidades! Ganaste un iPhone. Solo paga RD$500 de envío en este enlace." # hablante: Vale
+ [Pago. Por RD$500 tengo un iPhone.]
    Ese iPhone no existe. Te quitan los RD$500 y, si pusiste los datos de una tarjeta, pueden seguir cobrando. # hablante: Vale
+ [No participé en ningún sorteo, así que no gané nada. Bloqueo y borro.]
    ~ respuestas_mercado_sabias += 1
    ¡Exacto! Si no participaste, no ganaste. Y nadie que te regala algo te pide dinero primero. # hablante: Vale
+ [Se lo reenvío a mis amigos para que también ganen.]
    Con buena intención, pero así la estafa llega a más gente. Mejor avísales que es falso. # hablante: Vale
- Otra. Te llega un SMS con un código de seis números. Al minuto, el número de tu tía te escribe: "Ay, te mandé mi código por error, ¿me lo pasas?" # hablante: Vale
+ [Se lo paso. Es mi tía.]
    ¡Cuidado! Ese código es para entrar a tu WhatsApp. Si lo das, te roban la cuenta y le piden dinero a todos tus contactos haciéndose pasar por ti. # hablante: Vale
+ [No lo comparto. Llamo a mi tía por otra vía para confirmar.]
    ~ respuestas_mercado_sabias += 1
    ¡Muy bien! A lo mejor le robaron la cuenta a tu tía. Los códigos no se comparten con nadie, ni con la familia. # hablante: Vale
+ [Le pregunto qué código es y se lo paso si me explica.]
    Preguntar está bien, pero cualquier explicación puede ser mentira. Un código que te llega a ti es solo tuyo. # hablante: Vale
- Una última. Ves un anuncio: "Gana RD$5,000 a la semana desde tu casa. Solo paga RD$1,000 de inscripción e invita a cinco amigos." # hablante: Vale
+ [Me inscribo. Es dinero fácil.]
    Eso es un esquema de pirámide: solo ganan los primeros, con el dinero de los que entran después. Los demás pierden lo que pagaron. # hablante: Vale
+ [Si para trabajar tengo que pagar e invitar gente, es una trampa.]
    ~ respuestas_mercado_sabias += 1
    ¡Así mismo! Un trabajo de verdad te paga a ti, no te cobra para empezar. # hablante: Vale
- Vale cierra el celular que arreglaba.
Y si un día te estafan, no te dé vergüenza: los estafadores son expertos en engañar. Cuéntaselo rápido a una persona adulta, cambia tus contraseñas y avisa a tus contactos. # hablante: Vale
~ puesto_cyber = true
~ puestos += 1
-> cierre_puesto("cyber")


// Final común de cada puesto
=== cierre_puesto(id) ===
{
- puestos >= 4:
    ¡Los cuatro puestos! Vamos donde Doña Perla, que nos tenía una prueba. # hablante: companero # evento: puesto-completado:{id}
- puestos == 3:
    Tres de cuatro. ¡Ya casi! # hablante: companero # evento: puesto-completado:{id}
- puestos == 2:
    ¡La mitad del mercado! Esto se pone bueno. # hablante: companero # evento: puesto-completado:{id}
- else:
    Primer puesto. ¡Qué bueno que vinimos! # hablante: companero # evento: puesto-completado:{id}
}
-> DONE


// ======================================================
//  EL ECO DE LAS MAREAS — "si no tienes, no vales"
//  Aparece en el muelle tras tres puestos.
// ======================================================
=== eco_mareas ===
Entre las cajas del muelle, la bruma del mar se enreda y toma forma.
Si no tienes lo último, no vales nada. Gasta ahora, que el futuro no existe. # hablante: Eco
Y si no te alcanza, pide prestado o apuesta. Total, todo el mundo lo hace. # hablante: Eco
+ [Tiene razón. Si no lo tengo, la gente me va a mirar menos.]
    ~ respuesta_eco_mareas = "aparentar"
    Querer encajar es normal. Pero la gente que vale la pena no te quiere por lo que llevas puesto. # hablante: companero
    Y aparentar con dinero prestado sale carísimo. # hablante: companero
+ [Lo que yo valgo no se compra en ninguna tienda.]
    ~ respuesta_eco_mareas = "valor"
    ¡Eso! Tu valor no está en tus tenis ni en tu celular. # hablante: companero
+ [Prefiero esperar y tener algo que de verdad quiero.]
    ~ respuesta_eco_mareas = "esperar"
    Esperar no es perder: es elegir. Y lo que consigues ahorrando se disfruta más. # hablante: companero
- El Eco repite "gasta, gasta"... pero una ola rompe contra el muelle y se lo lleva.
~ eco_mareas_resuelto = true
Este Eco quiere que vivas para aparentar. Ahora ya sabes reconocerlo. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO DE LAS MAREAS — al final del espigón
//  Antes de encenderlo, el joven se pone una meta de ahorro (pantalla aparte),
//  que va a su Diario de Navegación.
// ======================================================
=== faro_mareas ===
{ faro_mareas_encendido:
    El faro gira despacio y su luz barre el mar, como si contara las olas. # hablante: companero
    -> DONE
}
{ puestos < 4:
    El faro está apagado. En la puerta hay cuatro monedas grabadas: un tenis, un cerdito, un dado y un candado. # hablante: companero
    Doña Perla dijo que primero hay que pasar por los cuatro puestos. Llevamos {puestos}. # hablante: companero
    -> DONE
}
{ not simulacion_hecha:
    Las cuatro monedas brillan, pero la puerta no abre. Doña Perla tenía una prueba para nosotros. # hablante: companero
    -> DONE
}
{ not eco_mareas_resuelto:
    Algo se mueve en la bruma del muelle... Mejor resolver eso antes de subir. # hablante: companero
    -> DONE
}
La puerta se abre. Dentro, en la pared, hay una alcancía enorme de cristal, vacía.
Este faro se enciende con una meta. ¿Para qué te gustaría ahorrar tú? # hablante: companero # evento: meta-ahorro
-> DONE

// Lo llama el juego cuando el jugador termina su meta de ahorro
=== faro_mareas_luz ===
La primera moneda cae en la alcancía de cristal y suena como una campana. La luz sube por la torre y se derrama sobre el mar. # evento: encender-faro
~ faro_mareas_encendido = true
¡Subió la marea! Vamos a contárselo a Doña Perla, en su puesto de pescado. # hablante: companero
-> DONE


// ======================================================
//  ACTO VI — CUMBRE DEL SENTIDO
//  Una montaña con cuatro miradores: valores, fortalezas, aporte a los demás
//  y superar la adversidad. En cada uno hay una persona y un reto.
//  En la cima, el faro se enciende con el escudo personal del joven.
// ======================================================
=== llegada_cumbre ===
~ llegada_cumbre_vista = true
La barca cruza un lago tranquilo. Delante se levanta una montaña tan alta que la cima se pierde entre las nubes.
Un sendero sube en zigzag. Cada tanto, en una curva, hay un mirador con una bandera de color.
¿Hasta allá arriba? Bueno... paso a paso. # hablante: companero
En el embarcadero, una muchacha con mochila y botas de montaña te saluda con el bastón en alto. # evento: mision-sol
-> DONE

=== sol ===
{ conoce_a_sol:
    -> sol_reencuentro
}
~ conoce_a_sol = true
¡Hola! Soy Sol, guía de montaña. Llevo a la gente hasta la Cumbre del Sentido. # hablante: Sol
Dicen que desde la cima se ve todo tu camino: de dónde vienes, lo que llevas dentro y hacia dónde quieres ir. # hablante: Sol
Pero para llegar hay que parar en los cuatro miradores. En cada uno te espera alguien con un reto. # hablante: Sol
El de los Valores, el de las Fortalezas, el del Aporte y el de la Tormenta. Arriba, en el faro, vas a armar tu propio escudo con lo que encuentres. # hablante: Sol
No es una carrera. Sube a tu ritmo. # hablante: Sol # evento: mision-cumbre
-> DONE

= sol_reencuentro
{
- faro_cumbre_encendido && not insignia_proposito:
    -> sol_despedida
- faro_cumbre_encendido:
    Desde aquí abajo se ve brillar tu escudo en la cima. Vuelve cuando quieras mirar el paisaje. # hablante: Sol
- miradores >= 4:
    ¡Los cuatro miradores! Ya tienes todo lo que necesitas. Sube a la cima: tu escudo te espera. # hablante: Sol
- miradores > 0:
    Llevas {miradores} de cuatro miradores. Toma agua y sigue subiendo. # hablante: Sol
- else:
    El sendero empieza aquí mismo. Sigue las banderas de colores. # hablante: Sol
}
-> DONE

= sol_despedida
¡Lo lograste! Desde aquí se ve tu escudo brillando en la cima. # hablante: Sol
Encontraste lo que te importa, lo que se te da bien, cómo quieres aportar y la fuerza para levantarte cuando te caes. # hablante: Sol
~ insignia_proposito = true
Eso tiene un nombre: propósito. No es una meta que se alcanza una vez; es una brújula que te acompaña. # hablante: Sol # evento: insignia:proposito
Tu escudo quedó en tu Bitácora. Y desde la cima se ve un último puerto, allá en el horizonte... pero esa es otra historia. # hablante: Sol # evento: fin-acto-6
-> DONE


// ======================================================
//  MIRADOR DE LOS VALORES
// ======================================================
=== clara ===
{ mirador_valores:
    Cuando tengas que decidir algo difícil, pregúntate: ¿qué haría alguien que vive según lo que le importa? # hablante: Doña Clara
    -> DONE
}
En el primer mirador, una señora mayor con un sombrero de paja descansa en un banco. Tiene un cuaderno en las rodillas.
Buenos días. Soy Clara. Fui maestra cuarenta años y todavía subo hasta aquí cada mañana. # hablante: Doña Clara
¿Sabes qué aprendí? Que la gente que sabe lo que valora se pierde menos. Puede equivocarse, pero sabe cómo volver. # hablante: Doña Clara
Los valores son como esas banderas del sendero: no son el camino, pero te dicen por dónde ir. # hablante: Doña Clara
Te propongo algo: entre muchos valores, elige los que de verdad son tuyos. # hablante: Doña Clara # evento: mirador:valores
-> DONE

=== cierre_valores ===
~ mirador_valores = true
~ miradores += 1
{ valor_principal != "":
    Así que lo que más te importa es {valor_principal}. Qué bonito. Cuida ese valor: es tuyo. # hablante: Doña Clara
}
A veces vas a sentir que lo que haces no va con lo que valoras. Eso no te hace mala persona: es una señal para ajustar el rumbo. # hablante: Doña Clara
-> cierre_mirador("valores")


// ======================================================
//  MIRADOR DE LAS FORTALEZAS
// ======================================================
=== tito ===
{ mirador_fortalezas:
    Cuando dudes de ti, acuérdate de tus fortalezas. Están ahí aunque no las veas. # hablante: Tito
    -> DONE
}
En el segundo mirador, un muchacho con la ropa llena de pintura termina un mural sobre una roca enorme.
¿Te gusta? Soy Tito. Pinto en estas rocas lo bueno que veo en la gente que sube. # hablante: Tito
Mucha gente sabe decir enseguida lo que le sale mal. Pero cuando le preguntas qué se le da bien... se queda callada. # hablante: Tito
Una fortaleza no es solo un talento, como cantar o jugar pelota. También es ser paciente, tener humor o no rendirte. # hablante: Tito
A ver si las reconoces en otros... y después en ti. # hablante: Tito # evento: mirador:fortalezas
-> DONE

=== cierre_fortalezas ===
~ mirador_fortalezas = true
~ miradores += 1
{ fortaleza_principal != "":
    ¡Voy a pintar eso en la roca: {fortaleza_principal}! # hablante: Tito
}
Las fortalezas crecen cuando las usas. Esta semana, busca una ocasión para usar una de las tuyas a propósito. # hablante: Tito
-> cierre_mirador("fortalezas")


// ======================================================
//  MIRADOR DEL APORTE
// ======================================================
=== mayra ===
{ mirador_aporte:
    Lo pequeño también cuenta. Un árbol, una ayuda, una palabra buena: todo deja huella. # hablante: Mayra
    -> DONE
}
En el tercer mirador, una mujer con chaleco de voluntaria siembra arbolitos en la ladera.
¡Ey! Soy Mayra. Hace años esta ladera se quedó pelada después de un incendio. Ahora sembramos cada sábado. # hablante: Mayra
Te digo una cosa: ayudar a otros no solo le hace bien a quien recibe. A ti también te llena. # hablante: Mayra
Y no hace falta ser millonario ni famoso para dejar huella. Se empieza por lo que tienes cerca. # hablante: Mayra
¿Qué causas te mueven a ti? # hablante: Mayra # evento: mirador:aporte
-> DONE

=== cierre_aporte ===
~ mirador_aporte = true
~ miradores += 1
{ causa_principal != "":
    {causa_principal}... ¡eso necesita gente como tú! # hablante: Mayra
}
Anota tu acción pequeña. Una vez que empiezas, se vuelve costumbre. # hablante: Mayra
-> cierre_mirador("aporte")


// ======================================================
//  MIRADOR DE LA TORMENTA — superar la adversidad
// ======================================================
=== kelvin ===
{ mirador_tormenta:
    Caerse no es el final de la carrera. Es parte de ella. # hablante: Kelvin
    -> DONE
}
En el cuarto mirador sopla un viento fuerte. Un muchacho en una silla de ruedas deportiva da vueltas a la plataforma, entrenando.
¡Epa! Soy Kelvin. Juego baloncesto en silla de ruedas. Aquí arriba entreno cuando hay viento: así me cuesta más. # hablante: Kelvin
En la vida me he caído un montón: de la silla, en exámenes, en partidos que perdimos por un punto. # hablante: Kelvin
Lo que aprendí es que no es lo que te pasa, sino lo que te dices después. Eso decide si te levantas. # hablante: Kelvin
Vamos a practicar con unas tormentas. # hablante: Kelvin # evento: mirador:tormenta
-> DONE

=== cierre_tormenta ===
~ mirador_tormenta = true
~ miradores += 1
{ reencuadres >= 3:
    ¡Tienes cabeza de campeón! Cuando algo sale mal, sabes buscar la próxima jugada. # hablante: Kelvin
- else:
    No pasa nada si te cuesta. Levantarse también se entrena, como cualquier deporte. # hablante: Kelvin
}
Y si una tormenta te parece demasiado grande, no la pases sin ayuda: busca a alguien de tu red de apoyo. # hablante: Kelvin
-> cierre_mirador("tormenta")


// Final común de cada mirador
=== cierre_mirador(id) ===
{
- miradores >= 4:
    ¡Los cuatro miradores! Desde aquí ya se ve la cima. Vamos al faro. # hablante: companero # evento: mirador-completado:{id}
- miradores == 3:
    Tres miradores. ¡Ya casi tocamos las nubes! # hablante: companero # evento: mirador-completado:{id}
- miradores == 2:
    ¡Mitad de la montaña! Mira qué pequeño se ve el lago. # hablante: companero # evento: mirador-completado:{id}
- else:
    Primer mirador. ¡Qué vista! Sigamos subiendo. # hablante: companero # evento: mirador-completado:{id}
}
-> DONE


// ======================================================
//  EL ECO DE LA CUMBRE — "tú no tienes nada especial"
//  Aparece en el sendero tras tres miradores.
// ======================================================
=== eco_cumbre ===
Una nube baja se enreda en el sendero y toma forma.
¿Propósito? Eso es para la gente importante. Tú no tienes nada especial. # hablante: Eco
Y si te caes, mejor no lo vuelvas a intentar. Así no te equivocas más. # hablante: Eco
+ [Tal vez tiene razón. No soy nadie especial.]
    ~ respuesta_eco_cumbre = "rendirse"
    No hace falta ser "especial" para que tu vida tenga sentido. Basta con lo que tú valoras y lo que das. # hablante: companero
    Y ya viste en los miradores: tienes fortalezas, aunque a veces no las veas. # hablante: companero
+ [Si me caigo, me levanto. Así se aprende.]
    ~ respuesta_eco_cumbre = "levantarse"
    ¡Eso! El que nunca se cae es porque nunca intentó nada. # hablante: companero
+ [Mi vida tiene sentido por lo que doy a otros, no por ser famoso.]
    ~ respuesta_eco_cumbre = "aportar"
    Exacto. El sentido no se encuentra en un aplauso; se construye cada día. # hablante: companero
- El Eco repite "nada especial, nada especial"... pero el viento de la montaña lo deshace en hilachas.
~ eco_cumbre_resuelto = true
Este Eco quiere que te achiques. Ahora ya sabes reconocerlo. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO DE LA CUMBRE — en la cima
//  Se enciende con el escudo personal del joven (pantalla aparte).
// ======================================================
=== faro_cumbre ===
{ faro_cumbre_encendido:
    El faro brilla en la cima. Desde aquí se ve todo el camino que recorriste. # hablante: companero
    -> DONE
}
{ miradores < 4:
    El faro está apagado. En la puerta hay cuatro huecos con forma de bandera. # hablante: companero
    Sol dijo que primero hay que pasar por los cuatro miradores. Llevamos {miradores}. # hablante: companero
    -> DONE
}
{ not eco_cumbre_resuelto:
    Una nube rara se mueve en el sendero... Mejor resolver eso antes de entrar. # hablante: companero
    -> DONE
}
Las cuatro banderas ondean en la puerta. Dentro, en la pared, hay un escudo en blanco esperando.
Este faro se enciende con tu escudo: lo que valoras, lo que se te da bien, cómo quieres aportar y una frase que te guíe. # hablante: companero # evento: escudo
-> DONE

// Lo llama el juego cuando el jugador termina su escudo
=== faro_cumbre_luz ===
Tu escudo se ilumina en la pared. La luz sube por la torre y se derrama sobre las nubes. # evento: encender-faro
~ faro_cumbre_encendido = true
¡Mira! Desde aquí se ven todas las islas por las que pasamos. Vamos a contárselo a Sol, abajo en el embarcadero. # hablante: companero
-> DONE


// ======================================================
//  ACTO VII — PUERTO DEL MAÑANA (cierre)
//  Un astillero al amanecer. En cuatro muelles se consiguen las piezas del barco
//  con el que el joven zarpará hacia su futuro: la vela (visión), el casco (metas),
//  el timón (planes B) y la brújula (recursos y oportunidades).
//  En el último faro escribe una carta a su yo futuro. Termina con la ceremonia
//  de los siete faros y su Proyecto de Vida.
// ======================================================
=== llegada_manana ===
~ llegada_manana_vista = true
La barca entra en un puerto bañado por la luz del amanecer. Suenan martillos, sierras y gaviotas.
En el centro, sobre una rampa de madera, hay un barco a medio construir: solo tiene la quilla, como el esqueleto de una ballena.
¿Será para nosotros? # hablante: companero
Una mujer con casco de obra y una llave inglesa al hombro te hace señas desde la rampa. # evento: mision-aurora
-> DONE

=== aurora ===
{ conoce_a_aurora:
    -> aurora_reencuentro
}
~ conoce_a_aurora = true
¡Por fin llegas! Soy Aurora, maestra de este astillero. Llevo toda la vida construyendo barcos. # hablante: Capitana Aurora
Este es el Puerto del Mañana. Aquí nadie recibe un barco hecho: cada quien construye el suyo, pieza por pieza. # hablante: Capitana Aurora
Y ese de la rampa... es el tuyo. # hablante: Capitana Aurora
Te faltan cuatro piezas. En cada muelle hay alguien que te ayudará a hacer una: la vela, el casco, el timón y la brújula. # hablante: Capitana Aurora
Todo lo que aprendiste en tu viaje te va a servir. Ve, que la marea no espera. # hablante: Capitana Aurora # evento: mision-manana
-> DONE

= aurora_reencuentro
{
- faro_manana_encendido && not insignia_vision:
    -> aurora_despedida
- faro_manana_encendido:
    Tu barco está listo. Cuando quieras, revisa tu Proyecto de Vida y tus rutas: el viaje sigue. # hablante: Capitana Aurora
    Y si extrañas alguna isla, tu barca, en el embarcadero, te lleva a cualquiera de ellas. Su gente se alegrará de verte. # hablante: Capitana Aurora
- piezas >= 4:
    ¡El barco está completo! Sube al faro del rompeolas: falta una última cosa antes de zarpar. # hablante: Capitana Aurora
- piezas > 0:
    Llevas {piezas} de cuatro piezas. ¡Ya se ve la forma del barco! # hablante: Capitana Aurora
- else:
    Empieza por el muelle que quieras. Cada pieza es importante. # hablante: Capitana Aurora
}
-> DONE

= aurora_despedida
Mira tu barco: vela, casco, timón y brújula. Lo construiste tú. # hablante: Capitana Aurora
Sabes hacia dónde quieres ir, qué metas te llevan, qué hacer si sopla en contra y a quién acudir. # hablante: Capitana Aurora
~ insignia_vision = true
Eso se llama visión de futuro: ver más allá del horizonte y trazar el rumbo para llegar. # hablante: Capitana Aurora # evento: insignia:vision
Y no olvides que tu barca, en el embarcadero, puede llevarte a cualquier isla cuando quieras. Las islas siguen ahí para ti. # hablante: Capitana Aurora
Antes de que zarpes... mira hacia atrás. Hay alguien que quiere despedirte. # hablante: Capitana Aurora # evento: ceremonia
-> DONE


// ======================================================
//  MUELLE DE LA VISIÓN — la vela
// ======================================================
=== leandro ===
{ pieza_vela:
    Cuando te pierdas, vuelve a mirar por el catalejo: tu visión sigue ahí. # hablante: Leandro
    -> DONE
}
En la punta del muelle, un señor con un catalejo enorme mira el horizonte.
Buenas. Soy Leandro, cartógrafo. Dibujo mapas de lugares a los que todavía nadie ha llegado. # hablante: Leandro
Una vela sin viento no sirve. Y el viento de un barco es su visión: la imagen de a dónde quiere llegar. # hablante: Leandro
Mira por el catalejo. ¿Cómo te imaginas dentro de cinco años? ¿Y dentro de diez? # hablante: Leandro # evento: muelle:vision
-> DONE

=== cierre_vision ===
~ pieza_vela = true
~ piezas += 1
Esa imagen ya es tuya. Con ella cosí tu vela: mira cómo se infla con el viento. # hablante: Leandro
Puede que la imagen cambie con los años, y está bien. Lo importante es tener hacia dónde mirar. # hablante: Leandro
-> cierre_pieza("vision")


// ======================================================
//  MUELLE DE LAS METAS — el casco
// ======================================================
=== isabel ===
{ pieza_casco:
    Un casco firme se hace tabla por tabla. Igual tus metas: paso por paso. # hablante: Doña Isabel
    -> DONE
}
Entre virutas de madera, una señora clava tablas con una precisión asombrosa.
Soy Isabel, carpintera de ribera. Hago cascos de barco desde que tenía tu edad. # hablante: Doña Isabel
El casco es lo que te mantiene a flote. Cada tabla es una meta: una en los estudios, otra en tu trabajo, otra en tus relaciones... # hablante: Doña Isabel
Si solo pones tablas en un lado, el barco se ladea. Vamos a armar el tuyo con metas en distintas áreas de tu vida. # hablante: Doña Isabel # evento: muelle:metas
-> DONE

=== cierre_metas ===
~ pieza_casco = true
~ piezas += 1
¡Mira ese casco! Tabla por tabla, bien firme. # hablante: Doña Isabel
Una meta clara es como una tabla bien clavada: sabes qué es, para cuándo y por qué te importa. # hablante: Doña Isabel
-> cierre_pieza("metas")


// ======================================================
//  MUELLE DE LOS VIENTOS — el timón (planes B)
// ======================================================
=== gabo ===
{ pieza_timon:
    Si cambia el viento, cambias el rumbo. Pero no sueltas el timón. # hablante: Gabo
    -> DONE
}
Un pescador viejo enrolla una cuerda gruesa. Tiene las manos llenas de cicatrices de cuerda.
Soy Gabo. Llevo cincuenta años en el mar y te digo algo: ningún viaje sale como uno lo planea. # hablante: Gabo
El que sabe navegar no es el que nunca encuentra tormentas, sino el que tiene un plan cuando llegan. # hablante: Gabo
A ver qué harías tú si el viento cambia. # hablante: Gabo # evento: muelle:vientos
-> DONE

=== cierre_vientos ===
~ pieza_timon = true
~ piezas += 1
Ese es tu timón. Con él puedes cambiar de rumbo sin perder el destino. # hablante: Gabo
Un plan B no es rendirse con el plan A. Es tener otro camino para llegar al mismo lugar. # hablante: Gabo
-> cierre_pieza("vientos")


// ======================================================
//  MUELLE DE LAS OPORTUNIDADES — la brújula
// ======================================================
=== yeni ===
{ pieza_brujula:
    Pregunta, investiga y toca puertas. Las oportunidades no siempre se anuncian solas. # hablante: Yeni
    -> DONE
}
Al final del muelle, una muchacha con un gafete de orientadora reparte folletos y te saluda.
¡Hola! Soy Yeni, orientadora. Mucha gente cree que las oportunidades son cuestión de suerte. # hablante: Yeni
Pero la mayoría están ahí: cursos técnicos, becas, programas de empleo... solo que hay que saber dónde buscarlas. # hablante: Yeni
Vamos a armar tu brújula: para cada necesidad, ¿a dónde acudirías? # hablante: Yeni # evento: muelle:oportunidades
-> DONE

=== cierre_oportunidades ===
~ pieza_brujula = true
~ piezas += 1
¡Tu brújula ya apunta! Guarda esos lugares: los tienes en tu Bitácora. # hablante: Yeni
Y recuerda: pedir información no compromete a nada. Preguntar es gratis. # hablante: Yeni
-> cierre_pieza("oportunidades")


// Final común de cada muelle: una pieza más en el barco
=== cierre_pieza(id) ===
{
- piezas >= 4:
    ¡El barco está completo! Vamos donde Aurora. # hablante: companero # evento: pieza-completada:{id}
- piezas == 3:
    Tres piezas. ¡Ya casi podemos zarpar! # hablante: companero # evento: pieza-completada:{id}
- piezas == 2:
    ¡Mitad del barco! Ya parece un barco de verdad. # hablante: companero # evento: pieza-completada:{id}
- else:
    ¡La primera pieza! Mira cómo brilla en la rampa. # hablante: companero # evento: pieza-completada:{id}
}
-> DONE


// ======================================================
//  EL ECO DEL MAÑANA — "el futuro no se planea"
//  Aparece en el camino al rompeolas tras tres piezas.
// ======================================================
=== eco_manana ===
La bruma del amanecer se junta en el camino al rompeolas y toma forma.
¿Para qué planear? El futuro es pura suerte. Gente como tú no llega lejos. # hablante: Eco
Mejor quédate en el puerto. Afuera solo hay tormentas. # hablante: Eco
+ [Tiene razón. ¿Para qué intentarlo si no depende de mí?]
    ~ respuesta_eco_manana = "azar"
    No todo depende de ti, es verdad. Pero mucho sí: lo que estudias, cómo te cuidas, a quién pides ayuda. # hablante: companero
    Y eso que sí depende de ti puede cambiar mucho tu rumbo. # hablante: companero
+ [El futuro no se adivina: se construye, pieza por pieza.]
    ~ respuesta_eco_manana = "construir"
    ¡Como este barco! Nadie te lo dio hecho. # hablante: companero
+ [Si hay tormentas, tengo mi red y mis planes B.]
    ~ respuesta_eco_manana = "pedir"
    Eso. Nadie navega solo. # hablante: companero
- El Eco repite "quédate, quédate"... pero el sol sale del todo y la bruma se evapora.
~ eco_manana_resuelto = true
Este fue el último Eco. Lo reconociste en cada isla y ya no te frena. # hablante: companero # evento: ocultar:eco
-> DONE


// ======================================================
//  EL FARO DEL MAÑANA — en el rompeolas
//  Antes de encenderlo, el joven escribe una carta a su yo futuro (pantalla aparte).
// ======================================================
=== faro_manana ===
{ faro_manana_encendido:
    El último faro brilla. Desde aquí se ven los siete, uno tras otro, como un camino de luz. # hablante: companero
    -> DONE
}
{ piezas < 4:
    El faro está apagado. En la puerta hay un dibujo de un barco con cuatro piezas en blanco. # hablante: companero
    Aurora dijo que primero hay que completar el barco. Llevamos {piezas} de cuatro. # hablante: companero
    -> DONE
}
{ not eco_manana_resuelto:
    Algo se movía en la bruma, en el camino al rompeolas... Mejor resolver eso antes de subir. # hablante: companero
    -> DONE
}
La puerta se abre. Dentro, sobre una mesa, hay papel, una pluma y una botella de vidrio.
Este faro se enciende con una carta. Una carta para ti... dentro de un año. # hablante: companero # evento: carta
-> DONE

// Lo llama el juego cuando el jugador termina su carta
=== faro_manana_luz ===
Metes la carta en la botella y la sellas. La luz sube por la torre... y a lo lejos, uno tras otro, responden los otros seis faros. # evento: encender-faro
~ faro_manana_encendido = true
~ carta_escrita = true
¡Los siete faros! Vamos con Aurora, que el barco está listo. # hablante: companero
-> DONE

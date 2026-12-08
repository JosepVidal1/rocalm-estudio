/* ==========================================================
   Rocalm Estudio — clases.js
   Qué hace este archivo:
   1. Lee las clases del archivo datos/clases.json (fetch).
   2. Pinta una tarjeta por clase dentro de #lista-clases.
   3. Filtra las clases por día al pulsar los botones.
   4. Calcula la fecha real de cada clase en la semana actual.
   ========================================================== */

// Lista de clases. Empieza vacía y se rellena al leer el JSON.
// Es "let" porque reserva.js modifica sus plazas.
let clases = [];

// Día que está seleccionado ahora mismo en el filtro
let diaActivo = "todos";

// Para mostrar el día bonito: en el JSON va "miercoles" (sin tilde)
// para comparar sin problemas, y aquí lo traducimos para el usuario.
const NOMBRES_DIAS = {
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes"
};

// Orden de la semana, para ordenar las tarjetas por día y hora
const ORDEN_DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes"];

// Meses abreviados para escribir fechas cortas ("8 dic")
const MESES = ["ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"];


/* ---------- 0. Fechas de la semana ----------
   El JSON solo dice el día ("martes") y la hora ("18:00"), así no
   hay que cambiarlo cada semana. Con el objeto Date calculamos
   la fecha real de cada clase dentro de la semana actual. */

// Devuelve el lunes de la semana que hay que mostrar (a las 00:00).
// El fin de semana ya no quedan clases, así que mostramos la siguiente.
function calcularLunes() {
  const hoy = new Date();
  const lunes = new Date(hoy);
  lunes.setHours(0, 0, 0, 0);

  const diaSemana = hoy.getDay(); // 0 = domingo, 1 = lunes, ..., 6 = sábado
  if (diaSemana === 0) {
    lunes.setDate(hoy.getDate() + 1); // domingo → el lunes es mañana
  } else if (diaSemana === 6) {
    lunes.setDate(hoy.getDate() + 2); // sábado → el lunes es pasado mañana
  } else {
    lunes.setDate(hoy.getDate() - (diaSemana - 1)); // entre semana → retrocedemos
  }
  return lunes;
}

// "let" porque, si ya han pasado todas las clases, saltamos a la semana siguiente
let LUNES = calcularLunes();

// Fecha y hora exactas de una clase. Ej.: "martes" + "18:00" → martes 8, 18:00
function calcularFecha(clase) {
  const fecha = new Date(LUNES);
  fecha.setDate(LUNES.getDate() + ORDEN_DIAS.indexOf(clase.dia));

  const partes = clase.hora.split(":"); // "18:00" → ["18", "00"]
  fecha.setHours(Number(partes[0]), Number(partes[1]), 0, 0);
  return fecha;
}

// "8 dic"
function fechaCorta(fecha) {
  return fecha.getDate() + " " + MESES[fecha.getMonth()];
}

// "martes 8 de diciembre" (lo usa también reserva.js)
function fechaLarga(fecha) {
  return fecha.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).replace(",", "");
}

// true si la fecha es hoy
function esHoy(fecha) {
  return fecha.toDateString() === new Date().toDateString();
}

// Formato que pide el atributo datetime de <time>: "2026-12-08T18:00"
function fechaISO(fecha, hora) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return fecha.getFullYear() + "-" + mes + "-" + dia + "T" + hora;
}


// Referencias a elementos del HTML que usamos varias veces
const lista = document.getElementById("lista-clases");
const resumen = document.getElementById("resumen-clases");
const botonesFiltro = document.querySelectorAll(".filtro");


/* ---------- 1. Cargar el JSON ----------
   fetch() pide el archivo y devuelve una "promesa".
   "async/await" nos deja escribirlo como si fuera paso a paso. */
async function cargarClases() {
  try {
    const respuesta = await fetch("datos/clases.json");

    // Si el archivo no existe (error 404, etc.) lanzamos un error
    if (!respuesta.ok) {
      throw new Error("Error HTTP " + respuesta.status);
    }

    const datos = await respuesta.json(); // convierte el texto JSON en objeto
    clases = datos.clases;

    // A cada clase le añadimos su fecha real de esta semana
    clases.forEach(function (clase) {
      clase.fecha = calcularFecha(clase);
    });

    // Si ya han pasado TODAS (ej.: viernes por la noche), mostramos la semana siguiente
    const ahora = new Date();
    const todasPasadas = clases.every(function (clase) {
      return clase.fecha < ahora;
    });
    if (todasPasadas) {
      LUNES.setDate(LUNES.getDate() + 7);
      clases.forEach(function (clase) {
        clase.fecha = calcularFecha(clase);
      });
    }

    // Ordenamos por fecha: restar dos fechas da los milisegundos entre ellas
    clases.sort(function (a, b) {
      return a.fecha - b.fecha;
    });

    ponerFechasEnFiltros();
    pintarClases();
  } catch (error) {
    // Si algo falla, lo decimos en pantalla en lugar de dejarla en blanco
    console.error("No se pudieron cargar las clases:", error);
    resumen.textContent = "No se ha podido cargar el horario. Inténtalo de nuevo más tarde.";
  }
}


/* ---------- 2. Crear el HTML de una tarjeta ----------
   Recibe un objeto clase y devuelve un texto con su HTML.
   Usamos una "template string" (comillas `) con ${...} para meter datos. */
function crearTarjeta(clase) {
  // Una clase ha pasado si su fecha y hora son anteriores a ahora
  const pasada = clase.fecha < new Date();
  const completa = clase.plazasLibres === 0;
  const ultimas = clase.plazasLibres > 0 && clase.plazasLibres <= 2;

  // Texto y estilo de las plazas según cuántas queden
  let textoPlazas = clase.plazasLibres + " de " + clase.plazasTotales + " plazas libres";
  let clasePlazas = "tarjeta__plazas";
  if (pasada) {
    textoPlazas = "Clase finalizada";
  } else if (completa) {
    textoPlazas = "Clase completa";
    clasePlazas += " tarjeta__plazas--completa";
  } else if (ultimas) {
    // Singular o plural: "¡Última plaza!" / "¡Últimas 2 plazas!"
    textoPlazas = clase.plazasLibres === 1 ? "¡Última plaza!" : "¡Últimas " + clase.plazasLibres + " plazas!";
    clasePlazas += " tarjeta__plazas--ultimas";
  }

  // Porcentaje ocupado, para la barrita de ocupación
  const ocupado = Math.round((1 - clase.plazasLibres / clase.plazasTotales) * 100);

  // Clase CSS de la tarjeta según su estado
  let claseTarjeta = "tarjeta";
  if (pasada) {
    claseTarjeta += " tarjeta--pasada";
  } else if (completa) {
    claseTarjeta += " tarjeta--completa";
  }

  // Texto del botón y si se puede pulsar
  let textoBoton = "Reservar plaza";
  if (pasada) {
    textoBoton = "Finalizada";
  } else if (completa) {
    textoBoton = "Sin plazas";
  }
  const desactivado = pasada || completa;

  return `
    <article class="${claseTarjeta}">
      <p class="tarjeta__cuando">
        <span class="tarjeta__dia">${NOMBRES_DIAS[clase.dia]} ${fechaCorta(clase.fecha)}</span>
        <time class="tarjeta__hora" datetime="${fechaISO(clase.fecha, clase.hora)}">${clase.hora}</time>
        <span class="tarjeta__duracion">${clase.duracion} min</span>
        ${esHoy(clase.fecha) ? '<span class="etiqueta-hoy">Hoy</span>' : ""}
      </p>
      <h3 class="tarjeta__titulo">${clase.nombre}</h3>
      <p class="tarjeta__descripcion">${clase.descripcion}</p>
      <ul class="tarjeta__datos">
        <li>Con ${clase.monitora}</li>
        <li>${clase.nivel}</li>
      </ul>
      <div class="ocupacion" aria-hidden="true">
        <span class="ocupacion__barra" style="width: ${ocupado}%"></span>
      </div>
      <p class="${clasePlazas}">${textoPlazas}</p>
      <button type="button" class="boton boton--ancho boton-reservar"
              data-id="${clase.id}" ${desactivado ? "disabled" : ""}>
        ${textoBoton}
      </button>
    </article>`;
}


/* ---------- 3. Pintar las clases del día activo ----------
   La llamamos al cargar, al filtrar y después de cada reserva. */
function pintarClases() {
  // filter() devuelve solo las clases que cumplen la condición
  const visibles = clases.filter(function (clase) {
    return diaActivo === "todos" || clase.dia === diaActivo;
  });

  if (visibles.length === 0) {
    lista.innerHTML = '<p class="aviso">No hay clases este día. ¡Descansar también es entrenar!</p>';
  } else {
    // map() convierte cada clase en su HTML y join("") lo une todo
    lista.innerHTML = visibles.map(crearTarjeta).join("");
  }

  // Frase de resumen (singular o plural) con las fechas de la semana
  const n = visibles.length;
  const viernes = new Date(LUNES);
  viernes.setDate(LUNES.getDate() + 4);

  let cuando = "· semana del " + fechaCorta(LUNES) + " al " + fechaCorta(viernes);
  if (diaActivo !== "todos") {
    const fechaDia = new Date(LUNES);
    fechaDia.setDate(LUNES.getDate() + ORDEN_DIAS.indexOf(diaActivo));
    cuando = "el " + fechaLarga(fechaDia);
  }
  resumen.textContent = n + (n === 1 ? " clase " : " clases ") + cuando;
}


/* ---------- 4. Fechas en los botones del filtro ----------
   "Martes" pasa a ser "Martes 8". El de hoy se marca con una clase CSS. */
function ponerFechasEnFiltros() {
  botonesFiltro.forEach(function (boton) {
    const dia = boton.dataset.dia;
    if (dia === "todos") return; // "Todos" no lleva fecha

    const fecha = new Date(LUNES);
    fecha.setDate(LUNES.getDate() + ORDEN_DIAS.indexOf(dia));
    boton.textContent = NOMBRES_DIAS[dia] + " " + fecha.getDate();

    if (esHoy(fecha)) {
      boton.classList.add("filtro--hoy");
    }
  });
}


/* ---------- 5. Filtro por día ----------
   Cada botón guarda su día en el atributo data-dia. */
botonesFiltro.forEach(function (boton) {
  boton.addEventListener("click", function () {
    diaActivo = boton.dataset.dia; // lee data-dia

    // Marcamos como pulsado solo el botón activo
    botonesFiltro.forEach(function (b) {
      b.setAttribute("aria-pressed", b === boton ? "true" : "false");
    });

    pintarClases(); // se repinta sin recargar la página
  });
});


// Arrancamos: al cargar la página leemos el JSON
cargarClases();

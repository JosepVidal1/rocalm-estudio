/* ==========================================================
   Rocalm Estudio — reserva.js
   Qué hace este archivo:
   1. Abre la ventana modal al pulsar "Reservar plaza".
   2. Valida el formulario (nombre, teléfono, email y privacidad).
   3. Si todo es correcto, resta 1 plaza y muestra la confirmación.
   Usa "clases" y "pintarClases()" de clases.js (se carga antes).
   ========================================================== */

// Elementos del HTML
const modal = document.getElementById("modal-reserva");
const formulario = document.getElementById("form-reserva");
const infoClase = document.getElementById("info-clase");
const vistaFormulario = document.getElementById("vista-formulario");
const vistaConfirmacion = document.getElementById("vista-confirmacion");
const textoConfirmacion = document.getElementById("texto-confirmacion");

// Guardamos qué clase se está reservando
let claseSeleccionada = null;


/* ---------- 1. Reglas de validación ----------
   Cada función recibe el valor y devuelve:
   - "" (texto vacío) si está bien
   - el mensaje de error si está mal */

function validarNombre(valor) {
  const texto = valor.trim(); // quitamos espacios del principio y del final
  // Letras (también con tilde y ñ), espacios, guiones y apóstrofos
  const patron = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñÀÈÒÏàèòïÇç' -]+$/;

  if (texto === "") return "Escribe tu nombre.";
  if (texto.length < 3) return "El nombre es demasiado corto.";
  if (!patron.test(texto)) return "El nombre solo puede llevar letras.";
  return "";
}

function validarTelefono(valor) {
  // Quitamos espacios para que "600 123 456" también valga
  const numero = valor.replace(/\s/g, "");
  // Teléfono español: 9 cifras que empiezan por 6, 7, 8 o 9
  const patron = /^[6-9]\d{8}$/;

  if (numero === "") return "Escribe tu teléfono.";
  if (!patron.test(numero)) return "Debe tener 9 cifras y empezar por 6, 7, 8 o 9.";
  return "";
}

function validarEmail(valor) {
  const texto = valor.trim();
  // algo + @ + algo + . + al menos 2 letras (ej.: nombre@correo.com)
  const patron = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

  if (texto === "") return "Escribe tu correo.";
  if (!patron.test(texto)) return "Revisa el correo, por ejemplo: nombre@correo.com";
  return "";
}

function validarPrivacidad(marcado) {
  return marcado ? "" : "Necesitamos tu permiso para guardar la reserva.";
}

// Relacionamos cada campo con su función de validación
const reglas = [
  { campo: formulario.nombre, validar: validarNombre },
  { campo: formulario.telefono, validar: validarTelefono },
  { campo: formulario.email, validar: validarEmail },
  { campo: formulario.privacidad, validar: validarPrivacidad }
];


/* ---------- 2. Mostrar u ocultar el error de un campo ---------- */
function comprobarCampo(regla) {
  const campo = regla.campo;
  // Si es una casilla miramos "checked"; si no, el texto escrito
  const valor = campo.type === "checkbox" ? campo.checked : campo.value;
  const mensaje = regla.validar(valor);
  const cajaError = document.getElementById("error-" + campo.id);

  cajaError.textContent = mensaje;
  // aria-invalid avisa al lector de pantalla y lo usamos en el CSS
  campo.setAttribute("aria-invalid", mensaje === "" ? "false" : "true");

  return mensaje === ""; // true si el campo es correcto
}

// Al salir de un campo (blur) lo validamos, y si ya tenía error,
// lo revalidamos mientras escribe para que el error desaparezca al corregir
reglas.forEach(function (regla) {
  regla.campo.addEventListener("blur", function () {
    comprobarCampo(regla);
  });
  regla.campo.addEventListener("input", function () {
    if (regla.campo.getAttribute("aria-invalid") === "true") {
      comprobarCampo(regla);
    }
  });
});


/* ---------- 3. Abrir el modal ----------
   Las tarjetas se crean y se borran al filtrar, así que no ponemos
   el evento en cada botón: lo ponemos una vez en la lista (#lista-clases)
   y miramos qué botón se pulsó. Esto se llama "delegación de eventos". */
document.getElementById("lista-clases").addEventListener("click", function (evento) {
  const boton = evento.target.closest(".boton-reservar");
  if (!boton) return; // el clic no fue en un botón de reservar

  const id = Number(boton.dataset.id);
  claseSeleccionada = clases.find(function (clase) {
    return clase.id === id;
  });

  // fechaLarga() está en clases.js: "martes 8 de diciembre"
  infoClase.textContent = claseSeleccionada.nombre + " · " +
    fechaLarga(claseSeleccionada.fecha) + " a las " + claseSeleccionada.hora +
    " · con " + claseSeleccionada.monitora;

  modal.showModal(); // método nativo de <dialog>
  formulario.nombre.focus();
});


/* ---------- 4. Enviar el formulario ---------- */
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // evita que la página se recargue

  // Validamos TODOS los campos (map) para enseñar todos los errores a la vez
  const resultados = reglas.map(comprobarCampo);
  const todoCorrecto = resultados.every(function (ok) {
    return ok;
  });

  if (!todoCorrecto) {
    // Llevamos el foco al primer campo con error
    formulario.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  // Comprobación extra por si la clase se llenó mientras tanto
  if (claseSeleccionada.plazasLibres <= 0) {
    infoClase.textContent = "Lo sentimos, esta clase se acaba de completar.";
    return;
  }

  // Y por si la clase ya ha empezado mientras rellenaba el formulario
  if (claseSeleccionada.fecha < new Date()) {
    infoClase.textContent = "Lo sentimos, esta clase ya ha empezado.";
    return;
  }

  // Restamos la plaza y repintamos las tarjetas (función de clases.js)
  claseSeleccionada.plazasLibres--;
  pintarClases();

  // Mensaje de confirmación. Usamos textContent (no innerHTML) porque
  // incluye texto escrito por el usuario: así no se puede inyectar HTML.
  const nombre = formulario.nombre.value.trim().split(" ")[0];
  textoConfirmacion.textContent = "Gracias, " + nombre + ". Te esperamos el " +
    fechaLarga(claseSeleccionada.fecha) + " a las " +
    claseSeleccionada.hora + " en " + claseSeleccionada.nombre +
    ". Llega 10 minutos antes para empezar con calma.";

  vistaFormulario.hidden = true;
  vistaConfirmacion.hidden = false;
  modal.setAttribute("aria-labelledby", "titulo-confirmacion");
  document.getElementById("boton-listo").focus();
});


/* ---------- 5. Cerrar el modal ---------- */
document.getElementById("cerrar-modal").addEventListener("click", function () {
  modal.close();
});

document.getElementById("boton-listo").addEventListener("click", function () {
  modal.close();
});

// Clic en el fondo oscuro (fuera de la caja) también cierra
modal.addEventListener("click", function (evento) {
  if (evento.target === modal) {
    modal.close();
  }
});

// El evento "close" salta siempre (botón, Esc o fondo): dejamos todo limpio
modal.addEventListener("close", function () {
  formulario.reset();
  reglas.forEach(function (regla) {
    regla.campo.removeAttribute("aria-invalid");
    document.getElementById("error-" + regla.campo.id).textContent = "";
  });
  vistaFormulario.hidden = false;
  vistaConfirmacion.hidden = true;
  modal.setAttribute("aria-labelledby", "titulo-modal");

  // Devolvemos el foco a la tarjeta de la clase (si se puede reservar aún)
  // o, si se ha llenado, al resumen del horario
  const boton = document.querySelector('.boton-reservar[data-id="' + claseSeleccionada.id + '"]');
  if (boton && !boton.disabled) {
    boton.focus();
  } else {
    document.getElementById("titulo-horario").focus();
  }
});

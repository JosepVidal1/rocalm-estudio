# Rocalm Estudio

Web de un estudio **ficticio** de pilates en Ontinyent, proyecto hermano de la tienda Rocalm.
Proyecto educativo de 1.º DAM, Lenguajes de Marcas, Fita 2 (JavaScript, JSON y validación de formularios).

## Cómo abrirla

`fetch()` no puede leer archivos si abres `index.html` con doble clic (`file://`): el navegador lo bloquea por seguridad. Hay dos formas de abrirla:

1. **VS Code + Live Server:** clic derecho en `index.html` y "Open with Live Server".
2. **GitHub Pages:** súbela a un repositorio y actívalo en *Settings → Pages*.

## Estructura

```
rocalm-estudio/
├── index.html         Página única: portada, horario, estudio, contacto y modal
├── css/estilos.css    Estilos mobile first (cortes a 600 px y 960 px)
├── js/clases.js       Carga el JSON, pinta las tarjetas y filtra por día
├── js/reserva.js      Modal, validación del formulario y resta de plazas
├── datos/clases.json  Las 8 clases de la semana
├── fonts/             Inter en local (licencia SIL OFL)
├── img/               Logotipo (piedra con onda de agua)
└── docs/scrum.md      Historias de usuario, sprint y retrospectiva
```

## Qué incluye (Fita 2)

| Requisito             | Dónde                                                              |
|-----------------------|--------------------------------------------------------------------|
| Datos en JSON         | `datos/clases.json`                                                |
| Cargar JSON con JS    | `cargarClases()` en `clases.js` (`fetch` + `async/await`)          |
| Crear HTML desde JS   | `crearTarjeta()` y `pintarClases()` (`map`, `filter`, `join`)       |
| Filtro sin recargar   | Botones con `data-dia` y `aria-pressed`                            |
| Validar formularios   | `validarNombre/Telefono/Email/Privacidad()` con expresiones regulares |
| Actualizar la pantalla | Se resta 1 plaza y se repintan las tarjetas                       |

## Validación

- HTML, CSS y SVG: 0 errores con el validador Nu (el mismo motor que usa validator.w3.org).
- JSON: bien formado.

## Limitaciones (dichas con sinceridad)

- Las reservas **no se guardan**: si recargas la página, las plazas vuelven a ser las del JSON. Para guardarlas haría falta un servidor o una base de datos (o `localStorage`, solo en tu navegador).
- No se envía ningún correo de confirmación.
- El estudio, las monitoras y el correo de contacto son inventados.

## Uso de IA

Este proyecto se ha hecho con ayuda de IA (Claude), declarada al profesor. El código está comentado línea a línea para poder explicarlo.

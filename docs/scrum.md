# SCRUM — Rocalm Estudio

## Historias de usuario

| ID  | Como…    | quiero…                                   | para…                                  | Prioridad |
|-----|----------|-------------------------------------------|----------------------------------------|-----------|
| HU1 | visitante | ver el horario de clases de la semana     | saber qué clase me encaja              | Alta      |
| HU2 | visitante | filtrar las clases por día                | encontrar mi día sin buscar            | Alta      |
| HU3 | alumna    | ver cuántas plazas quedan                 | reservar antes de que se llene         | Alta      |
| HU4 | alumna    | reservar plaza con un formulario sencillo | apuntarme en menos de un minuto        | Alta      |
| HU5 | alumna    | ver mensajes claros si me equivoco        | corregir los datos sin frustrarme      | Alta      |
| HU6 | alumna    | ver una confirmación de mi reserva        | estar segura de que está hecha         | Media     |
| HU7 | usuario de teclado o lector de pantalla | usar toda la web sin ratón | no quedarme fuera          | Media     |
| HU8 | dueña del estudio | cambiar el horario editando solo un archivo | no tocar el código          | Media     |

## Sprint 1 (2 semanas): datos y horario

- [x] Crear `datos/clases.json` con 8 clases (HU8)
- [x] Cargar el JSON con `fetch` y pintar tarjetas (HU1, HU3)
- [x] Filtro por día con botones (HU2)

## Sprint 2 (2 semanas): reserva y validación

- [x] Modal con `<dialog>` y formulario (HU4)
- [x] Validación con expresiones regulares y mensajes propios (HU5)
- [x] Restar plaza y mensaje de confirmación (HU3, HU6)
- [x] Accesibilidad: foco, `aria-live`, `aria-invalid`, `aria-pressed` (HU7)
- [x] Validación W3C: 0 errores

## Retrospectiva

**Qué fue bien:** reutilizar la identidad de Rocalm (colores, Inter y logo) ahorró mucho tiempo. Separar el JS en dos archivos hace el código más fácil de explicar.

**Qué costó:** entender por qué `fetch` no funciona con doble clic (hace falta un servidor, como Live Server). También la delegación de eventos, porque los botones se crean de nuevo cada vez que se filtra.

**Qué mejorar:** guardar las reservas (con `localStorage` o un servidor) y validar el JSON con un JSON Schema en la Fita 3.

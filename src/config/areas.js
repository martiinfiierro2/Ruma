// Áreas de la app: ruta, nombre en el menú y textos de su pantalla.
// Añadir un área aquí la incluye en el menú y en el enrutado (src/app/App.jsx).
export const areas = [
  {
    id: "tickets",
    path: "/tickets",
    label: "Tickets",
    title: "Tickets",
    lead: "Cada compra con su justificante, su tienda, su fecha y sus artículos.",
    empty: "Todavía no has guardado ningún ticket.",
  },
  {
    id: "devoluciones",
    path: "/devoluciones",
    label: "Devoluciones",
    title: "Devoluciones",
    lead: "Seguimiento de cada artículo devuelto hasta recibir el reembolso.",
    empty: "No hay devoluciones en curso.",
  },
  {
    id: "regalos",
    path: "/regalos",
    label: "Regalos",
    title: "Regalos",
    lead: "Artículos asociados a una persona, con su ticket regalo listo para compartir.",
    empty: "No hay regalos guardados.",
  },
  {
    id: "deseos",
    path: "/deseos",
    label: "Deseos",
    title: "Lista de deseos",
    lead: "Productos que te interesan y avisos cuando cambian de precio o de disponibilidad.",
    empty: "Tu lista de deseos está vacía.",
  },
];

// Bloques de la pantalla inicial, en este orden. `area` enlaza con la pantalla completa.
export const homeBlocks = [
  { id: "vencimientos", title: "Próximos vencimientos", area: "tickets", empty: "Ningún plazo vence pronto." },
  { id: "devoluciones", title: "Devoluciones pendientes", area: "devoluciones", empty: "No tienes devoluciones pendientes." },
  { id: "regalos", title: "Regalos", area: "regalos", empty: "No hay regalos por entregar." },
  { id: "deseos", title: "Novedades en tus deseos", area: "deseos", empty: "Sin cambios en tus productos guardados." },
];

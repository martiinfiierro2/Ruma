// Estados y catálogos del dominio. La interfaz y, más adelante, la API leen de aquí:
// cambiar una etiqueta o el orden se hace en este archivo, no en los componentes.

// Ciclo de una devolución, en orden. Cada paso puede llevar su justificante adjunto.
export const returnStates = [
  { id: "pendiente-entrega", label: "Pendiente de entregar" },
  { id: "entregada", label: "Entregada" },
  { id: "reembolso-pendiente", label: "Reembolso pendiente" },
  { id: "completada", label: "Completada" },
];

// De dónde sale un plazo o una condición. Todo plazo debe tener origen confirmado.
export const deadlineSources = [
  { id: "ticket", label: "Impreso en el ticket" },
  { id: "politica", label: "Política del comercio" },
  { id: "manual", label: "Introducido a mano" },
];

// Cambios que se vigilan en un producto de la lista de deseos.
export const wishAlerts = [
  { id: "rebaja", label: "Baja de precio" },
  { id: "agotado", label: "Fuera de stock" },
  { id: "repuesto", label: "Vuelve a estar disponible" },
];

// Catálogo que muestra cada área como resumen de su funcionamiento (src/pages/Area.jsx).
export const areaCatalogs = {
  tickets: { title: "Origen de los plazos", items: deadlineSources },
  devoluciones: { title: "Estados de una devolución", items: returnStates },
  deseos: { title: "Avisos disponibles", items: wishAlerts },
};

// Avisos por defecto antes de que venza un plazo. El usuario podrá cambiarlos por ticket.
export const reminderDefaults = {
  daysBefore: [7, 2], // Días de antelación de cada aviso; [] desactiva los avisos.
};

// Documentos admitidos al guardar un ticket o un justificante.
export const documentRules = {
  types: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  maxSizeMb: 10, // Tamaño máximo por archivo, en MB.
};

// Catálogos y reglas del dominio. La interfaz lee de aquí: cambiar una etiqueta,
// un orden o un umbral se hace en este archivo, no en los componentes.

// Avisos por defecto antes de que acabe un plazo (fase de notificaciones).
export const reminderDefaults = {
  daysBefore: [7, 2], // Días de antelación de cada aviso; [] desactiva los avisos.
};

// A partir de cuántos días restantes un plazo se marca como «pocos días».
// Usa el primer aviso para que el color y la notificación lleguen a la vez.
export const urgentDays = reminderDefaults.daysBefore[0] ?? 0;

// Documentos admitidos al guardar un ticket.
export const documentRules = {
  types: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  maxSizeMb: 4, // Tamaño máximo por archivo, en MB. Vercel no acepta peticiones de más de 4,5 MB.
};

// Cámara del escáner.
export const cameraSettings = {
  idealWidth: 1920, // Resolución pedida a la cámara; el navegador da la más cercana que tenga.
  idealHeight: 1080,
  photoQuality: 0.92, // Calidad JPEG de la foto: 0–1. Más alto, más nítido y más pesado.
};

// Recuadro del código de barras en Enseñar en caja. Valores en fracciones de la foto (0–1).
export const barcodeCrop = {
  defaultBox: { x: 0.1, y: 0.6, w: 0.8, h: 0.2 }, // Recuadro inicial al marcar: abajo, donde suele ir el código.
  minSize: 0.05, // Ancho y alto mínimos; un arrastre más pequeño se descarta.
  keyStep: 0.01, // Cuánto mueve o redimensiona cada pulsación de flecha.
};

// Tipo de documento: cambia el formulario de alta (un ticket regalo no lleva importes).
export const documentTypes = [
  { id: "ticket", label: "Ticket", amounts: true },
  { id: "regalo", label: "Ticket regalo", amounts: false },
];

// Destino de cada artículo dentro de un ticket.
export const destinations = [
  { id: "propio", label: "Para mí", icon: "user" },
  { id: "regalo", label: "Regalo", icon: "gift" },
  { id: "devolver", label: "Devolver", icon: "ret" },
];

// Tipos de plazo. `soon` es la etiqueta cuando quedan pocos días (tono urgent) y `active`
// la etiqueta mientras sigue vivo, con su tono (`tone`).
export const deadlineTypes = [
  { id: "devolucion", label: "Devolución", soon: "Pocos días para devolver", active: "Para devolver", tone: "soon" },
  { id: "cambio", label: "Cambio", soon: "Pocos días para cambiar", active: "Para cambiar", tone: "soon" },
  { id: "garantia", label: "Garantía", soon: "La garantía acaba pronto", active: "Con garantía", tone: "active" },
];

// De dónde sale un plazo. Todo plazo debe tener origen: la app no supone plazos.
export const deadlineSources = [
  { id: "ticket", label: "Impreso en el ticket" },
  { id: "politica", label: "Política de la tienda" },
  { id: "manual", label: "Introducido a mano" },
];

// Unidades para indicar un plazo como duración desde la fecha de compra.
export const durationUnits = [
  { id: "dias", label: "días" },
  { id: "meses", label: "meses" },
  { id: "anios", label: "años" },
];

// Estados de un ticket que no dependen del tipo de plazo. `tone` elige el color (states.css).
export const ticketStates = {
  ended: { label: "Acabado", tone: "done" },
  none: { label: "Sin plazos", tone: "none" },
};

// Filtros de Resguardos, en este orden.
export const ticketFilters = [
  { id: "todos", label: "Todos" },
  { id: "devolver", label: "Para devolver" },
  { id: "garantia", label: "Con garantía" },
  { id: "regalos", label: "Regalos" },
  { id: "acabados", label: "Acabados" },
];

// Estado de un deseo en su tienda. Lo rellenará la vigilancia de precios (fase 5).
export const wishStates = [
  { id: "rebajado", label: "Rebajado", tone: "active" },
  { id: "agotado", label: "Fuera de stock", tone: "urgent" },
  { id: "disponible", label: "Disponible de nuevo", tone: "done" },
  { id: "sin-vigilancia", label: "Sin vigilancia", tone: "none" },
];

// Pestañas de la pantalla de acceso, en este orden: la primera es la que se ve al abrir.
export const accountModes = [
  { id: "acceso", label: "Entrar" },
  { id: "registro", label: "Crear cuenta" },
];

// Apariencia elegible en Perfil.
export const themeOptions = [
  { id: "sistema", label: "Sistema" },
  { id: "claro", label: "Claro" },
  { id: "oscuro", label: "Oscuro" },
];

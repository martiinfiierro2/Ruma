// Navegación de la app móvil: barra inferior y rutas de cada pantalla.
// Cambiar una ruta aquí la cambia en los enlaces; el enrutado está en src/app/App.jsx.

export const routes = {
  biblioteca: "/",
  resguardos: "/resguardos",
  ticket: id => `/resguardos/${id}`,
  editarTicket: id => `/resguardos/${id}/editar`,
  caja: id => `/resguardos/${id}/caja`,
  deseos: "/deseos",
  nuevoDeseo: "/deseos/nuevo",
  deseo: id => `/deseos/${id}`,
  editarDeseo: id => `/deseos/${id}/editar`,
  escanear: "/escanear",
  revisar: "/escanear/revisar",
  avisos: "/avisos",
  perfil: "/perfil",
};

// Barra inferior, en este orden. `central: true` es el botón elevado del centro.
// `match` son los prefijos de ruta que marcan la pestaña como activa.
export const tabs = [
  { id: "biblioteca", label: "Biblioteca", icon: "library", path: routes.biblioteca, match: ["/", "/resguardos", "/deseos", "/avisos"] },
  { id: "escanear", label: "Escanear", icon: "scan", path: routes.escanear, central: true, match: [] },
  { id: "perfil", label: "Perfil", icon: "user", path: routes.perfil, match: ["/perfil"] },
];

// Pantallas que muestran la barra inferior. En el resto (ticket, cámara, revisar, caja)
// la acción ocupa la pantalla y se sale con la flecha o la X.
export const tabBarPaths = ["/", "/resguardos", "/deseos", "/avisos", "/perfil"];

// Pantallas a sangre: ocupan toda la columna sin márgenes (cámara y caja).
export const isBleedPath = pathname => pathname === routes.escanear || /^\/resguardos\/[^/]+\/caja$/.test(pathname);

// Apartados de Biblioteca (primera pantalla). Al pulsar uno se abre su lista.
export const shelves = [
  { id: "resguardos", title: "Resguardos", text: "Tickets, regalos y garantías", icon: "receipt", path: routes.resguardos, unit: ["ticket", "tickets"] },
  { id: "deseos", title: "Lista de deseos", text: "Lo que quieres y su precio", icon: "heart", path: routes.deseos, unit: ["producto", "productos"] },
];

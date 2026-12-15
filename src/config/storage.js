// Almacén del dispositivo (IndexedDB del navegador). No es el almacenamiento privado con
// cuentas de la fase 3 de PRODUCT.md: los datos se quedan en este navegador y no se sincronizan.

export const storageSettings = {
  database: "ruma", // Nombre de la base en el navegador. Cambiarlo empieza una base vacía.
  version: 1, // Súbelo al añadir un almacén nuevo en `stores`.
  stores: {
    tickets: "tickets", // Tickets con su documento original (Blob) y sus plazos.
    deseos: "deseos", // Productos de la lista de deseos, con su captura opcional.
  },
  themeKey: "ruma-tema", // Clave de localStorage con el tema elegido en Perfil.
};

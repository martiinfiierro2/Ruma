// LÍMITES DE USO · cuántas peticiones se admiten y en cuánto tiempo. Al pasarse, la API responde 429.
// «por» indica a quién se cuenta: ip, correo, usuario (el de la sesión) o todos (el conjunto de visitas).
const MINUTO = 60, HORA = 3600, DIA = 86400; // Segundos.

export const LIMITES = {
  // Frena a quien prueba contraseñas. Varias personas de una casa u oficina comparten IP.
  acceso: [
    { por: "ip", maximo: 20, segundos: 15 * MINUTO },
    { por: "correo", maximo: 50, segundos: HORA }, // Contra ataques a una cuenta desde muchas IP.
  ],
  // Frena la creación de cuentas en masa.
  registro: [
    { por: "ip", maximo: 10, segundos: HORA },
    { por: "todos", maximo: 300, segundos: DIA },
  ],
  // Altas, cambios y borrados de tickets y deseos.
  escritura: [
    { por: "usuario", maximo: 200, segundos: MINUTO },
    { por: "usuario", maximo: 3000, segundos: DIA },
  ],
  // Documentos y capturas: pesan, así que el máximo diario es menor.
  subida: [
    { por: "usuario", maximo: 30, segundos: MINUTO },
    { por: "usuario", maximo: 300, segundos: DIA },
  ],
};

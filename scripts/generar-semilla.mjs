// Genera database/semilla.sql: tickets, artículos, plazos, documentos y deseos de DEMOSTRACIÓN.
//   npm run db:generar-semilla
// Tiendas, productos y precios son genéricos e inventados; las webs usan el dominio reservado .example.
// Las fechas son relativas al día en que se carga (CURRENT_DATE), así siempre hay plazos vivos, urgentes y acabados.
// Siempre sale lo mismo (generador con semilla fija): volver a cargarla no duplica nada.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { cuentas } = JSON.parse(fs.readFileSync(path.join(raiz, "database/cuentas-demo.json"), "utf8"));

// AJUSTES DE LA SEMILLA
const SEMILLA = 20261215; // Cambiarla cambia todos los datos generados.
const DIAS_ATRAS_MAXIMO = 420; // Antigüedad máxima de una compra.
const PROBABILIDAD_REGALO = 0.18; // Parte de tickets que son ticket regalo.
const PROBABILIDAD_PLAZO_FECHA = 0.2; // Parte de plazos indicados con fecha en vez de duración.

// Generador pseudoaleatorio con semilla (mulberry32).
let estado = SEMILLA;
function azar() {
  estado = (estado + 0x6d2b79f5) | 0;
  let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const entre = (min, max) => min + Math.floor(azar() * (max - min + 1));
const elegir = lista => lista[Math.floor(azar() * lista.length)];
const precio = (min, max) => Math.round((min + azar() * (max - min)) * 100) / 100 - (azar() < 0.6 ? 0.01 : 0);
const uuid = () => {
  const hex = Array.from({ length: 32 }, () => Math.floor(azar() * 16).toString(16));
  hex[12] = "4";
  hex[16] = "89ab"[Math.floor(azar() * 4)];
  const h = hex.join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

// Tiendas de ejemplo: productos con precio mínimo y máximo, y los plazos que aplica cada una.
// plazo: [tipo, cantidad, unidad, origen].
const TIENDAS = [
  {
    nombre: "Moda Calle Mayor",
    productos: [["Camiseta básica", 7, 16], ["Pantalón vaquero", 25, 45], ["Sudadera con capucha", 22, 39], ["Bufanda de punto", 9, 18], ["Chaqueta acolchada", 45, 89], ["Vestido de verano", 19, 39]],
    plazos: [["devolucion", 30, "dias", "politica"], ["cambio", 30, "dias", "ticket"]],
  },
  {
    nombre: "Electrónica Norte",
    productos: [["Auriculares inalámbricos", 29, 129], ["Cargador USB-C 30 W", 15, 29], ["Teclado inalámbrico", 25, 59], ["Altavoz portátil", 35, 89], ["Ratón ergonómico", 19, 45], ["Disco SSD externo 1 TB", 69, 119]],
    plazos: [["devolucion", 14, "dias", "politica"], ["garantia", 3, "anios", "ticket"]],
  },
  {
    nombre: "Librería del Puerto",
    productos: [["Novela de misterio", 17, 23], ["Guía de viaje", 19, 26], ["Libro de cocina", 22, 32], ["Cómic recopilatorio", 14, 29], ["Agenda anual", 9, 16]],
    plazos: [["cambio", 15, "dias", "ticket"]],
  },
  {
    nombre: "Deportes Ribera",
    productos: [["Zapatillas de running", 49, 119], ["Esterilla de yoga", 15, 35], ["Botella térmica", 12, 25], ["Mallas deportivas", 19, 39], ["Mochila de montaña", 39, 79]],
    plazos: [["devolucion", 30, "dias", "politica"], ["garantia", 2, "anios", "manual"]],
  },
  {
    nombre: "Hogar y Cocina Sur",
    productos: [["Sartén antiadherente 28 cm", 19, 45], ["Juego de toallas", 15, 35], ["Lámpara de mesa", 25, 59], ["Cafetera de goteo", 29, 79], ["Set de cuchillos", 25, 69]],
    plazos: [["devolucion", 30, "dias", "politica"], ["garantia", 3, "anios", "ticket"]],
  },
  {
    nombre: "Juguetería Plaza",
    productos: [["Puzle de 1000 piezas", 12, 22], ["Juego de mesa familiar", 19, 45], ["Peluche grande", 15, 35], ["Construcciones de 500 piezas", 29, 69]],
    plazos: [["cambio", 30, "dias", "ticket"]],
  },
  {
    nombre: "Supermercado Centro",
    productos: [["Café molido", 3, 6], ["Aceite de oliva 1 L", 7, 11], ["Fruta variada", 3, 9], ["Pan integral", 1, 3], ["Yogures", 2, 4], ["Detergente", 5, 12]],
    plazos: [],
  },
  {
    nombre: "Zapatería Lumen",
    productos: [["Botas de piel", 69, 139], ["Zapatillas urbanas", 39, 79], ["Sandalias", 25, 49]],
    plazos: [["cambio", 30, "dias", "politica"], ["devolucion", 15, "dias", "ticket"]],
  },
  {
    nombre: "Perfumería Alba",
    productos: [["Colonia fresca 100 ml", 25, 59], ["Crema hidratante", 12, 29], ["Set de regalo", 29, 49]],
    plazos: [["cambio", 15, "dias", "politica"]],
  },
  {
    nombre: "Ferretería Barrio",
    productos: [["Taladro sin cable", 59, 129], ["Juego de destornilladores", 12, 29], ["Cinta métrica", 5, 12], ["Caja de herramientas", 19, 45]],
    plazos: [["devolucion", 15, "dias", "politica"], ["garantia", 3, "anios", "ticket"]],
  },
];

// Deseos de ejemplo: producto, precio mínimo y máximo, y web (dominio .example).
const DESEOS = [
  ["Bicicleta urbana plegable", 299, 549, "ciclos-ribera"],
  ["Robot aspirador", 149, 399, "electronica-norte"],
  ["Cámara compacta", 249, 499, "foto-centro"],
  ["Silla de oficina ergonómica", 129, 299, "hogar-y-oficina"],
  ["Abrigo de lana", 89, 179, "moda-calle-mayor"],
  ["Tienda de campaña para dos", 79, 199, "deportes-ribera"],
  ["Monitor de 27 pulgadas", 189, 349, "electronica-norte"],
  ["Batidora de vaso", 49, 129, "hogar-y-cocina"],
  ["Reloj deportivo con GPS", 149, 329, "deportes-ribera"],
  ["Mochila de viaje 40 L", 59, 129, "viajes-ligeros"],
  ["Lámpara de pie", 69, 159, "hogar-y-oficina"],
  ["Altavoz inteligente", 49, 119, "electronica-norte"],
  ["Juego de sartenes", 59, 139, "hogar-y-cocina"],
  ["Zapatillas de trail", 89, 149, "deportes-ribera"],
  ["Libro electrónico", 99, 179, "libreria-del-puerto"],
  ["Cafetera espresso", 129, 349, "hogar-y-cocina"],
  ["Auriculares con cancelación de ruido", 149, 349, "electronica-norte"],
  ["Maleta de cabina", 69, 159, "viajes-ligeros"],
  ["Gafas de sol polarizadas", 49, 129, "moda-calle-mayor"],
  ["Taladro percutor", 79, 169, "ferreteria-barrio"],
];

// PDF mínimo de un ticket, escrito a mano (sin dependencias): texto en Helvetica y un código de barras.
const textoPdf = valor => valor.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
const euros = n => n.toFixed(2).replace(".", ",") + " EUR";

function pdfTicket({ tienda, fechaTexto, lineas, total, regalo }) {
  const ancho = 226; // 80 mm, ancho de un ticket de caja.
  const alto = 190 + lineas.length * 16;
  const ops = [];
  let y = alto - 36;
  const escribir = (texto, x, tamano = 9) => {
    ops.push(`BT /F1 ${tamano} Tf ${x} ${y} Td (${textoPdf(texto)}) Tj ET`);
  };
  escribir(tienda.toUpperCase(), 16, 11);
  y -= 16;
  escribir("DATOS DE DEMOSTRACIÓN · RUMA", 16, 7);
  y -= 14;
  escribir(fechaTexto, 16, 8);
  y -= 22;
  for (const linea of lineas) {
    escribir(linea.nombre.slice(0, 30), 16);
    if (!regalo) escribir(euros(linea.precio), 150);
    y -= 16;
  }
  y -= 6;
  ops.push(`16 ${y + 8} m 210 ${y + 8} l 0.5 w S`);
  if (regalo) escribir("TICKET REGALO - SIN IMPORTES", 16, 8);
  else {
    escribir("TOTAL", 16, 10);
    escribir(euros(total), 150, 10);
  }
  y -= 70;
  // Código de barras decorativo: barras de grosor variable, no codifica nada.
  let x = 24;
  while (x < 200) {
    const grosor = 1 + Math.floor(azar() * 3);
    ops.push(`${x} ${y} ${grosor} 48 re f`);
    x += grosor + 1 + Math.floor(azar() * 3);
  }
  const contenido = Buffer.from(ops.join("\n"), "latin1");
  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ancho} ${alto}] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  ];
  const partes = [Buffer.from("%PDF-1.4\n", "latin1")];
  const desplazamientos = [];
  let largo = partes[0].length;
  const sumar = buffer => {
    partes.push(buffer);
    largo += buffer.length;
  };
  objetos.forEach((objeto, indice) => {
    desplazamientos.push(largo);
    sumar(Buffer.from(`${indice + 1} 0 obj\n${objeto}\nendobj\n`, "latin1"));
  });
  desplazamientos.push(largo);
  sumar(Buffer.concat([Buffer.from(`5 0 obj\n<< /Length ${contenido.length} >>\nstream\n`, "latin1"), contenido, Buffer.from("\nendstream\nendobj\n", "latin1")]));
  const inicioXref = largo;
  const xref = ["xref", "0 6", "0000000000 65535 f "].concat(desplazamientos.map(d => `${String(d).padStart(10, "0")} 00000 n `));
  sumar(Buffer.from(`${xref.join("\n")}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`, "latin1"));
  return Buffer.concat(partes);
}

const sql = valor => (valor === null || valor === undefined ? "NULL" : typeof valor === "number" ? String(valor) : `'${String(valor).replace(/'/g, "''")}'`);
const usuario = email => `(SELECT id FROM usuarios WHERE LOWER(email) = ${sql(email)})`;
const diaHace = dias => `CURRENT_DATE - ${dias}`;
const slug = texto => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const salida = [
  "-- SEMILLA DE DEMOSTRACIÓN · generada por scripts/generar-semilla.mjs; no la edites a mano.",
  "-- Solo para la rama dev de Neon. Todo es inventado: tiendas, productos, precios y webs (.example).",
  "-- Las cuentas (database/cuentas-demo.json) las crea scripts/base-datos.mjs antes de cargar este archivo.",
  "",
];
const recuento = { tickets: 0, articulos: 0, plazos: 0, documentos: 0, deseos: 0 };

for (const cuenta of cuentas) {
  for (let n = 0; n < cuenta.tickets; n++) {
    const tienda = elegir(TIENDAS);
    const regalo = tienda.plazos.length > 0 && azar() < PROBABILIDAD_REGALO;
    const diasAtras = entre(0, DIAS_ATRAS_MAXIMO);
    const id = uuid();
    // Productos distintos dentro de un mismo ticket.
    const surtido = [...tienda.productos].sort(() => azar() - 0.5);
    const lineas = surtido.slice(0, entre(1, Math.min(4, surtido.length))).map(([nombre, min, max]) => {
      return { id: uuid(), nombre, precio: precio(min, max), destino: regalo ? "propio" : elegir(["propio", "propio", "propio", "regalo", "devolver"]) };
    });
    const total = Math.round(lineas.reduce((suma, linea) => suma + linea.precio, 0) * 100) / 100;
    // La fecha real es relativa al día de carga: el PDF no la imprime para no contradecirla.
    const fechaTexto = "Compra de ejemplo";

    salida.push(
      `INSERT INTO tickets (id, usuario_id, tipo, tienda, fecha, total, guardado) VALUES (${sql(id)}, ${usuario(cuenta.email)}, ${sql(regalo ? "regalo" : "ticket")}, ${sql(tienda.nombre)}, ${diaHace(diasAtras)}, ${regalo ? "NULL" : total}, (${diaHace(diasAtras)}) + TIME '18:00' + ${entre(0, 180)} * INTERVAL '1 minute') ON CONFLICT DO NOTHING;`,
    );
    lineas.forEach((linea, posicion) => {
      salida.push(`INSERT INTO articulos (id, ticket_id, posicion, nombre, precio, destino) VALUES (${sql(linea.id)}, ${sql(id)}, ${posicion}, ${sql(linea.nombre)}, ${regalo ? "NULL" : linea.precio}, ${sql(linea.destino)}) ON CONFLICT DO NOTHING;`);
    });
    tienda.plazos.forEach(([tipo, cantidad, unidad, origen], posicion) => {
      const porFecha = azar() < PROBABILIDAD_PLAZO_FECHA;
      const dias = unidad === "dias" ? cantidad : unidad === "meses" ? cantidad * 30 : cantidad * 365;
      salida.push(
        porFecha
          ? `INSERT INTO plazos (id, ticket_id, posicion, tipo, modo, fecha, origen) VALUES (${sql(uuid())}, ${sql(id)}, ${posicion}, ${sql(tipo)}, 'date', ${diaHace(diasAtras)} + ${dias}, ${sql(origen)}) ON CONFLICT DO NOTHING;`
          : `INSERT INTO plazos (id, ticket_id, posicion, tipo, modo, cantidad, unidad, origen) VALUES (${sql(uuid())}, ${sql(id)}, ${posicion}, ${sql(tipo)}, 'duration', ${cantidad}, ${sql(unidad)}, ${sql(origen)}) ON CONFLICT DO NOTHING;`,
      );
      recuento.plazos++;
    });
    const pdf = pdfTicket({ tienda: tienda.nombre, fechaTexto, lineas, total, regalo });
    salida.push(
      `INSERT INTO documentos (ticket_id, nombre, mime, tamano, datos) VALUES (${sql(id)}, ${sql(`${slug(tienda.nombre)}-demo.pdf`)}, 'application/pdf', ${pdf.length}, decode('${pdf.toString("base64")}', 'base64')) ON CONFLICT DO NOTHING;`,
    );
    recuento.tickets++;
    recuento.articulos += lineas.length;
    recuento.documentos++;
  }

  for (let n = 0; n < cuenta.deseos; n++) {
    const [nombre, min, max, web] = DESEOS[(n * 7 + cuenta.email.length) % DESEOS.length];
    const actual = precio(min, max);
    const objetivo = azar() < 0.6 ? Math.round(actual * (0.7 + azar() * 0.35)) : null;
    const url = `https://www.${web}.example/p/${slug(nombre)}-${entre(1000, 9999)}`;
    salida.push(
      `INSERT INTO deseos (id, usuario_id, url, nombre, tienda, precio, precio_objetivo, guardado) VALUES (${sql(uuid())}, ${usuario(cuenta.email)}, ${sql(url)}, ${sql(nombre)}, ${sql(`${web}.example`)}, ${actual}, ${sql(objetivo)}, NOW() - ${entre(1, 200)} * INTERVAL '1 day') ON CONFLICT DO NOTHING;`,
    );
    recuento.deseos++;
  }
}

fs.writeFileSync(path.join(raiz, "database/semilla.sql"), salida.join("\n") + "\n");
console.log("database/semilla.sql:", Object.entries(recuento).map(([clave, total]) => `${total} ${clave}`).join(", "));

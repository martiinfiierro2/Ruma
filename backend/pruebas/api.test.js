// Pruebas de la API contra una base temporal. Se lanzan con `npm run check:api`, que crea la base,
// la migra, carga la semilla, entra con un usuario limitado y la borra al terminar. No toca dev ni producción.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const { default: app } = await import("../app.js");
const { sequelize } = await import("../base/conexion.js");

let servidor;
let base;

before(async () => {
  servidor = app.listen(0, "127.0.0.1");
  await new Promise(resolve => servidor.once("listening", resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(async () => {
  servidor.close();
  await sequelize.close();
});

// Cliente con su propia cookie de sesión, como un navegador.
function cliente() {
  let cookie = "";
  return async (ruta, { metodo = "GET", cuerpo, cabeceras = {} } = {}) => {
    const binario = Buffer.isBuffer(cuerpo);
    const respuesta = await fetch(base + ruta, {
      method: metodo,
      headers: { ...(cookie && { cookie }), ...(cuerpo && !binario && { "content-type": "application/json" }), ...cabeceras },
      body: cuerpo === undefined ? undefined : binario ? cuerpo : JSON.stringify(cuerpo),
    });
    const nueva = respuesta.headers.get("set-cookie");
    if (nueva) cookie = nueva.split(";")[0];
    const tipo = respuesta.headers.get("content-type") || "";
    const datos = tipo.includes("json") ? await respuesta.json() : Buffer.from(await respuesta.arrayBuffer());
    return { estado: respuesta.status, datos, respuesta };
  };
}

const PDF = Buffer.from("%PDF-1.4\n% prueba\n%%EOF\n");
const correo = () => `prueba-${randomUUID().slice(0, 8)}@ruma.test`;
const ticketNuevo = () => ({
  id: randomUUID(),
  type: "ticket",
  store: "Tienda de prueba",
  date: "2026-12-01",
  total: "19,90",
  articles: [{ id: randomUUID(), name: "Camiseta", price: "19,90", destination: "devolver" }],
  deadlines: [{ id: randomUUID(), type: "devolucion", mode: "duration", amount: "30", unit: "dias", date: "", source: "politica" }],
});

describe("cuenta", () => {
  test("registro, quién soy, salir y acceso", async () => {
    const api = cliente();
    const email = correo();
    const alta = await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "Prueba", email, password: "una-clave-larga" } });
    assert.equal(alta.estado, 201);
    assert.match(alta.respuesta.headers.get("set-cookie"), /HttpOnly/i);
    assert.equal((await api("/cuenta")).datos.user.email, email);
    await api("/cuenta/salir", { metodo: "POST" });
    assert.equal((await api("/cuenta")).estado, 401);
    assert.equal((await api("/cuenta/acceso", { metodo: "POST", cuerpo: { email, password: "otra-clave-mala" } })).estado, 401);
    assert.equal((await api("/cuenta/acceso", { metodo: "POST", cuerpo: { email: email.toUpperCase(), password: "una-clave-larga" } })).estado, 200);
  });

  test("no repite correo ni acepta contraseñas cortas", async () => {
    const api = cliente();
    const email = correo();
    await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "A", email, password: "una-clave-larga" } });
    assert.equal((await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "B", email, password: "una-clave-larga" } })).estado, 400);
    assert.equal((await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "C", email: correo(), password: "corta" } })).estado, 400);
  });

  test("rechaza escrituras desde otra web", async () => {
    const api = cliente();
    const respuesta = await api("/cuenta/acceso", { metodo: "POST", cuerpo: { email: correo(), password: "x" }, cabeceras: { origin: "https://otra-web.example" } });
    assert.equal(respuesta.estado, 403);
  });

  test("la cuenta demo ve sus datos de ejemplo", async () => {
    const api = cliente();
    const acceso = await api("/cuenta/acceso", { metodo: "POST", cuerpo: { email: "lucia@ruma.test", password: process.env.RUMA_CLAVE_DEMO } });
    assert.equal(acceso.estado, 200);
    assert.equal(acceso.datos.user.demo, true);
    const { datos } = await api("/tickets");
    assert.equal(datos.tickets.length, 42);
    assert.ok(datos.tickets.every(ticket => ticket.document?.kind === "pdf"));
    const documento = await api(datos.tickets[0].document.url.replace("/api", ""));
    assert.equal(documento.respuesta.headers.get("content-type"), "application/pdf");
    assert.equal((await api("/deseos")).datos.wishes.length, 18);
  });
});

describe("tickets", () => {
  test("alta, documento, cambio y borrado", async () => {
    const api = cliente();
    await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "T", email: correo(), password: "una-clave-larga" } });
    const nuevo = ticketNuevo();
    const alta = await api("/tickets", { metodo: "POST", cuerpo: nuevo });
    assert.equal(alta.estado, 201);
    assert.equal(alta.datos.ticket.total, "19.9");
    assert.equal(alta.datos.ticket.deadlines[0].source, "politica");

    const falso = await api(`/tickets/${nuevo.id}/documento`, { metodo: "PUT", cuerpo: Buffer.from("<script>"), cabeceras: { "content-type": "application/pdf" } });
    assert.equal(falso.estado, 400, "un archivo que no es PDF no pasa por PDF");
    const subido = await api(`/tickets/${nuevo.id}/documento`, { metodo: "PUT", cuerpo: PDF, cabeceras: { "content-type": "application/pdf", "x-nombre-archivo": encodeURIComponent("ticket día.pdf") } });
    assert.equal(subido.estado, 200);
    assert.equal(subido.datos.ticket.document.name, "ticket día.pdf");
    const bajado = await api(`/tickets/${nuevo.id}/documento`);
    assert.deepEqual(bajado.datos, PDF);
    assert.equal(bajado.respuesta.headers.get("x-content-type-options"), "nosniff");

    const cambio = await api(`/tickets/${nuevo.id}`, { metodo: "PUT", cuerpo: { ...nuevo, type: "regalo", barcode: { x: 0.1, y: 0.6, w: 0.8, h: 0.2 } } });
    assert.equal(cambio.datos.ticket.total, "", "un ticket regalo no guarda importes");
    assert.equal(cambio.datos.ticket.articles[0].price, "");
    assert.deepEqual(cambio.datos.ticket.barcode, { x: 0.1, y: 0.6, w: 0.8, h: 0.2 });

    assert.equal((await api(`/tickets/${nuevo.id}`, { metodo: "DELETE" })).estado, 200);
    assert.equal((await api(`/tickets/${nuevo.id}/documento`)).estado, 404);
  });

  test("un plazo sin origen no se guarda", async () => {
    const api = cliente();
    await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "P", email: correo(), password: "una-clave-larga" } });
    const nuevo = ticketNuevo();
    nuevo.deadlines[0].source = "";
    assert.equal((await api("/tickets", { metodo: "POST", cuerpo: nuevo })).estado, 400);
  });

  test("otra cuenta no ve ni toca el ticket", async () => {
    const duena = cliente();
    const otra = cliente();
    await duena("/cuenta/registro", { metodo: "POST", cuerpo: { name: "D", email: correo(), password: "una-clave-larga" } });
    await otra("/cuenta/registro", { metodo: "POST", cuerpo: { name: "O", email: correo(), password: "una-clave-larga" } });
    const nuevo = ticketNuevo();
    await duena("/tickets", { metodo: "POST", cuerpo: nuevo });
    await duena(`/tickets/${nuevo.id}/documento`, { metodo: "PUT", cuerpo: PDF, cabeceras: { "content-type": "application/pdf" } });
    assert.equal((await otra("/tickets")).datos.tickets.length, 0);
    assert.equal((await otra(`/tickets/${nuevo.id}/documento`)).estado, 404);
    assert.equal((await otra(`/tickets/${nuevo.id}`, { metodo: "PUT", cuerpo: nuevo })).estado, 404);
    assert.equal((await otra(`/tickets/${nuevo.id}`, { metodo: "DELETE" })).estado, 404);
    assert.equal((await otra("/tickets", { metodo: "POST", cuerpo: nuevo })).estado, 409, "no puede reutilizar su id");
    assert.equal((await duena("/tickets")).datos.tickets.length, 1);
  });

  test("sin sesión no hay datos", async () => {
    const api = cliente();
    assert.equal((await api("/tickets")).estado, 401);
    assert.equal((await api("/deseos")).estado, 401);
  });
});

describe("deseos", () => {
  test("alta, captura, cambio y enlaces peligrosos", async () => {
    const api = cliente();
    await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "W", email: correo(), password: "una-clave-larga" } });
    const id = randomUUID();
    const malo = await api("/deseos", { metodo: "POST", cuerpo: { id, url: "javascript:alert(1)", name: "X", store: "", price: "", targetPrice: "" } });
    assert.equal(malo.estado, 400);
    const alta = await api("/deseos", { metodo: "POST", cuerpo: { id, url: "https://www.tienda.example/p/1", name: "Lámpara", store: "", price: "59,90", targetPrice: "45" } });
    assert.equal(alta.estado, 201);
    assert.equal(alta.datos.wish.store, "tienda.example");

    const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
    const pdfComoCaptura = await api(`/deseos/${id}/captura`, { metodo: "PUT", cuerpo: PDF, cabeceras: { "content-type": "application/pdf" } });
    assert.equal(pdfComoCaptura.estado, 400, "una captura solo puede ser imagen");
    const captura = await api(`/deseos/${id}/captura`, { metodo: "PUT", cuerpo: png, cabeceras: { "content-type": "image/png" } });
    assert.equal(captura.datos.wish.capture.mime, "image/png");
    assert.equal((await api(`/deseos/${id}/captura`, { metodo: "DELETE" })).datos.wish.capture, null);

    const cambio = await api(`/deseos/${id}`, { metodo: "PUT", cuerpo: { url: "https://www.tienda.example/p/1", name: "Lámpara de pie", store: "Tienda", price: "49", targetPrice: "" } });
    assert.equal(cambio.datos.wish.name, "Lámpara de pie");
    assert.equal(cambio.datos.wish.targetPrice, "");
  });
});

describe("borrar cuenta", () => {
  test("pide la contraseña y se lleva sus datos", async () => {
    const api = cliente();
    const email = correo();
    await api("/cuenta/registro", { metodo: "POST", cuerpo: { name: "B", email, password: "una-clave-larga" } });
    await api("/tickets", { metodo: "POST", cuerpo: ticketNuevo() });
    assert.equal((await api("/cuenta", { metodo: "DELETE", cuerpo: { password: "no-es-esta" } })).estado, 401);
    assert.equal((await api("/cuenta", { metodo: "DELETE", cuerpo: { password: "una-clave-larga" } })).estado, 200);
    const [{ total }] = await sequelize.query("SELECT COUNT(*)::int AS total FROM usuarios WHERE email = :email", { replacements: { email }, type: "SELECT" });
    assert.equal(total, 0);
  });
});

describe("usuario de la base", () => {
  test("la API no puede cambiar la estructura", async () => {
    await assert.rejects(sequelize.query("DROP TABLE tickets"), /permission denied|must be owner/);
    await assert.rejects(sequelize.query("UPDATE usuarios SET demo = TRUE"), /permission denied/);
  });
});

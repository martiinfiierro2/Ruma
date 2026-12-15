// Cabeceras y comprobaciones comunes de la API.

// Una respuesta de la API nunca es una página: no se interpreta, no se incrusta y no se guarda en cachés compartidas.
export function cabeceras(req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store",
  });
  next();
}

// «null» u otro valor que no es una URL cuenta como otro origen.
const hostDe = origen => URL.canParse(origen) ? new URL(origen).host : "";

// Segunda barrera contra CSRF además de SameSite: una escritura con Origin de otra web se rechaza.
export function mismoOrigen(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origen = req.get("origin");
  if (origen && hostDe(origen) !== req.get("host")) {
    return res.status(403).json({ ok: false, msg: "Origen no permitido." });
  }
  return next();
}

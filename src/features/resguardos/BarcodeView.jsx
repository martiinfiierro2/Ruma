import { useState } from "react";

// Zona del código de barras ampliada a todo el ancho. Es la misma foto, sin recomprimir:
// se escala y se desplaza con CSS para que el lector de la caja lea los píxeles originales.
export default function BarcodeView({ src, box, alt }) {
  const [size, setSize] = useState(null);
  const percent = value => `${value * 100}%`;

  return (
    <div
      className={`barcode-view${size ? " is-ready" : ""}`}
      style={size ? { aspectRatio: `${box.w * size.width} / ${box.h * size.height}` } : undefined}
    >
      <img
        src={src}
        alt={alt}
        style={{ width: percent(1 / box.w), left: percent(-box.x / box.w), top: percent(-box.y / box.h) }}
        onLoad={event => setSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
      />
    </div>
  );
}

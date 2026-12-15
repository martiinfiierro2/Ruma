// Recuadro del código de barras sobre la foto, en fracciones de la imagen (0–1): { x, y, w, h }.
// Solo se guarda el recuadro: la foto original no se modifica.
import { barcodeCrop } from "../../config/states";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

// Recuadro entre dos puntos arrastrados, en cualquier dirección.
export function boxBetween(a, b) {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

export const isUsable = box => box.w >= barcodeCrop.minSize && box.h >= barcodeCrop.minSize;

// Flechas: mueven. Mayús + flechas: cambian ancho y alto. Siempre dentro de la foto.
export function moveWithKey(box, key, resize) {
  const step = barcodeCrop.keyStep;
  const dx = { ArrowLeft: -step, ArrowRight: step }[key] ?? 0;
  const dy = { ArrowUp: -step, ArrowDown: step }[key] ?? 0;
  if (!dx && !dy) return null;
  if (resize) {
    const w = clamp(box.w + dx, barcodeCrop.minSize, 1 - box.x);
    const h = clamp(box.h + dy, barcodeCrop.minSize, 1 - box.y);
    return { ...box, w, h };
  }
  return { ...box, x: clamp(box.x + dx, 0, 1 - box.w), y: clamp(box.y + dy, 0, 1 - box.h) };
}

// Punto del puntero dentro de un elemento, en fracciones.
export function pointIn(element, event) {
  const rect = element.getBoundingClientRect();
  return { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
}

import { useRef, useState } from "react";
import { boxBetween, isUsable, moveWithKey, pointIn } from "./barcodeBox";
import { barcodeCrop } from "../../config/states";
import { texts } from "../../config/texts";

const t = texts.caja;

// Marcar el código de barras: se arrastra sobre la foto o se ajusta el recuadro con el teclado.
export default function BarcodeCrop({ src, initial, onSave, onCancel }) {
  const [box, setBox] = useState(initial ?? barcodeCrop.defaultBox);
  const areaRef = useRef(null);
  // Arrastre en curso: punto de inicio y recuadro anterior, por si el nuevo queda demasiado pequeño.
  const drag = useRef(null);

  const onPointerDown = event => {
    // Un segundo dedo no reinicia el arrastre.
    if (drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const start = pointIn(areaRef.current, event);
    drag.current = { start, previous: box, pointer: event.pointerId };
    setBox({ ...start, w: 0, h: 0 });
  };

  const onPointerMove = event => {
    if (drag.current?.pointer !== event.pointerId) return;
    setBox(boxBetween(drag.current.start, pointIn(areaRef.current, event)));
  };

  const onPointerEnd = event => {
    if (drag.current?.pointer !== event.pointerId) return;
    const { previous } = drag.current;
    drag.current = null;
    setBox(current => (isUsable(current) ? current : previous));
  };

  const onKeyDown = event => {
    const next = moveWithKey(box, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    setBox(next);
  };

  const percent = value => `${value * 100}%`;

  return (
    <div className="barcode-crop">
      <p className="caja-note">{t.cropHint}</p>
      <div
        ref={areaRef}
        className="barcode-crop-area"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <img src={src} alt="" draggable={false} />
        <div
          className="barcode-crop-box"
          style={{ left: percent(box.x), top: percent(box.y), width: percent(box.w), height: percent(box.h) }}
          tabIndex={0}
          role="group"
          aria-label={t.cropBox}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="caja-actions">
        <button type="button" className="button" onClick={onCancel}>{t.cancel}</button>
        <button type="button" className="button is-primary" disabled={!isUsable(box)} onClick={() => onSave(box)}>{t.saveCrop}</button>
      </div>
    </div>
  );
}

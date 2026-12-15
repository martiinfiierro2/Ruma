import { useEffect, useRef, useState } from "react";
import Icon from "../../components/Icon";
import { captureTypes, safeUrl, storeFromUrl, validateCapture } from "./wishValues";
import { texts } from "../../config/texts";

const t = texts.formularioDeseo;

// Alta y edición de un deseo. La tienda se propone a partir del enlace hasta que la escribes tú.
// Comparte la maquetación de ticket-form.css (secciones, ayudas, errores y barra de acciones).
export default function DeseoForm({ initial, submitLabel, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const [storeTouched, setStoreTouched] = useState(Boolean(initial.store));
  const fileRef = useRef(null);
  // Captura nueva elegida aquí: si no se guarda, se libera su URL al salir.
  const pending = useRef(null);

  useEffect(() => () => {
    if (pending.current) URL.revokeObjectURL(pending.current);
  }, []);

  const set = (key, value) => setValues(current => ({ ...current, [key]: value }));

  const setUrl = value => {
    setValues(current => ({ ...current, url: value, store: storeTouched ? current.store : storeFromUrl(value) }));
  };

  const pickCapture = event => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateCapture(file);
    if (problem) return setError(problem);
    setError("");
    if (pending.current) URL.revokeObjectURL(pending.current);
    const url = URL.createObjectURL(file);
    pending.current = url;
    set("capture", { file, url, name: file.name, mime: file.type });
  };

  const removeCapture = () => {
    if (pending.current) URL.revokeObjectURL(pending.current);
    pending.current = null;
    set("capture", null);
  };

  const submit = event => {
    event.preventDefault();
    if (!values.url.trim() || !values.name.trim()) return setError(t.required);
    const url = safeUrl(values.url);
    if (!url) return setError(t.badUrl);
    setError("");
    // La captura pasa al deseo guardado: ya no se libera al salir del formulario.
    pending.current = null;
    onSubmit({
      ...values,
      url,
      name: values.name.trim(),
      store: values.store.trim() || storeFromUrl(url),
    });
  };

  return (
    <form className="ticket-form" onSubmit={submit} noValidate>
      <section className="card form-section">
        <label className="field">
          <span className="field-label">{t.url}</span>
          <input type="url" inputMode="url" value={values.url} onChange={event => setUrl(event.target.value)} autoComplete="off" required />
        </label>
        <p className="form-hint">{t.urlHint}</p>
        <label className="field">
          <span className="field-label">{t.name}</span>
          <input value={values.name} onChange={event => set("name", event.target.value)} autoComplete="off" required />
        </label>
        <label className="field">
          <span className="field-label">{t.store}</span>
          <input
            value={values.store}
            onChange={event => {
              setStoreTouched(true);
              set("store", event.target.value);
            }}
            autoComplete="off"
          />
        </label>
        <div className="field-row">
          <label className="field">
            <span className="field-label">{t.price}</span>
            <input inputMode="decimal" className="mono" value={values.price} onChange={event => set("price", event.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">{t.targetPrice}</span>
            <input inputMode="decimal" className="mono" value={values.targetPrice} onChange={event => set("targetPrice", event.target.value)} />
          </label>
        </div>
      </section>

      <section className="card form-section" aria-labelledby="form-captura">
        <h2 id="form-captura" className="section-title">{t.capture}</h2>
        {values.capture && (
          <div className="wish-form-capture">
            <img src={values.capture.url} alt="" />
            <button type="button" className="icon-button" aria-label={t.removeCapture} onClick={removeCapture}>
              <Icon name="x" />
            </button>
          </div>
        )}
        <button type="button" className="add-button" onClick={() => fileRef.current?.click()}>
          <Icon name="image" size={18} stroke={2} />
          {values.capture ? t.changeCapture : t.addCapture}
        </button>
        <input ref={fileRef} type="file" accept={captureTypes} hidden onChange={pickCapture} />
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="action-bar">
        <button type="submit" className="button is-primary">{submitLabel}</button>
      </div>
    </form>
  );
}

import { useState } from "react";
import Segmented from "../../components/Segmented";
import Icon from "../../components/Icon";
import { deadlineComplete, emptyArticle, emptyDeadline } from "./ticketValues";
import { deadlineSources, deadlineTypes, destinations, documentTypes, durationUnits } from "../../config/states";
import { texts } from "../../config/texts";

const t = texts.formulario;

// Formulario de alta y edición. El tipo de documento cambia los campos: un ticket regalo no pide importes.
export default function TicketForm({ initial, submitLabel, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const amounts = documentTypes.find(item => item.id === values.type)?.amounts;

  const set = (key, value) => setValues(current => ({ ...current, [key]: value }));
  const setItem = (list, id, key, value) =>
    setValues(current => ({ ...current, [list]: current[list].map(item => (item.id === id ? { ...item, [key]: value } : item)) }));
  const addItem = (list, item) => setValues(current => ({ ...current, [list]: [...current[list], item] }));
  const removeItem = (list, id) => setValues(current => ({ ...current, [list]: current[list].filter(item => item.id !== id) }));

  const submit = event => {
    event.preventDefault();
    if (!values.store.trim() || !values.date) return setError(t.required);
    if (!values.deadlines.every(deadlineComplete)) return setError(t.deadlineIncomplete);
    setError("");
    onSubmit({
      ...values,
      store: values.store.trim(),
      total: amounts ? values.total : "",
      articles: values.articles
        .filter(article => article.name.trim())
        .map(article => ({ ...article, name: article.name.trim(), price: amounts ? article.price : "" })),
    });
  };

  return (
    <form className="ticket-form" onSubmit={submit} noValidate>
      <section className="card form-section">
        <Segmented label={t.type} options={documentTypes} value={values.type} onChange={value => set("type", value)} />
        {!amounts && <p className="form-hint">{t.giftHint}</p>}
        <label className="field">
          <span className="field-label">{t.store}</span>
          <input value={values.store} onChange={event => set("store", event.target.value)} autoComplete="off" required />
        </label>
        <div className="field-row">
          <label className="field">
            <span className="field-label">{t.date}</span>
            <input type="date" value={values.date} onChange={event => set("date", event.target.value)} required />
          </label>
          {amounts && (
            <label className="field">
              <span className="field-label">{t.total}</span>
              <input inputMode="decimal" className="mono" value={values.total} onChange={event => set("total", event.target.value)} />
            </label>
          )}
        </div>
      </section>

      <section className="card form-section" aria-labelledby="form-articulos">
        <h2 id="form-articulos" className="section-title">{t.articles}</h2>
        {values.articles.map((article, index) => (
          <fieldset key={article.id} className="form-item">
            <legend className="visually-hidden">{t.article} {index + 1}</legend>
            <div className="field-row">
              <label className="field is-wide">
                <span className="field-label">{t.article}</span>
                <input value={article.name} onChange={event => setItem("articles", article.id, "name", event.target.value)} />
              </label>
              {amounts && (
                <label className="field">
                  <span className="field-label">{t.price}</span>
                  <input inputMode="decimal" className="mono" value={article.price} onChange={event => setItem("articles", article.id, "price", event.target.value)} />
                </label>
              )}
            </div>
            <div className="field-row is-end">
              <label className="field is-wide">
                <span className="field-label">{t.destination}</span>
                <select value={article.destination} onChange={event => setItem("articles", article.id, "destination", event.target.value)}>
                  {destinations.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              </label>
              <button type="button" className="icon-button" aria-label={`${t.removeArticle} ${index + 1}`} onClick={() => removeItem("articles", article.id)}>
                <Icon name="trash" size={20} />
              </button>
            </div>
          </fieldset>
        ))}
        <button type="button" className="add-button" onClick={() => addItem("articles", emptyArticle())}>
          <Icon name="plus" size={18} stroke={2} />
          {t.addArticle}
        </button>
      </section>

      <section className="card form-section" aria-labelledby="form-plazos">
        <h2 id="form-plazos" className="section-title">{t.deadlines}</h2>
        {values.deadlines.map((deadline, index) => (
          <fieldset key={deadline.id} className="form-item">
            <legend className="visually-hidden">{t.deadline} {index + 1}</legend>
            <div className="field-row is-end">
              <label className="field is-wide">
                <span className="field-label">{t.deadlineType}</span>
                <select value={deadline.type} onChange={event => setItem("deadlines", deadline.id, "type", event.target.value)}>
                  {deadlineTypes.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              </label>
              <button type="button" className="icon-button" aria-label={`${t.removeDeadline} ${index + 1}`} onClick={() => removeItem("deadlines", deadline.id)}>
                <Icon name="trash" size={20} />
              </button>
            </div>
            <Segmented
              label={t.deadlineMode}
              options={[{ id: "duration", label: t.modeDuration }, { id: "date", label: t.modeDate }]}
              value={deadline.mode}
              onChange={value => setItem("deadlines", deadline.id, "mode", value)}
            />
            {deadline.mode === "duration" ? (
              <div className="field-row">
                <label className="field">
                  <span className="field-label">{t.amount}</span>
                  <input type="number" min="1" inputMode="numeric" className="mono" value={deadline.amount} onChange={event => setItem("deadlines", deadline.id, "amount", event.target.value)} />
                </label>
                <label className="field">
                  <span className="field-label">{t.unit}</span>
                  <select value={deadline.unit} onChange={event => setItem("deadlines", deadline.id, "unit", event.target.value)}>
                    {durationUnits.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </select>
                </label>
              </div>
            ) : (
              <label className="field">
                <span className="field-label">{t.endDate}</span>
                <input type="date" value={deadline.date} onChange={event => setItem("deadlines", deadline.id, "date", event.target.value)} />
              </label>
            )}
            <label className="field">
              <span className="field-label">{t.source}</span>
              <select value={deadline.source} onChange={event => setItem("deadlines", deadline.id, "source", event.target.value)}>
                <option value="" disabled>{t.chooseSource}</option>
                {deadlineSources.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
          </fieldset>
        ))}
        <button type="button" className="add-button" onClick={() => addItem("deadlines", emptyDeadline())}>
          <Icon name="plus" size={18} stroke={2} />
          {t.addDeadline}
        </button>
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="action-bar">
        <button type="submit" className="button is-primary">{submitLabel}</button>
      </div>
    </form>
  );
}

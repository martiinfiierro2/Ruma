import { useState } from "react";
import Logo from "../../components/Logo";
import Segmented from "../../components/Segmented";
import { useCuenta } from "./CuentaContext";
import { accountModes } from "../../config/states";
import { texts } from "../../config/texts";

const t = texts.acceso;

// Entrar o crear cuenta. Es lo único que se ve sin sesión; los datos viven en el servidor.
export default function AccesoPage() {
  const { login, register } = useCuenta();
  const [mode, setMode] = useState(accountModes[0].id);
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const creating = mode === "registro";

  const set = (key, value) => setValues(current => ({ ...current, [key]: value }));

  const submit = async event => {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await (creating ? register(values) : login({ email: values.email, password: values.password }));
    } catch (problem) {
      setError(problem.message);
      setSending(false);
    }
  };

  return (
    <div className="acceso">
      <Logo />
      <h1 className="acceso-title">{creating ? t.registerTitle : t.loginTitle}</h1>
      <p className="acceso-intro">{t.intro}</p>
      <form className="card acceso-form" onSubmit={submit} noValidate>
        <Segmented label={t.mode} options={accountModes} value={mode} onChange={next => { setMode(next); setError(""); }} />
        {creating && (
          <label className="field">
            <span className="field-label">{t.name}</span>
            <input value={values.name} onChange={event => set("name", event.target.value)} autoComplete="name" maxLength={80} required />
          </label>
        )}
        <label className="field">
          <span className="field-label">{t.email}</span>
          <input type="email" value={values.email} onChange={event => set("email", event.target.value)} autoComplete="email" inputMode="email" required />
        </label>
        <label className="field">
          <span className="field-label">{t.password}</span>
          <input
            type="password"
            value={values.password}
            onChange={event => set("password", event.target.value)}
            autoComplete={creating ? "new-password" : "current-password"}
            required
          />
        </label>
        {creating && <p className="form-hint">{t.passwordHint}</p>}
        {error && <p className="acceso-error" role="alert">{error}</p>}
        <button type="submit" className="button is-primary" disabled={sending}>
          {creating ? t.register : t.login}
        </button>
      </form>
    </div>
  );
}

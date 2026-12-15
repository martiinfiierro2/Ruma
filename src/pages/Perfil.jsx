import { useState } from "react";
import AppHeader from "../components/AppHeader";
import Segmented from "../components/Segmented";
import { useCuenta } from "../features/cuenta/CuentaContext";
import { reminderDefaults, themeOptions } from "../config/states";
import { texts } from "../config/texts";

// Perfil: apariencia, recordatorios (solo lectura hasta que haya notificaciones) y cuenta:
// quién eres, salir y borrar la cuenta con todos sus datos.
export default function Perfil({ theme, onThemeChange }) {
  const t = texts.perfil;
  const { user, logout, deleteAccount } = useCuenta();
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const confirmDelete = async event => {
    event.preventDefault();
    if (!window.confirm(t.deleteConfirm)) return;
    setError("");
    try {
      await deleteAccount(password);
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <>
      <AppHeader />
      <h1 className="page-title">{t.title}</h1>

      <section className="card profile-section" aria-labelledby="perfil-apariencia">
        <h2 id="perfil-apariencia" className="section-title">{t.appearance}</h2>
        <Segmented label={t.appearance} options={themeOptions} value={theme} onChange={onThemeChange} />
      </section>

      <section className="card profile-section" aria-labelledby="perfil-recordatorios">
        <h2 id="perfil-recordatorios" className="section-title">{t.reminders}</h2>
        <p className="profile-value mono">{t.remindersValue(reminderDefaults.daysBefore)}</p>
      </section>

      <section className="card profile-section" aria-labelledby="perfil-cuenta">
        <h2 id="perfil-cuenta" className="section-title">{t.account}</h2>
        <p className="profile-user">
          <strong>{user.name}</strong>
          <span className="mono">{user.email}</span>
        </p>
        {user.demo && <p className="profile-text">{t.demoAccount}</p>}
        <p className="profile-text">{t.accountText}</p>
        <div className="profile-actions">
          <button type="button" className="button" onClick={logout}>{t.logout}</button>
          <button type="button" className="button is-danger" aria-expanded={deleting} onClick={() => setDeleting(value => !value)}>
            {t.deleteAccount}
          </button>
        </div>
        {deleting && (
          <form className="profile-delete" onSubmit={confirmDelete}>
            <p className="profile-text">{t.deleteText}</p>
            <label className="field">
              <span className="field-label">{t.password}</span>
              <input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required />
            </label>
            {error && <p className="profile-error" role="alert">{error}</p>}
            <button type="submit" className="button is-danger" disabled={!password}>{t.deleteForever}</button>
          </form>
        )}
      </section>
    </>
  );
}

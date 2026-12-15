import AppHeader from "../components/AppHeader";
import Segmented from "../components/Segmented";
import { reminderDefaults, themeOptions } from "../config/states";
import { texts } from "../config/texts";
import { useTickets } from "../features/resguardos/TicketsContext";

// Perfil: apariencia (funciona ya), recordatorios (solo lectura hasta que haya notificaciones)
// y cuenta (llega con el almacenamiento privado; hasta entonces, se guarda en el dispositivo).
export default function Perfil({ theme, onThemeChange }) {
  const t = texts.perfil;
  const { storage } = useTickets();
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
        <p className="profile-text">{storage === "memory" ? t.accountMemory : t.accountText}</p>
      </section>
    </>
  );
}

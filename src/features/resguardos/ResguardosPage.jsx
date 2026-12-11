import { useMemo, useState } from "react";
import TopBar from "../../components/TopBar";
import ChipRow from "../../components/ChipRow";
import EmptyState from "../../components/EmptyState";
import Icon from "../../components/Icon";
import TicketRow from "./TicketRow";
import { useTickets } from "./TicketsContext";
import { compareByDeadline, matchesFilter, ticketStatus } from "./deadlines";
import { ticketFilters } from "../../config/states";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

// Comparación sin mayúsculas ni tildes: «cafe» encuentra «Café».
const normalize = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function ResguardosPage() {
  const { tickets } = useTickets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(ticketFilters[0].id);

  const rows = useMemo(() => {
    const search = normalize(query.trim());
    return tickets
      .map(ticket => ({ ticket, status: ticketStatus(ticket) }))
      .filter(({ ticket, status }) => matchesFilter(ticket, filter, status))
      .filter(({ ticket }) => !search || normalize([ticket.store, ...ticket.articles.map(article => article.name)].join(" ")).includes(search))
      .sort(compareByDeadline);
  }, [tickets, query, filter]);

  const t = texts.resguardos;

  return (
    <>
      <TopBar title={t.title} back={routes.biblioteca} />
      {tickets.length === 0 ? (
        <EmptyState title={t.empty} text={t.emptyText} action={{ label: t.emptyAction, to: routes.escanear }} />
      ) : (
        <div className="resguardos">
          <label className="search-field">
            <Icon name="search" size={20} />
            <span className="visually-hidden">{t.search}</span>
            <input type="search" value={query} placeholder={t.search} onChange={event => setQuery(event.target.value)} />
          </label>
          <ChipRow label={t.filters} options={ticketFilters} value={filter} onChange={setFilter} />
          <p className="resguardos-summary">
            <span>{t.sorted}</span>
            <span className="mono">{rows.length}</span>
          </p>
          {rows.length ? (
            <ul className="ticket-list">
              {rows.map(row => <TicketRow key={row.ticket.id} ticket={row.ticket} status={row.status} />)}
            </ul>
          ) : (
            <EmptyState title={t.noResults} />
          )}
        </div>
      )}
    </>
  );
}

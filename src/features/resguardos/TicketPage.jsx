import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import StateTag from "../../components/StateTag";
import Icon from "../../components/Icon";
import OptionsMenu from "../../components/OptionsMenu";
import DocumentThumb from "./DocumentThumb";
import { useTickets } from "./TicketsContext";
import { describeDeadlines, ticketStatus } from "./deadlines";
import { formatDate, formatMoney } from "./format";
import { downloadDocument, sendDocument } from "./documentFile";
import { deadlineSources, destinations, documentTypes } from "../../config/states";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

const t = texts.ticket;

function daysText(daysLeft) {
  if (daysLeft === 0) return t.endsToday;
  return t.daysLeft(daysLeft);
}

export default function TicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tickets, removeTicket } = useTickets();
  const [sendError, setSendError] = useState("");
  const ticket = tickets.find(item => item.id === id);

  if (!ticket) {
    return (
      <>
        <TopBar title={texts.resguardos.title} back={routes.resguardos} />
        <EmptyState title={t.notFound} />
      </>
    );
  }

  const status = ticketStatus(ticket);
  const deadlines = describeDeadlines(ticket);
  const type = documentTypes.find(item => item.id === ticket.type);

  const remove = () => {
    if (!window.confirm(t.confirmRemove)) return;
    navigate(routes.resguardos, { replace: true });
    removeTicket(ticket.id);
  };

  const send = () => {
    setSendError("");
    sendDocument(ticket, `${t.shareTitle} ${ticket.store}`).catch(error => setSendError(error.message));
  };

  return (
    <>
      <TopBar
        title={ticket.store}
        back={routes.resguardos}
        actions={
          <OptionsMenu
            label={t.options}
            items={[
              { id: "edit", label: t.edit, icon: "edit", onSelect: () => navigate(routes.editarTicket(ticket.id)) },
              { id: "remove", label: t.remove, icon: "trash", onSelect: remove, danger: true },
            ]}
          />
        }
      />

      <div className="ticket">
        <p className="ticket-status">
          <StateTag label={status.label} tone={status.tone} />
          <span className="mono">{type?.label} · {formatDate(ticket.date)}</span>
        </p>

        <section className="card ticket-deadlines" aria-labelledby="plazos">
          <h2 id="plazos" className="section-title">{t.deadlines}</h2>
          {deadlines.length ? (
            <ul>
              {deadlines.map(deadline => {
                const alive = deadline.daysLeft >= 0;
                const source = deadlineSources.find(item => item.id === deadline.source);
                return (
                  <li key={deadline.id} className={`deadline-row${alive ? "" : " is-ended"}`}>
                    <span className="deadline-row-body">
                      <strong>{deadline.typeInfo?.label}</strong>
                      <span className="mono">{alive ? t.until : t.ended} {formatDate(deadline.end)}</span>
                      <span className="deadline-row-source">{source?.label}</span>
                    </span>
                    {alive && <span className="deadline-row-days mono">{daysText(deadline.daysLeft)}</span>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="ticket-muted">{t.noDeadlines}</p>
          )}
        </section>

        <section className="receipt" aria-label={type?.label}>
          <div className="receipt-paper">
            <p className="receipt-store">{ticket.store}</p>
            <p className="receipt-date mono">{formatDate(ticket.date)}</p>
            <ul className="receipt-articles">
              {ticket.articles.map(article => {
                const destination = destinations.find(item => item.id === article.destination);
                return (
                  <li key={article.id}>
                    <span className="receipt-article-name">{article.name}</span>
                    {type?.amounts && <span className="mono">{formatMoney(article.price)}</span>}
                    {destination && (
                      <span className={`destination-tag${destination.id === "propio" ? "" : " is-strong"}`}>
                        <Icon name={destination.icon} size={14} stroke={2} />
                        {destination.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {type?.amounts && (
              <p className="receipt-total mono">
                <span>{t.total}</span>
                <span>{formatMoney(ticket.total)}</span>
              </p>
            )}
            <Link to={routes.caja(ticket.id)} className="button is-primary receipt-checkout">
              <Icon name="scan" size={20} stroke={2} />
              {t.showAtCheckout}
            </Link>
          </div>
        </section>

        <a className="card document-link" href={ticket.document.url} target="_blank" rel="noreferrer">
          <DocumentThumb document={ticket.document} size="medium" />
          <span>{t.original}</span>
          <Icon name="chev" size={20} />
        </a>

        {sendError && <p className="ticket-error" role="alert">{sendError}</p>}
      </div>

      <div className="action-bar">
        <button type="button" className="button" onClick={() => downloadDocument(ticket)}>
          <Icon name="download" size={20} stroke={2} />
          {t.download}
        </button>
        <button type="button" className="button is-primary" onClick={send}>
          <Icon name="share" size={20} stroke={2} />
          {t.send}
        </button>
      </div>
    </>
  );
}

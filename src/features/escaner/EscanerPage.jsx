import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../../components/Icon";
import useCamera from "./useCamera";
import { createDraft, validateDocument } from "./documents";
import { useTickets } from "../resguardos/TicketsContext";
import { documentRules } from "../../config/states";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

const t = texts.escaner;
const imageTypes = documentRules.types.filter(type => type.startsWith("image/")).join(",");
const pdfTypes = documentRules.types.filter(type => !type.startsWith("image/")).join(",");

// Escáner de documentos: la cámara solo hace la foto; también se puede subir una imagen o un PDF.
// El tipo (ticket o ticket regalo) se elige después, al revisar y guardar.
export default function EscanerPage() {
  const navigate = useNavigate();
  const { setDraft } = useTickets();
  const { videoRef, status, torch, toggleTorch, capture } = useCamera();
  const [error, setError] = useState("");
  const galleryRef = useRef(null);
  const pdfRef = useRef(null);

  const takeFile = file => {
    if (!file) return;
    const problem = validateDocument(file);
    if (problem) return setError(problem);
    setDraft(createDraft(file));
    navigate(routes.revisar);
  };

  const onPick = event => {
    takeFile(event.target.files?.[0]);
    event.target.value = "";
  };

  return (
    <div className="escaner">
      <header className="escaner-header">
        <button type="button" className="icon-button" aria-label={t.close} onClick={() => navigate(routes.biblioteca)}>
          <Icon name="x" />
        </button>
        <h1 className="escaner-title">{t.title}</h1>
        {torch.supported ? (
          <button type="button" className="icon-button" aria-label={t.torch} aria-pressed={torch.on} onClick={toggleTorch}>
            <Icon name="flash" />
          </button>
        ) : (
          <span className="escaner-spacer" />
        )}
      </header>

      <div className="escaner-view">
        <video ref={videoRef} className="escaner-video" autoPlay playsInline muted aria-hidden="true" />
        <div className="escaner-frame" aria-hidden="true">
          <span className="escaner-corner is-tl" />
          <span className="escaner-corner is-tr" />
          <span className="escaner-corner is-bl" />
          <span className="escaner-corner is-br" />
          {status === "ready" && <span className="escaner-line" />}
        </div>
      </div>

      <p className="escaner-hint" role="status">
        {error || (status === "error" ? t.noCamera : t.hint)}
      </p>

      <div className="escaner-controls">
        <button type="button" className="escaner-side" onClick={() => galleryRef.current?.click()}>
          <span className="escaner-side-icon"><Icon name="image" size={22} /></span>
          {t.gallery}
        </button>
        <button
          type="button"
          className="escaner-shutter"
          aria-label={t.shutter}
          disabled={status !== "ready"}
          onClick={() => capture().then(takeFile)}
        >
          <span />
        </button>
        <button type="button" className="escaner-side" onClick={() => pdfRef.current?.click()}>
          <span className="escaner-side-icon"><Icon name="file" size={22} /></span>
          {t.pdf}
        </button>
      </div>

      <input ref={galleryRef} type="file" accept={imageTypes} hidden onChange={onPick} />
      <input ref={pdfRef} type="file" accept={pdfTypes} hidden onChange={onPick} />
    </div>
  );
}

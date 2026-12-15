import Icon from "../../components/Icon";

// Miniatura del documento original: la foto si es imagen, un icono de archivo si es PDF.
export default function DocumentThumb({ document, size = "small" }) {
  return (
    <span className={`document-thumb is-${size}`} aria-hidden="true">
      {document.kind === "image" ? <img src={document.url} alt="" /> : <Icon name="file" />}
    </span>
  );
}

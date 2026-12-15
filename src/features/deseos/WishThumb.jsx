import Icon from "../../components/Icon";

// Miniatura de un deseo: su captura o un corazón. Usa los tamaños de .document-thumb (resguardos.css).
export default function WishThumb({ capture, size = "small" }) {
  return (
    <span className={`document-thumb is-${size}`} aria-hidden="true">
      {capture ? <img src={capture.url} alt="" /> : <Icon name="heart" />}
    </span>
  );
}

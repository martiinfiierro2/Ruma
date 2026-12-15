// Descargar y enviar el documento original de un ticket. Nunca se modifica: se entrega el mismo archivo.

// Nombre legible: tienda-fecha.extensión (sin caracteres que den problemas en el sistema de archivos).
export function documentName(ticket) {
  const extension = ticket.document.name.split(".").pop() || "pdf";
  const base = [ticket.store, ticket.date].filter(Boolean).join("-").replace(/[^\p{L}\p{N}-]+/gu, "-") || "ticket";
  return `${base}.${extension}`.toLowerCase();
}

export function downloadDocument(ticket) {
  const link = document.createElement("a");
  link.href = ticket.document.url;
  link.download = documentName(ticket);
  link.click();
}

// Comparte el archivo con la hoja del sistema (WhatsApp, correo…). Si el navegador no
// sabe compartir archivos, se descarga para que el usuario lo adjunte a mano.
export async function sendDocument(ticket, title) {
  const file = new File([ticket.document.file], documentName(ticket), { type: ticket.document.mime });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
    } catch (error) {
      // Cerrar la hoja de compartir no es un error que haya que mostrar.
      if (error.name !== "AbortError") throw error;
    }
    return;
  }
  downloadDocument(ticket);
}

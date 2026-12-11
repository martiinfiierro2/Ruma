import { useCallback, useEffect, useRef, useState } from "react";
import { cameraSettings } from "../../config/states";

// Cámara trasera para fotografiar documentos. status: "starting" | "ready" | "error".
// La cámara se apaga al salir de la pantalla: nunca se queda encendida en segundo plano.
export default function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState("starting");
  const [torch, setTorch] = useState({ supported: false, on: false });

  useEffect(() => {
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      Promise.resolve().then(() => setStatus("error"));
      return undefined;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment", width: { ideal: cameraSettings.idealWidth }, height: { ideal: cameraSettings.idealHeight } }, audio: false })
      .then(stream => {
        if (cancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        const capabilities = stream.getVideoTracks()[0]?.getCapabilities?.() ?? {};
        setTorch({ supported: Boolean(capabilities.torch), on: false });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    };
  }, []);

  const toggleTorch = useCallback(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    setTorch(current => {
      const on = !current.on;
      track.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {});
      return { ...current, on };
    });
  }, []);

  // Foto a resolución completa del vídeo, en JPEG. Sin recortes ni filtros: es el original.
  const capture = useCallback(() => {
    const video = videoRef.current;
    if (!video?.videoWidth) return Promise.resolve(null);
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    return new Promise(resolve => {
      canvas.toBlob(blob => {
        resolve(blob ? new File([blob], `ticket-${Date.now()}.jpg`, { type: "image/jpeg" }) : null);
      }, "image/jpeg", cameraSettings.photoQuality);
    });
  }, []);

  return { videoRef, status, torch, toggleTorch, capture };
}

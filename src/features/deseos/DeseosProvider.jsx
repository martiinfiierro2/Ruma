import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DeseosContext } from "./DeseosContext";
import LoadError from "../../components/LoadError";
import { request, upload } from "../../app/api";

// Deseo (forma de la API): { id, url, name, store, price, targetPrice, savedAt, capture: { url, name, mime } | null }.
// Se guardan en el servidor. La vigilancia del precio todavía no existe.
export default function DeseosProvider({ children }) {
  const [deseos, setDeseos] = useState([]);
  const [status, setStatus] = useState("loading");
  const [problem, setProblem] = useState("");
  const current = useRef(deseos);

  useEffect(() => {
    current.current = deseos;
  }, [deseos]);

  // Pide la lista. El estado solo cambia al llegar la respuesta; «cargando» lo pone el reintento.
  const load = useCallback(() => {
    request("/deseos")
      .then(data => {
        setDeseos(data.wishes);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const retry = () => {
    setStatus("loading");
    load();
  };

  const report = useCallback(error => {
    setProblem(error.message);
    throw error;
  }, []);

  // La captura nueva (con `file`) se sube; si se quitó, se borra; si es la misma, no se toca.
  // Al terminar se suelta la URL local: desde ahí la imagen la sirve la API.
  const syncCapture = useCallback(async (id, capture, hadCapture) => {
    if (capture?.file) {
      const named = new File([capture.file], capture.name, { type: capture.mime });
      const { wish } = await upload(`/deseos/${id}/captura`, named);
      URL.revokeObjectURL(capture.url);
      return wish;
    }
    if (!capture && hadCapture) return (await request(`/deseos/${id}/captura`, { method: "DELETE" })).wish;
    return null;
  }, []);

  const addDeseo = useCallback(async ({ capture, ...values }) => {
    const id = crypto.randomUUID();
    try {
      const { wish } = await request("/deseos", { method: "POST", body: { ...values, id } });
      const withCapture = (await syncCapture(id, capture, false)) ?? wish;
      setDeseos(list => [withCapture, ...list]);
      return id;
    } catch (error) {
      return report(error);
    }
  }, [report, syncCapture]);

  const updateDeseo = useCallback(async (id, { capture, ...values }) => {
    const previous = current.current.find(deseo => deseo.id === id);
    if (!previous) return null;
    try {
      const { wish } = await request(`/deseos/${id}`, { method: "PUT", body: values });
      const updated = (await syncCapture(id, capture, Boolean(previous.capture))) ?? wish;
      setDeseos(list => list.map(deseo => (deseo.id === id ? updated : deseo)));
      return updated;
    } catch (error) {
      return report(error);
    }
  }, [report, syncCapture]);

  const removeDeseo = useCallback(async id => {
    try {
      await request(`/deseos/${id}`, { method: "DELETE" });
      setDeseos(list => list.filter(deseo => deseo.id !== id));
    } catch (error) {
      // Quien borra ya ha salido de la ficha: solo se avisa.
      setProblem(error.message);
    }
  }, []);

  const clearProblem = useCallback(() => setProblem(""), []);

  const value = useMemo(
    () => ({ deseos, problem, clearProblem, addDeseo, updateDeseo, removeDeseo }),
    [deseos, problem, clearProblem, addDeseo, updateDeseo, removeDeseo],
  );

  if (status === "failed") return <LoadError onRetry={retry} />;
  if (status === "loading") return null;
  return <DeseosContext value={value}>{children}</DeseosContext>;
}

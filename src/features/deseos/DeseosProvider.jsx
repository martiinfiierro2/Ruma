import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DeseosContext } from "./DeseosContext";
import { readAll, removeItem, saveItem } from "../../app/storage";
import { storageSettings } from "../../config/storage";

const store = storageSettings.stores.deseos;

// Como en los tickets, la URL de la captura solo vale con la página abierta: no se guarda.
const toStored = ({ capture, ...deseo }) => ({ ...deseo, capture: capture ? { ...capture, url: undefined } : null });
const withUrl = deseo => (deseo.capture ? { ...deseo, capture: { ...deseo.capture, url: URL.createObjectURL(deseo.capture.file) } } : deseo);
const releaseUrl = deseo => deseo?.capture?.url && URL.revokeObjectURL(deseo.capture.url);
const newestFirst = (a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0);

// Deseo: { id, url, name, store, price, targetPrice, savedAt, capture: { file, url, name, mime } | null }.
// Se guardan en el dispositivo (IndexedDB). La vigilancia del precio necesita servidor y aún no existe.
export default function DeseosProvider({ children }) {
  const [deseos, setDeseos] = useState([]);
  const [storage, setStorage] = useState("loading");
  const current = useRef(deseos);

  useEffect(() => {
    current.current = deseos;
  }, [deseos]);

  useEffect(() => {
    let alive = true;
    readAll(store)
      .then(saved => {
        const loaded = saved.map(withUrl).sort(newestFirst);
        if (!alive) return loaded.forEach(releaseUrl);
        setDeseos(loaded);
        setStorage("device");
      })
      .catch(() => alive && setStorage("memory"));
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback(promise => promise.catch(() => setStorage("memory")), []);

  const addDeseo = useCallback(deseo => {
    const saved = { ...deseo, id: crypto.randomUUID(), savedAt: Date.now() };
    setDeseos(list => [saved, ...list]);
    persist(saveItem(store, toStored(saved)));
    return saved.id;
  }, [persist]);

  // Si cambia la captura, se libera la URL de la anterior.
  const updateDeseo = useCallback((id, changes) => {
    const previous = current.current.find(deseo => deseo.id === id);
    if (!previous) return;
    const updated = { ...previous, ...changes };
    if (previous.capture?.url !== updated.capture?.url) releaseUrl(previous);
    setDeseos(list => list.map(deseo => (deseo.id === id ? updated : deseo)));
    persist(saveItem(store, toStored(updated)));
  }, [persist]);

  const removeDeseo = useCallback(id => {
    releaseUrl(current.current.find(deseo => deseo.id === id));
    setDeseos(list => list.filter(deseo => deseo.id !== id));
    persist(removeItem(store, id));
  }, [persist]);

  const value = useMemo(
    () => ({ deseos, storage, addDeseo, updateDeseo, removeDeseo }),
    [deseos, storage, addDeseo, updateDeseo, removeDeseo],
  );

  // Hasta leer el dispositivo no se pinta nada: así un enlace directo a un deseo no muestra «no existe».
  if (storage === "loading") return null;
  return <DeseosContext value={value}>{children}</DeseosContext>;
}

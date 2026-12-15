import { storageSettings } from "../config/storage";

// Acceso mínimo a IndexedDB: leer todo, guardar y borrar por id. Los documentos se guardan
// como Blob dentro del registro, así que no hace falta ninguna dependencia.
let opening = null;

function openDatabase() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("Este navegador no permite guardar datos."));
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(storageSettings.database, storageSettings.version);
    request.onupgradeneeded = () => {
      for (const name of Object.values(storageSettings.stores)) {
        if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      opening = null;
      reject(request.error);
    };
  });
  return opening;
}

function run(store, mode, action) {
  return openDatabase().then(database => new Promise((resolve, reject) => {
    const transaction = database.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  }));
}

export const readAll = store => run(store, "readonly", objects => objects.getAll());
export const saveItem = (store, item) => run(store, "readwrite", objects => objects.put(item));
export const removeItem = (store, id) => run(store, "readwrite", objects => objects.delete(id));

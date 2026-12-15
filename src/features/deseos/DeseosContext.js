import { createContext, useContext } from "react";

// Deseos guardados en el dispositivo (DeseosProvider.jsx).
export const DeseosContext = createContext(null);

export function useDeseos() {
  const value = useContext(DeseosContext);
  if (!value) throw new Error("useDeseos necesita <DeseosProvider>");
  return value;
}

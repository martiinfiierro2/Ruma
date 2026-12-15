import { createContext, useContext } from "react";

// Deseos de la cuenta, guardados en el servidor (DeseosProvider.jsx).
export const DeseosContext = createContext(null);

export function useDeseos() {
  const value = useContext(DeseosContext);
  if (!value) throw new Error("useDeseos necesita <DeseosProvider>");
  return value;
}

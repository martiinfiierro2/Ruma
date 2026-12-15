import { createContext, useContext } from "react";

// Cuenta con sesión abierta (CuentaProvider.jsx).
export const CuentaContext = createContext(null);

export function useCuenta() {
  const value = useContext(CuentaContext);
  if (!value) throw new Error("useCuenta necesita <CuentaProvider>");
  return value;
}

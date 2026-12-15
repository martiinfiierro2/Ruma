import { useCallback, useEffect, useMemo, useState } from "react";
import { CuentaContext } from "./CuentaContext";
import { onSessionExpired, request } from "../../app/api";

// Sesión: "loading" mientras se pregunta al servidor, "out" sin sesión, "in" con ella y "failed" si no
// hay respuesta. App.jsx decide qué enseñar en cada caso (Acceso, la app o el aviso de conexión).
export default function CuentaProvider({ children }) {
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  const enter = useCallback(next => {
    setUser(next);
    setStatus("in");
  }, []);

  const leave = useCallback(() => {
    setUser(null);
    setStatus("out");
  }, []);

  const check = useCallback(() => {
    request("/cuenta")
      .then(data => enter(data.user))
      .catch(error => (error.status === 401 ? leave() : setStatus("failed")));
  }, [enter, leave]);

  useEffect(() => {
    onSessionExpired(leave);
    check();
  }, [check, leave]);

  const login = useCallback(async values => enter((await request("/cuenta/acceso", { method: "POST", body: values })).user), [enter]);
  const register = useCallback(async values => enter((await request("/cuenta/registro", { method: "POST", body: values })).user), [enter]);
  const logout = useCallback(async () => {
    await request("/cuenta/salir", { method: "POST" }).catch(() => {});
    leave();
  }, [leave]);
  const deleteAccount = useCallback(async password => {
    await request("/cuenta", { method: "DELETE", body: { password } });
    leave();
  }, [leave]);

  const retry = useCallback(() => {
    setStatus("loading");
    check();
  }, [check]);

  const value = useMemo(
    () => ({ status, user, retry, login, register, logout, deleteAccount }),
    [status, user, retry, login, register, logout, deleteAccount],
  );

  return <CuentaContext value={value}>{children}</CuentaContext>;
}

import { useEffect, useState } from "react";

// Tema elegido en Perfil: "sistema", "claro" u "oscuro". Se guarda en memoria hasta que haya
// almacenamiento. Con "sistema" se quita el atributo y manda prefers-color-scheme.
const attribute = { claro: "light", oscuro: "dark" };

export default function useTheme() {
  const [theme, setTheme] = useState("sistema");

  useEffect(() => {
    const root = document.documentElement;
    if (attribute[theme]) root.dataset.theme = attribute[theme];
    else delete root.dataset.theme;
  }, [theme]);

  return [theme, setTheme];
}

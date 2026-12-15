import { useEffect, useState } from "react";
import { storageSettings } from "../config/storage";
import { themeOptions } from "../config/states";

// Tema elegido en Perfil: "sistema", "claro" u "oscuro". Se guarda en localStorage (es un valor
// pequeño y se necesita antes de pintar). Con "sistema" se quita el atributo y manda prefers-color-scheme.
const attribute = { claro: "light", oscuro: "dark" };

// Si el navegador no deja leer o el valor no es válido, se usa "sistema".
function readTheme() {
  try {
    const saved = localStorage.getItem(storageSettings.themeKey);
    return themeOptions.some(option => option.id === saved) ? saved : "sistema";
  } catch {
    return "sistema";
  }
}

export default function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (attribute[theme]) root.dataset.theme = attribute[theme];
    else delete root.dataset.theme;
    try {
      localStorage.setItem(storageSettings.themeKey, theme);
    } catch {
      // Sin almacenamiento el tema dura hasta cerrar la pestaña.
    }
  }, [theme]);

  return [theme, setTheme];
}

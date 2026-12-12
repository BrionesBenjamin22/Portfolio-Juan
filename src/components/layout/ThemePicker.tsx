"use client";

import { LaptopMinimal, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

const options: { value: Theme; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Oscuro", Icon: Moon },
  { value: "system", label: "Sistema", Icon: LaptopMinimal },
];

export function ThemePicker() {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      if (saved === "light" || saved === "dark" || saved === "system") setTheme(saved);
    } catch {
      // El tema del sistema sigue disponible aunque el almacenamiento esté bloqueado.
    }
  }, []);

  function changeTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch {
      // El cambio permanece activo hasta que se cierre la página.
    }
  }

  return (
    <div className="theme-control" role="group" aria-label="Tema de color">
      {options.map(({ value, label, Icon }) => (
        <button
          className="theme-button"
          key={value}
          type="button"
          aria-label={`Tema ${label.toLowerCase()}`}
          aria-pressed={theme === value}
          title={label}
          onClick={() => changeTheme(value)}
        >
          <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
        </button>
      ))}
    </div>
  );
}

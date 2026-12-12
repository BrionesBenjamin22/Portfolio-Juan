import { ArrowDownRight } from "lucide-react";
import { ThemePicker } from "./ThemePicker";
import { Identity } from "./Identity";

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-6 sm:pt-8">
      <Identity />
      <div className="flex items-center gap-2">
        <ThemePicker />
      <a
        href="#contacto"
        className="header-contact text-sm font-medium"
      >
        Contacto <ArrowDownRight size={17} aria-hidden="true" />
      </a>
      </div>
    </header>
  );
}

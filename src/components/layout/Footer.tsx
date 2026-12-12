import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";
import { Identity } from "./Identity";

export function Footer() {
  return (
    <footer className="grid grid-cols-[1fr_auto] items-center gap-x-4 sm:flex sm:justify-between border-t border-line py-10 sm:py-14">
      <Identity />
      <a className="text-link col-start-1 justify-self-start text-sm sm:ml-auto" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <a
        href="#inicio"
        aria-label="Volver al inicio"
        className="back-to-top col-start-2 row-span-2 row-start-1 grid size-11 place-items-center rounded-[12px] border border-line bg-surface hover:border-secondary sm:ml-4"
      >
        <ArrowUp size={18} aria-hidden="true" />
      </a>
    </footer>
  );
}

import Image from "next/image";
import { MapPin } from "lucide-react";
import { profile } from "@/data/profile";

export function HeroSection() {
  return (
    <section className="hero flex flex-col items-center text-center">
      <h1 className="text-balance font-semibold">{profile.name}</h1>
      <Image
        src={profile.photo}
        alt={`Retrato de ${profile.name}`}
        width={421}
        height={337}
        preload
        className="portrait my-7 rounded-xl object-cover sm:my-8"
      />
      <p className="max-w-[25ch] text-lg leading-snug font-medium tracking-tight text-balance sm:max-w-none sm:text-xl">
        {profile.headline}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-secondary sm:text-[15px]">
        <MapPin aria-hidden="true" size={16} strokeWidth={1.75} />
        {profile.location}
      </p>
    </section>
  );
}

import { profile } from "@/data/profile";

export function Identity() {
  return (
    <div>
      <p className="text-[17px] leading-6 font-semibold tracking-[-0.04em]">
        {profile.name}
      </p>
      <p className="mt-0.5 flex items-center gap-2 text-[13px] text-secondary sm:text-sm">
        <span aria-hidden="true" className="availability-dot size-1.5 rounded-full" />
        {profile.availability}
      </p>
    </div>
  );
}

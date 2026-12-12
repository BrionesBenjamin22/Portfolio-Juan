import { profile } from "@/data/profile";
import { InfoSection } from "@/components/ui/InfoSection";

export function AboutSection() {
  return (
    <InfoSection title="Sobre mí">
      <div className="about-copy space-y-5">
        {profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </InfoSection>
  );
}

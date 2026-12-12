import { skills } from "@/data/profile";
import { InfoSection } from "@/components/ui/InfoSection";

export function SkillsSection() {
  return (
    <InfoSection title="Habilidades">
      <div className="skill-grid">
        {skills.map(({ category, items }) => (
          <article key={category} className="skill-card reveal">
            <h3 className="item-title">{category}</h3>
            <ul className="mt-3 space-y-2 text-[15px] leading-relaxed">
              {items.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </InfoSection>
  );
}

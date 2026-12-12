import { education } from "@/data/profile";
import { InfoSection } from "@/components/ui/InfoSection";

export function EducationSection() {
  return (
    <InfoSection title="Formación académica">
      <div>
        {education.map(({ institution, description, period }) => (
          <div key={institution} className="education-entry reveal">
            <h3 className="item-title">{institution}</h3>
            <p className="mt-1">{description}</p>
            {period && <p className="timeline-date mt-2">{period}</p>}
          </div>
        ))}
      </div>
    </InfoSection>
  );
}

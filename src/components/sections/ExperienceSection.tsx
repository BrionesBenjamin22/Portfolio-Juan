import { experience } from "@/data/profile";

export function ExperienceSection() {
  return (
    <section className="section">
      <h2 className="feature-title">Experiencia laboral</h2>
      <div className="timeline">
        {experience.map(({ company, period, role, schedule, responsibilities }) => (
          <article key={company} className="timeline-entry split reveal">
            <div>
              <p className="timeline-date">{period}</p>
              <h3 className="section-title mt-2">{company}</h3>
            </div>
            <div>
              <p className="item-title">{role}</p>
              {schedule && <p className="mt-1 text-sm text-secondary">{schedule}</p>}
              <ul className="mt-4 list-disc space-y-1.5 pl-5 marker:text-secondary">
                {responsibilities.map((task) => <li key={task}>{task}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

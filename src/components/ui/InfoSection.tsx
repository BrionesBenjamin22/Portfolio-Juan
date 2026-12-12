type InfoSectionProps = {
  title: string;
  children: React.ReactNode;
};

export function InfoSection({ title, children }: InfoSectionProps) {
  return (
    <section className="section split">
      <h2 className="section-title">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { contactMethods, profile } from "@/data/profile";

const contactIcons: Record<(typeof contactMethods)[number]["kind"], LucideIcon> = {
  phone: Phone,
  email: Mail,
  location: MapPin,
  social: MapPin,
};

export function ContactSection() {
  return (
    <section id="contacto" className="section" tabIndex={-1}>
      <h2 className="feature-title">Contacto</h2>
      <div className="grid gap-6">
        <p className="max-w-[68ch]">{profile.contact}</p>
        <div className="contact-grid">
          {contactMethods.map(({ id, kind, label, value, href }) => {
            const Icon = contactIcons[kind];
            const content = (
              <>
                <span className="contact-icon"><Icon aria-hidden="true" size={19} strokeWidth={1.8} /></span>
                <span className="w-full">
                  <span className="block text-sm font-medium text-secondary">{label}</span>
                  <span className="contact-value mt-1 block [overflow-wrap:anywhere] text-[15px] font-medium">{value}</span>
                </span>
              </>
            );
            return href ? (
              <a className="contact-card reveal" key={id} href={href}>
                {content}
                <span className="sr-only">Abrir {label.toLowerCase()}</span>
              </a>
            ) : (
              <div className="contact-card reveal" key={id}>{content}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

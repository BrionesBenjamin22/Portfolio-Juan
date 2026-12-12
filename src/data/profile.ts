export const profile = {
  name: "Juan Pablo Rosso",
  availability: "Disponible para trabajar",
  headline: "Ventas, atención al cliente y gestión operativa.",
  location: "La Plata, Buenos Aires, Argentina",
  email: "Juanirosso@gmail.com",
  phone: "+54 221 202 8318",
  photo: "/images/juan-pablo-rosso.webp",
  about: [
    "Soy una persona responsable y comprometida, con buenas habilidades de organización y comunicación. Cuento con experiencia en ventas, atención al cliente y tareas operativas, además de un buen manejo de herramientas digitales e internet.",
    "Me adapto con facilidad a diferentes entornos laborales y estoy dispuesto a aprender y asumir nuevas responsabilidades.",
  ],
  contact: "Actualmente cuento con disponibilidad para oportunidades laborales de jornada parcial o completa. Si mi perfil se ajusta a las necesidades de tu equipo, podés contactarme por estos medios.",
} as const;

export type ContactMethod = {
  id: string;
  label: string;
  value: string;
  href?: string;
  kind: "phone" | "email" | "location" | "social";
};

export const contactMethods: ContactMethod[] = [
  { id: "phone", label: "Teléfono", value: profile.phone, href: `tel:${profile.phone.replaceAll(" ", "")}`, kind: "phone" },
  { id: "email", label: "Correo electrónico", value: profile.email, href: `mailto:${profile.email}`, kind: "email" },
  { id: "location", label: "Ubicación", value: profile.location, kind: "location" },
];

type SkillGroup = {
  category: string;
  items: string[];
};

export const skills: SkillGroup[] = [
  {
    category: "Comerciales",
    items: [
      "Atención al público", "Ventas", "Manejo de caja",
      "Cobro y registro de ventas", "Trato cordial",
    ],
  },
  {
    category: "Operativas",
    items: [
      "Gestión y reposición de stock", "Organización de depósito",
      "Coordinación de vehículos", "Mantenimiento general",
    ],
  },
  {
    category: "Herramientas digitales e inteligencia artificial",
    items: [
      "Microsoft Excel y Google Docs",
      "Manejo de PC e internet",
      "ChatGPT como herramienta profesional",
      "Gestión de herramientas digitales con IA",
      "Automatización de tareas repetitivas para agilizar operaciones",
      "Organización de información y redacción asistida",
    ],
  },
  {
    category: "Personales",
    items: [
      "Responsabilidad", "Organización", "Comunicación",
      "Trabajo en equipo", "Puntualidad", "Adaptabilidad",
    ],
  },
];

type Job = {
  company: string;
  period: string;
  role: string;
  schedule?: string;
  responsibilities: string[];
};

export const experience: Job[] = [
  {
    company: "Concesionaria 57",
    period: "2025 — Actualidad",
    role: "Ventas y coordinación operativa",
    responsibilities: [
      "Venta de vehículos.",
      "Atención y asistencia al cliente.",
      "Coordinación de vehículos.",
      "Mantenimiento general.",
      "Tareas de apoyo administrativo.",
    ],
  },
  {
    company: "Medihome",
    period: "Abril 2023 — Agosto 2023",
    role: "Ayudante de maestranza y mantenimiento",
    schedule: "Tiempo parcial",
    responsibilities: [
      "Realización de reparaciones básicas.",
      "Control y orden de espacios.",
      "Manejo de herramientas manuales.",
      "Detección de fallas simples.",
      "Asistencia en trabajos generales de mantenimiento.",
    ],
  },
  {
    company: "Deportes 7",
    period: "Diciembre 2021 — Marzo 2023",
    role: "Ventas y gestión de stock",
    responsibilities: [
      "Atención al cliente.",
      "Manejo y reposición de stock.",
      "Supervisión de ventas.",
      "Organización y gestión del sector de depósito.",
    ],
  },
];

type Education = {
  institution: string;
  description: string;
  period?: string;
};

export const education: Education[] = [
  {
    institution: "Universidad Nacional de La Plata",
    description: "Estudios universitarios en la Facultad de Psicología.",
    period: "2022 — 2025",
  },
  {
    institution: "Escuela Secundaria Media 13",
    description: "Bachillerato completo.",
  },
  {
    institution: "Nuestra Señora del Valle",
    description: "Estudios secundarios.",
    period: "2016 — 2019",
  },
];

import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { profile } from "@/data/profile";
import "./globals.css";

const title = `${profile.name} | Portfolio profesional`;
const description = `Conocé la experiencia laboral, las habilidades y la formación de ${profile.name} en ventas, atención al cliente y gestión operativa en La Plata.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    locale: "es_AR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={GeistSans.variable} data-theme="system" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark'||t==='system')document.documentElement.dataset.theme=t}catch(_){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

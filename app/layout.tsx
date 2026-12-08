import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0D0E12',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.serviciosraq.com'),
  title: 'RAQ Servicios | Fibra Óptica, Seguridad y Software Propio en Margarita',
  description:
    'Más de 23 años diseñando infraestructura tecnológica en Isla de Margarita: fibra óptica (Aliado Comercial Inter), MikroTik, CCTV 4K, cercos eléctricos y software propio (PorTi, RondaSegura y RAQlive).',
  keywords: [
    'RAQ servicios',
    'fibra optica margarita',
    'aliado comercial inter margarita',
    'mikrotik margarita',
    'cctv hikvision margarita',
    'PorTi control de accesos',
    'RondaSegura vigilancia',
    'RAQlive esteticas',
  ],
  openGraph: {
    title: 'RAQ Servicios | Conectividad, Seguridad y Software Propio',
    description:
      'Aliado Comercial Oficial Inter en Margarita. Fibra óptica, redes MikroTik, CCTV IP y plataformas propias: PorTi, RondaSegura y RAQlive.',
    url: 'https://www.serviciosraq.com',
    siteName: 'RAQ Servicios',
    images: [{ url: '/og-serviciosraq.png', width: 1200, height: 630, alt: 'RAQ Servicios' }],
    locale: 'es_VE',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/logo.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: { url: '/favicon_src.png', sizes: '512x512', type: 'image/png' },
    shortcut: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth" suppressHydrationWarning>
      <body suppressHydrationWarning className="font-sans antialiased bg-[#0D0E12] text-white">
        {children}
      </body>
    </html>
  );
}

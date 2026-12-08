import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Cotizador RAQ | serviciosraq.com',
  description: 'Generador rápido de cotizaciones, catálogo, clientes e historial de RAQ Servicios.',
  manifest: '/cotizador-manifest.json',
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Cotizador RAQ',
  },
};

export default function CotizadorLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

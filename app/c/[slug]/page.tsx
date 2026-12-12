import React, { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getCotizadorQuoteBySlug } from '@/lib/cotizador-db';
import { formatUSD } from '@/lib/cotizador-types';
import { QuoteDocument } from '@/components/QuoteDocument';
import { RaqLogoF2 } from '@/components/BrandMarks';
import { ShareClientActions } from './ShareClientActions';

export const dynamic = 'force-dynamic';

// Deduplica la lectura D1 entre generateMetadata() y el render de la página en la misma petición
const getCachedQuote = cache(async (slug: string) => getCotizadorQuoteBySlug(slug));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const quote = await getCachedQuote(slug);
  if (!quote) {
    return {
      title: 'Cotización no encontrada | RAQ Servicios',
      robots: { index: false, follow: false },
    };
  }
  const title = `Cotización ${quote.quoteNumber} · ${quote.clientName} | RAQ Servicios`;
  const cashPart =
    quote.cashDiscountEnabled && quote.cashDiscountAmount > 0
      ? ` · En divisas ($): ${formatUSD(quote.cashTotalUsd)}`
      : '';
  const description = `${
    quote.projectTitle || 'Propuesta Técnica y Comercial'
  } · Total: ${formatUSD(quote.totalUsd)}${cashPart} (Exento de IVA — Puerto Libre)`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: `https://www.serviciosraq.com/c/${quote.shareSlug}`,
      siteName: 'RAQ Servicios · Cotizaciones',
      images: [
        {
          url: 'https://www.serviciosraq.com/og-cotizacion-raq.jpg',
          secureUrl: 'https://www.serviciosraq.com/og-cotizacion-raq.jpg',
          type: 'image/jpeg',
          width: 1200,
          height: 630,
          alt: `Cotización ${quote.quoteNumber} · RAQ Servicios`,
        },
      ],
      locale: 'es_VE',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://www.serviciosraq.com/og-cotizacion-raq.jpg'],
    },
  };
}

export default async function PublicShareQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ print?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const quote = await getCachedQuote(slug);

  if (!quote) {
    return (
      <div className="min-h-screen bg-[#0D0E12] text-white flex flex-col items-center justify-center p-6 text-center space-y-5">
        <RaqLogoF2 className="w-[130px] h-[52px]" />
        <h1 className="text-2xl font-extrabold">Cotización no encontrada</h1>
        <p className="text-sm text-zinc-400 max-w-md">
          Este enlace puede haber expirado o sido eliminado. Si necesitas una copia actualizada,
          escríbenos por WhatsApp.
        </p>
        <Link
          href="https://www.serviciosraq.com"
          className="px-5 py-3 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-sm font-extrabold"
        >
          Ir a serviciosraq.com
        </Link>
      </div>
    );
  }

  return (
    <div className="quote-print-page min-h-screen bg-[#0D0E12] flex flex-col">
      <div className="no-print max-w-[820px] w-full mx-auto px-4 pt-5 pb-3 flex items-center justify-between gap-2 text-xs text-zinc-400">
        <span>
          Documento digital oficial · <strong className="text-white">{quote.quoteNumber}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold text-[11px]">
          ● {quote.status}
        </span>
      </div>

      <main className="quote-print-wrap flex-1 px-3 sm:px-4 pb-6">
        <QuoteDocument quote={quote} />
      </main>

      <ShareClientActions
        quoteNumber={quote.quoteNumber}
        clientName={quote.clientName}
        projectTitle={quote.projectTitle}
        totalUsd={quote.totalUsd}
        whatsappNumber={quote.header.whatsappNumber}
        autoPrint={sp?.print === '1'}
      />
    </div>
  );
}

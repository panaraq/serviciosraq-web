import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getCotizadorQuoteBySlug } from '@/lib/cotizador-db';
import { formatUSD } from '@/lib/cotizador-types';
import { QuoteDocument } from '@/components/QuoteDocument';
import { RaqLogoF2 } from '@/components/BrandMarks';
import { ShareClientActions } from './ShareClientActions';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const quote = await getCotizadorQuoteBySlug(slug);
  if (!quote) {
    return {
      title: 'Cotización no encontrada | RAQ Servicios',
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${quote.quoteNumber} · ${quote.clientName} | RAQ Servicios`,
    description: `${quote.projectTitle || 'Propuesta Comercial'} · Total ${formatUSD(quote.totalUsd)} · RAQ Servicios`,
    robots: { index: false, follow: false },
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
  const quote = await getCotizadorQuoteBySlug(slug);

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
    <div className="min-h-screen bg-[#0D0E12] print:bg-white flex flex-col">
      <div className="no-print max-w-[820px] w-full mx-auto px-4 pt-5 pb-3 flex items-center justify-between gap-2 text-xs text-zinc-400">
        <span>
          Documento digital oficial · <strong className="text-white">{quote.quoteNumber}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold text-[11px]">
          ● {quote.status}
        </span>
      </div>

      <main className="flex-1 px-3 sm:px-4 pb-6 print:p-0">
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

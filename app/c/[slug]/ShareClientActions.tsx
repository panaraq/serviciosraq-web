'use client';

import React, { useEffect } from 'react';
import { Printer, MessageCircle, Share2 } from 'lucide-react';
import { formatUSD, normalizeWhatsappNumber } from '@/lib/cotizador-types';

export function ShareClientActions({
  quoteNumber,
  clientName,
  projectTitle,
  totalUsd,
  whatsappNumber,
  autoPrint = false,
}: {
  quoteNumber: string;
  clientName: string;
  projectTitle: string;
  totalUsd: number;
  whatsappNumber: string;
  autoPrint?: boolean;
}) {
  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => window.print(), 350);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  const waTarget = normalizeWhatsappNumber(whatsappNumber) || '584248653861';
  const waMessage = encodeURIComponent(
    `Hola Ronald, revisé la cotización ${quoteNumber} para ${clientName} (${
      projectTitle || 'RAQ Servicios'
    }) por ${formatUSD(totalUsd)} y quiero aprobarla / coordinar.`
  );
  const waHref = `https://wa.me/${waTarget}?text=${waMessage}`;

  const handleShareNative = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `Cotización ${quoteNumber} · RAQ Servicios`,
          text: `Cotización ${quoteNumber} para ${clientName} (${formatUSD(totalUsd)})`,
          url: window.location.href,
        });
        return;
      } catch {
        // usuario canceló compartir
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignorar
    }
  };

  return (
    <div className="no-print sticky bottom-0 z-30 bg-[#0D0E12]/95 backdrop-blur-xl border-t border-white/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] mt-6">
      <div className="max-w-[820px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="hidden sm:block text-xs text-zinc-400">
          Cotización oficial <strong className="text-white">{quoteNumber}</strong> ·{' '}
          <strong className="text-[#FF7E47]">{formatUSD(totalUsd)}</strong>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold transition-colors"
          >
            <Printer size={15} />
            <span>Descargar / PDF</span>
          </button>

          <button
            type="button"
            onClick={handleShareNative}
            className="inline-flex items-center justify-center p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 transition-colors"
            title="Compartir enlace"
          >
            <Share2 size={15} />
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold shadow-lg shadow-emerald-600/25 transition-colors"
          >
            <MessageCircle size={15} />
            <span>Aprobar por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { RaqLogoF2 } from '@/components/BrandMarks';
import {
  computeQuoteTotals,
  formatBs,
  formatDateES,
  formatUSD,
  splitLinesClean,
  type CotizadorQuote,
  type QuoteLineItem,
} from '@/lib/cotizador-types';

function InterBlueLogo({ className = 'w-[62px] h-[22px]' }: { className?: string }) {
  return (
    <svg
      width="84"
      height="30"
      viewBox="0 0 84 30"
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 block ${className}`}
      aria-label="Inter"
    >
      <text
        x="0"
        y="24"
        fontFamily="'Geom', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif"
        fontWeight="800"
        fontSize="27"
        letterSpacing="-1.2"
        fill="#0057B8"
      >
        inter
      </text>
      <circle cx="4.5" cy="4.2" r="2.8" fill="#00AEEF" />
    </svg>
  );
}

function ItemsTable({
  items,
  sectionTitle,
  badgeText,
  badgeDark,
  subtotal,
}: {
  items: QuoteLineItem[];
  sectionTitle?: string;
  badgeText?: string;
  badgeDark?: boolean;
  subtotal?: number;
}) {
  return (
    <section className="space-y-2.5">
      {sectionTitle && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-1 h-4 rounded-sm bg-[#FF4D00] shrink-0" />
            <h3 className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wide text-[#141416]">
              {sectionTitle}
            </h3>
            {badgeText && (
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  badgeDark
                    ? 'bg-zinc-100 text-zinc-800 border-zinc-300'
                    : 'bg-[#FFF0E8] text-[#C2410C] border-[#FDBA74]'
                }`}
              >
                {badgeText}
              </span>
            )}
          </div>
          {typeof subtotal === 'number' && (
            <span className="text-xs font-extrabold text-zinc-700">
              Subtotal: <strong className="text-[#141416]">{formatUSD(subtotal)}</strong>
            </span>
          )}
        </div>
      )}

      {/* Vista Tabla (Desktop / Tablet / Impresión PDF) */}
      <div className="hidden sm:block print:block overflow-hidden rounded-lg border border-zinc-200">
        <table className="w-full border-collapse text-left text-[12px]">
          <thead>
            <tr className="bg-[#141416] text-white text-[10px] font-extrabold uppercase tracking-wider">
              <th className="py-2.5 px-3 w-[12%]">Cant.</th>
              <th className="py-2.5 px-3 w-[56%]">Concepto / Especificación</th>
              <th className="py-2.5 px-3 w-[16%] text-right">P. Unit.</th>
              <th className="py-2.5 px-3 w-[16%] text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => (
              <tr
                key={it.id || idx}
                className={`border-b border-zinc-200 last:border-b-0 ${
                  idx % 2 === 1 ? 'bg-zinc-50/80' : 'bg-white'
                }`}
              >
                <td className="py-2.5 px-3 align-top font-bold text-zinc-800 whitespace-nowrap">
                  {it.qty} <span className="text-zinc-500 font-semibold">{it.unit}</span>
                </td>
                <td className="py-2.5 px-3 align-top">
                  <div className="font-extrabold text-[#141416] leading-snug">{it.name}</div>
                  {it.description && (
                    <div className="text-[11px] text-zinc-600 mt-0.5 leading-relaxed whitespace-pre-line">
                      {it.description}
                    </div>
                  )}
                </td>
                <td className="py-2.5 px-3 align-top text-right font-semibold text-zinc-700 whitespace-nowrap">
                  {formatUSD(it.unitPrice)}
                </td>
                <td className="py-2.5 px-3 align-top text-right font-extrabold text-[#141416] whitespace-nowrap">
                  {formatUSD((Number(it.qty) || 0) * (Number(it.unitPrice) || 0))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vista Tarjetas Sin Zoom (Solo Celular en pantalla; al imprimir usa la tabla formal) */}
      <div className="sm:hidden print:hidden space-y-2">
        {items.map((it, idx) => (
          <div
            key={it.id || idx}
            className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 space-y-1"
          >
            <div className="flex items-start justify-between gap-2 min-w-0">
              <div className="font-extrabold text-[13px] text-[#141416] leading-snug min-w-0 break-words">
                {it.name}
              </div>
              <div className="font-extrabold text-[13px] text-[#FF4D00] whitespace-nowrap shrink-0">
                {formatUSD((Number(it.qty) || 0) * (Number(it.unitPrice) || 0))}
              </div>
            </div>
            {it.description && (
              <p className="text-[11.5px] text-zinc-600 leading-relaxed whitespace-pre-line break-words">
                {it.description}
              </p>
            )}
            <div className="text-[11px] font-semibold text-zinc-500 pt-0.5">
              {it.qty} {it.unit} × {formatUSD(it.unitPrice)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function QuoteDocument({ quote }: { quote: CotizadorQuote }) {
  const totals = computeQuoteTotals(quote.items, quote.discountUsd, {
    enabled: quote.cashDiscountEnabled,
    mode: quote.cashDiscountMode,
    value: quote.cashDiscountValue,
  });
  const equipmentItems = quote.items.filter((i) => i.type === 'equipment');
  const serviceItems = quote.items.filter((i) => i.type !== 'equipment');
  const shouldSeparate = quote.separateSections && (equipmentItems.length > 0 || serviceItems.length > 0);

  const showWorkDesc = quote.workDescEnabled && Boolean(quote.projectSummary?.trim());
  const turnkeyLines = quote.turnkeyEnabled ? splitLinesClean(quote.turnkeyText) : [];
  const paymentLines = quote.paymentEnabled ? splitLinesClean(quote.paymentText) : [];
  const conditionLines = quote.conditionsEnabled ? splitLinesClean(quote.conditionsText) : [];
  const warrantyLines = quote.warrantyEnabled ? splitLinesClean(quote.warrantyText) : [];
  const showCashIncentive = quote.cashDiscountEnabled && totals.cashDiscountAmount > 0;

  const hasInfoBlocks =
    turnkeyLines.length > 0 ||
    paymentLines.length > 0 ||
    conditionLines.length > 0 ||
    warrantyLines.length > 0;

  const h = quote.header;

  return (
    <article className="quote-print-sheet w-full max-w-[820px] mx-auto bg-white text-[#141416] rounded-2xl print:rounded-xl shadow-2xl print:shadow-none border border-zinc-200 overflow-hidden flex flex-col">
      {/* ENCABEZADO EJECUTIVO FASE 2 */}
      <header className="quote-print-header bg-[#141416] text-white px-5 py-6 sm:px-8 sm:py-7 border-b-4 border-[#FF4D00]">
        <div className="quote-print-top flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <RaqLogoF2 className="w-[108px] h-[44px] sm:w-[128px] sm:h-[52px]" />
            <span className="no-print sm:hidden text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#FF4D00]/20 text-[#FF7E47] border border-[#FF4D00]/40">
              {quote.quoteNumber}
            </span>
          </div>
          <div className="quote-print-titles sm:text-right">
            {h.kicker && (
              <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FF6B2B]">
                {h.kicker}
              </div>
            )}
            <h1 className="text-lg sm:text-[21px] font-extrabold leading-tight mt-1 text-white">
              {quote.projectTitle || 'Cotización de Servicios y Soluciones Tecnológicas'}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center sm:justify-end gap-2">
              <span className="hidden sm:inline-block print:inline-block text-[11px] font-extrabold tracking-wider text-zinc-300">
                COTIZACIÓN N° <span className="text-[#FF7E47]">{quote.quoteNumber}</span>
              </span>
              {quote.turnkeyEnabled && (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FF4D00] text-white">
                  ✓ Trabajo Llave en Mano
                </span>
              )}
            </div>
          </div>
        </div>

        {/* BARRA DE METADATOS */}
        <div className="quote-print-meta mt-5 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="min-w-0">
            <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-zinc-400">
              Cliente / Razón Social
            </div>
            <div className="font-bold text-white mt-0.5 leading-snug break-words">{quote.clientName}</div>
            {quote.clientAddress && (
              <div className="text-[11px] text-zinc-400 mt-0.5 break-words">{quote.clientAddress}</div>
            )}
          </div>

          <div>
            <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-zinc-400">
              RIF / Cédula · Contacto
            </div>
            <div className="font-bold text-white mt-0.5">
              {quote.clientDoc || 'No especificado'}
            </div>
            {quote.clientPhone && (
              <div className="text-[11px] text-zinc-300 mt-0.5">{quote.clientPhone}</div>
            )}
          </div>

          <div>
            <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-zinc-400">
              Fecha / Validez
            </div>
            <div className="font-bold text-white mt-0.5">{formatDateES(quote.issueDate)}</div>
            <div className="text-[11px] text-zinc-300 mt-0.5">
              Vigencia: {quote.validity || '7 días continuos'}
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-zinc-400">
              Especialista Responsable
            </div>
            <div className="font-bold text-white mt-0.5 leading-snug">{h.specialistName}</div>
            <div className="text-[11px] text-zinc-300 mt-0.5">{h.phonePrimary}</div>
          </div>
        </div>
      </header>

      {/* CUERPO DEL DOCUMENTO */}
      <div className="quote-print-body px-5 py-6 sm:px-8 sm:py-7 space-y-6 flex-1">
        {/* DESCRIPCIÓN DEL TRABAJO A REALIZAR (SOLO SI ESTÁ ACTIVADA Y TIENE TEXTO) */}
        {showWorkDesc && (
          <section className="rounded-xl bg-[#F8F8FA] border border-zinc-200 border-l-4 border-l-[#FF4D00] p-4 break-inside-avoid">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#141416] mb-1">
              Descripción del Trabajo a Realizar
            </div>
            <p className="text-xs text-zinc-700 leading-relaxed whitespace-pre-line">
              {quote.projectSummary}
            </p>
          </section>
        )}

        {/* TABLAS DE ÍTEMS (UNIFICADA O SEPARADA EN EQUIPOS + SERVICIOS) */}
        {shouldSeparate ? (
          <div className="space-y-5">
            {equipmentItems.length > 0 && (
              <ItemsTable
                items={equipmentItems}
                sectionTitle="Equipos y Materiales"
                badgeText={`${equipmentItems.length} ítem${equipmentItems.length === 1 ? '' : 's'}`}
                subtotal={totals.subtotalEquipment}
              />
            )}
            {serviceItems.length > 0 && (
              <ItemsTable
                items={serviceItems}
                sectionTitle="Servicios e Ingeniería"
                badgeText={`${serviceItems.length} ítem${serviceItems.length === 1 ? '' : 's'}`}
                badgeDark
                subtotal={totals.subtotalServices}
              />
            )}
          </div>
        ) : (
          <ItemsTable items={quote.items} sectionTitle="Detalle de la Cotización" />
        )}

        {/* BLOQUE DE CONDICIONES + INVERSIÓN TOTAL (PROTEGIDO CONTRA CORTES DE PÁGINA) */}
        <section
          className={`${
            hasInfoBlocks
              ? 'quote-print-invest grid grid-cols-1 md:grid-cols-[1.18fr_0.82fr]'
              : 'quote-print-invest-single grid grid-cols-1'
          } gap-4 break-inside-avoid`}
        >
          {hasInfoBlocks && (
            <div className="space-y-3">
              {turnkeyLines.length > 0 && (
                <div className="rounded-xl bg-[#FFF6F0] border border-[#FF4D00]/40 p-4">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C] mb-1.5">
                    <span className="w-1 h-3.5 rounded-sm bg-[#FF4D00]" />
                    Modalidad: Trabajo Llave en Mano · Sin Sorpresas
                  </div>
                  <div className="space-y-1 text-[11.5px] text-zinc-800 leading-relaxed">
                    {turnkeyLines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              {paymentLines.length > 0 && (
                <div className="rounded-xl bg-[#FAFAFB] border border-zinc-200 p-4">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#141416] mb-2">
                    <span className="w-1 h-3.5 rounded-sm bg-[#FF4D00]" />
                    Formas de Pago
                  </div>
                  <ul className="space-y-1.5 text-[11.5px] text-zinc-700 leading-relaxed">
                    {paymentLines.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#FF4D00] text-[9px] mt-1 shrink-0">■</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {conditionLines.length > 0 && (
                <div className="rounded-xl bg-[#FAFAFB] border border-zinc-200 p-4">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#141416] mb-2">
                    <span className="w-1 h-3.5 rounded-sm bg-[#FF4D00]" />
                    Condiciones Generales
                  </div>
                  <ul className="space-y-1.5 text-[11.5px] text-zinc-700 leading-relaxed">
                    {conditionLines.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#FF4D00] text-[9px] mt-1 shrink-0">■</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {warrantyLines.length > 0 && (
                <div className="rounded-xl bg-[#FFF8F5] border border-[#FF4D00]/30 p-4">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C] mb-2">
                    <span className="w-1 h-3.5 rounded-sm bg-[#FF4D00]" />
                    Garantía
                  </div>
                  <ul className="space-y-1.5 text-[11.5px] text-zinc-800 leading-relaxed">
                    {warrantyLines.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#FF4D00] text-[9px] mt-1 shrink-0">■</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TARJETA DE INVERSIÓN TOTAL */}
          <div
            className={`rounded-xl bg-[#141416] text-white p-5 border-t-4 border-[#FF4D00] flex flex-col justify-between ${
              !hasInfoBlocks ? 'md:max-w-sm md:ml-auto w-full' : ''
            }`}
          >
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FF7E47]">
                Inversión Total · USD
              </div>

              {/* Desglose de subtotales cuando se separa Equipos y Servicios o cuando hay descuento */}
              {(shouldSeparate || totals.discountUsd > 0) && (
                <div className="mt-3 pb-3 border-b border-white/15 space-y-1.5 text-xs">
                  {shouldSeparate && equipmentItems.length > 0 && (
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Equipos y Materiales</span>
                      <span className="font-bold text-white">
                        {formatUSD(totals.subtotalEquipment)}
                      </span>
                    </div>
                  )}
                  {shouldSeparate && serviceItems.length > 0 && (
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Servicios e Ingeniería</span>
                      <span className="font-bold text-white">
                        {formatUSD(totals.subtotalServices)}
                      </span>
                    </div>
                  )}
                  {!shouldSeparate && totals.discountUsd > 0 && (
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Subtotal</span>
                      <span className="font-bold text-white">{formatUSD(totals.gross)}</span>
                    </div>
                  )}
                  {totals.discountUsd > 0 && (
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>Descuento aplicado</span>
                      <span className="font-bold">-{formatUSD(totals.discountUsd)}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-white mt-2.5">
                {formatUSD(totals.totalUsd)}
              </div>

              {quote.showBs && quote.bcvRate > 0 && (
                <div className="mt-1.5 text-xs text-zinc-300">
                  Ref. Tasa BCV ({quote.bcvRate.toFixed(2)}):{' '}
                  <strong className="text-white">
                    {formatBs(totals.totalUsd * quote.bcvRate)}
                  </strong>
                </div>
              )}

              {/* INCENTIVO OPCIONAL POR PAGO EN DIVISAS ($) */}
              {showCashIncentive && (
                <div className="mt-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-emerald-300">
                      Precio Especial en Divisas ($)
                    </span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200">
                      {quote.cashDiscountMode === 'percent'
                        ? `-${quote.cashDiscountValue}%`
                        : `-${formatUSD(totals.cashDiscountAmount)}`}
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-300 tracking-tight">
                    {formatUSD(totals.cashTotalUsd)}
                  </div>
                  <div className="text-[10px] text-emerald-100/85 leading-snug">
                    Ahorras <strong>{formatUSD(totals.cashDiscountAmount)}</strong>
                    {quote.cashDiscountNote ? ` · ${quote.cashDiscountNote}` : ''}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/15 text-[10.5px] text-zinc-400 leading-relaxed">
              <div className="font-bold text-zinc-200">
                {h.legalName} · RIF {h.rif}
              </div>
              {h.taxNote && <div className="mt-0.5">{h.taxNote}</div>}
            </div>
          </div>
        </section>
      </div>

      {/* PIE CORPORATIVO */}
      <footer className="quote-print-footer bg-[#F4F4F6] border-t border-zinc-200 px-5 py-4 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px] text-zinc-600">
        <div className="leading-relaxed">
          <strong className="text-[#141416]">{h.brandName}</strong> · {h.legalName} (RIF: {h.rif})
          {h.location ? ` · ${h.location}` : ''}
          <br />
          Telf.:{' '}
          <strong className="text-[#141416]">
            {h.phonePrimary}
            {h.phoneSecondary ? ` / ${h.phoneSecondary}` : ''}
          </strong>
          {h.email ? (
            <>
              {' '}
              · <strong className="text-[#141416]">{h.email}</strong>
            </>
          ) : null}
          {h.website ? ` · ${h.website}` : ''}
          {h.instagram ? ` · ${h.instagram}` : ''}
        </div>

        {h.showInterBadge && (
          <div className="flex items-center gap-2.5 sm:border-l print:border-l sm:border-zinc-300 print:border-zinc-300 sm:pl-4 print:pl-4 shrink-0">
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-500 text-right leading-tight">
              Aliado
              <br />
              Comercial
            </span>
            <InterBlueLogo className="w-[62px] h-[22px]" />
          </div>
        )}
      </footer>
    </article>
  );
}

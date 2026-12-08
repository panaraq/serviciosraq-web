export type QuoteItemType = 'equipment' | 'service';
export type CashDiscountMode = 'percent' | 'fixed';

export type QuoteStatus = 'Borrador' | 'Enviada' | 'Aprobada' | 'Rechazada' | 'Vencida';

export const QUOTE_STATUSES: QuoteStatus[] = [
  'Borrador',
  'Enviada',
  'Aprobada',
  'Rechazada',
  'Vencida',
];

export interface QuoteHeaderSnapshot {
  kicker: string;
  brandName: string;
  legalName: string;
  rif: string;
  specialistName: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string;
  email: string;
  website: string;
  instagram: string;
  location: string;
  showInterBadge: boolean;
  taxNote: string;
}

export interface CotizadorSettings extends QuoteHeaderSnapshot {
  quotePrefix: string;
  nextNumber: number;
  defaultValidity: string;
  defaultBcvRate: number;
  defaultPaymentEnabled: boolean;
  defaultPaymentText: string;
  defaultConditionsEnabled: boolean;
  defaultConditionsText: string;
  defaultWarrantyEnabled: boolean;
  defaultWarrantyText: string;
  defaultSeparateSections: boolean;
  defaultCashDiscountEnabled: boolean;
  defaultCashDiscountMode: CashDiscountMode;
  defaultCashDiscountValue: number;
  defaultCashDiscountNote: string;
  defaultTurnkeyEnabled: boolean;
  defaultTurnkeyText: string;
}

export interface CotizadorClient {
  id: string;
  name: string;
  docId: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CotizadorCatalogItem {
  id: string;
  name: string;
  itemType: QuoteItemType;
  category: string;
  unit: string;
  unitPrice: number;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuoteLineItem {
  id: string;
  type: QuoteItemType;
  name: string;
  description: string;
  unit: string;
  qty: number;
  unitPrice: number;
}

export interface CotizadorQuote {
  id: string;
  quoteNumber: string;
  seqNumber: number;
  shareSlug: string;
  issueDate: string; // YYYY-MM-DD
  validity: string;
  status: QuoteStatus;
  clientId: string | null;
  clientName: string;
  clientDoc: string;
  clientPhone: string;
  clientAddress: string;
  clientEmail: string;
  projectTitle: string;
  projectSummary: string;
  workDescEnabled: boolean;
  turnkeyEnabled: boolean;
  turnkeyText: string;
  separateSections: boolean;
  items: QuoteLineItem[];
  subtotalEquipment: number;
  subtotalServices: number;
  discountUsd: number;
  totalUsd: number;
  cashDiscountEnabled: boolean;
  cashDiscountMode: CashDiscountMode;
  cashDiscountValue: number;
  cashDiscountAmount: number;
  cashTotalUsd: number;
  cashDiscountNote: string;
  showBs: boolean;
  bcvRate: number;
  paymentEnabled: boolean;
  paymentText: string;
  conditionsEnabled: boolean;
  conditionsText: string;
  warrantyEnabled: boolean;
  warrantyText: string;
  header: QuoteHeaderSnapshot;
  createdAt?: string;
  updatedAt?: string;
}

export interface SaveQuotePayload {
  id?: string;
  issueDate: string;
  validity: string;
  status: QuoteStatus;
  clientId?: string | null;
  clientName: string;
  clientDoc: string;
  clientPhone: string;
  clientAddress: string;
  clientEmail: string;
  saveClientToDirectory?: boolean;
  projectTitle: string;
  projectSummary: string;
  workDescEnabled: boolean;
  turnkeyEnabled: boolean;
  turnkeyText: string;
  separateSections: boolean;
  items: QuoteLineItem[];
  discountUsd: number;
  cashDiscountEnabled: boolean;
  cashDiscountMode: CashDiscountMode;
  cashDiscountValue: number;
  cashDiscountNote: string;
  showBs: boolean;
  bcvRate: number;
  paymentEnabled: boolean;
  paymentText: string;
  conditionsEnabled: boolean;
  conditionsText: string;
  warrantyEnabled: boolean;
  warrantyText: string;
  header: QuoteHeaderSnapshot;
}

export const DEFAULT_COTIZADOR_SETTINGS: CotizadorSettings = {
  kicker: 'Propuesta Técnica y Comercial',
  brandName: 'RAQ Servicios',
  legalName: 'EMPRENDIMIENTO RONALD QUEZADA',
  rif: 'J-50887206-1',
  specialistName: 'Ronald Quezada · Gerente de Servicios',
  phonePrimary: '0424-865.38.61',
  phoneSecondary: '0424-807.21.67',
  whatsappNumber: '584248653861',
  email: 'ronald@serviciosraq.com',
  website: 'serviciosraq.com',
  instagram: '@raqservicios',
  location: 'Porlamar, Isla de Margarita · Estado Nueva Esparta',
  showInterBadge: true,
  taxNote:
    'Precios exentos de IVA · Régimen Puerto Libre (Estado Nueva Esparta) · Contribuyente Formal',
  quotePrefix: 'COT-2026-',
  nextNumber: 1,
  defaultValidity: '7 días continuos',
  defaultBcvRate: 52.0,
  defaultPaymentEnabled: true,
  defaultPaymentText:
    'Divisas USD (efectivo / Zelle) · Pago Móvil o Transferencia Bancaria a tasa oficial BCV del día.\nModalidad: 60% de anticipo para inicio y procura · 40% al culminar pruebas y entrega conforme.',
  defaultConditionsEnabled: true,
  defaultConditionsText:
    'Tiempo estimado de ejecución acordado según disponibilidad técnica.\nNo incluye obra civil mayor ni acometidas eléctricas 110V salvo que se indiquen expresamente.\nOferta sujeta a disponibilidad de equipos al momento de confirmar el anticipo.',
  defaultWarrantyEnabled: false,
  defaultWarrantyText:
    'Garantía directa RAQ en instalación, configuración y puesta en marcha en Isla de Margarita. Equipos cubiertos según garantía del fabricante.',
  defaultSeparateSections: false,
  defaultCashDiscountEnabled: false,
  defaultCashDiscountMode: 'percent',
  defaultCashDiscountValue: 10,
  defaultCashDiscountNote: 'Aplica pagando en divisas ($ USD efectivo o Zelle).',
  defaultTurnkeyEnabled: false,
  defaultTurnkeyText:
    'Esta propuesta se ejecuta bajo modalidad Trabajo Llave en Mano: entregamos la solución 100% operativa, sin sorpresas ni cargos ocultos. Cualquier imprevisto técnico menor dentro del alcance acordado será asumido directamente por RAQ Servicios.',
};

export function extractHeaderSnapshot(s: QuoteHeaderSnapshot): QuoteHeaderSnapshot {
  return {
    kicker: s.kicker ?? DEFAULT_COTIZADOR_SETTINGS.kicker,
    brandName: s.brandName ?? DEFAULT_COTIZADOR_SETTINGS.brandName,
    legalName: s.legalName ?? DEFAULT_COTIZADOR_SETTINGS.legalName,
    rif: s.rif ?? DEFAULT_COTIZADOR_SETTINGS.rif,
    specialistName: s.specialistName ?? DEFAULT_COTIZADOR_SETTINGS.specialistName,
    phonePrimary: s.phonePrimary ?? DEFAULT_COTIZADOR_SETTINGS.phonePrimary,
    phoneSecondary: s.phoneSecondary ?? DEFAULT_COTIZADOR_SETTINGS.phoneSecondary,
    whatsappNumber: s.whatsappNumber ?? DEFAULT_COTIZADOR_SETTINGS.whatsappNumber,
    email: s.email ?? DEFAULT_COTIZADOR_SETTINGS.email,
    website: s.website ?? DEFAULT_COTIZADOR_SETTINGS.website,
    instagram: s.instagram ?? DEFAULT_COTIZADOR_SETTINGS.instagram,
    location: s.location ?? DEFAULT_COTIZADOR_SETTINGS.location,
    showInterBadge: s.showInterBadge ?? true,
    taxNote: s.taxNote ?? DEFAULT_COTIZADOR_SETTINGS.taxNote,
  };
}

export function round2(n: number): number {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function computeQuoteTotals(
  items: QuoteLineItem[],
  discountUsd = 0,
  cashOpts?: { enabled?: boolean; mode?: CashDiscountMode; value?: number }
) {
  let subtotalEquipment = 0;
  let subtotalServices = 0;

  for (const item of items) {
    const line = round2((Number(item.qty) || 0) * (Number(item.unitPrice) || 0));
    if (item.type === 'equipment') {
      subtotalEquipment += line;
    } else {
      subtotalServices += line;
    }
  }

  subtotalEquipment = round2(subtotalEquipment);
  subtotalServices = round2(subtotalServices);
  const gross = round2(subtotalEquipment + subtotalServices);
  const discount = Math.max(0, Math.min(gross, round2(discountUsd)));
  const totalUsd = round2(Math.max(0, gross - discount));

  let cashDiscountAmount = 0;
  let cashTotalUsd = totalUsd;
  const rawCashVal = Number(cashOpts?.value) || 0;
  if (cashOpts?.enabled && rawCashVal > 0 && totalUsd > 0) {
    if (cashOpts.mode === 'fixed') {
      cashDiscountAmount = round2(Math.min(totalUsd, Math.max(0, rawCashVal)));
    } else {
      const pct = Math.min(100, Math.max(0, rawCashVal));
      cashDiscountAmount = round2(totalUsd * (pct / 100));
    }
    cashTotalUsd = round2(Math.max(0, totalUsd - cashDiscountAmount));
  }

  return {
    subtotalEquipment,
    subtotalServices,
    gross,
    discountUsd: discount,
    totalUsd,
    cashDiscountAmount,
    cashTotalUsd,
  };
}

export function formatUSD(amount: number): string {
  return (
    '$' +
    (Number(amount) || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatBs(amount: number): string {
  return (
    'Bs. ' +
    (Number(amount) || 0).toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatQuoteNumber(prefix: string, seq: number): string {
  const cleanPrefix = (prefix || 'COT-2026-').trim();
  return `${cleanPrefix}${String(Math.max(1, Math.floor(seq))).padStart(4, '0')}`;
}

export function getVenezuelaTodayISO(): string {
  // Venezuela es UTC-4 fijo (sin horario de verano)
  const now = new Date(Date.now() - 4 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

export function formatDateES(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];
  const m = parseInt(parts[1], 10) - 1;
  return `${parts[2]} ${months[m] ?? parts[1]} ${parts[0]}`;
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = (raw || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) {
    return '58' + digits.slice(1);
  }
  if (digits.length === 10 && digits.startsWith('4')) {
    return '58' + digits;
  }
  return digits;
}

export function splitLinesClean(text: string): string[] {
  return (text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FilePlus2,
  History,
  Users,
  Package,
  Settings,
  Save,
  Loader2,
  LogOut,
  Globe,
  Plus,
  Trash2,
  Copy,
  Eye,
  Printer,
  MessageCircle,
  ExternalLink,
  Check,
  Search,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  BookmarkPlus,
  Layers,
  Wrench,
  Cpu,
  X,
  RotateCcw,
} from 'lucide-react';
import { logout } from '@/actions/auth.actions';
import {
  deleteCatalogItemAction,
  deleteClientAction,
  deleteQuoteAction,
  loadCotizadorBootstrapAction,
  saveCatalogItemAction,
  saveClientAction,
  saveQuoteAction,
  saveSettingsAction,
  updateQuoteStatusAction,
} from '@/actions/cotizador.actions';
import {
  DEFAULT_COTIZADOR_SETTINGS,
  QUOTE_STATUSES,
  computeQuoteTotals,
  extractHeaderSnapshot,
  formatBs,
  formatDateES,
  formatQuoteNumber,
  formatUSD,
  getVenezuelaTodayISO,
  normalizeWhatsappNumber,
  type CashDiscountMode,
  type CotizadorCatalogItem,
  type CotizadorClient,
  type CotizadorQuote,
  type CotizadorSettings,
  type QuoteHeaderSnapshot,
  type QuoteItemType,
  type QuoteLineItem,
  type QuoteStatus,
} from '@/lib/cotizador-types';
import { RaqLogoF2 } from '@/components/BrandMarks';
import { QuoteDocument } from '@/components/QuoteDocument';

type TabKey = 'nueva' | 'historial' | 'clientes' | 'catalogo' | 'ajustes';
type DateBucket = 'todas' | 'hoy' | 'semana' | 'mes' | 'rango';

function Toggle({ active, onChange }: { active: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!active)}
      aria-pressed={active}
      className={`relative w-12 h-6 rounded-full transition-all duration-200 focus:outline-none shrink-0 ${
        active ? 'bg-[#FF4D00] shadow-md shadow-[#FF4D00]/30' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${
          active ? 'left-6' : 'left-0.5'
        }`}
      />
    </button>
  );
}

interface QuoteDraft {
  id?: string;
  quoteNumber?: string;
  shareSlug?: string;
  issueDate: string;
  validity: string;
  status: QuoteStatus;
  clientId: string | null;
  clientName: string;
  clientDoc: string;
  clientPhone: string;
  clientAddress: string;
  clientEmail: string;
  saveClientToDirectory: boolean;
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

function makeFreshDraft(s: CotizadorSettings): QuoteDraft {
  return {
    issueDate: getVenezuelaTodayISO(),
    validity: s.defaultValidity || '7 días continuos',
    status: 'Enviada',
    clientId: null,
    clientName: '',
    clientDoc: '',
    clientPhone: '',
    clientAddress: '',
    clientEmail: '',
    saveClientToDirectory: true,
    projectTitle: '',
    projectSummary: '',
    workDescEnabled: false,
    turnkeyEnabled: s.defaultTurnkeyEnabled,
    turnkeyText: s.defaultTurnkeyText,
    separateSections: s.defaultSeparateSections,
    items: [],
    discountUsd: 0,
    cashDiscountEnabled: s.defaultCashDiscountEnabled,
    cashDiscountMode: s.defaultCashDiscountMode,
    cashDiscountValue: s.defaultCashDiscountValue,
    cashDiscountNote: s.defaultCashDiscountNote,
    showBs: false,
    bcvRate: s.defaultBcvRate || 52.0,
    paymentEnabled: s.defaultPaymentEnabled,
    paymentText: s.defaultPaymentText,
    conditionsEnabled: s.defaultConditionsEnabled,
    conditionsText: s.defaultConditionsText,
    warrantyEnabled: s.defaultWarrantyEnabled,
    warrantyText: s.defaultWarrantyText,
    header: extractHeaderSnapshot(s),
  };
}

function normalizeDocKey(raw: string): string {
  return (raw || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeDocDigits(raw: string): string {
  return (raw || '').replace(/\D/g, '');
}

function statusPillClasses(status: QuoteStatus): string {
  switch (status) {
    case 'Aprobada':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    case 'Enviada':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
    case 'Borrador':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    case 'Rechazada':
      return 'bg-red-500/15 text-red-300 border-red-500/35';
    default:
      return 'bg-zinc-500/15 text-zinc-300 border-zinc-500/35';
  }
}

export default function CotizadorApp() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('nueva');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [settings, setSettings] = useState<CotizadorSettings>(DEFAULT_COTIZADOR_SETTINGS);
  const [clients, setClients] = useState<CotizadorClient[]>([]);
  const [catalog, setCatalog] = useState<CotizadorCatalogItem[]>([]);
  const [quotes, setQuotes] = useState<CotizadorQuote[]>([]);

  // Borrador activo de cotización
  const [draft, setDraft] = useState<QuoteDraft>(() => makeFreshDraft(DEFAULT_COTIZADOR_SETTINGS));
  const [lastSavedQuote, setLastSavedQuote] = useState<CotizadorQuote | null>(null);
  const [catalogQuickFilter, setCatalogQuickFilter] = useState<'all' | QuoteItemType>('all');
  const [showHeaderOverride, setShowHeaderOverride] = useState(false);
  const [docFocused, setDocFocused] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [previewQuote, setPreviewQuote] = useState<CotizadorQuote | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Filtros de Historial
  const [histSearch, setHistSearch] = useState('');
  const [histBucket, setHistBucket] = useState<DateBucket>('todas');
  const [histFrom, setHistFrom] = useState('');
  const [histTo, setHistTo] = useState('');
  const [histStatus, setHistStatus] = useState<'all' | QuoteStatus>('all');
  const [groupByClient, setGroupByClient] = useState(false);

  // Formularios de Clientes y Catálogo
  const [clientSearch, setClientSearch] = useState('');
  const [clientForm, setClientForm] = useState<Omit<CotizadorClient, 'id'> & { id?: string }>({
    name: '',
    docId: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });
  const [savingClient, setSavingClient] = useState(false);

  const [catTabFilter, setCatTabFilter] = useState<'all' | QuoteItemType>('all');
  const [catForm, setCatForm] = useState<Omit<CotizadorCatalogItem, 'id'> & { id?: string }>({
    name: '',
    itemType: 'service',
    category: 'General',
    unit: 'und.',
    unitPrice: 0,
    description: '',
  });
  const [savingCat, setSavingCat] = useState(false);

  const [savingSettings, setSavingSettings] = useState(false);

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    loadCotizadorBootstrapAction().then((res) => {
      if (res.success && res.settings) {
        setSettings(res.settings);
        setClients(res.clients ?? []);
        setCatalog(res.catalog ?? []);
        setQuotes(res.quotes ?? []);
        setDraft(makeFreshDraft(res.settings));
      } else {
        notify('err', res.error || 'No se pudo cargar el cotizador.');
      }
      setLoading(false);
    });
  }, []);

  const totals = useMemo(
    () =>
      computeQuoteTotals(draft.items, draft.discountUsd, {
        enabled: draft.cashDiscountEnabled,
        mode: draft.cashDiscountMode,
        value: draft.cashDiscountValue,
      }),
    [
      draft.items,
      draft.discountUsd,
      draft.cashDiscountEnabled,
      draft.cashDiscountMode,
      draft.cashDiscountValue,
    ]
  );

  const nextCorrelativeLabel = useMemo(
    () => formatQuoteNumber(settings.quotePrefix, settings.nextNumber),
    [settings.quotePrefix, settings.nextNumber]
  );

  const buildShareUrl = (slug: string) => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/c/${slug}`;
    }
    return `https://www.serviciosraq.com/c/${slug}`;
  };

  const buildWhatsappHrefForQuote = (q: CotizadorQuote) => {
    const url = buildShareUrl(q.shareSlug);
    const phone = normalizeWhatsappNumber(q.clientPhone);
    const cashLine =
      q.cashDiscountEnabled && q.cashDiscountAmount > 0
        ? `\nPrecio especial pagando en divisas ($): *${formatUSD(q.cashTotalUsd)}*`
        : '';
    const msg = encodeURIComponent(
      `Hola ${q.clientName},\nTe comparto la cotización *${q.quoteNumber}* de *${
        q.header.brandName || 'RAQ Servicios'
      }* (${q.projectTitle || 'Propuesta Comercial'}) por *${formatUSD(
        q.totalUsd
      )}*.${cashLine}\n\nPuedes revisarla y descargar el PDF aquí:\n${url}`
    );
    return phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
  };

  const copyShareLink = async (slug: string) => {
    const url = buildShareUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      notify('ok', `Enlace copiado: ${url}`);
      setTimeout(() => setCopiedSlug(null), 2500);
    } catch {
      notify('err', 'No se pudo copiar automáticamente. Ábrelo y copia desde el navegador.');
    }
  };

  // --- MANEJO DE BORRADOR Y AUTOCOMPLETADO DE CLIENTE POR CÉDULA / RIF ---
  const applyMatchedClient = (found: CotizadorClient, keepTypedDoc?: string) => {
    setDraft((prev) => ({
      ...prev,
      clientId: found.id,
      clientDoc: keepTypedDoc !== undefined ? keepTypedDoc : found.docId,
      clientName: found.name,
      clientPhone: found.phone,
      clientAddress: found.address,
      clientEmail: found.email,
      saveClientToDirectory: false,
    }));
  };

  const clearLinkedClient = () => {
    setDraft((prev) => ({
      ...prev,
      clientId: null,
      clientDoc: '',
      clientName: '',
      clientPhone: '',
      clientAddress: '',
      clientEmail: '',
      saveClientToDirectory: true,
    }));
  };

  const handleClientDocChange = (rawValue: string) => {
    const key = normalizeDocKey(rawValue);
    const digits = normalizeDocDigits(rawValue);

    let exact: CotizadorClient | undefined;
    if (key.length >= 5) {
      exact = clients.find((c) => c.docId && normalizeDocKey(c.docId) === key);
    }
    if (!exact && digits.length >= 6) {
      const digitMatches = clients.filter(
        (c) => c.docId && normalizeDocDigits(c.docId) === digits
      );
      if (digitMatches.length === 1) {
        exact = digitMatches[0];
      }
    }

    if (exact) {
      applyMatchedClient(exact, rawValue);
      return;
    }

    setDraft((prev) => ({
      ...prev,
      clientDoc: rawValue,
      // Si cambió la cédula/RIF y ya no coincide con el cliente enlazado, se desvincula para permitir cliente nuevo
      clientId: prev.clientId ? null : prev.clientId,
      saveClientToDirectory: prev.clientId ? true : prev.saveClientToDirectory,
    }));
  };

  const docSuggestions = useMemo(() => {
    const key = normalizeDocKey(draft.clientDoc);
    if (key.length < 2) return [];
    const digits = normalizeDocDigits(draft.clientDoc);
    return clients
      .filter((c) => {
        if (!c.docId) return false;
        const cKey = normalizeDocKey(c.docId);
        const cDigits = normalizeDocDigits(c.docId);
        return cKey.includes(key) || (digits.length >= 2 && cDigits.includes(digits));
      })
      .slice(0, 6);
  }, [clients, draft.clientDoc]);

  const nameSuggestions = useMemo(() => {
    const q = draft.clientName.trim().toLowerCase();
    if (q.length < 2 || draft.clientId) return [];
    return clients
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [clients, draft.clientName, draft.clientId]);

  const handleAddCatalogToDraft = (item: CotizadorCatalogItem) => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `ln_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type: item.itemType,
          name: item.name,
          description: item.description,
          unit: item.unit,
          qty: 1,
          unitPrice: item.unitPrice,
        },
      ],
    }));
  };

  const handleAddBlankLine = (type: QuoteItemType) => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `ln_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type,
          name: '',
          description: '',
          unit: type === 'equipment' ? 'und.' : 'serv.',
          qty: 1,
          unitPrice: 0,
        },
      ],
    }));
  };

  const updateLine = (idx: number, patch: Partial<QuoteLineItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const removeLine = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const moveLine = (idx: number, dir: -1 | 1) => {
    setDraft((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.items.length) return prev;
      const copy = [...prev.items];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...prev, items: copy };
    });
  };

  const saveLineToCatalog = async (line: QuoteLineItem) => {
    if (!line.name.trim()) {
      notify('err', 'Escribe el nombre del ítem antes de guardarlo en el catálogo.');
      return;
    }
    const res = await saveCatalogItemAction({
      name: line.name,
      itemType: line.type,
      category: line.type === 'equipment' ? 'Equipos' : 'Servicios',
      unit: line.unit || 'und.',
      unitPrice: Number(line.unitPrice) || 0,
      description: line.description || '',
    });
    if (res.success && res.item) {
      setCatalog((prev) => [res.item!, ...prev]);
      notify('ok', `"${res.item.name}" guardado en tu catálogo reutilizable.`);
    } else {
      notify('err', res.error || 'No se pudo guardar en el catálogo.');
    }
  };

  const draftAsPreviewQuote = (): CotizadorQuote => ({
    id: draft.id || 'preview',
    quoteNumber: draft.quoteNumber || nextCorrelativeLabel,
    seqNumber: settings.nextNumber,
    shareSlug: draft.shareSlug || 'vista-previa',
    issueDate: draft.issueDate,
    validity: draft.validity,
    status: draft.status,
    clientId: draft.clientId,
    clientName: draft.clientName || 'Nombre del Cliente',
    clientDoc: draft.clientDoc,
    clientPhone: draft.clientPhone,
    clientAddress: draft.clientAddress,
    clientEmail: draft.clientEmail,
    projectTitle: draft.projectTitle || 'Propuesta Comercial',
    projectSummary: draft.projectSummary,
    workDescEnabled: draft.workDescEnabled,
    turnkeyEnabled: draft.turnkeyEnabled,
    turnkeyText: draft.turnkeyText,
    separateSections: draft.separateSections,
    items: draft.items,
    subtotalEquipment: totals.subtotalEquipment,
    subtotalServices: totals.subtotalServices,
    discountUsd: totals.discountUsd,
    totalUsd: totals.totalUsd,
    cashDiscountEnabled: draft.cashDiscountEnabled,
    cashDiscountMode: draft.cashDiscountMode,
    cashDiscountValue: draft.cashDiscountValue,
    cashDiscountAmount: totals.cashDiscountAmount,
    cashTotalUsd: totals.cashTotalUsd,
    cashDiscountNote: draft.cashDiscountNote,
    showBs: draft.showBs,
    bcvRate: draft.bcvRate,
    paymentEnabled: draft.paymentEnabled,
    paymentText: draft.paymentText,
    conditionsEnabled: draft.conditionsEnabled,
    conditionsText: draft.conditionsText,
    warrantyEnabled: draft.warrantyEnabled,
    warrantyText: draft.warrantyText,
    header: draft.header,
  });

  const handleSaveQuote = async () => {
    if (!draft.clientName.trim()) {
      notify('err', 'Indica el nombre o razón social del cliente.');
      return;
    }
    if (draft.items.length === 0) {
      notify('err', 'Agrega al menos un equipo o servicio.');
      return;
    }
    setSaving(true);
    const res = await saveQuoteAction({
      id: draft.id,
      issueDate: draft.issueDate,
      validity: draft.validity,
      status: draft.status,
      clientId: draft.clientId,
      clientName: draft.clientName,
      clientDoc: draft.clientDoc,
      clientPhone: draft.clientPhone,
      clientAddress: draft.clientAddress,
      clientEmail: draft.clientEmail,
      saveClientToDirectory: draft.saveClientToDirectory,
      projectTitle: draft.projectTitle,
      projectSummary: draft.projectSummary,
      workDescEnabled: draft.workDescEnabled,
      turnkeyEnabled: draft.turnkeyEnabled,
      turnkeyText: draft.turnkeyText,
      separateSections: draft.separateSections,
      items: draft.items,
      discountUsd: draft.discountUsd,
      cashDiscountEnabled: draft.cashDiscountEnabled,
      cashDiscountMode: draft.cashDiscountMode,
      cashDiscountValue: draft.cashDiscountValue,
      cashDiscountNote: draft.cashDiscountNote,
      showBs: draft.showBs,
      bcvRate: draft.bcvRate,
      paymentEnabled: draft.paymentEnabled,
      paymentText: draft.paymentText,
      conditionsEnabled: draft.conditionsEnabled,
      conditionsText: draft.conditionsText,
      warrantyEnabled: draft.warrantyEnabled,
      warrantyText: draft.warrantyText,
      header: draft.header,
    });
    setSaving(false);

    if (res.success && res.quote) {
      const savedQ = res.quote;
      setLastSavedQuote(savedQ);
      setQuotes((prev) => {
        const exists = prev.some((q) => q.id === savedQ.id);
        return exists ? prev.map((q) => (q.id === savedQ.id ? savedQ : q)) : [savedQ, ...prev];
      });
      if (res.savedClient) {
        setClients((prev) => {
          const exists = prev.some((c) => c.id === res.savedClient!.id);
          return exists
            ? prev.map((c) => (c.id === res.savedClient!.id ? res.savedClient! : c))
            : [...prev, res.savedClient!].sort((a, b) => a.name.localeCompare(b.name));
        });
      }
      if (typeof res.nextNumber === 'number') {
        setSettings((prev) => ({ ...prev, nextNumber: res.nextNumber! }));
      }
      // Mantiene abierta la cotización ya guardada en modo edición para enviar/compartir sin duplicarla si pulsa Guardar de nuevo
      setDraft((prev) => ({
        ...prev,
        id: savedQ.id,
        quoteNumber: savedQ.quoteNumber,
        shareSlug: savedQ.shareSlug,
        clientId: savedQ.clientId,
        saveClientToDirectory: false,
      }));
      notify('ok', `Cotización ${savedQ.quoteNumber} guardada. Enlace listo para compartir.`);
    } else {
      notify('err', res.error || 'Error al guardar la cotización.');
    }
  };

  const startFreshQuote = (preselectedClient?: CotizadorClient) => {
    const fresh = makeFreshDraft(settings);
    if (preselectedClient) {
      fresh.clientId = preselectedClient.id;
      fresh.clientName = preselectedClient.name;
      fresh.clientDoc = preselectedClient.docId;
      fresh.clientPhone = preselectedClient.phone;
      fresh.clientAddress = preselectedClient.address;
      fresh.clientEmail = preselectedClient.email;
      fresh.saveClientToDirectory = false;
    }
    setDraft(fresh);
    setLastSavedQuote(null);
    setShowHeaderOverride(false);
    setTab('nueva');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadQuoteIntoEditor = (q: CotizadorQuote, asDuplicate: boolean) => {
    setDraft({
      id: asDuplicate ? undefined : q.id,
      quoteNumber: asDuplicate ? undefined : q.quoteNumber,
      shareSlug: asDuplicate ? undefined : q.shareSlug,
      issueDate: asDuplicate ? getVenezuelaTodayISO() : q.issueDate,
      validity: q.validity,
      status: asDuplicate ? 'Enviada' : q.status,
      clientId: q.clientId,
      clientName: q.clientName,
      clientDoc: q.clientDoc,
      clientPhone: q.clientPhone,
      clientAddress: q.clientAddress,
      clientEmail: q.clientEmail,
      saveClientToDirectory: false,
      projectTitle: q.projectTitle,
      projectSummary: q.projectSummary,
      workDescEnabled: q.workDescEnabled,
      turnkeyEnabled: q.turnkeyEnabled,
      turnkeyText: q.turnkeyText || settings.defaultTurnkeyText,
      separateSections: q.separateSections,
      items: q.items.map((it, idx) => ({
        ...it,
        id: asDuplicate ? `dup_${Date.now()}_${idx}` : it.id,
      })),
      discountUsd: q.discountUsd,
      cashDiscountEnabled: q.cashDiscountEnabled,
      cashDiscountMode: q.cashDiscountMode,
      cashDiscountValue: q.cashDiscountValue,
      cashDiscountNote: q.cashDiscountNote || settings.defaultCashDiscountNote,
      showBs: q.showBs,
      bcvRate: q.bcvRate || settings.defaultBcvRate,
      paymentEnabled: q.paymentEnabled,
      paymentText: q.paymentText,
      conditionsEnabled: q.conditionsEnabled,
      conditionsText: q.conditionsText,
      warrantyEnabled: q.warrantyEnabled,
      warrantyText: q.warrantyText,
      header: asDuplicate ? extractHeaderSnapshot(settings) : extractHeaderSnapshot(q.header),
    });
    setShowHeaderOverride(false);
    setLastSavedQuote(asDuplicate ? null : q);
    setTab('nueva');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    if (asDuplicate) {
      notify('ok', `Clonada ${q.quoteNumber} como borrador nuevo (${nextCorrelativeLabel}).`);
    }
  };

  // --- HISTORIAL FILTRADO ---
  const filteredQuotes = useMemo(() => {
    const today = getVenezuelaTodayISO();
    const todayDate = new Date(`${today}T12:00:00Z`);
    const weekAgoDate = new Date(todayDate.getTime() - 6 * 24 * 60 * 60 * 1000);
    const weekAgoISO = weekAgoDate.toISOString().slice(0, 10);
    const monthPrefix = today.slice(0, 7); // YYYY-MM
    const needle = histSearch.trim().toLowerCase();

    return quotes.filter((q) => {
      if (histStatus !== 'all' && q.status !== histStatus) return false;
      if (histBucket === 'hoy' && q.issueDate !== today) return false;
      if (histBucket === 'semana' && (q.issueDate < weekAgoISO || q.issueDate > today)) return false;
      if (histBucket === 'mes' && !q.issueDate.startsWith(monthPrefix)) return false;
      if (histBucket === 'rango') {
        if (histFrom && q.issueDate < histFrom) return false;
        if (histTo && q.issueDate > histTo) return false;
      }
      if (needle) {
        const hay = `${q.quoteNumber} ${q.clientName} ${q.clientDoc} ${q.projectTitle} ${q.clientPhone}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [quotes, histSearch, histBucket, histFrom, histTo, histStatus]);

  const groupedQuotes = useMemo(() => {
    const map = new Map<
      string,
      { key: string; clientName: string; clientDoc: string; totalUsd: number; items: CotizadorQuote[] }
    >();
    for (const q of filteredQuotes) {
      const key = (q.clientDoc?.trim().toLowerCase() || q.clientName.trim().toLowerCase()) + '::group';
      const existing = map.get(key);
      if (existing) {
        existing.items.push(q);
        existing.totalUsd = Math.round((existing.totalUsd + q.totalUsd) * 100) / 100;
      } else {
        map.set(key, {
          key,
          clientName: q.clientName,
          clientDoc: q.clientDoc,
          totalUsd: q.totalUsd,
          items: [q],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalUsd - a.totalUsd);
  }, [filteredQuotes]);

  const historyStats = useMemo(() => {
    const sum = filteredQuotes.reduce((acc, q) => acc + (q.totalUsd || 0), 0);
    const approved = filteredQuotes.filter((q) => q.status === 'Aprobada').length;
    return { count: filteredQuotes.length, sum, approved };
  }, [filteredQuotes]);

  const handleQuickStatusChange = async (id: string, status: QuoteStatus) => {
    setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    const res = await updateQuoteStatusAction(id, status);
    if (!res.success) {
      notify('err', res.error || 'No se pudo actualizar el estado.');
    }
  };

  const handleDeleteQuote = async (q: CotizadorQuote) => {
    if (!window.confirm(`¿Eliminar la cotización ${q.quoteNumber} de ${q.clientName}?`)) return;
    const res = await deleteQuoteAction(q.id);
    if (res.success) {
      setQuotes((prev) => prev.filter((item) => item.id !== q.id));
      if (draft.id === q.id) startFreshQuote();
      notify('ok', `Cotización ${q.quoteNumber} eliminada.`);
    } else {
      notify('err', res.error || 'No se pudo eliminar.');
    }
  };

  // --- CLIENTES CRUD ---
  const handleSaveClientForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name.trim()) return notify('err', 'Escribe el nombre del cliente.');
    setSavingClient(true);
    const res = await saveClientAction(clientForm);
    setSavingClient(false);
    if (res.success && res.client) {
      setClients((prev) => {
        const exists = prev.some((c) => c.id === res.client!.id);
        return (exists
          ? prev.map((c) => (c.id === res.client!.id ? res.client! : c))
          : [...prev, res.client!]
        ).sort((a, b) => a.name.localeCompare(b.name));
      });
      setClientForm({ name: '', docId: '', phone: '', email: '', address: '', notes: '' });
      notify('ok', `Cliente "${res.client.name}" guardado.`);
    } else {
      notify('err', res.error || 'No se pudo guardar el cliente.');
    }
  };

  const handleDeleteClient = async (c: CotizadorClient) => {
    if (!window.confirm(`¿Eliminar a "${c.name}" de tu directorio? (Sus cotizaciones históricas se conservan)`)) return;
    const res = await deleteClientAction(c.id);
    if (res.success) {
      setClients((prev) => prev.filter((x) => x.id !== c.id));
      notify('ok', 'Cliente eliminado del directorio.');
    } else {
      notify('err', res.error || 'Error al eliminar cliente.');
    }
  };

  // --- CATÁLOGO CRUD ---
  const handleSaveCatalogForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return notify('err', 'Escribe el nombre del ítem.');
    setSavingCat(true);
    const res = await saveCatalogItemAction(catForm);
    setSavingCat(false);
    if (res.success && res.item) {
      setCatalog((prev) => {
        const exists = prev.some((i) => i.id === res.item!.id);
        return exists
          ? prev.map((i) => (i.id === res.item!.id ? res.item! : i))
          : [res.item!, ...prev];
      });
      setCatForm({
        name: '',
        itemType: catForm.itemType,
        category: 'General',
        unit: catForm.itemType === 'equipment' ? 'und.' : 'serv.',
        unitPrice: 0,
        description: '',
      });
      notify('ok', `"${res.item.name}" guardado en catálogo.`);
    } else {
      notify('err', res.error || 'No se pudo guardar el ítem.');
    }
  };

  const handleDeleteCatalogItem = async (item: CotizadorCatalogItem) => {
    if (!window.confirm(`¿Eliminar "${item.name}" del catálogo?`)) return;
    const res = await deleteCatalogItemAction(item.id);
    if (res.success) {
      setCatalog((prev) => prev.filter((x) => x.id !== item.id));
      notify('ok', 'Ítem eliminado del catálogo.');
    } else {
      notify('err', res.error || 'No se pudo eliminar.');
    }
  };

  // --- AJUSTES ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    const res = await saveSettingsAction(settings);
    setSavingSettings(false);
    if (res.success && res.settings) {
      setSettings(res.settings);
      // Actualiza el encabezado del borrador si aún no ha sido guardado
      if (!draft.id) {
        setDraft((prev) => ({ ...prev, header: extractHeaderSnapshot(res.settings!) }));
      }
      notify('ok', 'Ajustes, encabezado y plantillas guardados en Cloudflare D1.');
    } else {
      notify('err', res.error || 'No se pudieron guardar los ajustes.');
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/admin?next=/admin/cotizador');
    router.refresh();
  };

  const inputCls =
    'w-full min-w-0 max-w-full min-h-[44px] bg-[#0D0E12] border border-white/12 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white placeholder-zinc-500 focus:border-[#FF4D00] focus:outline-none transition-colors';
  const compactInputCls =
    'w-full min-w-0 max-w-full min-h-[44px] bg-[#0D0E12] border border-white/12 rounded-xl px-2.5 sm:px-3.5 py-2.5 text-base sm:text-sm text-white placeholder-zinc-500 focus:border-[#FF4D00] focus:outline-none transition-colors';
  const labelCls =
    'block text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5 leading-tight';

  const quickCatalog = useMemo(
    () =>
      catalogQuickFilter === 'all'
        ? catalog
        : catalog.filter((i) => i.itemType === catalogQuickFilter),
    [catalog, catalogQuickFilter]
  );

  const filteredClients = useMemo(() => {
    const n = clientSearch.trim().toLowerCase();
    if (!n) return clients;
    return clients.filter((c) =>
      `${c.name} ${c.docId} ${c.phone} ${c.address}`.toLowerCase().includes(n)
    );
  }, [clients, clientSearch]);

  const filteredCatalogTab = useMemo(
    () => (catTabFilter === 'all' ? catalog : catalog.filter((i) => i.itemType === catTabFilter)),
    [catalog, catTabFilter]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0E12] flex items-center justify-center text-white gap-3">
        <Loader2 className="animate-spin text-[#FF4D00]" size={24} />
        <span className="font-bold text-sm">Cargando Cotizador RAQ...</span>
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { key: 'nueva', label: draft.id ? `Editando ${draft.quoteNumber}` : 'Nueva Cotización', shortLabel: 'Nueva', icon: <FilePlus2 size={16} /> },
    { key: 'historial', label: `Historial (${quotes.length})`, shortLabel: 'Historial', icon: <History size={16} /> },
    { key: 'clientes', label: `Clientes (${clients.length})`, shortLabel: 'Clientes', icon: <Users size={16} /> },
    { key: 'catalogo', label: `Catálogo (${catalog.length})`, shortLabel: 'Catálogo', icon: <Package size={16} /> },
    { key: 'ajustes', label: 'Ajustes y Encabezado', shortLabel: 'Ajustes', icon: <Settings size={16} /> },
  ];

  return (
    <div className="quote-print-page min-h-screen bg-[#0D0E12] text-white pb-28 sm:pb-14">
      {/* BARRA SUPERIOR FIJA */}
      <header className="no-print sticky top-0 z-40 bg-[#0D0E12]/92 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <RaqLogoF2 className="w-[74px] h-[30px]" />
            <div className="border-l border-white/15 pl-3 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF7E47] truncate">
                Cotizador RAQ
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                Próximo: <strong className="text-zinc-200">{nextCorrelativeLabel}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin/editor"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/12 text-xs font-bold text-zinc-200 hover:bg-white/10 transition-colors"
            >
              <Globe size={13} />
              <span className="hidden sm:inline">Editor Web</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-zinc-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* PESTAÑAS DESKTOP */}
        <div className="hidden sm:flex max-w-6xl mx-auto px-4 pb-3 gap-2 overflow-x-auto">
          {navItems.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => setTab(n.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                tab === n.key
                  ? 'bg-[#FF4D00] text-white shadow-md shadow-[#FF4D00]/25'
                  : 'bg-[#14151B] text-zinc-400 border border-white/[0.08] hover:text-white'
              }`}
            >
              {n.icon}
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* TOAST FLOTANTE */}
      {toast && (
        <div className="no-print fixed top-20 right-4 left-4 sm:left-auto z-50 max-w-md ml-auto">
          <div
            className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-extrabold border shadow-2xl ${
              toast.type === 'ok'
                ? 'bg-[#10251b] border-emerald-400/50 text-emerald-200'
                : 'bg-[#2a1215] border-red-400/50 text-red-200'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      <main className="no-print max-w-6xl mx-auto px-4 pt-5 space-y-5">
        {/* ================= TAB 1: NUEVA / EDITAR COTIZACIÓN ================= */}
        {tab === 'nueva' && (
          <div className="space-y-5">
            {/* PANEL DE COTIZACIÓN GUARDADA (ACCIONES RÁPIDAS DE ENVÍO) */}
            {lastSavedQuote && (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/35 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                      ✓ Cotización Lista · {lastSavedQuote.quoteNumber}
                    </div>
                    <div className="text-xs text-zinc-300 mt-0.5 break-all">
                      Enlace compartible:{' '}
                      <span className="text-white font-bold">
                        {buildShareUrl(lastSavedQuote.shareSlug)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startFreshQuote()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-extrabold text-white"
                  >
                    <Plus size={14} />
                    <span>Crear Otra Nueva</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildWhatsappHrefForQuote(lastSavedQuote)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold shadow-lg shadow-emerald-600/20"
                  >
                    <MessageCircle size={15} />
                    <span>Enviar por WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => copyShareLink(lastSavedQuote.shareSlug)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold"
                  >
                    {copiedSlug === lastSavedQuote.shareSlug ? (
                      <Check size={15} className="text-emerald-400" />
                    ) : (
                      <Copy size={15} />
                    )}
                    <span>Copiar Enlace</span>
                  </button>

                  <Link
                    href={`/c/${lastSavedQuote.shareSlug}`}
                    target="_blank"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold"
                  >
                    <ExternalLink size={15} />
                    <span>Abrir Vista Cliente / PDF</span>
                  </Link>
                </div>
              </div>
            )}

            {/* CABECERA DEL FORMULARIO */}
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-base sm:text-lg font-extrabold">
                    {draft.id ? `Editando ${draft.quoteNumber}` : 'Nueva Cotización'}
                  </h1>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FF4D00]/15 text-[#FF7E47] border border-[#FF4D00]/35">
                    {draft.quoteNumber || nextCorrelativeLabel}
                  </span>
                </div>

                {draft.id && (
                  <button
                    type="button"
                    onClick={() => startFreshQuote()}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white"
                  >
                    <RotateCcw size={13} />
                    <span>Empezar nueva</span>
                  </button>
                )}
              </div>

              {/* FECHA, VALIDEZ, ESTADO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="min-w-0">
                  <label className={labelCls}>Fecha de Emisión</label>
                  <input
                    type="date"
                    className={inputCls}
                    value={draft.issueDate}
                    onChange={(e) => setDraft((p) => ({ ...p, issueDate: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Validez de la Oferta</label>
                  <input
                    className={inputCls}
                    placeholder="7 días continuos"
                    value={draft.validity}
                    onChange={(e) => setDraft((p) => ({ ...p, validity: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Estado</label>
                  <select
                    className={inputCls}
                    value={draft.status}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, status: e.target.value as QuoteStatus }))
                    }
                  >
                    {QUOTE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* CLIENTE (PRIMERO CÉDULA/RIF CON AUTOCOMPLETADO AUTOMÁTICO) */}
              <div className="pt-2 border-t border-white/[0.06] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className={`${labelCls} mb-0 text-[#FF7E47]`}>Datos del Cliente</label>
                    {draft.clientId ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                        <Check size={12} />
                        <span>Cliente encontrado y autocompletado</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-zinc-500">
                        Escribe la Cédula o RIF para buscar y autocompletar automáticamente
                      </span>
                    )}
                  </div>
                  {draft.clientId && (
                    <button
                      type="button"
                      onClick={clearLinkedClient}
                      className="text-[11px] font-bold text-zinc-400 hover:text-white underline underline-offset-2"
                    >
                      Limpiar cliente
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                  {/* 1. RIF O CÉDULA PRIMERO */}
                  <div className="relative min-w-0">
                    <label className={labelCls}>RIF o Cédula</label>
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                      />
                      <input
                        className={`${inputCls} pl-9`}
                        placeholder="V-18443089 / J-31420988-2"
                        value={draft.clientDoc}
                        onFocus={() => setDocFocused(true)}
                        onBlur={() => setTimeout(() => setDocFocused(false), 150)}
                        onChange={(e) => handleClientDocChange(e.target.value)}
                      />
                    </div>
                    {docFocused && docSuggestions.length > 0 && !draft.clientId && (
                      <div className="absolute left-0 right-0 top-full mt-1 z-30 rounded-xl bg-[#1A1C24] border border-[#FF4D00]/40 shadow-2xl overflow-hidden">
                        {docSuggestions.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              applyMatchedClient(c);
                              setDocFocused(false);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF4D00]/15 border-b border-white/[0.06] last:border-b-0 transition-colors"
                          >
                            <div className="text-xs font-extrabold text-[#FF7E47]">{c.docId}</div>
                            <div className="text-xs font-bold text-white truncate">{c.name}</div>
                            {c.phone && (
                              <div className="text-[11px] text-zinc-400">{c.phone}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 2. NOMBRE / RAZÓN SOCIAL */}
                  <div className="sm:col-span-2 relative min-w-0">
                    <label className={labelCls}>Nombre / Razón Social *</label>
                    <input
                      className={inputCls}
                      placeholder="Se autocompleta con Cédula/RIF o escribe nombre..."
                      value={draft.clientName}
                      onFocus={() => setNameFocused(true)}
                      onBlur={() => setTimeout(() => setNameFocused(false), 150)}
                      onChange={(e) => setDraft((p) => ({ ...p, clientName: e.target.value }))}
                    />
                    {nameFocused && nameSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1 z-30 rounded-xl bg-[#1A1C24] border border-white/15 shadow-2xl overflow-hidden">
                        {nameSuggestions.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              applyMatchedClient(c);
                              setNameFocused(false);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF4D00]/15 border-b border-white/[0.06] last:border-b-0 transition-colors"
                          >
                            <div className="text-xs font-extrabold text-white">{c.name}</div>
                            <div className="text-[11px] text-zinc-400">
                              {[c.docId, c.phone, c.address].filter(Boolean).join(' · ') ||
                                'Cliente guardado'}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 3. WHATSAPP / TELÉFONO */}
                  <div className="min-w-0">
                    <label className={labelCls}>WhatsApp / Teléfono</label>
                    <input
                      className={inputCls}
                      placeholder="0412-000.00.00"
                      value={draft.clientPhone}
                      onChange={(e) => setDraft((p) => ({ ...p, clientPhone: e.target.value }))}
                    />
                  </div>

                  {/* 4. DIRECCIÓN Y GUARDAR EN DIRECTORIO */}
                  <div className="sm:col-span-2 min-w-0">
                    <label className={labelCls}>Dirección / Zona (Opcional)</label>
                    <input
                      className={inputCls}
                      placeholder="Urb. Costa Azul, Porlamar / Pampatar..."
                      value={draft.clientAddress}
                      onChange={(e) => setDraft((p) => ({ ...p, clientAddress: e.target.value }))}
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center sm:min-h-[44px]">
                    <label className="inline-flex items-center gap-2.5 text-xs font-bold text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.saveClientToDirectory}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, saveClientToDirectory: e.target.checked }))
                        }
                        className="accent-[#FF4D00] w-4 h-4"
                      />
                      <span>Guardar / actualizar este cliente en mi directorio reutilizable</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* PROYECTO, DESCRIPCIÓN DEL TRABAJO Y ENCABEZADO */}
              <div className="pt-2 border-t border-white/[0.06] space-y-3">
                <div>
                  <label className={labelCls}>Título / Asunto de la Cotización</label>
                  <input
                    className={inputCls}
                    placeholder="Ej. Instalación de Fibra Óptica, Router MikroTik y CCTV IP"
                    value={draft.projectTitle}
                    onChange={(e) => setDraft((p) => ({ ...p, projectTitle: e.target.value }))}
                  />
                </div>

                {/* DESCRIPCIÓN DEL TRABAJO A REALIZAR (CON INTERRUPTOR ON/OFF) */}
                <div className="rounded-xl bg-[#0D0E12] border border-white/10 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                        Descripción del Trabajo a Realizar
                      </span>
                      <span className="ml-2 text-[11px] text-zinc-500">
                        {draft.workDescEnabled ? 'Visible en la cotización' : 'Oculta (no aparecerá)'}
                      </span>
                    </div>
                    <Toggle
                      active={draft.workDescEnabled}
                      onChange={(v) => setDraft((p) => ({ ...p, workDescEnabled: v }))}
                    />
                  </div>
                  {draft.workDescEnabled && (
                    <textarea
                      rows={3}
                      className={inputCls}
                      placeholder="Explica con claridad el trabajo a ejecutar, alcance, puntos a intervenir o solución propuesta..."
                      value={draft.projectSummary}
                      onChange={(e) => setDraft((p) => ({ ...p, projectSummary: e.target.value }))}
                    />
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHeaderOverride((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-zinc-300 hover:text-white"
                  >
                    {showHeaderOverride ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    <span>Personalizar Encabezado en esta Cotización</span>
                  </button>
                </div>

                {showHeaderOverride && (
                  <div className="rounded-xl bg-[#0D0E12] border border-white/10 p-4 space-y-3">
                    <div className="text-[11px] font-extrabold text-[#FF7E47] uppercase tracking-wider">
                      Encabezado editable solo para esta cotización (los valores base se cambian en Ajustes)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Etiqueta Superior (Kicker)</label>
                        <input
                          className={inputCls}
                          value={draft.header.kicker}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              header: { ...p.header, kicker: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Especialista / Firma</label>
                        <input
                          className={inputCls}
                          value={draft.header.specialistName}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              header: { ...p.header, specialistName: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Nota Fiscal (Puerto Libre Margarita)</label>
                        <input
                          className={inputCls}
                          value={draft.header.taxNote}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              header: { ...p.header, taxNote: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2 flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-zinc-300">
                          Mostrar sello Aliado Comercial Inter en el pie
                        </span>
                        <Toggle
                          active={draft.header.showInterBadge}
                          onChange={(v) =>
                            setDraft((p) => ({
                              ...p,
                              header: { ...p.header, showInterBadge: v },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* BLOQUE DE ÍTEMS + DESGLOSE EQUIPOS / SERVICIOS */}
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4 sm:p-6 space-y-4">
              {/* INTERRUPTOR DE SEPARACIÓN VISUAL */}
              <div className="rounded-xl bg-[#0D0E12] border border-[#FF4D00]/30 p-3.5 sm:p-4 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-white">
                    <Layers size={15} className="text-[#FF4D00] shrink-0" />
                    <span>Separar visualmente Equipos y Servicios</span>
                  </div>
                  <p className="text-[11.5px] text-zinc-400">
                    {draft.separateSections
                      ? 'Activado: muestra "Equipos y Materiales" aparte y "Servicios e Ingeniería" aparte, ambos sumándose en el Gran Total.'
                      : 'Desactivado: muestra todos los ítems en una sola tabla unificada (ideal para todo incluido / llave en mano).'}
                  </p>
                </div>
                <Toggle
                  active={draft.separateSections}
                  onChange={(v) => setDraft((p) => ({ ...p, separateSections: v }))}
                />
              </div>

              {/* CATÁLOGO RÁPIDO 1 TOQUE */}
              {catalog.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={labelCls + ' mb-0'}>
                      Agregar rápido desde tu Catálogo (1 toque)
                    </span>
                    <div className="flex gap-1.5">
                      {(
                        [
                          { id: 'all', lbl: 'Todos' },
                          { id: 'equipment', lbl: 'Equipos' },
                          { id: 'service', lbl: 'Servicios' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setCatalogQuickFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors ${
                            catalogQuickFilter === f.id
                              ? 'bg-[#FF4D00] text-white'
                              : 'bg-white/5 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {f.lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {quickCatalog.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleAddCatalogToDraft(item)}
                        className={`inline-flex items-center gap-1.5 max-w-full px-3 py-1.5 rounded-full text-xs font-bold border transition-all active:scale-95 ${
                          item.itemType === 'equipment'
                            ? 'bg-[#FF4D00]/12 border-[#FF4D00]/35 text-[#FF9466] hover:bg-[#FF4D00] hover:text-white'
                            : 'bg-sky-500/12 border-sky-400/35 text-sky-300 hover:bg-sky-500 hover:text-white'
                        }`}
                      >
                        <Plus size={12} className="shrink-0" />
                        <span className="truncate">{item.name}</span>
                        <span className="opacity-80 font-extrabold shrink-0">
                          ({formatUSD(item.unitPrice)})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* BOTONES AGREGAR EQUIPO / SERVICIO MANUAL */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-white/[0.08]">
                <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-300">
                  Ítems en esta Cotización ({draft.items.length})
                </span>
                <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleAddBlankLine('equipment')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF7E47] hover:bg-[#FF4D00] hover:text-white text-xs font-extrabold transition-colors"
                  >
                    <Cpu size={14} className="shrink-0" />
                    <span>+ Equipo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlankLine('service')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300 hover:bg-sky-500 hover:text-white text-xs font-extrabold transition-colors"
                  >
                    <Wrench size={14} className="shrink-0" />
                    <span>+ Servicio</span>
                  </button>
                </div>
              </div>

              {/* LISTA DE ÍTEMS */}
              {draft.items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-zinc-400">
                  Toca cualquier chip de tu catálogo arriba o pulsa{' '}
                  <strong className="text-white">+ Equipo / Material</strong> /{' '}
                  <strong className="text-white">+ Servicio</strong> para armar la cotización.
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.items.map((line, idx) => {
                    const lineSub = (Number(line.qty) || 0) * (Number(line.unitPrice) || 0);
                    return (
                      <div
                        key={line.id}
                        className="rounded-xl bg-[#0D0E12] border border-white/10 p-3.5 sm:p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex rounded-lg bg-[#14151B] p-0.5 border border-white/10">
                            <button
                              type="button"
                              onClick={() => updateLine(idx, { type: 'equipment' })}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-colors ${
                                line.type === 'equipment'
                                  ? 'bg-[#FF4D00] text-white'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              Equipo / Material
                            </button>
                            <button
                              type="button"
                              onClick={() => updateLine(idx, { type: 'service' })}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-colors ${
                                line.type === 'service'
                                  ? 'bg-sky-600 text-white'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              Servicio
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => saveLineToCatalog(line)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-[11px] font-bold text-zinc-300"
                              title="Guardar este ítem en tu catálogo para reusarlo luego"
                            >
                              <BookmarkPlus size={12} />
                              <span className="hidden sm:inline">Guardar en catálogo</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => moveLine(idx, -1)}
                              disabled={idx === 0}
                              className="p-1.5 rounded-lg bg-white/[0.05] text-zinc-400 hover:text-white disabled:opacity-30"
                              title="Subir"
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveLine(idx, 1)}
                              disabled={idx === draft.items.length - 1}
                              className="p-1.5 rounded-lg bg-white/[0.05] text-zinc-400 hover:text-white disabled:opacity-30"
                              title="Bajar"
                            >
                              <ArrowDown size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeLine(idx)}
                              className="p-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white"
                              title="Eliminar ítem"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                          <div className="sm:col-span-6 min-w-0">
                            <label className={labelCls}>Nombre del Ítem</label>
                            <input
                              className={inputCls}
                              placeholder={
                                line.type === 'equipment'
                                  ? 'Ej. Router MikroTik / Cámara Hikvision 4MP'
                                  : 'Ej. Instalación y Configuración / Empalme Fibra'
                              }
                              value={line.name}
                              onChange={(e) => updateLine(idx, { name: e.target.value })}
                            />
                          </div>
                          <div className="grid grid-cols-3 sm:col-span-6 gap-2 items-end">
                            <div className="min-w-0">
                              <label className={labelCls}>Cant.</label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                className={compactInputCls}
                                value={line.qty}
                                onChange={(e) =>
                                  updateLine(idx, { qty: parseFloat(e.target.value) || 0 })
                                }
                              />
                            </div>
                            <div className="min-w-0">
                              <label className={labelCls}>Unidad</label>
                              <input
                                className={compactInputCls}
                                placeholder="und."
                                value={line.unit}
                                onChange={(e) => updateLine(idx, { unit: e.target.value })}
                              />
                            </div>
                            <div className="min-w-0">
                              <label className={labelCls}>P. Unit ($)</label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                className={compactInputCls}
                                value={line.unitPrice}
                                onChange={(e) =>
                                  updateLine(idx, { unitPrice: parseFloat(e.target.value) || 0 })
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
                          <div className="flex-1">
                            <input
                              className={inputCls}
                              placeholder="Detalle / especificación opcional (ej. incluye cajas estancas NEMA y configuración)"
                              value={line.description}
                              onChange={(e) => updateLine(idx, { description: e.target.value })}
                            />
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[10px] font-bold uppercase text-zinc-400 mr-2">
                              Subtotal:
                            </span>
                            <span className="text-base font-extrabold text-[#FF7E47]">
                              {formatUSD(lineSub)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* DESCUENTOS (NORMAL + INCENTIVO DIVISAS $) Y TASA BCV OPCIONAL */}
              <div className="pt-3 border-t border-white/[0.08] space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div className="min-w-0">
                    <label className={labelCls}>Descuento Normal ($ USD)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={inputCls}
                      value={draft.discountUsd}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          discountUsd: Math.max(0, parseFloat(e.target.value) || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between sm:justify-start gap-3 sm:min-h-[44px]">
                    <Toggle
                      active={draft.showBs}
                      onChange={(v) => setDraft((p) => ({ ...p, showBs: v }))}
                    />
                    <span className="text-xs font-bold text-zinc-200">
                      Mostrar equivalente en Bs. (BCV)
                    </span>
                  </div>
                  {draft.showBs && (
                    <div className="min-w-0">
                      <label className={labelCls}>Tasa BCV del Día (Bs./USD)</label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={inputCls}
                        value={draft.bcvRate}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, bcvRate: parseFloat(e.target.value) || 0 }))
                        }
                      />
                    </div>
                  )}
                </div>

                {/* INCENTIVO OPCIONAL POR PAGO EN DIVISAS ($) */}
                <div className="rounded-xl bg-[#0D0E12] border border-emerald-500/25 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                        Descuento / Incentivo si Paga en Divisas ($)
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {draft.cashDiscountEnabled
                          ? 'Visible: muestra el Total normal y destaca aparte el Precio Especial pagando en divisas ($).'
                          : 'Apagado: no se mostrará ningún precio especial en divisas.'}
                      </p>
                    </div>
                    <Toggle
                      active={draft.cashDiscountEnabled}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          cashDiscountEnabled: v,
                          cashDiscountValue:
                            v && !p.cashDiscountValue
                              ? settings.defaultCashDiscountValue || 10
                              : p.cashDiscountValue,
                          cashDiscountNote:
                            v && !p.cashDiscountNote.trim()
                              ? settings.defaultCashDiscountNote
                              : p.cashDiscountNote,
                        }))
                      }
                    />
                  </div>

                  {draft.cashDiscountEnabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
                      <div className="sm:col-span-3 min-w-0">
                        <label className={labelCls}>Tipo de Incentivo</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({ ...p, cashDiscountMode: 'percent' }))
                            }
                            className={`min-h-[44px] rounded-xl text-xs font-extrabold border ${
                              draft.cashDiscountMode === 'percent'
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-[#14151B] text-zinc-400 border-white/12'
                            }`}
                          >
                            % Porc.
                          </button>
                          <button
                            type="button"
                            onClick={() => setDraft((p) => ({ ...p, cashDiscountMode: 'fixed' }))}
                            className={`min-h-[44px] rounded-xl text-xs font-extrabold border ${
                              draft.cashDiscountMode === 'fixed'
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-[#14151B] text-zinc-400 border-white/12'
                            }`}
                          >
                            $ Fijo
                          </button>
                        </div>
                      </div>
                      <div className="sm:col-span-2 min-w-0">
                        <label className={labelCls}>
                          {draft.cashDiscountMode === 'percent' ? 'Porcentaje (%)' : 'Descuento ($)'}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={inputCls}
                          value={draft.cashDiscountValue}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              cashDiscountValue: Math.max(0, parseFloat(e.target.value) || 0),
                            }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-5 min-w-0">
                        <label className={labelCls}>Nota visible del incentivo</label>
                        <input
                          className={inputCls}
                          placeholder="Aplica pagando en divisas ($ USD efectivo o Zelle)."
                          value={draft.cashDiscountNote}
                          onChange={(e) =>
                            setDraft((p) => ({ ...p, cashDiscountNote: e.target.value }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center sm:min-h-[44px]">
                        <div className="text-[10px] font-bold uppercase text-emerald-400">
                          En Divisas ($)
                        </div>
                        <div className="text-lg font-extrabold text-emerald-300">
                          {formatUSD(totals.cashTotalUsd)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* BLOQUES OPCIONALES: TRABAJO LLAVE EN MANO · FORMAS DE PAGO · CONDICIONES · GARANTÍA */}
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4 sm:p-6 space-y-4">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold">
                  Llave en Mano, Formas de Pago, Condiciones y Garantía (100% Opcionales)
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Activa solo los bloques que apliquen a esta cotización. Si un interruptor está
                  apagado o el recuadro está vacío, <strong>no aparecerá en el documento ni en el PDF</strong>.
                </p>
              </div>

              {/* TRABAJO LLAVE EN MANO */}
              <div className="rounded-xl bg-[#0D0E12] border border-[#FF4D00]/30 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7E47]">
                      Trabajo Llave en Mano (Sin Sorpresas)
                    </span>
                    <span className="ml-2 text-[11px] text-zinc-500">
                      {draft.turnkeyEnabled
                        ? 'Visible (sello + nota de respaldo)'
                        : 'Oculto (no aparecerá)'}
                    </span>
                  </div>
                  <Toggle
                    active={draft.turnkeyEnabled}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        turnkeyEnabled: v,
                        turnkeyText:
                          v && !p.turnkeyText.trim()
                            ? settings.defaultTurnkeyText
                            : p.turnkeyText,
                      }))
                    }
                  />
                </div>
                {draft.turnkeyEnabled && (
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Indica el compromiso de entrega sin sorpresas ni costos ocultos..."
                    value={draft.turnkeyText}
                    onChange={(e) => setDraft((p) => ({ ...p, turnkeyText: e.target.value }))}
                  />
                )}
              </div>

              {/* FORMAS DE PAGO */}
              <div className="rounded-xl bg-[#0D0E12] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                    Formas de Pago
                  </span>
                  <Toggle
                    active={draft.paymentEnabled}
                    onChange={(v) => setDraft((p) => ({ ...p, paymentEnabled: v }))}
                  />
                </div>
                {draft.paymentEnabled && (
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Una línea por punto (ej. Divisas USD / Zelle / Pago Móvil BCV)..."
                    value={draft.paymentText}
                    onChange={(e) => setDraft((p) => ({ ...p, paymentText: e.target.value }))}
                  />
                )}
              </div>

              {/* CONDICIONES GENERALES */}
              <div className="rounded-xl bg-[#0D0E12] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                    Condiciones Generales
                  </span>
                  <Toggle
                    active={draft.conditionsEnabled}
                    onChange={(v) => setDraft((p) => ({ ...p, conditionsEnabled: v }))}
                  />
                </div>
                {draft.conditionsEnabled && (
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Tiempos de entrega, obra civil, disponibilidad..."
                    value={draft.conditionsText}
                    onChange={(e) => setDraft((p) => ({ ...p, conditionsText: e.target.value }))}
                  />
                )}
              </div>

              {/* GARANTÍA (OPCIONAL) */}
              <div className="rounded-xl bg-[#0D0E12] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-200">
                      Garantía (Opcional)
                    </span>
                    <span className="ml-2 text-[11px] text-zinc-500">
                      {draft.warrantyEnabled ? 'Visible en la cotización' : 'Oculta (no aparecerá)'}
                    </span>
                  </div>
                  <Toggle
                    active={draft.warrantyEnabled}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        warrantyEnabled: v,
                        warrantyText:
                          v && !p.warrantyText.trim()
                            ? settings.defaultWarrantyText
                            : p.warrantyText,
                      }))
                    }
                  />
                </div>
                {draft.warrantyEnabled && (
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Ej. Garantía de instalación y soporte en Isla de Margarita..."
                    value={draft.warrantyText}
                    onChange={(e) => setDraft((p) => ({ ...p, warrantyText: e.target.value }))}
                  />
                )}
              </div>
            </div>

            {/* BARRA TOTAL Y GUARDAR + ACCIONES RÁPIDAS DE COMPARTIR */}
            <div className="rounded-2xl bg-[#14151B] border border-white/10 border-t-4 border-t-[#FF4D00] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF7E47]">
                    Total Inversión · Puerto Libre (Exento de IVA)
                  </div>
                  <div className="flex items-baseline gap-3 flex-wrap mt-1">
                    <span className="text-3xl font-extrabold text-white">
                      {formatUSD(totals.totalUsd)}
                    </span>
                    {draft.cashDiscountEnabled && totals.cashDiscountAmount > 0 && (
                      <span className="text-sm font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
                        En divisas ($): {formatUSD(totals.cashTotalUsd)}
                      </span>
                    )}
                    {draft.showBs && draft.bcvRate > 0 && (
                      <span className="text-sm font-bold text-zinc-300">
                        ≈ {formatBs(totals.totalUsd * draft.bcvRate)}
                      </span>
                    )}
                  </div>
                  {draft.separateSections && (
                    <div className="text-xs text-zinc-400 mt-1">
                      Equipos:{' '}
                      <strong className="text-zinc-200">{formatUSD(totals.subtotalEquipment)}</strong>{' '}
                      + Servicios:{' '}
                      <strong className="text-zinc-200">{formatUSD(totals.subtotalServices)}</strong>
                      {totals.discountUsd > 0 && ` − Desc. ${formatUSD(totals.discountUsd)}`}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewQuote(draftAsPreviewQuote())}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.07] hover:bg-white/12 border border-white/15 text-white text-xs font-extrabold transition-colors"
                  >
                    <Eye size={15} />
                    <span>Vista Previa / PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveQuote}
                    disabled={saving}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold shadow-lg shadow-[#FF4D00]/30 disabled:opacity-50 transition-all"
                  >
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    <span>
                      {saving
                        ? 'Guardando...'
                        : draft.id
                        ? 'Guardar Cambios'
                        : 'Guardar y Generar Enlace'}
                    </span>
                  </button>
                </div>
              </div>

              {/* ACCIONES RÁPIDAS AQUÍ ABAJO (SIN TENER QUE SUBIR AL TOPE) */}
              {lastSavedQuote && (
                <div className="pt-3.5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <div className="text-xs text-emerald-300 font-bold">
                    ✓ Lista {lastSavedQuote.quoteNumber} · envía o copia directo desde aquí:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildWhatsappHrefForQuote(lastSavedQuote)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold"
                    >
                      <MessageCircle size={14} />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => copyShareLink(lastSavedQuote.shareSlug)}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold"
                    >
                      {copiedSlug === lastSavedQuote.shareSlug ? (
                        <Check size={14} className="text-emerald-400" />
                      ) : (
                        <Copy size={14} />
                      )}
                      <span>Copiar Enlace</span>
                    </button>
                    <Link
                      href={`/c/${lastSavedQuote.shareSlug}`}
                      target="_blank"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold"
                    >
                      <ExternalLink size={14} />
                      <span>Abrir / PDF</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: HISTORIAL Y FILTROS ================= */}
        {tab === 'historial' && (
          <div className="space-y-4">
            {/* KPIS DEL FILTRO */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Cotizaciones
                </div>
                <div className="text-2xl font-extrabold mt-1">{historyStats.count}</div>
              </div>
              <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Total Filtrado
                </div>
                <div className="text-2xl font-extrabold text-[#FF4D00] mt-1">
                  {formatUSD(historyStats.sum)}
                </div>
              </div>
              <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Aprobadas
                </div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                  {historyStats.approved}
                </div>
              </div>
              <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4">
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Próximo N° Auto
                </div>
                <div className="text-base sm:text-lg font-extrabold mt-1.5 text-zinc-100">
                  {nextCorrelativeLabel}
                </div>
              </div>
            </div>

            {/* BARRA DE BÚSQUEDA Y FILTROS */}
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    className={`${inputCls} pl-10`}
                    placeholder="Buscar por RIF, Cédula, Nombre de cliente, N° COT o Proyecto..."
                    value={histSearch}
                    onChange={(e) => setHistSearch(e.target.value)}
                  />
                </div>
                <select
                  className={`${inputCls} sm:w-44`}
                  value={histStatus}
                  onChange={(e) => setHistStatus(e.target.value as 'all' | QuoteStatus)}
                >
                  <option value="all">Todos los estados</option>
                  {QUOTE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setGroupByClient((v) => !v)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-colors ${
                    groupByClient
                      ? 'bg-[#FF4D00] text-white border-[#FF4D00]'
                      : 'bg-[#0D0E12] text-zinc-300 border-white/12 hover:border-[#FF4D00]'
                  }`}
                >
                  {groupByClient ? '✓ Agrupado por Cliente' : 'Agrupar por Cliente / RIF'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'todas', lbl: 'Todas' },
                    { id: 'hoy', lbl: 'Hoy' },
                    { id: 'semana', lbl: 'Esta Semana' },
                    { id: 'mes', lbl: 'Este Mes' },
                    { id: 'rango', lbl: 'Rango de Fechas' },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setHistBucket(b.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                      histBucket === b.id
                        ? 'bg-[#FF4D00] text-white'
                        : 'bg-[#0D0E12] text-zinc-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {b.lbl}
                  </button>
                ))}
              </div>

              {histBucket === 'rango' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 items-end">
                  <div className="min-w-0">
                    <label className={labelCls}>Desde</label>
                    <input
                      type="date"
                      className={inputCls}
                      value={histFrom}
                      onChange={(e) => setHistFrom(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0">
                    <label className={labelCls}>Hasta</label>
                    <input
                      type="date"
                      className={inputCls}
                      value={histTo}
                      onChange={(e) => setHistTo(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* RESULTADOS DEL HISTORIAL */}
            {filteredQuotes.length === 0 ? (
              <div className="rounded-2xl bg-[#14151B] border border-white/10 p-10 text-center space-y-3">
                <p className="text-sm font-bold text-zinc-400">
                  {quotes.length === 0
                    ? 'Aún no has guardado ninguna cotización. Crea tu primera cotización y el correlativo se sumará solo.'
                    : 'No hay cotizaciones que coincidan con ese filtro.'}
                </p>
                {quotes.length === 0 && (
                  <button
                    type="button"
                    onClick={() => startFreshQuote()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF4D00] text-white text-xs font-extrabold"
                  >
                    <Plus size={15} />
                    <span>Crear Primera Cotización ({nextCorrelativeLabel})</span>
                  </button>
                )}
              </div>
            ) : groupByClient ? (
              <div className="space-y-3">
                {groupedQuotes.map((grp) => (
                  <div
                    key={grp.key}
                    className="rounded-2xl bg-[#14151B] border border-white/10 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
                      <div>
                        <div className="text-sm font-extrabold text-white">{grp.clientName}</div>
                        <div className="text-xs text-zinc-400">
                          {grp.clientDoc || 'Sin RIF/Cédula'} · {grp.items.length} cotización
                          {grp.items.length === 1 ? '' : 'es'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase text-zinc-400">
                          Acumulado
                        </div>
                        <div className="text-lg font-extrabold text-[#FF4D00]">
                          {formatUSD(grp.totalUsd)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {grp.items.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-xl bg-[#0D0E12] border border-white/[0.07] p-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-extrabold text-[#FF7E47]">
                                {q.quoteNumber}
                              </span>
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${statusPillClasses(
                                  q.status
                                )}`}
                              >
                                {q.status}
                              </span>
                              <span className="text-[11px] text-zinc-400">
                                {formatDateES(q.issueDate)}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-300 mt-0.5 truncate">
                              {q.projectTitle || 'Sin título'}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <strong className="text-sm">{formatUSD(q.totalUsd)}</strong>
                            <button
                              type="button"
                              onClick={() => loadQuoteIntoEditor(q, false)}
                              className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/12 text-[11px] font-bold"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => loadQuoteIntoEditor(q, true)}
                              className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/12 text-[11px] font-bold"
                            >
                              Duplicar
                            </button>
                            <Link
                              href={`/c/${q.shareSlug}`}
                              target="_blank"
                              className="px-2.5 py-1.5 rounded-lg bg-[#FF4D00]/15 text-[#FF7E47] text-[11px] font-bold"
                            >
                              Enlace / PDF
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#14151B] border border-white/10 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-[#FF4D00]">
                          {q.quoteNumber}
                        </span>
                        <select
                          value={q.status}
                          onChange={(e) =>
                            handleQuickStatusChange(q.id, e.target.value as QuoteStatus)
                          }
                          className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border bg-transparent focus:outline-none ${statusPillClasses(
                            q.status
                          )}`}
                        >
                          {QUOTE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <span className="text-xs text-zinc-400">{formatDateES(q.issueDate)}</span>
                        {q.separateSections && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300">
                            Equipos + Servicios
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-extrabold text-white">
                        {q.clientName}{' '}
                        {q.clientDoc && (
                          <span className="text-xs font-semibold text-zinc-400">
                            · {q.clientDoc}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-400 truncate">
                        {q.projectTitle || `${q.items.length} ítems cotizados`}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                      <div className="sm:text-right">
                        <div className="text-lg font-extrabold text-white">
                          {formatUSD(q.totalUsd)}
                        </div>
                        {q.showBs && q.bcvRate > 0 && (
                          <div className="text-[11px] text-zinc-400">
                            {formatBs(q.totalUsd * q.bcvRate)}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <a
                          href={buildWhatsappHrefForQuote(q)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#16A34A]/20 border border-emerald-500/35 text-emerald-300 hover:bg-[#16A34A] hover:text-white text-xs font-bold transition-colors"
                          title="Enviar por WhatsApp"
                        >
                          <MessageCircle size={13} />
                          <span>WA</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => copyShareLink(q.shareSlug)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/12 text-xs font-bold text-zinc-200"
                          title="Copiar enlace compartible"
                        >
                          {copiedSlug === q.shareSlug ? (
                            <Check size={13} className="text-emerald-400" />
                          ) : (
                            <Copy size={13} />
                          )}
                          <span>Link</span>
                        </button>
                        <Link
                          href={`/c/${q.shareSlug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/12 text-xs font-bold text-zinc-200"
                        >
                          <Printer size={13} />
                          <span>PDF</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => loadQuoteIntoEditor(q, false)}
                          className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/12 text-xs font-bold text-zinc-200"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => loadQuoteIntoEditor(q, true)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#FF4D00]/15 text-[#FF7E47] hover:bg-[#FF4D00] hover:text-white text-xs font-bold transition-colors"
                        >
                          Duplicar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuote(q)}
                          className="p-1.5 rounded-xl bg-red-500/12 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                          title="Eliminar cotización"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: CLIENTES REUTILIZABLES ================= */}
        {tab === 'clientes' && (
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-5 items-start">
            <form
              onSubmit={handleSaveClientForm}
              className="rounded-2xl bg-[#14151B] border border-white/10 p-5 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h2 className="text-base font-extrabold">
                  {clientForm.id ? 'Editar Cliente' : 'Agregar Cliente al Directorio'}
                </h2>
                {clientForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setClientForm({
                        name: '',
                        docId: '',
                        phone: '',
                        email: '',
                        address: '',
                        notes: '',
                      })
                    }
                    className="text-xs font-bold text-zinc-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div className="min-w-0">
                  <label className={labelCls}>RIF o Cédula</label>
                  <input
                    className={inputCls}
                    placeholder="J-31420988-2 / V-..."
                    value={clientForm.docId}
                    onChange={(e) => setClientForm((p) => ({ ...p, docId: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>WhatsApp / Teléfono</label>
                  <input
                    className={inputCls}
                    placeholder="0412-000.00.00"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Nombre / Razón Social *</label>
                <input
                  className={inputCls}
                  required
                  value={clientForm.name}
                  onChange={(e) => setClientForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelCls}>Dirección / Condominio / Zona</label>
                <input
                  className={inputCls}
                  value={clientForm.address}
                  onChange={(e) => setClientForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelCls}>Correo Electrónico</label>
                <input
                  className={inputCls}
                  value={clientForm.email}
                  onChange={(e) => setClientForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelCls}>Notas Internas</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={clientForm.notes}
                  onChange={(e) => setClientForm((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>

              <button
                type="submit"
                disabled={savingClient}
                className="w-full py-3 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold shadow-lg shadow-[#FF4D00]/25 disabled:opacity-50"
              >
                {savingClient
                  ? 'Guardando...'
                  : clientForm.id
                  ? 'Actualizar Cliente'
                  : 'Guardar Cliente'}
              </button>
            </form>

            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold">Clientes Guardados ({clients.length})</h2>
                <input
                  className={`${inputCls} sm:w-64`}
                  placeholder="Buscar por nombre o RIF..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
              </div>

              {filteredClients.length === 0 ? (
                <div className="p-6 text-center text-xs text-zinc-500">
                  No hay clientes guardados todavía. También se guardan automáticamente cuando creas
                  una cotización.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredClients.map((c) => {
                    const clientQuotes = quotes.filter(
                      (q) =>
                        (c.docId && q.clientDoc.toLowerCase() === c.docId.toLowerCase()) ||
                        q.clientName.toLowerCase() === c.name.toLowerCase()
                    );
                    const totalHist = clientQuotes.reduce((acc, q) => acc + q.totalUsd, 0);
                    return (
                      <div
                        key={c.id}
                        className="rounded-xl bg-[#0D0E12] border border-white/[0.08] p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-white">{c.name}</div>
                          <div className="text-xs text-zinc-400">
                            {[c.docId, c.phone, c.address].filter(Boolean).join(' · ') ||
                              'Sin datos adicionales'}
                          </div>
                          {clientQuotes.length > 0 && (
                            <div className="text-[11px] font-bold text-[#FF7E47] mt-1">
                              {clientQuotes.length} cotización
                              {clientQuotes.length === 1 ? '' : 'es'} · Acumulado:{' '}
                              {formatUSD(totalHist)}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startFreshQuote(c)}
                            className="px-3 py-1.5 rounded-lg bg-[#FF4D00] text-white text-xs font-extrabold"
                          >
                            + Cotizar
                          </button>
                          <button
                            type="button"
                            onClick={() => setClientForm(c)}
                            className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] text-xs font-bold text-zinc-300"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClient(c)}
                            className="p-1.5 rounded-lg bg-red-500/12 text-red-400 hover:bg-red-500 hover:text-white"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 4: CATÁLOGO DE EQUIPOS Y SERVICIOS ================= */}
        {tab === 'catalogo' && (
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-5 items-start">
            <form
              onSubmit={handleSaveCatalogForm}
              className="rounded-2xl bg-[#14151B] border border-white/10 p-5 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h2 className="text-base font-extrabold">
                  {catForm.id ? 'Editar Ítem del Catálogo' : 'Agregar al Catálogo'}
                </h2>
                {catForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm({
                        name: '',
                        itemType: 'service',
                        category: 'General',
                        unit: 'serv.',
                        unitPrice: 0,
                        description: '',
                      })
                    }
                    className="text-xs font-bold text-zinc-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>Tipo de Ítem (para desglose visual)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm((p) => ({ ...p, itemType: 'equipment', unit: p.unit || 'und.' }))
                    }
                    className={`py-2.5 rounded-xl text-xs font-extrabold border transition-colors ${
                      catForm.itemType === 'equipment'
                        ? 'bg-[#FF4D00] text-white border-[#FF4D00]'
                        : 'bg-[#0D0E12] text-zinc-400 border-white/12'
                    }`}
                  >
                    Equipo / Material
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm((p) => ({ ...p, itemType: 'service', unit: p.unit || 'serv.' }))
                    }
                    className={`py-2.5 rounded-xl text-xs font-extrabold border transition-colors ${
                      catForm.itemType === 'service'
                        ? 'bg-sky-600 text-white border-sky-500'
                        : 'bg-[#0D0E12] text-zinc-400 border-white/12'
                    }`}
                  >
                    Servicio / Mano de Obra
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>Nombre *</label>
                <input
                  className={inputCls}
                  required
                  placeholder="Ej. Empalme por Fusión Fibra / Router MikroTik"
                  value={catForm.name}
                  onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div className="min-w-0">
                  <label className={labelCls}>Categoría</label>
                  <input
                    className={inputCls}
                    value={catForm.category}
                    onChange={(e) => setCatForm((p) => ({ ...p, category: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Unidad</label>
                  <input
                    className={inputCls}
                    placeholder="und. / serv."
                    value={catForm.unit}
                    onChange={(e) => setCatForm((p) => ({ ...p, unit: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Precio ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className={inputCls}
                    value={catForm.unitPrice}
                    onChange={(e) =>
                      setCatForm((p) => ({ ...p, unitPrice: parseFloat(e.target.value) || 0 }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Descripción / Especificación</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={catForm.description}
                  onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <button
                type="submit"
                disabled={savingCat}
                className="w-full py-3 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold shadow-lg shadow-[#FF4D00]/25 disabled:opacity-50"
              >
                {savingCat
                  ? 'Guardando...'
                  : catForm.id
                  ? 'Actualizar Ítem'
                  : 'Guardar en Catálogo'}
              </button>
            </form>

            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold">Catálogo RAQ ({catalog.length})</h2>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'all', lbl: 'Todos' },
                      { id: 'equipment', lbl: 'Equipos' },
                      { id: 'service', lbl: 'Servicios' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCatTabFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                        catTabFilter === f.id
                          ? 'bg-[#FF4D00] text-white'
                          : 'bg-[#0D0E12] text-zinc-400 border border-white/10'
                      }`}
                    >
                      {f.lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredCatalogTab.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#0D0E12] border border-white/[0.08] p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                            item.itemType === 'equipment'
                              ? 'bg-[#FF4D00]/15 text-[#FF7E47]'
                              : 'bg-sky-500/15 text-sky-300'
                          }`}
                        >
                          {item.itemType === 'equipment' ? 'Equipo' : 'Servicio'}
                        </span>
                        <span className="font-extrabold text-sm text-white">{item.name}</span>
                      </div>
                      {item.description && (
                        <div className="text-xs text-zinc-400 mt-1">{item.description}</div>
                      )}
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        {item.category} · Unidad: {item.unit}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#FF7E47] whitespace-nowrap">
                        {formatUSD(item.unitPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCatForm(item)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] text-xs font-bold text-zinc-300"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCatalogItem(item)}
                        className="p-1.5 rounded-lg bg-red-500/12 text-red-400 hover:bg-red-500 hover:text-white"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 5: AJUSTES, ENCABEZADO Y PLANTILLAS ================= */}
        {tab === 'ajustes' && (
          <form onSubmit={handleSaveSettings} className="space-y-5">
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5 sm:p-6 space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="text-base sm:text-lg font-extrabold">
                  Encabezado, Datos Fiscales y Pie de Cotización (100% Editable)
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Todo lo que cambies aquí se aplicará automáticamente a las nuevas cotizaciones
                  (ideal para actualizar razón social a C.A., teléfonos, dirección 2027 o nota fiscal).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                <div className="min-w-0">
                  <label className={labelCls}>Etiqueta Superior (Kicker)</label>
                  <input
                    className={inputCls}
                    value={settings.kicker}
                    onChange={(e) => setSettings((p) => ({ ...p, kicker: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Nombre Comercial</label>
                  <input
                    className={inputCls}
                    value={settings.brandName}
                    onChange={(e) => setSettings((p) => ({ ...p, brandName: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Razón Social</label>
                  <input
                    className={inputCls}
                    value={settings.legalName}
                    onChange={(e) => setSettings((p) => ({ ...p, legalName: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>RIF</label>
                  <input
                    className={inputCls}
                    value={settings.rif}
                    onChange={(e) => setSettings((p) => ({ ...p, rif: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Especialista / Firma</label>
                  <input
                    className={inputCls}
                    value={settings.specialistName}
                    onChange={(e) => setSettings((p) => ({ ...p, specialistName: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Ubicación / Dirección</label>
                  <input
                    className={inputCls}
                    value={settings.location}
                    onChange={(e) => setSettings((p) => ({ ...p, location: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Teléfono Principal</label>
                  <input
                    className={inputCls}
                    value={settings.phonePrimary}
                    onChange={(e) => setSettings((p) => ({ ...p, phonePrimary: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Teléfono Secundario</label>
                  <input
                    className={inputCls}
                    value={settings.phoneSecondary}
                    onChange={(e) => setSettings((p) => ({ ...p, phoneSecondary: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>WhatsApp Aprobaciones (sin +)</label>
                  <input
                    className={inputCls}
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Correo Corporativo</label>
                  <input
                    className={inputCls}
                    value={settings.email}
                    onChange={(e) => setSettings((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Sitio Web</label>
                  <input
                    className={inputCls}
                    value={settings.website}
                    onChange={(e) => setSettings((p) => ({ ...p, website: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Instagram</label>
                  <input
                    className={inputCls}
                    value={settings.instagram}
                    onChange={(e) => setSettings((p) => ({ ...p, instagram: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Nota Fiscal (Puerto Libre Margarita / Exento IVA)</label>
                  <input
                    className={inputCls}
                    value={settings.taxNote}
                    onChange={(e) => setSettings((p) => ({ ...p, taxNote: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between pt-1">
                  <span className="text-xs font-bold text-zinc-200">
                    Mostrar sello oficial &quot;Aliado Comercial Inter&quot; en el pie de cotización
                  </span>
                  <Toggle
                    active={settings.showInterBadge}
                    onChange={(v) => setSettings((p) => ({ ...p, showInterBadge: v }))}
                  />
                </div>
              </div>
            </div>

            {/* CORRELATIVO Y PLANTILLAS POR DEFECTO */}
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5 sm:p-6 space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold border-b border-white/[0.08] pb-3">
                Correlativo Automático y Textos por Defecto
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 items-end">
                <div>
                  <label className={labelCls}>Prefijo Correlativo</label>
                  <input
                    className={inputCls}
                    value={settings.quotePrefix}
                    onChange={(e) => setSettings((p) => ({ ...p, quotePrefix: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Próximo Número</label>
                  <input
                    type="number"
                    min="1"
                    className={inputCls}
                    value={settings.nextNumber}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        nextNumber: Math.max(1, parseInt(e.target.value, 10) || 1),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Validez por Defecto</label>
                  <input
                    className={inputCls}
                    value={settings.defaultValidity}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, defaultValidity: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Tasa BCV Base</label>
                  <input
                    type="number"
                    step="any"
                    className={inputCls}
                    value={settings.defaultBcvRate}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        defaultBcvRate: parseFloat(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold text-zinc-200">
                  Separar visualmente Equipos y Servicios activado por defecto en nuevas cotizaciones
                </span>
                <Toggle
                  active={settings.defaultSeparateSections}
                  onChange={(v) => setSettings((p) => ({ ...p, defaultSeparateSections: v }))}
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className={labelCls + ' mb-0'}>Formas de Pago por Defecto</label>
                  <Toggle
                    active={settings.defaultPaymentEnabled}
                    onChange={(v) => setSettings((p) => ({ ...p, defaultPaymentEnabled: v }))}
                  />
                </div>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={settings.defaultPaymentText}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, defaultPaymentText: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className={labelCls + ' mb-0'}>Condiciones Generales por Defecto</label>
                  <Toggle
                    active={settings.defaultConditionsEnabled}
                    onChange={(v) => setSettings((p) => ({ ...p, defaultConditionsEnabled: v }))}
                  />
                </div>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={settings.defaultConditionsText}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, defaultConditionsText: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className={labelCls + ' mb-0'}>
                    Garantía por Defecto (si está apagado, viene desactivada en nuevas cotizaciones)
                  </label>
                  <Toggle
                    active={settings.defaultWarrantyEnabled}
                    onChange={(v) => setSettings((p) => ({ ...p, defaultWarrantyEnabled: v }))}
                  />
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={settings.defaultWarrantyText}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, defaultWarrantyText: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center justify-between">
                  <label className={labelCls + ' mb-0'}>
                    Trabajo Llave en Mano por Defecto (texto editable de compromiso sin sorpresas)
                  </label>
                  <Toggle
                    active={settings.defaultTurnkeyEnabled}
                    onChange={(v) => setSettings((p) => ({ ...p, defaultTurnkeyEnabled: v }))}
                  />
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={settings.defaultTurnkeyText}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, defaultTurnkeyText: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center justify-between">
                  <label className={labelCls + ' mb-0'}>
                    Incentivo por Pago en Divisas ($) por Defecto
                  </label>
                  <Toggle
                    active={settings.defaultCashDiscountEnabled}
                    onChange={(v) =>
                      setSettings((p) => ({ ...p, defaultCashDiscountEnabled: v }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className={labelCls}>Modo Base</label>
                    <select
                      className={inputCls}
                      value={settings.defaultCashDiscountMode}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          defaultCashDiscountMode:
                            e.target.value === 'fixed' ? 'fixed' : 'percent',
                        }))
                      }
                    >
                      <option value="percent">Porcentaje (%)</option>
                      <option value="fixed">Monto fijo ($)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Valor Base</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={inputCls}
                      value={settings.defaultCashDiscountValue}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          defaultCashDiscountValue: parseFloat(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Nota Base del Incentivo</label>
                    <input
                      className={inputCls}
                      value={settings.defaultCashDiscountNote}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, defaultCashDiscountNote: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold shadow-lg shadow-[#FF4D00]/30 disabled:opacity-50"
              >
                {savingSettings ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                <span>{savingSettings ? 'Guardando Ajustes...' : 'Guardar Todos los Ajustes'}</span>
              </button>
            </div>
          </form>
        )}
      </main>

      {/* BARRA INFERIOR MÓVIL TIPO APP PWA (CON SAFE-AREA IPHONE) */}
      <nav className="no-print sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D0E12]/95 backdrop-blur-xl border-t border-white/10 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-5 gap-1">
          {navItems.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => setTab(n.key)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-extrabold transition-colors ${
                tab === n.key ? 'text-[#FF4D00] bg-[#FF4D00]/12' : 'text-zinc-400'
              }`}
            >
              {n.icon}
              <span>{n.shortLabel}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* MODAL DE VISTA PREVIA / IMPRESIÓN PDF */}
      {previewQuote && (
        <div className="quote-print-wrap fixed inset-0 z-50 bg-black/80 backdrop-blur-sm overflow-y-auto p-3 sm:p-6">
          <div className="no-print max-w-[820px] mx-auto mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-zinc-300">
              Vista Previa Oficial · {previewQuote.quoteNumber}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF4D00] text-white text-xs font-extrabold"
              >
                <Printer size={14} />
                <span>Imprimir / Guardar PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewQuote(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                title="Cerrar vista previa"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <QuoteDocument quote={previewQuote} />
        </div>
      )}
    </div>
  );
}

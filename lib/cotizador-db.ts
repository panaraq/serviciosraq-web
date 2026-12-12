// Capa de acceso a datos para Cotizador RAQ usando Cloudflare D1 (binding COTIZADOR_DB).
// 100% aislada de RAQtools y de la tabla landing_config de Supabase.

import { randomBytes, randomUUID } from 'crypto';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import {
  DEFAULT_COTIZADOR_SETTINGS,
  computeQuoteTotals,
  extractHeaderSnapshot,
  formatQuoteNumber,
  getVenezuelaTodayISO,
  type CashDiscountMode,
  type CotizadorCatalogItem,
  type CotizadorClient,
  type CotizadorQuote,
  type CotizadorSettings,
  type QuoteHeaderSnapshot,
  type QuoteItemType,
  type QuoteLineItem,
  type QuoteStatus,
  type SaveQuotePayload,
} from './cotizador-types';

function getD1() {
  try {
    const { env } = getCloudflareContext();
    if (env?.COTIZADOR_DB) {
      return env.COTIZADOR_DB;
    }
  } catch {
    // Fuera del runtime de Cloudflare (ej. next build)
  }
  return null;
}

function requireD1() {
  const db = getD1();
  if (!db) {
    throw new Error('La base de datos D1 (COTIZADOR_DB) no está disponible en este entorno.');
  }
  return db;
}

type RawRow = Record<string, unknown>;

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : v == null ? fallback : String(v);
}
function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function bool(v: unknown, fallback = false): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v === '1' || v === 'true';
  return fallback;
}

function mapSettings(row: RawRow | null): CotizadorSettings {
  if (!row) return { ...DEFAULT_COTIZADOR_SETTINGS };
  return {
    kicker: str(row.kicker, DEFAULT_COTIZADOR_SETTINGS.kicker),
    brandName: str(row.brand_name, DEFAULT_COTIZADOR_SETTINGS.brandName),
    legalName: str(row.legal_name, DEFAULT_COTIZADOR_SETTINGS.legalName),
    rif: str(row.rif, DEFAULT_COTIZADOR_SETTINGS.rif),
    specialistName: str(row.specialist_name, DEFAULT_COTIZADOR_SETTINGS.specialistName),
    phonePrimary: str(row.phone_primary, DEFAULT_COTIZADOR_SETTINGS.phonePrimary),
    phoneSecondary: str(row.phone_secondary, DEFAULT_COTIZADOR_SETTINGS.phoneSecondary),
    whatsappNumber: str(row.whatsapp_number, DEFAULT_COTIZADOR_SETTINGS.whatsappNumber),
    email: str(row.email, DEFAULT_COTIZADOR_SETTINGS.email),
    website: str(row.website, DEFAULT_COTIZADOR_SETTINGS.website),
    instagram: str(row.instagram, DEFAULT_COTIZADOR_SETTINGS.instagram),
    location: str(row.location, DEFAULT_COTIZADOR_SETTINGS.location),
    showInterBadge: bool(row.show_inter_badge, true),
    taxNote: str(row.tax_note, DEFAULT_COTIZADOR_SETTINGS.taxNote),
    quotePrefix: str(row.quote_prefix, DEFAULT_COTIZADOR_SETTINGS.quotePrefix),
    nextNumber: Math.max(1, Math.floor(num(row.next_number, 1))),
    defaultValidity: str(row.default_validity, DEFAULT_COTIZADOR_SETTINGS.defaultValidity),
    defaultBcvRate: num(row.default_bcv_rate, DEFAULT_COTIZADOR_SETTINGS.defaultBcvRate),
    defaultPaymentEnabled: bool(row.default_payment_enabled, true),
    defaultPaymentText: str(row.default_payment_text, DEFAULT_COTIZADOR_SETTINGS.defaultPaymentText),
    defaultConditionsEnabled: bool(row.default_conditions_enabled, true),
    defaultConditionsText: str(
      row.default_conditions_text,
      DEFAULT_COTIZADOR_SETTINGS.defaultConditionsText
    ),
    defaultWarrantyEnabled: bool(row.default_warranty_enabled, false),
    defaultWarrantyText: str(
      row.default_warranty_text,
      DEFAULT_COTIZADOR_SETTINGS.defaultWarrantyText
    ),
    defaultSeparateSections: bool(row.default_separate_sections, false),
    defaultCashDiscountEnabled: bool(row.default_cash_discount_enabled, false),
    defaultCashDiscountMode:
      str(row.default_cash_discount_mode, 'percent') === 'fixed' ? 'fixed' : 'percent',
    defaultCashDiscountValue: num(
      row.default_cash_discount_value,
      DEFAULT_COTIZADOR_SETTINGS.defaultCashDiscountValue
    ),
    defaultCashDiscountNote: str(
      row.default_cash_discount_note,
      DEFAULT_COTIZADOR_SETTINGS.defaultCashDiscountNote
    ),
    defaultTurnkeyEnabled: bool(row.default_turnkey_enabled, false),
    defaultTurnkeyText: str(
      row.default_turnkey_text,
      DEFAULT_COTIZADOR_SETTINGS.defaultTurnkeyText
    ),
  };
}

function mapClient(row: RawRow): CotizadorClient {
  return {
    id: str(row.id),
    name: str(row.name),
    docId: str(row.doc_id),
    phone: str(row.phone),
    email: str(row.email),
    address: str(row.address),
    notes: str(row.notes),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

function mapCatalogItem(row: RawRow): CotizadorCatalogItem {
  const rawType = str(row.item_type, 'service');
  const itemType: QuoteItemType = rawType === 'equipment' ? 'equipment' : 'service';
  return {
    id: str(row.id),
    name: str(row.name),
    itemType,
    category: str(row.category, 'General'),
    unit: str(row.unit, 'und.'),
    unitPrice: num(row.unit_price, 0),
    description: str(row.description),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

function parseItemsJson(raw: unknown): QuoteLineItem[] {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((it: Record<string, unknown>, idx: number) => ({
      id: str(it.id, `line_${idx}`),
      type: it.type === 'equipment' ? 'equipment' : 'service',
      name: str(it.name),
      description: str(it.description),
      unit: str(it.unit, 'und.'),
      qty: num(it.qty, 1),
      unitPrice: num(it.unitPrice, 0),
    }));
  } catch {
    return [];
  }
}

function parseHeaderJson(raw: unknown, fallback: QuoteHeaderSnapshot): QuoteHeaderSnapshot {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (parsed && typeof parsed === 'object') {
      return extractHeaderSnapshot({ ...fallback, ...(parsed as Partial<QuoteHeaderSnapshot>) });
    }
  } catch {
    // fallback
  }
  return extractHeaderSnapshot(fallback);
}

function mapQuote(row: RawRow, fallbackHeader: QuoteHeaderSnapshot): CotizadorQuote {
  const statusStr = str(row.status, 'Borrador') as QuoteStatus;
  const summaryText = str(row.project_summary);
  const cashMode: CashDiscountMode =
    str(row.cash_discount_mode, 'percent') === 'fixed' ? 'fixed' : 'percent';
  const totalUsd = num(row.total_usd, 0);
  const cashDiscountEnabled = bool(row.cash_discount_enabled, false);
  const cashDiscountAmount = num(row.cash_discount_amount, 0);
  const cashTotalRaw = num(row.cash_total_usd, 0);

  return {
    id: str(row.id),
    quoteNumber: str(row.quote_number),
    seqNumber: Math.max(1, Math.floor(num(row.seq_number, 1))),
    shareSlug: str(row.share_slug),
    issueDate: str(row.issue_date, getVenezuelaTodayISO()),
    validity: str(row.validity, '7 días continuos'),
    status: statusStr,
    clientId: row.client_id ? str(row.client_id) : null,
    clientName: str(row.client_name),
    clientDoc: str(row.client_doc),
    clientPhone: str(row.client_phone),
    clientAddress: str(row.client_address),
    clientEmail: str(row.client_email),
    projectTitle: str(row.project_title),
    projectSummary: summaryText,
    workDescEnabled: bool(row.work_desc_enabled, Boolean(summaryText.trim())),
    turnkeyEnabled: bool(row.turnkey_enabled, false),
    turnkeyText: str(row.turnkey_text),
    separateSections: bool(row.separate_sections, false),
    items: parseItemsJson(row.items_json),
    subtotalEquipment: num(row.subtotal_equipment, 0),
    subtotalServices: num(row.subtotal_services, 0),
    discountUsd: num(row.discount_usd, 0),
    totalUsd,
    cashDiscountEnabled,
    cashDiscountMode: cashMode,
    cashDiscountValue: num(row.cash_discount_value, 0),
    cashDiscountAmount,
    cashTotalUsd: cashDiscountEnabled && cashTotalRaw > 0 ? cashTotalRaw : Math.max(0, totalUsd - cashDiscountAmount),
    cashDiscountNote: str(row.cash_discount_note),
    showBs: bool(row.show_bs, false),
    bcvRate: num(row.bcv_rate, 0),
    paymentEnabled: bool(row.payment_enabled, true),
    paymentText: str(row.payment_text),
    conditionsEnabled: bool(row.conditions_enabled, true),
    conditionsText: str(row.conditions_text),
    warrantyEnabled: bool(row.warranty_enabled, false),
    warrantyText: str(row.warranty_text),
    header: parseHeaderJson(row.header_json, fallbackHeader),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export async function getCotizadorSettings(): Promise<CotizadorSettings> {
  const db = getD1();
  if (!db) return { ...DEFAULT_COTIZADOR_SETTINGS };
  await db.prepare('INSERT OR IGNORE INTO cotizador_settings (id) VALUES (1)').run();
  const row = await db.prepare('SELECT * FROM cotizador_settings WHERE id = 1').first();
  return mapSettings(row);
}

export async function saveCotizadorSettings(settings: CotizadorSettings): Promise<CotizadorSettings> {
  const db = requireD1();
  await db.prepare('INSERT OR IGNORE INTO cotizador_settings (id) VALUES (1)').run();
  await db
    .prepare(
      `UPDATE cotizador_settings SET
        kicker = ?,
        brand_name = ?,
        legal_name = ?,
        rif = ?,
        specialist_name = ?,
        phone_primary = ?,
        phone_secondary = ?,
        whatsapp_number = ?,
        email = ?,
        website = ?,
        instagram = ?,
        location = ?,
        show_inter_badge = ?,
        tax_note = ?,
        quote_prefix = ?,
        next_number = ?,
        default_validity = ?,
        default_bcv_rate = ?,
        default_payment_enabled = ?,
        default_payment_text = ?,
        default_conditions_enabled = ?,
        default_conditions_text = ?,
        default_warranty_enabled = ?,
        default_warranty_text = ?,
        default_separate_sections = ?,
        default_cash_discount_enabled = ?,
        default_cash_discount_mode = ?,
        default_cash_discount_value = ?,
        default_cash_discount_note = ?,
        default_turnkey_enabled = ?,
        default_turnkey_text = ?,
        updated_at = datetime('now')
       WHERE id = 1`
    )
    .bind(
      settings.kicker,
      settings.brandName,
      settings.legalName,
      settings.rif,
      settings.specialistName,
      settings.phonePrimary,
      settings.phoneSecondary,
      settings.whatsappNumber,
      settings.email,
      settings.website,
      settings.instagram,
      settings.location,
      settings.showInterBadge ? 1 : 0,
      settings.taxNote,
      settings.quotePrefix || 'COT-2026-',
      Math.max(1, Math.floor(Number(settings.nextNumber) || 1)),
      settings.defaultValidity || '7 días continuos',
      Number(settings.defaultBcvRate) || 52.0,
      settings.defaultPaymentEnabled ? 1 : 0,
      settings.defaultPaymentText,
      settings.defaultConditionsEnabled ? 1 : 0,
      settings.defaultConditionsText,
      settings.defaultWarrantyEnabled ? 1 : 0,
      settings.defaultWarrantyText,
      settings.defaultSeparateSections ? 1 : 0,
      settings.defaultCashDiscountEnabled ? 1 : 0,
      settings.defaultCashDiscountMode === 'fixed' ? 'fixed' : 'percent',
      Number(settings.defaultCashDiscountValue) || 0,
      settings.defaultCashDiscountNote,
      settings.defaultTurnkeyEnabled ? 1 : 0,
      settings.defaultTurnkeyText
    )
    .run();
  return getCotizadorSettings();
}

export async function listCotizadorClients(): Promise<CotizadorClient[]> {
  const db = getD1();
  if (!db) return [];
  const res = await db
    .prepare('SELECT * FROM cotizador_clients ORDER BY name COLLATE NOCASE ASC')
    .all();
  return (res.results ?? []).map(mapClient);
}

export async function upsertCotizadorClient(
  input: Omit<CotizadorClient, 'id'> & { id?: string }
): Promise<CotizadorClient> {
  const db = requireD1();
  const id = input.id?.trim() || `cli_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
  const existing = await db.prepare('SELECT id FROM cotizador_clients WHERE id = ?').bind(id).first();
  if (existing) {
    await db
      .prepare(
        `UPDATE cotizador_clients
         SET name = ?, doc_id = ?, phone = ?, email = ?, address = ?, notes = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .bind(
        input.name.trim(),
        input.docId.trim(),
        input.phone.trim(),
        input.email.trim(),
        input.address.trim(),
        input.notes.trim(),
        id
      )
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO cotizador_clients (id, name, doc_id, phone, email, address, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.name.trim(),
        input.docId.trim(),
        input.phone.trim(),
        input.email.trim(),
        input.address.trim(),
        input.notes.trim()
      )
      .run();
  }
  const row = await db.prepare('SELECT * FROM cotizador_clients WHERE id = ?').bind(id).first();
  return mapClient(row!);
}

export async function deleteCotizadorClient(id: string): Promise<void> {
  const db = requireD1();
  await db.prepare('DELETE FROM cotizador_clients WHERE id = ?').bind(id).run();
}

export async function listCotizadorCatalogItems(): Promise<CotizadorCatalogItem[]> {
  const db = getD1();
  if (!db) return [];
  const res = await db
    .prepare('SELECT * FROM cotizador_items ORDER BY item_type ASC, name COLLATE NOCASE ASC')
    .all();
  return (res.results ?? []).map(mapCatalogItem);
}

export async function upsertCotizadorCatalogItem(
  input: Omit<CotizadorCatalogItem, 'id'> & { id?: string }
): Promise<CotizadorCatalogItem> {
  const db = requireD1();
  const id = input.id?.trim() || `itm_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
  const itemType: QuoteItemType = input.itemType === 'equipment' ? 'equipment' : 'service';
  const existing = await db.prepare('SELECT id FROM cotizador_items WHERE id = ?').bind(id).first();
  if (existing) {
    await db
      .prepare(
        `UPDATE cotizador_items
         SET name = ?, item_type = ?, category = ?, unit = ?, unit_price = ?, description = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .bind(
        input.name.trim(),
        itemType,
        input.category.trim() || 'General',
        input.unit.trim() || 'und.',
        Number(input.unitPrice) || 0,
        input.description.trim(),
        id
      )
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO cotizador_items (id, name, item_type, category, unit, unit_price, description)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.name.trim(),
        itemType,
        input.category.trim() || 'General',
        input.unit.trim() || 'und.',
        Number(input.unitPrice) || 0,
        input.description.trim()
      )
      .run();
  }
  const row = await db.prepare('SELECT * FROM cotizador_items WHERE id = ?').bind(id).first();
  return mapCatalogItem(row!);
}

export async function deleteCotizadorCatalogItem(id: string): Promise<void> {
  const db = requireD1();
  await db.prepare('DELETE FROM cotizador_items WHERE id = ?').bind(id).run();
}

export async function listCotizadorQuotes(): Promise<CotizadorQuote[]> {
  const db = getD1();
  if (!db) return [];
  const settings = await getCotizadorSettings();
  const fallbackHeader = extractHeaderSnapshot(settings);
  const res = await db
    .prepare('SELECT * FROM cotizador_quotes ORDER BY seq_number DESC, created_at DESC LIMIT 500')
    .all();
  return (res.results ?? []).map((row) => mapQuote(row, fallbackHeader));
}

export async function getCotizadorQuoteBySlug(slug: string): Promise<CotizadorQuote | null> {
  const db = getD1();
  if (!db || !slug) return null;
  const cleanSlug = slug.trim().toLowerCase();
  // 1 sola lectura rápida sin escrituras ni consulta redundante a settings (la cotización ya guarda su header_json)
  const row = await db
    .prepare('SELECT * FROM cotizador_quotes WHERE LOWER(share_slug) = ? LIMIT 1')
    .bind(cleanSlug)
    .first();
  if (!row) return null;
  return mapQuote(row, extractHeaderSnapshot(DEFAULT_COTIZADOR_SETTINGS));
}

export async function saveCotizadorQuote(
  payload: SaveQuotePayload
): Promise<{ quote: CotizadorQuote; nextNumber: number; savedClient?: CotizadorClient }> {
  const db = requireD1();
  const settings = await getCotizadorSettings();
  const totals = computeQuoteTotals(payload.items, payload.discountUsd, {
    enabled: payload.cashDiscountEnabled,
    mode: payload.cashDiscountMode,
    value: payload.cashDiscountValue,
  });
  const cashMode: CashDiscountMode = payload.cashDiscountMode === 'fixed' ? 'fixed' : 'percent';
  const cashValue = Math.max(0, Number(payload.cashDiscountValue) || 0);
  const headerSnapshot = extractHeaderSnapshot(payload.header || settings);

  let clientId = payload.clientId || null;
  let savedClient: CotizadorClient | undefined;

  if (payload.saveClientToDirectory && payload.clientName.trim()) {
    // Revisa si ya existe un cliente con el mismo RIF/Cédula o nombre exacto para no duplicarlo
    let existingClient: RawRow | null = null;
    if (payload.clientDoc.trim()) {
      existingClient = await db
        .prepare('SELECT id FROM cotizador_clients WHERE LOWER(doc_id) = LOWER(?) LIMIT 1')
        .bind(payload.clientDoc.trim())
        .first();
    }
    if (!existingClient) {
      existingClient = await db
        .prepare('SELECT id FROM cotizador_clients WHERE LOWER(name) = LOWER(?) LIMIT 1')
        .bind(payload.clientName.trim())
        .first();
    }
    savedClient = await upsertCotizadorClient({
      id: existingClient ? str(existingClient.id) : undefined,
      name: payload.clientName.trim(),
      docId: payload.clientDoc.trim(),
      phone: payload.clientPhone.trim(),
      email: payload.clientEmail.trim(),
      address: payload.clientAddress.trim(),
      notes: '',
    });
    clientId = savedClient.id;
  }

  const normalizedItems: QuoteLineItem[] = (payload.items || []).map((it, idx) => ({
    id: it.id || `ln_${idx}_${Date.now()}`,
    type: it.type === 'equipment' ? 'equipment' : 'service',
    name: (it.name || '').trim() || 'Ítem',
    description: (it.description || '').trim(),
    unit: (it.unit || 'und.').trim(),
    qty: Math.max(0, Number(it.qty) || 0),
    unitPrice: Math.max(0, Number(it.unitPrice) || 0),
  }));

  if (payload.id) {
    // Actualización de cotización existente (mantiene número correlativo y enlace compartible)
    const existing = await db
      .prepare('SELECT * FROM cotizador_quotes WHERE id = ?')
      .bind(payload.id)
      .first();
    if (!existing) {
      throw new Error('La cotización que intentas editar ya no existe.');
    }

    await db
      .prepare(
        `UPDATE cotizador_quotes SET
          issue_date = ?,
          validity = ?,
          status = ?,
          client_id = ?,
          client_name = ?,
          client_doc = ?,
          client_phone = ?,
          client_address = ?,
          client_email = ?,
          project_title = ?,
          project_summary = ?,
          work_desc_enabled = ?,
          turnkey_enabled = ?,
          turnkey_text = ?,
          separate_sections = ?,
          items_json = ?,
          subtotal_equipment = ?,
          subtotal_services = ?,
          discount_usd = ?,
          total_usd = ?,
          cash_discount_enabled = ?,
          cash_discount_mode = ?,
          cash_discount_value = ?,
          cash_discount_amount = ?,
          cash_total_usd = ?,
          cash_discount_note = ?,
          show_bs = ?,
          bcv_rate = ?,
          payment_enabled = ?,
          payment_text = ?,
          conditions_enabled = ?,
          conditions_text = ?,
          warranty_enabled = ?,
          warranty_text = ?,
          header_json = ?,
          updated_at = datetime('now')
         WHERE id = ?`
      )
      .bind(
        payload.issueDate || getVenezuelaTodayISO(),
        payload.validity || settings.defaultValidity,
        payload.status || 'Borrador',
        clientId,
        payload.clientName.trim(),
        payload.clientDoc.trim(),
        payload.clientPhone.trim(),
        payload.clientAddress.trim(),
        payload.clientEmail.trim(),
        payload.projectTitle.trim(),
        payload.projectSummary.trim(),
        payload.workDescEnabled ? 1 : 0,
        payload.turnkeyEnabled ? 1 : 0,
        payload.turnkeyText,
        payload.separateSections ? 1 : 0,
        JSON.stringify(normalizedItems),
        totals.subtotalEquipment,
        totals.subtotalServices,
        totals.discountUsd,
        totals.totalUsd,
        payload.cashDiscountEnabled ? 1 : 0,
        cashMode,
        cashValue,
        totals.cashDiscountAmount,
        totals.cashTotalUsd,
        payload.cashDiscountNote.trim(),
        payload.showBs ? 1 : 0,
        Number(payload.bcvRate) || 0,
        payload.paymentEnabled ? 1 : 0,
        payload.paymentText,
        payload.conditionsEnabled ? 1 : 0,
        payload.conditionsText,
        payload.warrantyEnabled ? 1 : 0,
        payload.warrantyText,
        JSON.stringify(headerSnapshot),
        payload.id
      )
      .run();

    const updated = await db
      .prepare('SELECT * FROM cotizador_quotes WHERE id = ?')
      .bind(payload.id)
      .first();
    return {
      quote: mapQuote(updated!, extractHeaderSnapshot(settings)),
      nextNumber: settings.nextNumber,
      savedClient,
    };
  }

  // Nueva cotización -> calcula correlativo automático sin choques y actualiza settings.next_number
  const maxRow = await db.prepare('SELECT MAX(seq_number) AS max_seq FROM cotizador_quotes').first();
  const maxSeq = num(maxRow?.max_seq, 0);
  const seqNumber = Math.max(settings.nextNumber, maxSeq + 1);
  const quoteNumber = formatQuoteNumber(settings.quotePrefix, seqNumber);
  const token = randomBytes(4).toString('hex');
  const shareSlug = `${quoteNumber.toLowerCase().replace(/[^a-z0-9-]+/g, '')}-${token}`;
  const id = `cot_${randomUUID().replace(/-/g, '').slice(0, 14)}`;

  await db
    .prepare(
      `INSERT INTO cotizador_quotes (
        id, quote_number, seq_number, share_slug, issue_date, validity, status,
        client_id, client_name, client_doc, client_phone, client_address, client_email,
        project_title, project_summary, work_desc_enabled, turnkey_enabled, turnkey_text,
        separate_sections, items_json,
        subtotal_equipment, subtotal_services, discount_usd, total_usd,
        cash_discount_enabled, cash_discount_mode, cash_discount_value,
        cash_discount_amount, cash_total_usd, cash_discount_note,
        show_bs, bcv_rate,
        payment_enabled, payment_text, conditions_enabled, conditions_text,
        warranty_enabled, warranty_text, header_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      quoteNumber,
      seqNumber,
      shareSlug,
      payload.issueDate || getVenezuelaTodayISO(),
      payload.validity || settings.defaultValidity,
      payload.status || 'Enviada',
      clientId,
      payload.clientName.trim(),
      payload.clientDoc.trim(),
      payload.clientPhone.trim(),
      payload.clientAddress.trim(),
      payload.clientEmail.trim(),
      payload.projectTitle.trim(),
      payload.projectSummary.trim(),
      payload.workDescEnabled ? 1 : 0,
      payload.turnkeyEnabled ? 1 : 0,
      payload.turnkeyText,
      payload.separateSections ? 1 : 0,
      JSON.stringify(normalizedItems),
      totals.subtotalEquipment,
      totals.subtotalServices,
      totals.discountUsd,
      totals.totalUsd,
      payload.cashDiscountEnabled ? 1 : 0,
      cashMode,
      cashValue,
      totals.cashDiscountAmount,
      totals.cashTotalUsd,
      payload.cashDiscountNote.trim(),
      payload.showBs ? 1 : 0,
      Number(payload.bcvRate) || 0,
      payload.paymentEnabled ? 1 : 0,
      payload.paymentText,
      payload.conditionsEnabled ? 1 : 0,
      payload.conditionsText,
      payload.warrantyEnabled ? 1 : 0,
      payload.warrantyText,
      JSON.stringify(headerSnapshot)
    )
    .run();

  const nextNumber = seqNumber + 1;
  await db
    .prepare(`UPDATE cotizador_settings SET next_number = ?, updated_at = datetime('now') WHERE id = 1`)
    .bind(nextNumber)
    .run();

  const inserted = await db.prepare('SELECT * FROM cotizador_quotes WHERE id = ?').bind(id).first();
  return {
    quote: mapQuote(inserted!, extractHeaderSnapshot(settings)),
    nextNumber,
    savedClient,
  };
}

export async function updateCotizadorQuoteStatus(id: string, status: QuoteStatus): Promise<void> {
  const db = requireD1();
  await db
    .prepare(`UPDATE cotizador_quotes SET status = ?, updated_at = datetime('now') WHERE id = ?`)
    .bind(status, id)
    .run();
}

export async function deleteCotizadorQuote(id: string): Promise<void> {
  const db = requireD1();
  await db.prepare('DELETE FROM cotizador_quotes WHERE id = ?').bind(id).run();
}

'use server';

import { revalidatePath } from 'next/cache';
import { hasEditorSession } from '@/lib/session';
import {
  deleteCotizadorCatalogItem,
  deleteCotizadorClient,
  deleteCotizadorQuote,
  getCotizadorSettings,
  listCotizadorCatalogItems,
  listCotizadorClients,
  listCotizadorQuotes,
  saveCotizadorQuote,
  saveCotizadorSettings,
  updateCotizadorQuoteStatus,
  upsertCotizadorCatalogItem,
  upsertCotizadorClient,
} from '@/lib/cotizador-db';
import type {
  CotizadorCatalogItem,
  CotizadorClient,
  CotizadorQuote,
  CotizadorSettings,
  QuoteStatus,
  SaveQuotePayload,
} from '@/lib/cotizador-types';

async function requireAuth(): Promise<string | null> {
  if (!(await hasEditorSession())) {
    return 'Tu sesión expiró. Vuelve a iniciar sesión con tu clave.';
  }
  return null;
}

export async function loadCotizadorBootstrapAction(): Promise<{
  success?: true;
  error?: string;
  settings?: CotizadorSettings;
  clients?: CotizadorClient[];
  catalog?: CotizadorCatalogItem[];
  quotes?: CotizadorQuote[];
}> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  try {
    const [settings, clients, catalog, quotes] = await Promise.all([
      getCotizadorSettings(),
      listCotizadorClients(),
      listCotizadorCatalogItems(),
      listCotizadorQuotes(),
    ]);
    return { success: true, settings, clients, catalog, quotes };
  } catch (err) {
    console.error('[cotizador] Error al cargar datos:', err);
    return { error: 'No se pudo conectar a la base de datos del cotizador.' };
  }
}

export async function saveSettingsAction(
  settings: CotizadorSettings
): Promise<{ success?: true; error?: string; settings?: CotizadorSettings }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  try {
    const saved = await saveCotizadorSettings(settings);
    return { success: true, settings: saved };
  } catch (err) {
    console.error('[cotizador] Error al guardar ajustes:', err);
    return { error: 'No se pudieron guardar los ajustes.' };
  }
}

export async function saveClientAction(
  client: Omit<CotizadorClient, 'id'> & { id?: string }
): Promise<{ success?: true; error?: string; client?: CotizadorClient }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  if (!client.name?.trim()) return { error: 'El nombre del cliente es obligatorio.' };
  try {
    const saved = await upsertCotizadorClient(client);
    return { success: true, client: saved };
  } catch (err) {
    console.error('[cotizador] Error al guardar cliente:', err);
    return { error: 'No se pudo guardar el cliente.' };
  }
}

export async function deleteClientAction(id: string): Promise<{ success?: true; error?: string }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  try {
    await deleteCotizadorClient(id);
    return { success: true };
  } catch (err) {
    console.error('[cotizador] Error al eliminar cliente:', err);
    return { error: 'No se pudo eliminar el cliente.' };
  }
}

export async function saveCatalogItemAction(
  item: Omit<CotizadorCatalogItem, 'id'> & { id?: string }
): Promise<{ success?: true; error?: string; item?: CotizadorCatalogItem }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  if (!item.name?.trim()) return { error: 'El nombre del ítem es obligatorio.' };
  try {
    const saved = await upsertCotizadorCatalogItem(item);
    return { success: true, item: saved };
  } catch (err) {
    console.error('[cotizador] Error al guardar ítem:', err);
    return { error: 'No se pudo guardar el ítem en el catálogo.' };
  }
}

export async function deleteCatalogItemAction(
  id: string
): Promise<{ success?: true; error?: string }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  try {
    await deleteCotizadorCatalogItem(id);
    return { success: true };
  } catch (err) {
    console.error('[cotizador] Error al eliminar ítem:', err);
    return { error: 'No se pudo eliminar el ítem.' };
  }
}

export async function saveQuoteAction(payload: SaveQuotePayload): Promise<{
  success?: true;
  error?: string;
  quote?: CotizadorQuote;
  nextNumber?: number;
  savedClient?: CotizadorClient;
}> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  if (!payload.clientName?.trim()) {
    return { error: 'Escribe o selecciona el nombre del cliente antes de guardar.' };
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return { error: 'Agrega al menos un equipo o servicio a la cotización.' };
  }
  try {
    const result = await saveCotizadorQuote(payload);
    revalidatePath(`/c/${result.quote.shareSlug}`);
    return { success: true, ...result };
  } catch (err) {
    console.error('[cotizador] Error al guardar cotización:', err);
    return { error: 'No se pudo guardar la cotización en la base de datos.' };
  }
}

export async function updateQuoteStatusAction(
  id: string,
  status: QuoteStatus
): Promise<{ success?: true; error?: string }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  try {
    await updateCotizadorQuoteStatus(id, status);
    return { success: true };
  } catch (err) {
    console.error('[cotizador] Error al actualizar estado:', err);
    return { error: 'No se pudo actualizar el estado.' };
  }
}

export async function deleteQuoteAction(id: string): Promise<{ success?: true; error?: string }> {
  const authErr = await requireAuth();
  if (authErr) return { error: authErr };
  try {
    await deleteCotizadorQuote(id);
    return { success: true };
  } catch (err) {
    console.error('[cotizador] Error al eliminar cotización:', err);
    return { error: 'No se pudo eliminar la cotización.' };
  }
}

// Contenido de la página: lectura desde Postgres, con respaldo en data/landing.json y, si todo
// falla, los textos por defecto (lib/landing-defaults.ts). Sin "use server": no es una acción pública.

import { eq } from 'drizzle-orm';
import landingFallback from '@/data/landing.json';
import { db, landingConfig, LANDING_KEY } from '@/lib/db';
import { DEFAULT_DATA, mergeWithDefaults, type LandingData } from '@/lib/landing-defaults';

export { DEFAULT_DATA, mergeWithDefaults };
export type {
  LandingData,
  LandingService,
  LandingPlatform,
  LandingAllyInter,
  InstagramPost,
} from '@/lib/landing-defaults';

export async function readSavedLanding(): Promise<Partial<LandingData> | null> {
  const isWorker = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';
  if (!isWorker && !process.env.DATABASE_URL) return null;
  const [row] = await db.select().from(landingConfig).where(eq(landingConfig.key, LANDING_KEY)).limit(1);
  if (!row?.content) return null;
  const raw = row.content;
  return (typeof raw === 'string' ? JSON.parse(raw) : raw) as Partial<LandingData>;
}

export async function loadLandingData(): Promise<LandingData> {
  try {
    const saved = await readSavedLanding();
    if (saved) return mergeWithDefaults(saved);
  } catch (error) {
    console.warn('[landing] Base de datos no disponible, se usa data/landing.json:', error);
  }
  try {
    return mergeWithDefaults(landingFallback as Partial<LandingData>);
  } catch (error) {
    console.warn('[landing] data/landing.json no válido, se usan los textos por defecto:', error);
  }
  return DEFAULT_DATA;
}

export async function saveLanding(data: LandingData): Promise<void> {
  const payload: LandingData = { ...data, schemaVersion: 2 };
  await db
    .insert(landingConfig)
    .values({ key: LANDING_KEY, content: payload })
    .onConflictDoUpdate({ target: landingConfig.key, set: { content: payload, updatedAt: new Date() } });
}

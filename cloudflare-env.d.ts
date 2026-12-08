// Bindings del Worker de Cloudflare que usa el código (ver wrangler.jsonc).

interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: Record<string, unknown>;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

interface D1DatabaseBinding {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

declare global {
  interface CloudflareEnv {
    /** Hyperdrive apuntando a la base de Supabase (lib/db.ts). */
    HYPERDRIVE: { connectionString: string };
    /** Base de datos D1 100% aislada del Cotizador RAQ (lib/cotizador-db.ts). */
    COTIZADOR_DB: D1DatabaseBinding;
  }
}

export {};

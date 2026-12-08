-- Migración incremental 002 para Cotizador RAQ (Cloudflare D1)
-- Agrega: Incentivo por pago en divisas ($), Descripción del trabajo con switch, y Modalidad Trabajo Llave en Mano.
-- 100% aditiva y no destructiva: conserva intactas cotizaciones, clientes, catálogo y ajustes existentes.

ALTER TABLE cotizador_settings ADD COLUMN default_cash_discount_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cotizador_settings ADD COLUMN default_cash_discount_mode TEXT NOT NULL DEFAULT 'percent';
ALTER TABLE cotizador_settings ADD COLUMN default_cash_discount_value REAL NOT NULL DEFAULT 10;
ALTER TABLE cotizador_settings ADD COLUMN default_cash_discount_note TEXT NOT NULL DEFAULT 'Aplica pagando en divisas ($ USD efectivo o Zelle).';
ALTER TABLE cotizador_settings ADD COLUMN default_turnkey_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cotizador_settings ADD COLUMN default_turnkey_text TEXT NOT NULL DEFAULT 'Esta propuesta se ejecuta bajo modalidad Trabajo Llave en Mano: entregamos la solución 100% operativa, sin sorpresas ni cargos ocultos. Cualquier imprevisto técnico menor dentro del alcance acordado será asumido directamente por RAQ Servicios.';

ALTER TABLE cotizador_quotes ADD COLUMN work_desc_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cotizador_quotes ADD COLUMN turnkey_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cotizador_quotes ADD COLUMN turnkey_text TEXT NOT NULL DEFAULT '';
ALTER TABLE cotizador_quotes ADD COLUMN cash_discount_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cotizador_quotes ADD COLUMN cash_discount_mode TEXT NOT NULL DEFAULT 'percent';
ALTER TABLE cotizador_quotes ADD COLUMN cash_discount_value REAL NOT NULL DEFAULT 0;
ALTER TABLE cotizador_quotes ADD COLUMN cash_discount_amount REAL NOT NULL DEFAULT 0;
ALTER TABLE cotizador_quotes ADD COLUMN cash_total_usd REAL NOT NULL DEFAULT 0;
ALTER TABLE cotizador_quotes ADD COLUMN cash_discount_note TEXT NOT NULL DEFAULT '';

-- Esquema Cloudflare D1 100% aislado para Cotizador RAQ (cotizar.serviciosraq.com)
-- Ninguna tabla se comparte con RAQtools ni con la base de datos de la landing.

CREATE TABLE IF NOT EXISTS cotizador_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  kicker TEXT NOT NULL DEFAULT 'Propuesta Técnica y Comercial',
  brand_name TEXT NOT NULL DEFAULT 'RAQ Servicios',
  legal_name TEXT NOT NULL DEFAULT 'EMPRENDIMIENTO RONALD QUEZADA',
  rif TEXT NOT NULL DEFAULT 'J-50887206-1',
  specialist_name TEXT NOT NULL DEFAULT 'Ronald Quezada · Gerente de Servicios',
  phone_primary TEXT NOT NULL DEFAULT '0424-865.38.61',
  phone_secondary TEXT NOT NULL DEFAULT '0424-807.21.67',
  whatsapp_number TEXT NOT NULL DEFAULT '584248653861',
  email TEXT NOT NULL DEFAULT 'ronald@serviciosraq.com',
  website TEXT NOT NULL DEFAULT 'serviciosraq.com',
  instagram TEXT NOT NULL DEFAULT '@raqservicios',
  location TEXT NOT NULL DEFAULT 'Porlamar, Isla de Margarita · Estado Nueva Esparta',
  show_inter_badge INTEGER NOT NULL DEFAULT 1,
  tax_note TEXT NOT NULL DEFAULT 'Precios exentos de IVA · Régimen Puerto Libre (Estado Nueva Esparta) · Contribuyente Formal',
  quote_prefix TEXT NOT NULL DEFAULT 'COT-2026-',
  next_number INTEGER NOT NULL DEFAULT 1,
  default_validity TEXT NOT NULL DEFAULT '7 días continuos',
  default_bcv_rate REAL NOT NULL DEFAULT 52.0,
  default_payment_enabled INTEGER NOT NULL DEFAULT 1,
  default_payment_text TEXT NOT NULL DEFAULT 'Divisas USD (efectivo / Zelle) · Pago Móvil o Transferencia Bancaria a tasa oficial BCV del día.
Modalidad: 60% de anticipo para inicio y procura · 40% al culminar pruebas y entrega conforme.',
  default_conditions_enabled INTEGER NOT NULL DEFAULT 1,
  default_conditions_text TEXT NOT NULL DEFAULT 'Tiempo estimado de ejecución acordado según disponibilidad técnica.
No incluye obra civil mayor ni acometidas eléctricas 110V salvo que se indiquen expresamente.
Oferta sujeta a disponibilidad de equipos al momento de confirmar el anticipo.',
  default_warranty_enabled INTEGER NOT NULL DEFAULT 0,
  default_warranty_text TEXT NOT NULL DEFAULT 'Garantía directa RAQ en instalación, configuración y puesta en marcha en Isla de Margarita. Equipos cubiertos según garantía del fabricante.',
  default_separate_sections INTEGER NOT NULL DEFAULT 0,
  default_cash_discount_enabled INTEGER NOT NULL DEFAULT 0,
  default_cash_discount_mode TEXT NOT NULL DEFAULT 'percent',
  default_cash_discount_value REAL NOT NULL DEFAULT 10,
  default_cash_discount_note TEXT NOT NULL DEFAULT 'Aplica pagando en divisas ($ USD efectivo o Zelle).',
  default_turnkey_enabled INTEGER NOT NULL DEFAULT 0,
  default_turnkey_text TEXT NOT NULL DEFAULT 'Esta propuesta se ejecuta bajo modalidad Trabajo Llave en Mano: entregamos la solución 100% operativa, sin sorpresas ni cargos ocultos. Cualquier imprevisto técnico menor dentro del alcance acordado será asumido directamente por RAQ Servicios.',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cotizador_clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  doc_id TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_cot_clients_name ON cotizador_clients(name);
CREATE INDEX IF NOT EXISTS idx_cot_clients_doc ON cotizador_clients(doc_id);

CREATE TABLE IF NOT EXISTS cotizador_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  item_type TEXT NOT NULL DEFAULT 'service',
  category TEXT NOT NULL DEFAULT 'General',
  unit TEXT NOT NULL DEFAULT 'und.',
  unit_price REAL NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_cot_items_type ON cotizador_items(item_type);

CREATE TABLE IF NOT EXISTS cotizador_quotes (
  id TEXT PRIMARY KEY,
  quote_number TEXT UNIQUE NOT NULL,
  seq_number INTEGER NOT NULL,
  share_slug TEXT UNIQUE NOT NULL,
  issue_date TEXT NOT NULL,
  validity TEXT NOT NULL DEFAULT '7 días continuos',
  status TEXT NOT NULL DEFAULT 'Borrador',
  client_id TEXT,
  client_name TEXT NOT NULL,
  client_doc TEXT NOT NULL DEFAULT '',
  client_phone TEXT NOT NULL DEFAULT '',
  client_address TEXT NOT NULL DEFAULT '',
  client_email TEXT NOT NULL DEFAULT '',
  project_title TEXT NOT NULL DEFAULT '',
  project_summary TEXT NOT NULL DEFAULT '',
  work_desc_enabled INTEGER NOT NULL DEFAULT 0,
  turnkey_enabled INTEGER NOT NULL DEFAULT 0,
  turnkey_text TEXT NOT NULL DEFAULT '',
  separate_sections INTEGER NOT NULL DEFAULT 0,
  items_json TEXT NOT NULL DEFAULT '[]',
  subtotal_equipment REAL NOT NULL DEFAULT 0,
  subtotal_services REAL NOT NULL DEFAULT 0,
  discount_usd REAL NOT NULL DEFAULT 0,
  total_usd REAL NOT NULL DEFAULT 0,
  cash_discount_enabled INTEGER NOT NULL DEFAULT 0,
  cash_discount_mode TEXT NOT NULL DEFAULT 'percent',
  cash_discount_value REAL NOT NULL DEFAULT 0,
  cash_discount_amount REAL NOT NULL DEFAULT 0,
  cash_total_usd REAL NOT NULL DEFAULT 0,
  cash_discount_note TEXT NOT NULL DEFAULT '',
  show_bs INTEGER NOT NULL DEFAULT 0,
  bcv_rate REAL NOT NULL DEFAULT 0,
  payment_enabled INTEGER NOT NULL DEFAULT 1,
  payment_text TEXT NOT NULL DEFAULT '',
  conditions_enabled INTEGER NOT NULL DEFAULT 1,
  conditions_text TEXT NOT NULL DEFAULT '',
  warranty_enabled INTEGER NOT NULL DEFAULT 0,
  warranty_text TEXT NOT NULL DEFAULT '',
  header_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_cot_quotes_date ON cotizador_quotes(issue_date DESC);
CREATE INDEX IF NOT EXISTS idx_cot_quotes_doc ON cotizador_quotes(client_doc);
CREATE INDEX IF NOT EXISTS idx_cot_quotes_client ON cotizador_quotes(client_name);
CREATE INDEX IF NOT EXISTS idx_cot_quotes_status ON cotizador_quotes(status);
CREATE INDEX IF NOT EXISTS idx_cot_quotes_slug ON cotizador_quotes(share_slug);

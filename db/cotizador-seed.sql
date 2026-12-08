-- Datos iniciales base para Cotizador RAQ (ejecutar una sola vez)
-- Los ítems de ejemplo del catálogo son 100% editables o eliminables desde el panel.

INSERT OR IGNORE INTO cotizador_settings (id) VALUES (1);

INSERT OR IGNORE INTO cotizador_items (id, name, item_type, category, unit, unit_price, description) VALUES
  ('seed_srv_fibra', 'Empalme por Fusión de Fibra Óptica', 'service', 'Fibra Óptica', 'fusión', 40.00, 'Fusión óptica de precisión y verificación de potencia con medidor óptico.'),
  ('seed_srv_mikrotik', 'Configuración Core Router MikroTik (RouterOS v7)', 'service', 'Redes', 'serv.', 120.00, 'Balanceo Dual WAN, failover automático, firewall perimetral y VLANs.'),
  ('seed_srv_punto_utp', 'Instalación Punto de Red UTP Cat6', 'service', 'Cableado', 'punto', 45.00, 'Tendido de cableado estructurado, conectorización certificada y pruebas.'),
  ('seed_srv_visita', 'Visita Técnica y Diagnóstico en Sitio', 'service', 'Soporte', 'visita', 35.00, 'Inspección técnica en Isla de Margarita y levantamiento de requerimientos.'),
  ('seed_eq_mikrotik', 'Router MikroTik hEX / RB Empresarial', 'equipment', 'Redes', 'und.', 95.00, 'Equipo de enrutamiento profesional Gigabit listo para configuración.'),
  ('seed_eq_switch_poe', 'Switch Smart PoE+ 8 Puertos Gigabit', 'equipment', 'Redes', 'und.', 130.00, 'Switch administrable con alimentación PoE+ para cámaras y Access Points.'),
  ('seed_eq_cam_ip', 'Cámara CCTV IP Hikvision 4MP + Caja Estanca NEMA', 'equipment', 'Seguridad', 'und.', 75.00, 'Cámara IP exterior con visión nocturna inteligente y caja protectora.'),
  ('seed_eq_ups', 'UPS Respaldo Eléctrico 1000VA / Protección', 'equipment', 'Energía', 'und.', 110.00, 'Respaldo de batería para equipos de fibra óptica, router y cámaras.');

# serviciosraq-web (RAQ Servicios · Edición 2026)

Web pública oficial de **RAQ Servicios** (`https://www.serviciosraq.com`), su **Editor Web** (`/admin/editor`) y su **Mini Sistema Cotizador RAQ** (`/admin/cotizador` + enlaces compartibles `/c/[slug]`).

> **Manual completo de arquitectura, cuentas, bases de datos, despliegue y guía de continuidad para cualquier IA o desarrollador:** ver [docs/ARQUITECTURA_Y_DESPLIEGUE.md](./docs/ARQUITECTURA_Y_DESPLIEGUE.md).

---

## Arquitectura en 30 Segundos (2 Bases de Datos Separadas)

Este repositorio corre sobre un único Worker de **Cloudflare Workers** (`serviciosraq-web`) compilado con **Next.js 16 + `@opennextjs/cloudflare`**, conectado a **dos bases de datos completamente separadas**:

1. **Supabase Postgres (via Cloudflare Hyperdrive `HYPERDRIVE`)** → solo lee/escribe la tabla `landing_config` (`key = 'main_landing'`) para la landing pública `/` y el editor `/admin/editor`.
2. **Cloudflare D1 (`COTIZADOR_DB` → `serviciosraq-cotizador-db`)** → base de datos SQLite **100% aislada** exclusiva del **Cotizador RAQ** (clientes, catálogo de equipos/servicios, ajustes editables de encabezado e historial de cotizaciones). **NO comparte ninguna tabla ni credencial con `RAQtools`.**

---

## Estructura y Rutas

### Web Pública + Editor (`/admin/editor`)
- `/` — Landing pública oficial 2026 (identidad **RAQ F2 Unified Node**, tipografía `Geom`, **Alianza Comercial Oficial `inter`**, plataformas propias **PorTi / RondaSegura / RAQlive**, servicios de ingeniería, galería de **Proyectos Reales + `@raqservicios`** y **Atención Virtual / Próxima Oficina Física 2027**).
- `/admin` — Acceso privado con contraseña (`ACCESS_KEY`), cookie firmada HMAC (`AUTH_SECRET`) y bloqueo anti-fuerza bruta por IP. Acepta `?next=/admin/cotizador` o `/admin/editor`.
- `/admin/editor` — Editor visual en 6 pestañas (*Plataformas Propias*, *Hero y Marca*, *Alianza Inter*, *Servicios (9)*, *Proyectos y Fotos*, *Oficina y Contacto*).
- `/api/upload-logo` y `/api/upload-project-image` — Subida de imágenes protegida por sesión.

### Mini Sistema Cotizador RAQ (`/admin/cotizador`)
- `/admin/cotizador` — Aplicación **Dark Ops Express** (instalable como PWA en iPhone/Android via `/cotizador-manifest.json`):
  1. **Nueva Cotización:** cliente guardado o nuevo, catálogo a 1 toque, **desglose opcional `Equipos / Materiales` vs. `Servicios`** (separado visualmente con subtotales propios o tabla unificada, sumándose siempre al Gran Total), descuento opcional, referencia opcional en Bs. a tasa BCV, bloques **100% opcionales** de *Formas de Pago*, *Condiciones Generales* y *Garantía* (si está apagada o vacía no se muestra), y personalización puntual de encabezado.
  2. **Historial y Filtros:** correlativo automático (`COT-2026-0001`, `0002`...), búsqueda por **RIF, Cédula, Nombre, Proyecto o N°**, filtros por **Hoy / Esta Semana / Este Mes / Rango de Fechas / Estado**, vista **Agrupada por Cliente / RIF** con acumulado y botón **Duplicar**.
  3. **Clientes:** directorio reutilizable con conteo y acumulado histórico por cliente.
  4. **Catálogo:** ítems reutilizables clasificados en `Equipo / Material` o `Servicio`.
  5. **Ajustes y Encabezado:** 100% editable (razón social, RIF, firma, teléfonos, WhatsApp, nota fiscal **Puerto Libre Nueva Esparta — Exento de IVA**, sello `inter`, prefijo/próximo correlativo y textos por defecto).
- `/c/[slug]` — **Enlace Compartible** de solo lectura (sin clave, `noindex/nofollow`) para enviar por WhatsApp al cliente: lectura sin zoom en celular, botón **Descargar / Imprimir PDF** (formato Carta oficial RAQ F2) y botón **Aprobar por WhatsApp**.

---

## Ramas en GitHub (`panaraq/serviciosraq-web`)

| Rama | Propósito |
| :--- | :--- |
| `main` | Producción actual 2026: Web Pública + Editor `/admin/editor` + Cotizador RAQ `/admin/cotizador` + `/c/[slug]`. |
| `backup-web-anterior` | Respaldo intacto y congelado de la web anterior (`6573a94`) para rollback seguro. |

---

## Variables, Bindings y Secretos

| Recurso | Tipo | Uso | Dónde vive |
| :--- | :--- | :--- | :--- |
| `HYPERDRIVE` | Cloudflare Hyperdrive (`0c70c916...`) | Enlace a Supabase Postgres (`landing_config`) | `wrangler.jsonc` |
| `COTIZADOR_DB` | Cloudflare D1 (`serviciosraq-cotizador-db`) | BD 100% aislada del Cotizador RAQ (`db/cotizador-schema.sql`) | `wrangler.jsonc` |
| `ACCESS_KEY` | Worker Secret | Clave única para entrar a `/admin/editor` y `/admin/cotizador` | Cloudflare (`wrangler secret put ACCESS_KEY`) |
| `AUTH_SECRET` | Worker Secret | Secreto HMAC de cookie de sesión (mín. 16 caracteres) | Cloudflare (`wrangler secret put AUTH_SECRET`) |
| `DATABASE_URL` | Env local opcional | Solo desarrollo local Node para `landing_config` | `.env.local` (**NUNCA** subir a Git ni dejar al desplegar) |

---

## Comandos Rápidos

```bash
npm ci              # Instalar dependencias exactas
npm run dev         # Desarrollo local en http://localhost:3000
npm run build       # Compilación Next.js y chequeo TypeScript
npm run cf:build    # Empaquetado OpenNext para Cloudflare Workers
npm run cf:deploy   # Compilar y publicar en Cloudflare Workers (ver guía para Windows/WSL)
```

> **Importante:** Un `git push` a `main` en GitHub **NO despliega automáticamente** a `www.serviciosraq.com`. Lee siempre [docs/ARQUITECTURA_Y_DESPLIEGUE.md](./docs/ARQUITECTURA_Y_DESPLIEGUE.md) antes de desplegar o modificar `wrangler.jsonc`.

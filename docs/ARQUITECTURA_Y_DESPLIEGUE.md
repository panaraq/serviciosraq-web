# Arquitectura, Mapa de Cuentas, Servicios y Guía de Continuidad — `serviciosraq.com`

Este documento es la **fuente oficial de verdad** del proyecto `serviciosraq-web` (Web Pública + Editor `/admin/editor` + Mini Sistema Cotizador `/admin/cotizador`). Está diseñado para que **tanto el propietario como cualquier otra IA o desarrollador** que tome el repositorio pueda entender en minutos qué está construido, qué cuentas/servicios se usan, qué **NO** debe romperse y cómo desplegar sin errores.

*(Seguridad: este repositorio es público, por lo que **NO contiene contraseñas, tokens ni correos personales completos**. La correspondencia con los correos personales del dueño vive únicamente en su archivo local privado `C:\IA RAQ\RAQ\03_WEB_SERVICIOSRAQ\GUIA_CUENTAS_Y_DESPLIEGUE_PRIVADA.md`.)*

---

## 1. Diagrama Completo del Sistema

```mermaid
flowchart LR
    GH["GitHub (Código Fuente)<br/>panaraq/serviciosraq-web<br/>rama: main"] -->|"1. Build OpenNext<br/>npm run cf:build"| W["Cloudflare Worker<br/>serviciosraq-web<br/>Cuenta Prod: fb07ff08..."]

    W <-->|"2A. Web Pública + /admin/editor<br/>Binding: HYPERDRIVE (0c70c916...)"| PG["Supabase Postgres<br/>Tabla: landing_config<br/>(compartida solo por landing)"]

    W <-->|"2B. /admin/cotizador + /c/[slug]<br/>Binding: COTIZADOR_DB (71abc554...)"| D1["Cloudflare D1 (SQLite)<br/>serviciosraq-cotizador-db<br/>100% AISLADA de RAQtools"]

    W -->|"3. DNS Cloudflare<br/>(gestionado en Dashboard)"| WEB["https://www.serviciosraq.com<br/>/ · /admin/editor · /admin/cotizador · /c/[slug]"]
```

### Reglas de Oro (Leer Antes de Tocar Código o Infraestructura)
1. **GitHub ≠ Producción:** hacer `git push` a `main` guarda el código, pero **NO despliega** en `www.serviciosraq.com`. Hay que ejecutar el deploy con OpenNext/Wrangler en la cuenta Cloudflare correcta (`fb07ff08...`).
2. **NO agregar `routes` en `wrangler.jsonc`:** el dominio `www.serviciosraq.com` está enlazado desde el Dashboard de Cloudflare (y el apex `serviciosraq.com` + correo corporativo `ronald@serviciosraq.com` tienen sus propios registros DNS). Si declaras `routes` incompletas en `wrangler.jsonc`, Wrangler puede sobrescribir o borrar los dominios del Dashboard.
3. **NUNCA mezclar el Cotizador con `RAQtools`:** por decisión explícita del propietario, el Cotizador RAQ usa **exclusivamente Cloudflare D1 (`COTIZADOR_DB`)** y **NO debe crear ni tocar tablas en Supabase/RAQtools**.
4. **NUNCA borrar secretos ni dejar archivos `.env*` al desplegar:**
   - Pasar siempre `-- --keep-vars` al desplegar con `opennextjs-cloudflare deploy`.
   - Verificar que **no exista ningún `.env`, `.env.local` o `.dev.vars`** dentro de la carpeta antes de `npm run cf:build` (OpenNext puede empaquetarlos dentro del Worker).
5. **Régimen Fiscal — Isla de Margarita (Estado Nueva Esparta):**
   - **Zona de Puerto Libre (Exento de IVA)** + **Contribuyente Formal del IVA**.
   - Razón social vigente: **`EMPRENDIMIENTO RONALD QUEZADA`** · **RIF: `J-50887206-1`** · **Reg. N° `CRNE2026/90853`** (todo editable desde `/admin/editor` y `/admin/cotizador → Ajustes` para la futura transición a C.A. y oficina física 2027).
   - Las cotizaciones **NO cobran ni desglosan 16% de IVA**; llevan la nota formal editable: `Precios exentos de IVA · Régimen Puerto Libre (Estado Nueva Esparta) · Contribuyente Formal`.
6. **Identidad de Marca Bloqueada (`RAQ F2 Unified Node`):**
   - Logotipo oficial estrictamente de 3 letras `[R]AQ` (`components/BrandMarks.tsx`), paleta Carbón `#0D0E12` / `#141416`, Naranja Láser `#FF4D00`, tipografía `Geom` (`/public/fonts/Geom-Variable.ttf`) y sello **Aliado Comercial Oficial `inter`**.
   - **NO** volver a agregar `overflow-x-hidden` en contenedores raíz (rompe `sticky` en Safari iOS) ni quitar atributos explícitos `width`/`height` en los `<svg>` de `BrandMarks.tsx`.

---

## 2. Mapa de Servicios, Cuentas e Identificadores

| Servicio / Recurso | Cuenta / Identificador | Rol en el Proyecto | Notas Críticas |
| :--- | :--- | :--- | :--- |
| **GitHub (Web + Cotizador)** | Usuario **`panaraq`** · Repo **`panaraq/serviciosraq-web`** (público) | Código fuente de la web pública, `/admin/editor` y `/admin/cotizador` | Rama `main` = producción 2026. Rama `backup-web-anterior` (`6573a94`) = respaldo congelado de la web previa. |
| **Cloudflare PRODUCCIÓN** | **Account ID: `fb07ff0896c61df7f6035eee8ddf00bc`** | Aloja zona DNS `serviciosraq.com`, correo MX, Worker `serviciosraq-web`, Hyperdrive y D1 `serviciosraq-cotizador-db` | **ÚNICA CUENTA VÁLIDA PARA DESPLEGAR.** Nameservers: `mckinley.ns.cloudflare.com` y `noah.ns.cloudflare.com`. |
| **Cloudflare Alterna (Vacía)** | **Account ID: `369c57abce8de79b8749ca4d5556d150`** | Cuenta personal secundaria sin zonas ni Workers | **NO desplegar aquí.** Verificar siempre con `wrangler whoami` antes de subir cambios. |
| **Cloudflare Worker** | **`serviciosraq-web`** (`wrangler.jsonc`) | Ejecuta Next.js 16.4.5 via `@opennextjs/cloudflare` 1.20.16 | Secretos configurados en el Worker: `ACCESS_KEY` y `AUTH_SECRET`. |
| **Cloudflare D1 (Cotizador)** | **`serviciosraq-cotizador-db`** · ID: **`71abc554-5358-4887-8d3a-663630422149`** (Región `ENAM`, binding `COTIZADOR_DB`) | Guarda 100% de los datos del Cotizador RAQ (`cotizador_settings`, `cotizador_clients`, `cotizador_items`, `cotizador_quotes`) | Plan gratuito Cloudflare D1 (sin pausas por inactividad, 100% aislado de Supabase/`RAQtools`). |
| **Cloudflare Hyperdrive** | ID: **`0c70c91604cd4d3d97a77c0c7aa2491f`** (binding `HYPERDRIVE`) | Pooler ultrarrápido hacia Supabase Postgres para la tabla `landing_config` | Solo usado por `lib/db.ts` y `lib/landing-data.ts` (landing pública y `/admin/editor`). |
| **Correo Corporativo** | `ronald@serviciosraq.com` | Contacto oficial en web y pie de cotizaciones | Sus registros MX/SPF/DKIM viven en Cloudflare `fb07ff08...`. |

---

## 3. Qué se Construyó — Mapa de Archivos Clave

### A. Autenticación y Enrutamiento Compartido
- `lib/session.ts` — Cookie firmada HMAC-SHA256 (`sraq_editor`, TTL 7 días) validada con `AUTH_SECRET` y comparación segura contra `ACCESS_KEY`.
- `lib/login-attempts.ts` — Límite de intentos fallidos por IP.
- `actions/auth.actions.ts` — Server actions `login()` y `logout()`.
- `app/admin/page.tsx` y `app/admin/LoginForm.tsx` — Pantalla de login que soporta redirección segura `?next=/admin/cotizador` o `/admin/editor`.

### B. Web Pública + Editor (`/admin/editor`)
- `app/page.tsx` — Landing pública 2026 (`force-dynamic`, responsive optimizado para Safari iOS).
- `lib/db.ts`, `lib/landing-data.ts`, `lib/landing-defaults.ts`, `actions/landing.actions.ts` — Lectura/escritura de `landing_config` via Hyperdrive con respaldo en `data/landing.json`.
- `app/admin/editor/LandingEditor.tsx` — Editor de 6 pestañas (incluye `TokenListInput` para editar listas separadas por coma o saltos de línea sin perder espacios al escribir, y botón de acceso rápido a **Cotizador RAQ**).
- `app/api/upload-logo/route.ts` y `app/api/upload-project-image/route.ts` — Endpoints autenticados para carga de imágenes.

### C. Mini Sistema Cotizador RAQ (`/admin/cotizador` + `/c/[slug]`)
- `db/cotizador-schema.sql` y `db/cotizador-migration-002.sql` — Esquema idempotente y migración aditiva de las 4 tablas D1 (`cotizador_settings`, `cotizador_clients`, `cotizador_items`, `cotizador_quotes`) e índices para búsqueda por RIF/Cédula, Nombre, Fecha, Estado y Slug.
- `db/cotizador-seed.sql` — Configuración inicial (arranque en `COT-2026-0001`, datos fiscales Margarita Puerto Libre) + 8 ítems base de catálogo RAQ (editables/eliminables).
- `lib/cotizador-types.ts` — Tipos TypeScript, cálculo compartido de subtotales (`computeQuoteTotals`: descuento normal + incentivo opcional por pago en divisas `$`), fecha actual en zona horaria Venezuela (`UTC-4`) y formateo USD/Bs.
- `lib/cotizador-db.ts` — Capa D1 100% parametrizada (`.bind(...)`), correlativo autoincremental sin colisiones y generación de `share_slug` único con entropía aleatoria.
- `actions/cotizador.actions.ts` — Server actions protegidas con `hasEditorSession()`.
- `app/admin/cotizador/page.tsx`, `layout.tsx`, `CotizadorApp.tsx` — App móvil/desktop **Dark Ops Express** con 5 secciones (*Nueva Cotización*, *Historial y Filtros*, *Clientes*, *Catálogo*, *Ajustes y Encabezado*) + manifiesto PWA `public/cotizador-manifest.json` para instalar en pantalla de inicio de iPhone/Android.
- `components/QuoteDocument.tsx` — Plantilla ejecutiva oficial RAQ F2 usada en Vista Previa, Enlace Compartible e Impresión PDF (`@media print` Carta en `app/globals.css`). Maneja:
  - Desglose opcional `Equipos y Materiales` vs. `Servicios e Ingeniería` (cuando `separateSections = true`) o tabla unificada (`false`), sumando siempre en el Gran Total.
  - Doble modalidad de descuento: **Descuento normal (`$`)** que resta directo del total + **Incentivo opcional por pago en divisas (`$`)** (en `%` o monto fijo `$`) destacado aparte con el precio especial.
  - Bloques 100% opcionales con interruptor ON/OFF (`Descripción del Trabajo a Realizar`, `Trabajo Llave en Mano · Sin Sorpresas`, `Formas de Pago`, `Condiciones Generales`, `Garantía`): si están desactivados o vacíos, no se renderizan.
  - Snapshot editable del encabezado y pie de página.
- `app/c/[slug]/page.tsx` y `ShareClientActions.tsx` — Vista pública de solo lectura (`robots: noindex, nofollow`) del enlace compartible con botones **Descargar / PDF** y **Aprobar por WhatsApp**.

---

## 4. Ecosistema de Plataformas Propias en `serviciosraq.com`

| Plataforma | Repositorio GitHub | Estado / Enlace |
| :--- | :--- | :--- |
| **PorTi** *(Control de Accesos)* | `fibraraq/gate-control` | Activo en `https://porti.serviciosraq.site` (editable en `/admin/editor`). |
| **RondaSegura** *(Vigilancia Anti-Fraude)* | `fibraraq/RondaSegura` | Nombre provisional y URL editables en `/admin/editor` (URL vacía → WhatsApp demo). |
| **RAQlive** *(Suite Estéticas y Spas)* | `panaraq/RAQlive` | URL editable en `/admin/editor` (URL vacía → WhatsApp demo). |
| **RAQTools** *(Taller Técnico)* | `panaraq/RAQtools2026` / `panaraq/raqtools` | Separado por decisión de negocio (**excluido** de la web pública y aislado del Cotizador D1). |

---

## 5. Cómo Desplegar Cambios en Producción

### Paso 1 — Confirmar cuenta Cloudflare (`fb07ff08...`)
```powershell
.\node_modules\.bin\wrangler whoami
```
Debe mostrar Account ID **`fb07ff0896c61df7f6035eee8ddf00bc`**. Si muestra otra cuenta o pide login, iniciar sesión con la cuenta administradora de `serviciosraq.com` y ejecutar `.\node_modules\.bin\wrangler login`.

### Paso 2 — Compilar y desplegar (Windows PowerShell)
*(Asegúrate de que NO exista ningún archivo `.env*` en la carpeta).*
```powershell
npm run cf:build
$env:CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE='postgres://localhost:5432/postgres'
.\node_modules\.bin\opennextjs-cloudflare deploy -- --keep-vars
```
*(La variable `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` solo sirve localmente durante la fase de empaquetado de OpenNext en Windows y nunca se sube a Cloudflare; en producción el Worker siempre usa el Hyperdrive real `0c70c916...` y D1 `71abc554...`).*

### Paso 2 (Alternativa WSL / Linux)
```bash
git pull origin main
npm ci
npm run cf:build
npx opennextjs-cloudflare deploy -- --keep-vars
```

### Paso 3 — Migraciones futuras de Cloudflare D1 (si agregas columnas al Cotizador)
```powershell
# Ejecutar SQL contra la BD remota de producción (NUNCA borrar tablas existentes):
.\node_modules\.bin\wrangler d1 execute serviciosraq-cotizador-db --remote --command="ALTER TABLE ..."
# O con un archivo de migración incremental:
.\node_modules\.bin\wrangler d1 execute serviciosraq-cotizador-db --remote --file=db/mi_migracion.sql -y
```

### Paso 4 — Cambiar la clave de acceso `/admin` (si se necesita)
```powershell
.\node_modules\.bin\wrangler secret put ACCESS_KEY
```

### Paso 5 — Verificación rápida post-despliegue
1. `https://www.serviciosraq.com/` → HTTP `200` (web pública + logo F2 + servicios).
2. `https://www.serviciosraq.com/admin/editor` → acceso autenticado al editor web.
3. `https://www.serviciosraq.com/admin/cotizador` → acceso autenticado al Cotizador RAQ (verifica que carguen Ajustes, Catálogo e Historial desde D1).
4. `https://www.serviciosraq.com/c/<slug>` → vista cliente sin clave y exportación PDF limpia.

---

## 6. Rollback de Emergencia

- **Volver a una versión previa en Cloudflare Workers:**
  ```powershell
  .\node_modules\.bin\wrangler deployments list
  .\node_modules\.bin\wrangler rollback <VERSION_ID>
  ```
- **Volver a la web anterior (pre-renovación 2026):** rama `backup-web-anterior` (`6573a94`) en GitHub. *(Nota: la base de datos D1 del Cotizador no se borra al hacer rollback del código).*

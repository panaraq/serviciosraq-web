# Arquitectura, Mapa de Cuentas y Flujo de Despliegue — `serviciosraq.com`

Este documento deja registrado de forma permanente cómo se conectan **GitHub**, **Cloudflare Workers**, **Supabase Postgres** y el ecosistema de plataformas de **RAQ Servicios**, para no depender de la memoria al hacer cambios o publicaciones futuras.

*(Nota de seguridad: este repositorio es público, por lo que aquí **NO se guardan contraseñas, tokens ni correos personales completos**).*

---

## 1. Cómo Funciona el Flujo (GitHub ≠ Servidor en Vivo)

```mermaid
flowchart LR
    A["Código Fuente<br/>GitHub: panaraq/serviciosraq-web<br/>(rama main)"] -->|"1. git pull (sin archivos .env*)"| B["Compilación OpenNext<br/>WSL/Linux: npm run cf:deploy"]
    B -->|"2. Sube Worker + Assets"| C["Cloudflare Workers<br/>Worker: serviciosraq-web<br/>Cuenta Prod: fb07ff08..."]
    C <-->|"3. Lectura/Escritura /admin<br/>Hyperdrive: 0c70c916..."| D["Base de Datos<br/>Supabase Postgres<br/>Tabla: landing_config"]
    C -->|"4. DNS Cloudflare<br/>mckinley / noah"| E["Web Pública en Vivo<br/>https://www.serviciosraq.com"]
```

### Regla de oro que siempre hay que recordar
- **GitHub guarda el código fuente**, pero **NO ejecuta ni publica la web** cuando haces `git push`.
- **Cloudflare Workers** es el servidor real que atiende `https://www.serviciosraq.com`.
- **Supabase Postgres** guarda todo lo que editas desde `https://www.serviciosraq.com/admin` (en la tabla `landing_config`, registro `key = 'main_landing'`), conectado al Worker mediante **Cloudflare Hyperdrive**.

---

## 2. Mapa Oficial de Cuentas e Infraestructura

| Servicio / Recurso | Identificador / Cuenta | Para qué sirve | Notas Críticas |
| :--- | :--- | :--- | :--- |
| **GitHub (Web principal)** | Usuario **`panaraq`** · Repo `panaraq/serviciosraq-web` | Código de `serviciosraq.com` y editor `/admin` | Rama `main` = web nueva 2026 · Rama `backup-web-anterior` = copia congelada de la web previa. |
| **Cloudflare Producción** | **Account ID: `fb07ff0896c61df7f6035eee8ddf00bc`** | Aloja DNS de `serviciosraq.com`, Worker `serviciosraq-web`, Hyperdrive y proyectos como `porti-pruebas` | **ES LA CUENTA CORRECTA PARA DESPLEGAR.** Nameservers del dominio: `mckinley.ns.cloudflare.com` y `noah.ns.cloudflare.com`. |
| **Cloudflare Alterna (Vacía)** | **Account ID: `369c57abce8de79b8749ca4d5556d150`** | Cuenta personal vacía (0 zonas, 0 Workers, 0 Hyperdrive) | **NO desplegar aquí** la producción de `serviciosraq.com` (solo sirve si algún día se migra el dominio entero con sus DNS de correo). |
| **Cloudflare Worker** | Nombre: **`serviciosraq-web`** (`wrangler.jsonc`) | Ejecuta Next.js 16 mediante `@opennextjs/cloudflare` | Secretos ya cargados en el Worker: `ACCESS_KEY` y `AUTH_SECRET`. No se borran al redesplegar. |
| **Cloudflare Hyperdrive** | ID: **`0c70c91604cd4d3d97a77c0c7aa2491f`** (binding `HYPERDRIVE`) | Enlace ultrarrápido entre el Worker y Supabase Postgres | Permite que `/admin/editor` guarde cambios en `landing_config` al instante. |
| **Correo Corporativo** | `ronald@serviciosraq.com` | Contacto oficial de RAQ | Sus registros MX/DNS viven en la zona `serviciosraq.com` dentro de Cloudflare **`fb07ff08...`**. No cambiar nameservers sin respaldar primero los registros MX/SPF/DKIM. |

---

## 3. Ecosistema de Plataformas Propias Integradas en la Web

| Plataforma | Repositorio GitHub | Dominio / Enlace Actual | Cómo se gestiona en `serviciosraq.com` |
| :--- | :--- | :--- | :--- |
| **PorTi** *(Control de Accesos)* | `fibraraq/gate-control` (+ `fibraraq/porti-descargas`) | `https://porti.serviciosraq.site` | Activo con enlace directo en la web. 100% editable desde `/admin` (pestaña *Plataformas Propias*). |
| **RondaSegura** *(Vigilancia Anti-Fraude)* | `fibraraq/RondaSegura` (+ `fibraraq/rondasegura-descargas`) | Sin dominio definitivo aún *(no exponer `.workers.dev`)* | Nombre provisional y URL editables en `/admin`. Mientras la URL esté vacía, el botón abre WhatsApp pidiendo demo. |
| **RAQlive** *(Suite Estéticas y Spas)* | `panaraq/RAQlive` | Subdominio temporal *(no exponer en público)* | Textos y URL editables en `/admin`. Mientras la URL esté vacía, el botón abre WhatsApp agendando demo. |
| **RAQTools** *(Taller Técnico)* | `panaraq/RAQtools2026` / `panaraq/raqtools` | Separado por decisión de negocio | **Excluido** de la web pública por ahora. |

---

## 4. Paso a Paso para Publicar Cambios en `www.serviciosraq.com`

> **Recomendación de OpenNext:** compilar y desplegar desde **WSL / Linux** en una carpeta limpia **sin ningún archivo `.env*`** (OpenNext empaqueta cualquier `.env*` presente).

### Paso 1 — Verificar que estás en la cuenta correcta de Cloudflare
```bash
npx wrangler whoami
```
Confirma que aparezca el Account ID **`fb07ff0896c61df7f6035eee8ddf00bc`**.
- Si sale "not authenticated" o aparece la cuenta vacía `369c57ab...`, cierra sesión en `dash.cloudflare.com` en tu navegador, entra con la cuenta administradora de `fb07ff08...` y ejecuta:
```bash
npx wrangler logout
npx wrangler login
```

### Paso 2 — Bajar la última versión de `main` y desplegar
```bash
git clone https://github.com/panaraq/serviciosraq-web.git serviciosraq-deploy
cd serviciosraq-deploy
npm ci
npm run cf:deploy
```
*(Si ya tienes la carpeta limpia creada: `git pull origin main && npm ci && npm run cf:deploy`).*

> **Tip si despliegas desde Windows PowerShell:** OpenNext pide localmente una cadena de referencia para emular Hyperdrive antes de subir (NO se sube a Cloudflare; en producción siempre usa el Hyperdrive real `0c70c916...`):
> ```powershell
> npm run cf:build
> $env:CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE='postgres://localhost:5432/postgres'
> .\node_modules\.bin\opennextjs-cloudflare deploy -- --keep-vars
> ```

### Paso 3 — Verificar en vivo
1. Abrir `https://www.serviciosraq.com` y comprobar que cargan el nuevo logo **RAQ F2**, la banda **Aliado Comercial Oficial `inter`**, **PorTi / RondaSegura / RAQlive**, servicios y **Proyectos Reales**.
2. Abrir `https://www.serviciosraq.com/admin`, iniciar sesión con `ACCESS_KEY` y verificar las 6 pestañas del editor (y pulsar **Guardar Cambios** para fijar `schemaVersion: 2` en Postgres si es la primera actualización desde la web anterior).

---

## 5. Cómo Volver Atrás (Rollback de Emergencia)

Si alguna vez necesitas regresar exactamente a la web anterior:
```bash
git checkout backup-web-anterior
npm ci
npm run cf:deploy
```
*(La base de datos conserva compatibilidad hacia atrás con la tabla `landing_config`).*

# serviciosraq-web (RAQ Servicios · Edición 2026)

Web pública oficial de **RAQ Servicios** (`https://www.serviciosraq.com`) y su panel autogestionable **`/admin`** con inicio de sesión.

> **Documentación completa de cuentas, flujo y despliegue:** ver [docs/ARQUITECTURA_Y_DESPLIEGUE.md](./docs/ARQUITECTURA_Y_DESPLIEGUE.md).

## Estructura y Rutas

- `/` — Landing pública oficial 2026 (identidad **RAQ F2 Unified Node**, tipografía `Geom`, **Alianza Comercial Oficial `inter`**, plataformas propias **PorTi / RondaSegura / RAQlive**, servicios de ingeniería, galería de **Proyectos Reales + `@raqservicios`** y sección de **Atención Virtual / Próxima Oficina Física 2027**). Todo su contenido se lee en vivo desde la tabla `landing_config` en Postgres (`key = 'main_landing'`).
- `/admin` — Acceso con contraseña (`ACCESS_KEY`) y protección anti-fuerza bruta por IP.
- `/admin/editor` — Editor visual en 6 pestañas:
  1. **Plataformas Propias** (`PorTi`, `RondaSegura`, `RAQlive` — nombres, descripciones, visibilidad y URLs editables; si una URL queda vacía, abre WhatsApp pidiendo demo automáticamente).
  2. **Hero y Marca** (titular, subtítulo, métricas y logo vectorial F2 oficial o personalizado).
  3. **Alianza Inter** (activar/ocultar banda de respaldo y 4 pilares).
  4. **Servicios (9)** (toggle individual ON/OFF, ícono y puntos clave).
  5. **Proyectos y Fotos** (subida directa de fotos con auto-compresión desde PC o celular + enlace a Instagram).
  6. **Oficina y Contacto** (teléfonos, WhatsApp, correo `ronald@serviciosraq.com`, modalidad virtual/oficina física 2027, mapa Google Maps futuro y razón social/RIF).
- `/api/upload-logo` — Subida de logo personalizado (requiere sesión activa en `/admin`).
- `/api/upload-project-image` — Subida de fotos para la galería de proyectos reales (requiere sesión activa en `/admin`).

## Ramas en GitHub (`panaraq/serviciosraq-web`)

| Rama | Propósito |
| :--- | :--- |
| `main` | Versión oficial renovada 2026 (Next.js 16 + OpenNext + Cloudflare Workers). |
| `backup-web-anterior` | Respaldo intacto y congelado de la web anterior (`6573a94`) para rollback seguro. |

## Variables de Entorno y Secretos

| Variable | Uso | Dónde se configura |
| :--- | :--- | :--- |
| `DATABASE_URL` | Conexión a Supabase Postgres (solo desarrollo local). En producción llega automáticamente por **Hyperdrive**. | `.env.local` (NO subir a Git ni incluir al desplegar) |
| `ACCESS_KEY` | Clave de acceso al editor `/admin` (propia de esta web). | Secreto en Cloudflare Worker (`npx wrangler secret put ACCESS_KEY`) |
| `AUTH_SECRET` | Secreto para firmar la cookie de sesión de `/admin` (mín. 16 caracteres). | Secreto en Cloudflare Worker (`npx wrangler secret put AUTH_SECRET`) |

## Comandos

```bash
npm ci              # Instalar dependencias exactas
npm run dev         # Desarrollo local en http://localhost:3000 (funciona sin DB local usando defaults)
npm run build       # Compilación y chequeo TypeScript
npm run cf:build    # Empaquetado OpenNext para Cloudflare Workers
npm run cf:deploy   # Compilar y publicar en Cloudflare Workers (ejecutar desde WSL/Linux sin .env*)
```

> **Importante:** Un `git push` a `main` en GitHub **NO despliega automáticamente** a `www.serviciosraq.com`. Sigue el paso a paso completo en [docs/ARQUITECTURA_Y_DESPLIEGUE.md](./docs/ARQUITECTURA_Y_DESPLIEGUE.md).

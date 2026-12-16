# VICE — Arquitectura Técnica (ARCHITECTURE)

**Fecha de referencia:** Diciembre 2026  
**Estado:** Aprobado con 1 decisión condicionada (Auth por contraseña en Workers Free)

## 1. Stack Tecnológico Definitivo

| Capa | Tecnología | Justificación y Restricciones |
| :--- | :--- | :--- |
| **Frontend** | React 19 + TypeScript 5 + Vite 6 | SPA modular alojada en **Cloudflare Pages** (permite uso comercial en plan Free, sin tarjeta). |
| **Backend / API** | Hono 4 + TypeScript | Desplegado en **Cloudflare Workers** con `nodejs_compat`. Límite crítico Free: **10 ms de CPU por request**. |
| **Base de datos** | PostgreSQL 16 en **Neon** | Integridad transaccional ACID. Plan Free sin tarjeta con topes duros (autoscaling fijado en `0.25 CU`). |
| **ORM** | Drizzle ORM | Sin binarios nativos, compatible con Workers y migraciones SQL vía `drizzle-kit`. |
| **Autenticación** | Better Auth (adapter Drizzle) | Sesiones en Neon (`HttpOnly`). OAuth (Google/Discord) como método base; contraseñas condicionadas a PoC de CPU. |
| **Pagos** | Mercado Pago Checkout Pro | Integración vía **API REST directa con `fetch`** (evita incompatibilidades del SDK Node.js en Workers). |
| **Assets / Imágenes** | Estáticos en Cloudflare Pages | WebP/AVIF servidos por CDN gratuito. **Cloudinary descartado para el MVP** por innecesario en tienda centralizada. |

*Referencias oficiales:*
* Cloudflare Workers Limits: `https://developers.cloudflare.com/workers/platform/limits/`
* Neon Serverless Driver: `https://neon.tech/docs/serverless/serverless-driver`
* Drizzle ORM + Neon: `https://orm.drizzle.team/docs/get-started-postgresql#neon`
* Better Auth: `https://www.better-auth.com/docs`
* Mercado Pago Checkout Pro: `https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/landing`

## 2. Evaluación ADR-01: Acceso a Neon (Serverless Driver vs. Cloudflare Hyperdrive)

| Criterio | Neon Serverless Driver (HTTP + WebSockets) | Cloudflare Hyperdrive + `pg` / `postgres.js` |
| :--- | :--- | :--- |
| **Compatibilidad Drizzle** | Nativa (`drizzle-orm/neon-http` y `drizzle-orm/neon-serverless`). | Compatible vía `drizzle-orm/node-postgres`. |
| **Transacciones y `FOR UPDATE SKIP LOCKED`** | Soportado al 100% usando `Pool` (WebSockets) por request. | Soportado (requiere desactivar caché de Hyperdrive en queries transaccionales). |
| **Pooling y conexiones** | HTTP stateless para lecturas; `Pool` WS efímero cerrado con `ctx.waitUntil(pool.end())`. | Pool persistente en el Edge de Cloudflare. |
| **Límites gratuitos / Costo** | **100% incluido en Neon Free + Workers Free sin tarjeta.** | Requiere verificar disponibilidad y cuotas vigentes en plan Free sin facturación (históricamente atado a Workers Paid). |
| **Complejidad operativa** | Baja. Conexión directa vía `DATABASE_URL`. | Media. Capa adicional de configuración, cachés y diagnóstico. |

* **Decisión aprobada:** Usar **Neon Serverless Driver híbrido**:
  * **HTTP (`neon()`)** para lecturas públicas, catálogo y verificación de sesión.
  * **WebSockets (`Pool`)** exclusivamente para transacciones críticas (`POST /orders`, `POST /webhooks/mercadopago`, asignación de stock), siempre cerrado con `ctx.waitUntil(pool.end())`.
* **Regla de cuota Neon:** Prohibido ejecutar cron jobs o *keep-alive* que impidan el auto-suspend (5 min). El catálogo público se cachea en Cloudflare Edge (`Cache-Control`).

## 3. Diagrama de Arquitectura y Flujo de Compra

```text
[Cliente / Admin — React + TS (Cloudflare Pages)]
       │
       ├── GET /catalog (Cacheado en Edge — no despierta Neon)
       ▼
[API Backend — Hono + TS (Cloudflare Workers)]
  ├── /auth      ──► Neon (HTTP)        [Sesiones HttpOnly, RBAC]
  ├── /catalog   ──► Neon (HTTP)        [Lectura pública / CRUD Admin]
  ├── /orders    ──► Neon (WebSocket)   [Transacción + FOR UPDATE SKIP LOCKED]
  ├── /payments  ──► Mercado Pago API   [Preferencia + GET /v1/payments/{id}]
  └── /webhooks  ──► Neon (WebSocket)   [HMAC + Lock Order + Entrega]
```

## 4. Clasificación de Decisiones
* **Aprobadas:** Stack completo sin Cloudinary, Neon Serverless Driver híbrido, expiración perezosa de stock (sin cron jobs), API REST directa para Mercado Pago.
* **Condicionadas:** Uso de login por email/contraseña con `PBKDF2` sujeto a PoC real (<10 ms CPU en Workers Free).
* **Pendientes:** Confirmar cuotas vigentes de servicios en sus páginas oficiales al momento de crear las cuentas (Fase 2).

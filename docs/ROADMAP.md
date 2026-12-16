# VICE — Hoja de Ruta y Criterios de Aceptación (ROADMAP)

**Estado general:** Frontend SPA operativo en modo demostración con datos locales aislados (`src/data/demo/`), sin backend conectado, sin autenticación real y sin procesamiento real de pagos.

---

## Hitos Completados (Frontend SPA y Base Documental)

### Base Arquitectónica y Evolución Inicial (Hitos 0 – 1.8)
* [x] **Hito 0:** Definición documental inicial en `/docs` (`VICE_MASTER_SPEC.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `SECURITY.md`, `ROADMAP.md`, `DEVELOPMENT_LOG.md`), stack aprobado y modelo de estados en 3 dimensiones (`order_status`, `payment_status`, `delivery_status`).
* [x] **Hitos 1 – 1.4:** Enrutador SPA nativo, diseño editorial comic-art, integración del logotipo oficial (`src/assets/brand/`), suite de ilustraciones originales de la Ciudadela VICE y tokens visuales.
* [x] **Hitos 1.5 – 1.8:** Registro tipado de recursos visuales (`mediaRegistry.ts`), motor puro de filtros (`/catalogo`), `/gift-cards`, ficha de producto (`/producto/:slug`), carrito local (`vice_cart_v1`), Centro de Ayuda con 12 FAQ (`/ayuda`), sistema de preferencias con modo claro/oscuro (`/ajustes`), `ProductEditorialPass` sin activos inventados de terceros y slots de video preparados en modo póster (`enabled: false`).

### Hito 1.9 — Catálogo Data-Driven, Descubrimiento Comercial y Light-First
* [x] Modo claro (`Light-First`) restablecido como experiencia predeterminada manteniendo modo oscuro completo como alternativa persistente.
* [x] Modelo de catálogo enriquecido y data-driven (`productKind`, `badgeCode`, `unitLabel`, `regionShort`, `popularityRank`, `visualSpec`, `directoryFeatured`, `restrictionSummary`), buscador global (`GlobalSearchModal`), verticales comerciales, diferenciación visual de SKUs y fichas informativas de próximos títulos (`UPCOMING`).

### Hito 1.10A — Preferencias Regionales y Persistencia
* [x] Extensión de `VicePreferences` (`vice_preferences_v1`) con `language` (`es` | `en`) y `currency` (`ARS`, `USD`, `EUR`, `BRL`, `CLP`, `COP`, `MXN`, `PEN`, `UYU`), migración segura de configuraciones previas, sincronización de `document.documentElement.lang` y script anti-flash en `index.html`.

### Hito 1.10B — Internacionalización ES/EN, Selectores Regionales y Cierre Correctivo
* [x] Diccionarios tipados `ES_DICTIONARY` / `EN_DICTIONARY`, traducciones editoriales de catálogo y FAQ, formateo localizado manteniendo precios reales y cobro exclusivo en ARS (`formatArs`).
* [x] Selectores visibles de idioma y moneda preferida en desktop (`RegionalSelector.tsx` dentro de `Header.tsx`), menú móvil (`Header.tsx`) y `/ajustes` (`SettingsPage.tsx`), junto con aviso transparente de cobro vigente únicamente en ARS en `Footer.tsx`, carrito y selector regional.
* [x] Cierre correctivo: accesibilidad por teclado en grupos `radiogroup` (roving `tabIndex`, flechas, `Home`/`End`, foco visible sin recorte y restauración de foco en `Escape`) y actualización documental exacta en `/docs/ROADMAP.md` y `/docs/DEVELOPMENT_LOG.md`.

### Hito 1.10C — Discovery Experience & Game Navigation (Universos, Historial Reciente y 4 Protagonistas)
* [x] Mega menú bilingüe (`ES`/`EN`) **Universos / Universes** en `Header.tsx` (`UniversesMegaMenu.tsx`): buscador inmediato por nombre y palabras clave, **Vistos recientemente** (`vice_recent_games_v1`, hasta 5 juegos sin duplicados registrados exclusivamente al visitar `/juego/:slug`, con botón de limpieza), **Universos destacados** (4 protagonistas) y listado completo filtrable de los 11 universos del catálogo con estado comercial honesto.
* [x] Experiencia móvil dedicada (`MobileUniversesExplorer` dentro del menú móvil) con buscador, recientes, destacados y listado completo sin desbordamiento horizontal.
* [x] Jerarquía equitativa en Homepage (`GameDiscoverySection.tsx`) para **Valorant**, **Fortnite**, **Clash of Clans** y **Counter-Strike 2** con ilustraciones originales VICE para todos los mundos (`vice_world_clash_of_clans_*.webp`, `vice_world_counter_strike_2_*.webp`) y diferenciación comercial transparente (precios en ARS en títulos activos; cero precios ni stock ficticio en informativos), más acceso claro a Roblox y League of Legends debajo.

### Hito 1.10D — Optimización de Rendimiento, Admin Studio (`/admin`) y Gestión de Catálogo
* [x] Auditoría de peso y optimización real de recursos: conversión de las 11 ilustraciones editoriales a `.webp`, división de chunks vendor (`motion`, `lucide-react`) y carga diferida (`React.lazy` + `<Suspense>`) de `/admin` y páginas secundarias, reduciendo el JS inicial (`1,5 MB` -> `732 KB`) y la carpeta de build (`22 MB` -> `6,8 MB`).
* [x] Workspace independiente **VICE Admin Studio** (`/admin`) en modo demostración local explícito (`vice_admin_catalog_v1`), con Dashboard de métricas reales derivadas, CRUD completo de productos con variantes ARS y validación de imágenes locales, gestión de categorías ES/EN (incluyendo plantillas para **Clash of Clans** y **Counter-Strike 2**), gestión equitativa de los 6 universos núcleo + directorio, matriz de inventario/disponibilidad y contratos preparados para Hito 2.0.
* [x] Evolución de PDP y sincronización reactiva con tienda (`useCatalogSnapshot`): galería de imágenes + `ProductEditorialPass`, descripción extendida, etiquetas, overrides de entrega por variante y bloqueo efectivo de compra ante `OUT_OF_STOCK` / `COMING_SOON`.

### Hito 1.11 — Asistente de Soporte MVP, Simplificación de Navegación y Preparación Comercial (1.11A / 1.11B / 1.11C)
* [x] **Hito 1.11A — Asistente de soporte MVP:** Chat flotante accesible (`SupportAssistantWidget.tsx` + `src/utils/supportAssistant.ts`) bilingüe `ES/EN`, basado exclusivamente en base de conocimiento local controlada y estado real del catálogo (costo adicional USD 0, sin APIs externas ni invención de precios, stock o estados de pedidos).
* [x] **Hito 1.11B — Simplificación de navegación:** Separación estricta entre Universos (mega menú + fichas `/juego/:slug`) y Catálogo (`/catalogo` enfocado en productos publicados con estado vacío informativo cuando un universo no tiene publicaciones activas).
* [x] **Hito 1.11C — Commercial Readiness & Final Cleanup:** Eliminación de todos los enlaces públicos a `/admin` (incluyendo Footer) y restricción del panel al entorno de desarrollo (`import.meta.env.DEV`) hasta implementar autenticación y RBAC reales en Hito 2.0; capacidad comercial equitativa en los 6 universos núcleo distinguiendo `Administrable`, `Activo en tienda`, `Sin productos publicados` y `En evaluación`; posicionamiento regional **VICE — Tienda gaming para LATAM** (con inicio comercial en Argentina) y aviso explícito de conversión futura sujeta a cotización del proveedor de pagos.

---

## Próximos Hitos Pendientes

### Hito 1.12 — Google Flow (Pendiente)
* [ ] Incorporar clips ambientales cinematográficos optimizados (`.webm`/`.mp4` renderizados externamente) e integrados selectivamente en los slots preparados de `motionManifest.ts` / `AmbientMotionStage.tsx`, respetando `prefers-reduced-motion`, carga diferida y fallback a póster estático.

### Hito 2.0 — Backend, Base de Datos, Autenticación y Pagos Sandbox (Pendiente)
* [ ] **PoC obligatoria previa:** Verificar cuotas vigentes de Cloudflare, Neon y Mercado Pago Sandbox, y medir tiempo de CPU de `PBKDF2` en Cloudflare Workers Free antes de cerrar el método de autenticación.
* [ ] **API y Datos:** Backend con **Hono + TypeScript** en Cloudflare Workers, **PostgreSQL en Neon** (fijado a `0.25 CU`) con **Drizzle ORM** y esquema/migraciones según `DATA_MODEL.md`.
* [ ] **Auth y Seguridad:** **Better Auth** + RBAC, cifrado `AES-256-GCM` de `inventory_codes`, validación estricta de entradas, auditoría (`audit_logs`) y controles de `SECURITY.md`.
* [ ] **Catálogo, Pedidos y Checkout Pro Sandbox:** API pública de catálogo, motor transaccional de reserva/entrega (`FOR UPDATE SKIP LOCKED`), integración directa REST con **Mercado Pago Checkout Pro en Sandbox** y webhooks firmados e idempotentes (`webhook_deliveries`).

---

## Criterios de Seguridad y Pruebas Obligatorias Pre-Producción (Backend / Hito 2.0)

Ninguna prueba se marca aprobada sin evidencia real de ejecución contra backend e integración Sandbox de Mercado Pago:

| # | Caso de prueba crítico | Criterio de aceptación | Estado |
| :--- | :--- | :--- | :--- |
| **T1** | 2 compradores simultáneos por el último código | 1 recibe `201 Created`, 1 recibe `409 Conflict`. Cero reservas duplicadas. | Pendiente |
| **T2** | 2 webhooks simultáneos del mismo pago `approved` | Ambos responden `200 OK`. Solo 1 asigna stock; 1 único código `SOLD`. | Pendiente |
| **T3** | Notificación `pending` seguida de `approved` | Primero queda `PENDING`/`NOT_STARTED`; al llegar `approved` entrega correctamente. | Pendiente |
| **T4** | Pago `approved` tras vencer reserva de 15 min (con stock) | Entra en `ACTION_REQUIRED`, re-adquiere stock de forma controlada y pasa a `FULFILLED`. | Pendiente |
| **T5** | Pago `approved` sin stock disponible | Queda en `ACTION_REQUIRED` + `FAILED_NO_STOCK`, visible en alertas Admin. | Pendiente |
| **T6** | Error durante entrega automática | `ROLLBACK` limpio; `webhook_deliveries` queda en `FAILED` permitiendo reintento seguro. | Pendiente |
| **T7** | Error en medio de transacción de checkout | `ROLLBACK` total; sin pedidos huérfanos ni códigos bloqueados. | Pendiente |
| **T8** | Reembolso / contracargo posterior a la entrega | Actualiza a `REFUNDED`/`DISPUTED`, pasa entrega a `ACCESS_REVOKED` y registra `audit_logs`. | Pendiente |

### Salida a Producción (Requiere Autorización Expresa)
* [ ] Auditoría de políticas de publishers por cada videojuego y producto habilitado.
* [ ] Dominio propio, Términos y Condiciones, Política de Reembolsos y cumplimiento fiscal/legal aplicable.
* [ ] Autorización explícita del fundador para activar credenciales de producción de Mercado Pago y cobros reales.

---

## Ideas Futuras Aprobadas (Visión de Producto — Pendientes de Planificación)
* **Expansión comercial progresiva en LATAM:** apertura gradual de nuevos países, medios de cobro locales y compatibilidades regionales a partir del lanzamiento inicial en Argentina, manteniendo detalle explícito de región por producto.
* **Evolución del selector de idioma y moneda:** ampliar capacidades informativas y eventual soporte multi-moneda real solo cuando el backend, las pasarelas y las reglas comerciales lo soporten (hoy los precios y cobros son exclusivamente en ARS).
* **Activos oficiales autorizados de videojuegos:** reemplazo progresivo de slots pendientes (`PENDING_AUTHORIZATION`) por materiales oficiales autorizados por publishers o estudios.
* **Evaluación comercial y regulatoria de nuevas categorías:** análisis legal, de riesgo y de demanda antes de incorporar nuevas líneas de productos digitales o servicios permitidos.
* **Personalización y mejoras de UX:** historial de búsqueda, accesibilidad avanzada, listas/favoritos locales o de cuenta y mejoras continuas de descubrimiento.
* **Automatización y soporte:** herramientas internas de operación, alertas de stock, trazabilidad de entregas y evolución del asistente de soporte controlado.

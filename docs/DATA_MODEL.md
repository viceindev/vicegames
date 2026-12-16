# VICE — Modelo de Datos y Estados (DATA_MODEL)

**Fecha de referencia:** Diciembre 2026  
**Motor:** PostgreSQL 16 (Neon) + Drizzle ORM

## 1. Entidades Principales

### Usuarios y Auditoría
* `users`: `id (UUID PK)`, `email (UNIQUE)`, `name`, `role ('customer' | 'admin')`, `created_at`.
* `sessions`, `accounts`, `verifications`: Tablas estándar administradas por Better Auth.
* `audit_logs`: `id (UUID PK)`, `actor_user_id (FK users)`, `action`, `entity_type`, `entity_id`, `ip_address`, `metadata (JSONB)`, `created_at`.

### Catálogo Jerárquico
* `games`: `id (UUID PK)`, `slug (UNIQUE)`, `name`, `is_active`, `image_path`, `created_at`.
* `categories`: `id (UUID PK)`, `game_id (FK games)`, `slug`, `name`, `is_active`. *(UNIQUE: `game_id, slug`)*.
* `products`: `id (UUID PK)`, `category_id (FK categories)`, `slug`, `name`, `description`, `region`, `restrictions`, `delivery_type ('AUTOMATIC' | 'MANUAL')`, `buyer_fields_schema (JSONB)`, `estimated_delivery_text`, `is_active`.
* `variants`: `id (UUID PK)`, `product_id (FK products)`, `name`, `price_ars (INTEGER, en centavos o pesos enteros)`, `is_active`.

### Inventario Digital Cifrado
* `inventory_codes`:
  * `id (UUID PK)`
  * `variant_id (FK variants)`
  * `code_ciphertext (TEXT NOT NULL)` — cifrado AES-256-GCM.
  * `code_nonce (TEXT NOT NULL)` — 12 bytes aleatorios únicos en base64.
  * `key_version (SMALLINT NOT NULL)` — versión de clave maestra utilizada.
  * `status ('AVAILABLE' | 'RESERVED' | 'SOLD')`
  * `order_id (UUID FK orders, NULLABLE)`
  * `reserved_until (TIMESTAMPTZ, NULLABLE)`
  * `sold_at (TIMESTAMPTZ, NULLABLE)`
  * **Índice crítico:** `INDEX idx_inventory_claim ON inventory_codes (variant_id, status, reserved_until)`.

### Pedidos, Pagos y Webhooks
* `orders`:
  * `id (UUID PK)` — usado como `external_reference` en Mercado Pago.
  * `user_id (FK users)`
  * `variant_id (FK variants)`
  * `quantity (INTEGER NOT NULL)`
  * `total_ars (INTEGER NOT NULL)` — snapshot inmutable del precio al crear el pedido.
  * `buyer_data (JSONB)` — datos requeridos para entrega manual.
  * `order_status` (ver sección 2).
  * `payment_status` (ver sección 2).
  * `delivery_status` (ver sección 2).
  * `mp_preference_id (TEXT)`
  * `reservation_expires_at (TIMESTAMPTZ)` — `NOW() + 15 minutes`.
  * `created_at`, `updated_at`.
* `payments`:
  * `id (UUID PK)`
  * `order_id (UUID FK orders)`
  * `mp_payment_id (TEXT UNIQUE NOT NULL)` — identificador único del pago en Mercado Pago (`data.id`).
  * `mp_status (TEXT NOT NULL)`
  * `amount_ars (INTEGER NOT NULL)`
  * `currency_id (TEXT NOT NULL)`
  * `raw_verified_payload (JSONB)`
  * `updated_at`.
* `webhook_deliveries`:
  * `id (UUID PK)`
  * `provider (TEXT NOT NULL DEFAULT 'mercadopago')`
  * `notification_id (TEXT NOT NULL)` — campo `id` del cuerpo de la notificación.
  * `payment_id (TEXT NOT NULL)` — campo `data.id` de la notificación.
  * `x_request_id (TEXT NOT NULL)` — header `x-request-id` (validación HMAC y trazabilidad).
  * `processing_status ('RECEIVED' | 'PROCESSED' | 'FAILED')`
  * `error_message (TEXT, NULLABLE)`
  * `received_at`, `processed_at`.
  * **Restricción de unicidad:** `UNIQUE (provider, notification_id)`.
  * **Regla de idempotencia:** Si ya existe un registro con el mismo `(provider, notification_id)`:
    * Si `processing_status = 'PROCESSED'` → responder `200 OK` sin reprocesar.
    * Si `processing_status IN ('RECEIVED', 'FAILED')` → **NO descartar**; reintentar el procesamiento dentro de la transacción con lock sobre `orders`.

## 2. Máquina de Estados (3 Dimensiones Separadas)

### A. `order_status`
* **Estados:** `AWAITING_PAYMENT`, `PAID`, `FULFILLED`, `ACTION_REQUIRED`, `CANCELLED`, `REFUNDED`, `DISPUTED`.
* **Transiciones permitidas:**
  * `AWAITING_PAYMENT` → `PAID` | `CANCELLED`
  * `PAID` → `FULFILLED` | `ACTION_REQUIRED` | `REFUNDED` | `DISPUTED`
  * `CANCELLED` → `ACTION_REQUIRED` *(exclusivamente ante pago tardío aprobado)*
  * `ACTION_REQUIRED` → `FULFILLED` | `REFUNDED` | `DISPUTED`
  * `FULFILLED` → `REFUNDED` | `DISPUTED`
* **Transiciones prohibidas:**
  * `CANCELLED` → `FULFILLED` *(prohibida la transición directa; todo pago tardío debe pasar por `ACTION_REQUIRED` para resolver inventario de forma controlada)*.
  * `REFUNDED` → `FULFILLED`.

### B. `payment_status`
* **Estados:** `NONE`, `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`, `EXPIRED`, `REFUNDED`, `CHARGED_BACK`.
* **Transiciones permitidas:** `NONE` → `PENDING` | `APPROVED` | `REJECTED`; `PENDING` → `APPROVED` | `REJECTED` | `CANCELLED` | `EXPIRED`; `APPROVED` → `REFUNDED` | `CHARGED_BACK`.
* **Prohibidas:** `APPROVED` → `PENDING` | `REJECTED`; `REFUNDED` → `APPROVED`.

### C. `delivery_status`
* **Estados:** `NOT_STARTED`, `PENDING_MANUAL`, `DELIVERED`, `FAILED_NO_STOCK`, `FAILED_ERROR`, `ACCESS_REVOKED`.
* **Transiciones permitidas:**
  * `NOT_STARTED` → `DELIVERED` | `PENDING_MANUAL` | `FAILED_NO_STOCK` | `FAILED_ERROR`
  * `PENDING_MANUAL` | `FAILED_NO_STOCK` | `FAILED_ERROR` → `DELIVERED`
  * `DELIVERED` → `ACCESS_REVOKED`
* **Prohibidas:** Cualquier paso a `DELIVERED` si `payment_status !== 'APPROVED'`; `DELIVERED` → `DELIVERED`.
* **Nota operativa sobre `ACCESS_REVOKED`:** Este estado revoca el acceso al código dentro de la plataforma VICE y registra la incidencia administrativa ante reembolso o contracargo. **No garantiza la invalidación técnica del código** si el comprador ya lo reveló o canjeó externamente en el videojuego/publisher.

## 3. Flujo de Inventario y Expiración Perezosa
* Al crear el pedido (`POST /orders`), dentro de una transacción WebSocket:
  ```sql
  SELECT id FROM inventory_codes
  WHERE variant_id = $1
    AND (status = 'AVAILABLE' OR (status = 'RESERVED' AND reserved_until < NOW()))
  LIMIT $2
  FOR UPDATE SKIP LOCKED;
  ```
* Reserva en DB: **15 minutos**. Expiración de preferencia Checkout Pro (`expiration_date_to`): **12 minutos** (margen de seguridad de 3 min).
* Medios de pago offline (`ticket`) excluidos en la preferencia para evitar aprobaciones diferidas de 24–48 hs.

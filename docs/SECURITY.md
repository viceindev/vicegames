# VICE — Modelo de Seguridad (SECURITY)

**Fecha de referencia:** Diciembre 2026  
**Principio rector:** Security by design. El frontend nunca es frontera de confianza.

## 1. Autenticación y Sesiones
* **Sesiones:** Cookies `HttpOnly`, `Secure`, `SameSite=Lax` respaldadas en PostgreSQL vía Better Auth.
* **Método principal aprobado:** **OAuth (Google / Discord)** — cero hashing de contraseñas en Workers, sin riesgo de exceder el límite de 10 ms de CPU del plan Free.
* **Método por contraseña (Condicionado a PoC):** El hashing por defecto (`scrypt` en JS) excede los 10 ms de CPU en Workers Free. Antes de habilitar login con contraseña (incluyendo Admin), se ejecutará una **PoC real en Workers Free** midiendo `PBKDF2-SHA256` vía Web Crypto.
* **Alternativa passwordless (Magic Link / OTP):** Viable técnicamente sin consumo alto de CPU, pero **depende de un proveedor externo de correo transaccional** (ej. Resend/Brevo), cuyas cuotas gratuitas son limitadas (no ilimitadas) y sujetas a cambios. Si la PoC de `PBKDF2` falla, Admin operará con OAuth + lista blanca estricta de emails verificados.

## 2. Autorización (RBAC) y Panel Administrativo
* Roles: `customer` (defecto) y `admin`.
* Todo endpoint `/admin/*` valida sesión + `user.role === 'admin'` en middleware de Hono antes de ejecutar lógica.
* Toda acción administrativa sensible (cambios de precio, carga de stock, entregas manuales, revocaciones) escribe un registro inmutable en `audit_logs`.

## 3. Cifrado de Inventario Digital (`inventory_codes`)
* **Algoritmo:** `AES-256-GCM` mediante Web Crypto API.
* **Nonce:** 12 bytes aleatorios únicos por fila (`crypto.getRandomValues`), nunca reutilizados.
* **Versionado y rotación:** Columna `key_version` + secretos en Cloudflare Workers (`INVENTORY_KEY_V1`, `INVENTORY_KEY_V2`, `INVENTORY_ACTIVE_KEY_VERSION`). Permite rotar claves y re-cifrar códigos `AVAILABLE` sin downtime.
* **Recuperación:** El fundador conserva un respaldo offline cifrado de las claves maestras.
* **Prevención de exposición:** Los códigos **nunca** se devuelven en listados (`GET /orders`) ni se escriben en logs. Solo se descifran en memoria mediante `POST /orders/:id/reveal`, validando propiedad del pedido, estado `DELIVERED` (no `ACCESS_REVOKED`) y registrando IP + timestamp en `audit_logs`.

## 4. Protección de Pagos y Webhooks (Mercado Pago)
1. **Validación de firma HMAC-SHA256:** Extraer `ts` y `v1` de `x-signature`, `x-request-id` y `data.id`. Construir `id:[data.id];request-id:[x-request-id];ts:[ts];`, firmar con el *Webhook Secret* y comparar en tiempo constante. Si falla → `401 Unauthorized`.
2. **Consulta obligatoria a fuente oficial:** Nunca confiar en el cuerpo del webhook ni en `back_urls`. Consultar `GET https://api.mercadopago.com/v1/payments/{payment_id}` con el `Access Token` del servidor.
3. **Verificación de integridad:** Comprobar `external_reference === order.id`, `currency_id === 'ARS'` y `transaction_amount === order.total_ars`.
4. **Lock pesimista:** Ejecutar `SELECT ... FROM orders WHERE id = $1 FOR UPDATE` antes de leer/modificar estados y asignar stock en la misma transacción.

## 5. Gestión de Secretos y Entrada de Datos
* Secretos exclusivamente en **Cloudflare Workers Secrets** (`wrangler secret put`). Cero secretos en Git o variables `VITE_*`.
* Validación estricta de payloads con **Zod** en todos los endpoints. Consultas parametrizadas vía Drizzle.
* Rate limiting básico y protección DDoS mediante Cloudflare WAF (plan Free).

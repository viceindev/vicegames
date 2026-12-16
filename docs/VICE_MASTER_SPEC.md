# VICE — Especificación Maestra (VICE_MASTER_SPEC)

**Fecha de referencia:** Diciembre 2026  
**Estado:** Aprobado (Base de MVP)

## 1. Visión y Propuesta de Valor
VICE es una tienda digital especializada en el universo gaming, orientada inicialmente al mercado argentino (ARS). Su objetivo es ofrecer una experiencia moderna, rápida, intuitiva y confiable para descubrir y comprar productos digitales de videojuegos, con una identidad artística propia de estudio creativo (ilustración editorial y comic art, evitando plantillas genéricas).

## 2. Modelo Comercial (MVP)
* **Operación centralizada:** VICE es el único vendedor y operador. No existen vendedores externos, publicaciones P2P ni comparación de vendedores en el MVP.
* **Productos 100% digitales:** Monedas virtuales, recargas, objetos digitales, skins y servicios permitidos por los publishers.
* **Navegación sin fricción:** Exploración libre del catálogo sin registro obligatorio. Cuenta requerida para comprar, ver historial y revelar códigos.
* **Estructura del catálogo:** `VICE → Videojuego → Categoría → Producto → Variante`.
* **Modalidades de entrega (configurables por producto/variante):**
  * **Automática:** Asignación inmediata de código digital tras confirmación server-side del pago.
  * **Manual:** Cola de preparación en panel administrativo tras confirmación del pago, ejecutada y registrada por el equipo VICE.

## 3. Mercado y Pagos
* **Mercado inicial:** Argentina.
* **Moneda:** Pesos argentinos (ARS).
* **Pasarela única en MVP:** Mercado Pago Checkout Pro.
* **Excluidos en MVP:** PayPal, Stripe, criptomonedas, pagos offline en efectivo (`ticket`: Rapipago/Pago Fácil) para productos con stock limitado.
* **Regla comercial estricta:** Ningún cobro real se activa sin autorización expresa del fundador. Todo el desarrollo se valida en Sandbox.

## 4. Restricciones Innegociables
* **Presupuesto adicional de desarrollo:** USD 0. Prohibido habilitar facturación, ingresar tarjetas o activar APIs con consumo facturable.
* **Costos inevitables del negocio:** Únicamente comisiones porcentuales de Mercado Pago por venta aprobada en producción (y futuro dominio cuando el fundador lo decida).
* **Cumplimiento de publishers:** Ninguna categoría se habilita sin auditar previamente los Términos de Servicio del videojuego correspondiente.
* **Control de calidad:** Ninguna funcionalidad se declara `Verificada` sin evidencia real de compilación, pruebas y validación en entorno local/staging.

## 5. Clasificación de Decisiones
* **Aprobadas:** Modelo centralizado, mercado ARS, Mercado Pago Checkout Pro, presupuesto USD 0, arquitectura modular.
* **Pendientes (Pre-producción):** Auditoría legal de catálogo por publisher, términos y condiciones, política de reembolsos, compra de dominio propio.

export type FaqCategoryId =
  | 'compras'
  | 'productos-digitales'
  | 'regiones'
  | 'entregas'
  | 'gift-cards'
  | 'cuenta'
  | 'pagos';

export interface FaqCategoryMeta {
  id: FaqCategoryId;
  label: string;
}

export interface FaqItem {
  id: string;
  category: FaqCategoryId;
  question: string;
  answer: string;
  featuredOnHome?: boolean;
}

export const FAQ_CATEGORIES: readonly FaqCategoryMeta[] = [
  { id: 'compras', label: 'Compras' },
  { id: 'productos-digitales', label: 'Productos digitales' },
  { id: 'regiones', label: 'Regiones y compatibilidad' },
  { id: 'entregas', label: 'Entregas' },
  { id: 'gift-cards', label: 'Gift Cards' },
  { id: 'cuenta', label: 'Cuenta' },
  { id: 'pagos', label: 'Pagos y reembolsos' },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'venta-directa-vice',
    category: 'compras',
    question: '¿Quién vende los productos en VICE?',
    answer:
      'VICE es una tienda gaming centralizada para LATAM con operación inicial en Argentina: gestionamos directamente todo el catálogo publicado. No hay vendedores externos, subastas ni publicaciones de terceros entre usuarios.',
    featuredOnHome: true,
  },
  {
    id: 'precios-ars',
    category: 'compras',
    question: '¿En qué moneda figuran los precios?',
    answer:
      'Todos los importes visibles en el catálogo y en el carrito se expresan en pesos argentinos (ARS) y se muestran por denominación antes de iniciar el pago.',
    featuredOnHome: true,
  },
  {
    id: 'que-es-producto-digital',
    category: 'productos-digitales',
    question: '¿Los productos de VICE son físicos o digitales?',
    answer:
      'Todo el catálogo de VICE corresponde a productos 100% digitales: monedas virtuales, recargas y tarjetas prepagas digitales. No realizamos envíos físicos ni entregas por correo postal.',
  },
  {
    id: 'como-verificar-denominacion',
    category: 'productos-digitales',
    question: '¿Cómo elijo el monto o paquete correcto antes de comprar?',
    answer:
      'Dentro de cada ficha de producto podés elegir la denominación exacta disponible y revisar en la misma pantalla la región compatible, las plataformas admitidas, las restricciones y la modalidad de entrega.',
  },
  {
    id: 'region-cuenta',
    category: 'regiones',
    question: '¿Por qué debo verificar la región de mi cuenta antes de comprar?',
    answer:
      'Las recargas y códigos digitales están vinculados a la región configurada en tu cuenta del videojuego (por ejemplo LAS o Global). Antes de agregar al carrito, confirmá en la ficha del producto que la región coincida exactamente con tu cuenta para evitar rechazos al canjear.',
    featuredOnHome: true,
  },
  {
    id: 'compatibilidad-plataformas',
    category: 'regiones',
    question: '¿Dónde consulto en qué plataformas funciona cada producto?',
    answer:
      'Cada ficha detalla las plataformas compatibles (PC, consolas o móvil según corresponda) y las condiciones específicas de canje o recarga.',
  },
  {
    id: 'diferencia-entregas',
    category: 'entregas',
    question: '¿Cuál es la diferencia entre entrega automática y entrega manual?',
    answer:
      'La entrega automática libera el código digital una vez confirmado el pago, sin intervención manual. La entrega manual corresponde a recargas o productos asistidos por el equipo de VICE que requieren validación operativa; cada ficha indica con claridad su modalidad y referencia de entrega antes de comprar.',
    featuredOnHome: true,
  },
  {
    id: 'estado-gift-cards',
    category: 'gift-cards',
    question: '¿Cuándo estarán disponibles las Gift Cards para comprar?',
    answer:
      'La sección de Gift Cards digitales se encuentra en preparación. Todavía no hay denominaciones, precios en ARS ni stock habilitado para compra hasta completar la verificación comercial y operativa de cada ecosistema.',
  },
  {
    id: 'para-que-sirve-cuenta',
    category: 'cuenta',
    question: '¿Para qué sirve crear una cuenta en VICE?',
    answer:
      'Cuando el acceso de usuarios esté habilitado, tu cuenta concentrará el historial de compras, el seguimiento de pedidos en tres estados (Pedido, Pago y Entrega) y el acceso protegido a tus códigos digitales.',
  },
  {
    id: 'acceso-cuenta-actual',
    category: 'cuenta',
    question: '¿Puedo iniciar sesión o registrar mi cuenta hoy?',
    answer:
      'El sistema de autenticación todavía no está activo. Podés recorrer el catálogo completo y armar tu carrito de compra localmente; los formularios de Mi Cuenta se activarán junto con la apertura operativa del checkout.',
  },
  {
    id: 'medio-de-pago',
    category: 'pagos',
    question: '¿Cómo se pagarán los pedidos en VICE?',
    answer:
      'VICE integrará Mercado Pago Checkout Pro para procesar pagos en pesos argentinos (ARS). Actualmente los cobros online no están habilitados: todavía no se procesan transacciones ni cargos reales en el sitio.',
    featuredOnHome: true,
  },
  {
    id: 'reembolsos-y-condiciones',
    category: 'pagos',
    question: '¿Cómo funcionarán los cambios, cancelaciones y reembolsos?',
    answer:
      'Al tratarse de bienes digitales entregables mediante código o recarga directa, las condiciones definitivas de cancelación, reclamos y reembolsos se publicarán de forma íntegra y accesible antes de habilitar los pagos reales en la tienda.',
  },
];

export function getHomeFaqItems(): readonly FaqItem[] {
  return FAQ_ITEMS.filter((item) => item.featuredOnHome);
}

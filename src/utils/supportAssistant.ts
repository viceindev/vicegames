import {
  getDictionary,
  getLocalizedFaqItems,
  localizeGame,
  localizeProduct,
} from '../i18n';
import { catalogService } from '../services/catalogService';
import type { Game, Product } from '../types/catalog';
import type { ViceLanguage } from './preferencesLogic';

export type SupportReplySource = 'FAQ' | 'CATALOG' | 'GUARDRAIL' | 'FALLBACK';

export interface SupportAssistantReply {
  matched: boolean;
  sourceType: SupportReplySource;
  topicId: string;
  title?: string;
  answer: string;
  actionRoute?: string;
  actionLabel?: string;
  secondaryRoute?: string;
  secondaryLabel?: string;
}

export interface SupportCatalogContext {
  games?: readonly Game[];
  products?: readonly Product[];
}

interface KbEntry {
  id: string;
  sourceType: 'FAQ' | 'CATALOG';
  phrases: readonly string[];
  keywords: readonly string[];
  title?: string;
  answer: string;
  actionRoute?: string;
  actionLabel?: string;
}

const STOP_WORDS = new Set([
  'a',
  'al',
  'an',
  'and',
  'are',
  'con',
  'de',
  'del',
  'do',
  'el',
  'en',
  'es',
  'for',
  'how',
  'i',
  'in',
  'is',
  'la',
  'las',
  'lo',
  'los',
  'me',
  'mi',
  'my',
  'o',
  'of',
  'on',
  'or',
  'para',
  'por',
  'que',
  'se',
  'si',
  'son',
  'the',
  'to',
  'un',
  'una',
  'what',
  'which',
  'y',
]);

const GAME_ALIASES: Record<string, readonly string[]> = {
  valorant: ['valorant', 'valorant points', 'vp'],
  fortnite: ['fortnite', 'pavos', 'v bucks', 'vbucks'],
  roblox: ['roblox', 'robux'],
  'league-of-legends': ['league of legends', 'lol', 'riot points', 'rp'],
  'clash-of-clans': ['clash of clans', 'coc', 'supercell', 'gemas clash'],
  'counter-strike-2': ['counter strike 2', 'counter strike', 'cs2', 'csgo', 'steam cs2'],
};

const NON_GAME_OVERRIDE_TOKENS = new Set([
  'pago',
  'pagos',
  'pagar',
  'mercadopago',
  'payment',
  'payments',
  'pay',
  'entrega',
  'entregas',
  'delivery',
  'moneda',
  'ars',
  'currency',
  'reembolso',
  'refund',
  'cuenta',
  'account',
  'regiones',
  'region',
  'gift',
]);

export function normalizeSupportText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeNormalized(normalized: string): string[] {
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function includesAnyPhrase(normalized: string, phrases: readonly string[]): boolean {
  return phrases.some((phrase) => {
    const cleanPhrase = normalizeSupportText(phrase);
    if (!cleanPhrase) return false;
    return ` ${normalized} `.includes(` ${cleanPhrase} `) || normalized.includes(cleanPhrase);
  });
}

function matchGuardrail(
  normalized: string,
  language: ViceLanguage,
): SupportAssistantReply | null {
  const t = getDictionary(language);

  const credentialPhrases = [
    'password',
    'contrasena',
    'clave de mi',
    'clave de cuenta',
    'te paso mi cuenta',
    'te doy mi cuenta',
    'credentials',
    'credenciales',
    'login details',
    'steam guard',
    '2fa',
    'codigo de verificacion',
  ];
  if (includesAnyPhrase(normalized, credentialPhrases)) {
    return {
      matched: false,
      sourceType: 'GUARDRAIL',
      topicId: 'guardrail-credentials',
      answer: `${t.support.securityReminder} ${t.supportAssistant.credentialsNotice}`,
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    };
  }

  const orderTrackingPhrases = [
    'mi pedido',
    'numero de pedido',
    'numero de orden',
    'estado de mi pedido',
    'estado de mi orden',
    'seguimiento',
    'rastrear',
    'donde esta mi pedido',
    'my order',
    'order status',
    'track order',
    'track my order',
    'me cobraron',
    'charged me',
    'devolver mi',
    'refund my',
    'comprobante',
    'receipt',
  ];
  if (includesAnyPhrase(normalized, orderTrackingPhrases)) {
    return {
      matched: false,
      sourceType: 'GUARDRAIL',
      topicId: 'guardrail-order-status',
      answer: t.supportAssistant.orderScopeNotice,
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    };
  }

  const humanAgentPhrases = [
    'humano',
    'persona real',
    'operador',
    'asesor',
    'hablar con alguien',
    'atencion al cliente',
    'whatsapp',
    'telefono',
    'mail de contacto',
    'correo de soporte',
    'live agent',
    'human agent',
    'real person',
    'talk to someone',
    'phone number',
    'support email',
  ];
  if (includesAnyPhrase(normalized, humanAgentPhrases)) {
    return {
      matched: false,
      sourceType: 'GUARDRAIL',
      topicId: 'guardrail-human-agent',
      answer: `${t.supportAssistant.humanAgentNotice} ${t.support.channelsNotice}`,
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    };
  }

  const stockOrUnavailablePhrases = [
    'cuanto stock',
    'cuantas unidades',
    'quedan unidades',
    'how many in stock',
    'stock count',
    'exact stock',
    'descuento',
    'cupon',
    'codigo gratis',
    'regalo gratis',
    'promo code',
    'discount',
    'coupon',
    'free code',
    'minecraft',
    'gta',
    'call of duty',
    'apex legends',
    'ea fc',
    'fifa',
    'steam key',
    'steam keys',
  ];
  if (includesAnyPhrase(normalized, stockOrUnavailablePhrases)) {
    return {
      matched: false,
      sourceType: 'GUARDRAIL',
      topicId: 'guardrail-stock-or-unavailable',
      answer: t.supportAssistant.unavailableOrStockNotice,
      actionRoute: '/catalogo',
      actionLabel: t.supportAssistant.catalogLinkLabel,
      secondaryRoute: '/ayuda',
      secondaryLabel: t.supportAssistant.helpLinkLabel,
    };
  }

  return null;
}

function matchSpecificGame(
  normalized: string,
  tokens: readonly string[],
  games: readonly Game[],
  products: readonly Product[],
  language: ViceLanguage,
): SupportAssistantReply | null {
  const hasNonGameTopicSignal = tokens.some((token) => NON_GAME_OVERRIDE_TOKENS.has(token));
  if (hasNonGameTopicSignal) {
    return null;
  }

  const t = getDictionary(language);

  for (const game of games) {
    const aliases = GAME_ALIASES[game.slug] ?? [normalizeSupportText(game.name)];
    const candidateNames = [normalizeSupportText(game.name), normalizeSupportText(game.slug), ...aliases];
    const isMentioned = includesAnyPhrase(normalized, candidateNames);
    if (!isMentioned) continue;

    const localizedGame = localizeGame(game, language);
    const activeProducts = products.filter(
      (product) =>
        product.isActive &&
        product.gameSlug === game.slug &&
        product.availability === 'AVAILABLE',
    );

    if (game.catalogStatus === 'ACTIVE' && activeProducts.length > 0) {
      const productNames = activeProducts
        .slice(0, 4)
        .map((product) => localizeProduct(product, language).name)
        .join(', ');

      return {
        matched: true,
        sourceType: 'CATALOG',
        topicId: `game-${game.slug}`,
        answer: t.supportAssistant.activeGameDetail(
          localizedGame.name,
          activeProducts.length,
          productNames,
        ),
        actionRoute: `/juego/${game.slug}`,
        actionLabel: t.supportAssistant.gameLinkLabel(localizedGame.name),
      };
    }

    const statusLabel =
      game.catalogStatus === 'COMING_SOON' ? t.common.comingSoon : t.common.underEvaluation;

    return {
      matched: true,
      sourceType: 'CATALOG',
      topicId: `game-${game.slug}`,
      answer: t.supportAssistant.inactiveGameDetail(localizedGame.name, statusLabel),
      actionRoute: `/juego/${game.slug}`,
      actionLabel: t.supportAssistant.gameLinkLabel(localizedGame.name),
      secondaryRoute: '/catalogo',
      secondaryLabel: t.supportAssistant.catalogLinkLabel,
    };
  }

  return null;
}

function buildKnowledgeBase(
  language: ViceLanguage,
  games: readonly Game[],
  products: readonly Product[],
): KbEntry[] {
  const t = getDictionary(language);
  const faqItems = getLocalizedFaqItems(language);
  const faqById = new Map(faqItems.map((item) => [item.id, item]));

  const activeGames = games.filter(
    (game) =>
      game.catalogStatus === 'ACTIVE' &&
      products.some((product) => product.isActive && product.gameSlug === game.slug),
  );
  const upcomingGames = games.filter((game) => !activeGames.some((a) => a.id === game.id));

  const activeList = activeGames.map((game) => localizeGame(game, language).name).join(', ');
  const upcomingList = upcomingGames.map((game) => localizeGame(game, language).name).join(', ');

  const stepsText = t.products
    .steps(true)
    .map((step) => `${step.step}. ${step.title}`)
    .join(' · ');

  const entries: KbEntry[] = [
    {
      id: 'topic-how-to-buy',
      sourceType: 'FAQ',
      phrases: [
        'como comprar',
        'como compro',
        'pasos para comprar',
        'quiero comprar',
        'como funciona la compra',
        'how to buy',
        'how do i buy',
        'how to purchase',
        'buying steps',
      ],
      keywords: ['comprar', 'compro', 'compra', 'pasos', 'carrito', 'buy', 'purchase', 'steps', 'cart'],
      answer: t.supportAssistant.howToBuySummary(stepsText),
      actionRoute: '/catalogo',
      actionLabel: t.supportAssistant.catalogLinkLabel,
    },
    {
      id: 'topic-available-games',
      sourceType: 'CATALOG',
      phrases: [
        'juegos disponibles',
        'que juegos tienen',
        'que juegos hay',
        'cuales juegos',
        'lista de juegos',
        'universos disponibles',
        'available games',
        'which games',
        'what games',
        'supported games',
      ],
      keywords: ['juegos', 'juego', 'universos', 'catalogo', 'titulos', 'games', 'universes', 'titles', 'available'],
      answer: t.supportAssistant.availableGamesSummary(activeList || '-', upcomingList),
      actionRoute: '/catalogo',
      actionLabel: t.supportAssistant.catalogLinkLabel,
    },
    {
      id: 'topic-products-variants',
      sourceType: 'FAQ',
      phrases: [
        'productos y variantes',
        'que productos venden',
        'elegir el monto',
        'denominaciones disponibles',
        'products and variants',
        'denominations',
        'choose pack',
      ],
      keywords: [
        'productos',
        'producto',
        'variantes',
        'variante',
        'denominacion',
        'denominaciones',
        'paquete',
        'paquetes',
        'monedas',
        'pases',
        'lotes',
        'products',
        'variants',
        'packs',
        'bundles',
      ],
      answer: `${faqById.get('como-verificar-denominacion')?.answer ?? ''} ${t.supportAssistant.productsVariantsSummary}`.trim(),
      actionRoute: '/catalogo',
      actionLabel: t.supportAssistant.catalogLinkLabel,
    },
    {
      id: 'topic-currency-ars',
      sourceType: 'FAQ',
      phrases: [
        'en que moneda',
        'precios en ars',
        'pesos argentinos',
        'moneda regional',
        'cambiar moneda',
        'convertir a dolares',
        'what currency',
        'ars pricing',
        'argentine pesos',
        'currency selector',
      ],
      keywords: ['moneda', 'ars', 'pesos', 'precio', 'precios', 'dolar', 'usd', 'eur', 'brl', 'clp', 'mxn', 'currency', 'price', 'prices'],
      answer: `${faqById.get('precios-ars')?.answer ?? ''} ${t.supportAssistant.currencyArsSummary} ${t.common.arsOnlyNotice}`.trim(),
      actionRoute: '/ajustes',
      actionLabel: t.supportAssistant.settingsLinkLabel,
    },
    {
      id: 'topic-payment-methods',
      sourceType: 'FAQ',
      phrases: [
        'metodos de pago',
        'medios de pago',
        'como pagar',
        'como se pagan',
        'mercado pago',
        'checkout pro',
        'cobros habilitados',
        'payment methods',
        'how to pay',
        'how will orders be paid',
      ],
      keywords: ['pago', 'pagos', 'pagar', 'mercadopago', 'mercado', 'checkout', 'tarjeta', 'transferencia', 'cobros', 'pay', 'payment', 'payments'],
      answer: `${faqById.get('medio-de-pago')?.answer ?? ''} ${t.supportAssistant.paymentMethodsSummary}`.trim(),
      actionRoute: '/carrito',
      actionLabel: t.supportAssistant.cartLinkLabel,
    },
    {
      id: 'topic-delivery-modes',
      sourceType: 'FAQ',
      phrases: [
        'modalidades de entrega',
        'tipos de entrega',
        'entrega automatica',
        'entrega manual',
        'diferencia entre entrega',
        'como entregan',
        'delivery modes',
        'automatic and manual delivery',
        'how does delivery work',
      ],
      keywords: ['entrega', 'entregas', 'automatica', 'manual', 'envio', 'recarga', 'codigo', 'delivery', 'automatic', 'fulfillment'],
      answer: `${faqById.get('diferencia-entregas')?.answer ?? ''} ${t.supportAssistant.deliveryModesSummary}`.trim(),
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    },
    {
      id: 'topic-how-vice-works',
      sourceType: 'FAQ',
      phrases: [
        'como funciona vice',
        'que es vice',
        'quien vende',
        'vendedores externos',
        'es marketplace',
        'p2p',
        'how vice works',
        'who sells',
        'third party sellers',
      ],
      keywords: ['vice', 'funciona', 'vendedor', 'vendedores', 'marketplace', 'p2p', 'directa', 'centralizada', 'works', 'seller', 'sellers'],
      answer: `${faqById.get('venta-directa-vice')?.answer ?? ''} ${t.supportAssistant.howViceWorksSummary}`.trim(),
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    },
    {
      id: 'faq-digital-products',
      sourceType: 'FAQ',
      phrases: ['fisicos o digitales', 'envio fisico', 'physical or digital'],
      keywords: ['fisico', 'fisicos', 'digital', 'digitales', 'correo', 'postal', 'physical'],
      answer: faqById.get('que-es-producto-digital')?.answer ?? '',
      actionRoute: '/catalogo',
      actionLabel: t.supportAssistant.catalogLinkLabel,
    },
    {
      id: 'faq-region-compatibility',
      sourceType: 'FAQ',
      phrases: ['region de mi cuenta', 'verificar la region', 'account region', 'las o global'],
      keywords: ['region', 'regiones', 'las', 'global', 'latam', 'compatibilidad', 'canjear', 'redeem'],
      answer: faqById.get('region-cuenta')?.answer ?? '',
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    },
    {
      id: 'faq-platforms',
      sourceType: 'FAQ',
      phrases: ['en que plataformas', 'which platforms', 'consolas o movil'],
      keywords: ['plataforma', 'plataformas', 'pc', 'consola', 'consolas', 'movil', 'platform', 'platforms', 'console', 'mobile'],
      answer: faqById.get('compatibilidad-plataformas')?.answer ?? '',
      actionRoute: '/catalogo',
      actionLabel: t.supportAssistant.catalogLinkLabel,
    },
    {
      id: 'faq-gift-cards',
      sourceType: 'FAQ',
      phrases: ['gift cards', 'gift card', 'tarjetas de regalo', 'tarjetas prepagas'],
      keywords: ['gift', 'card', 'cards', 'playstation', 'xbox', 'steam', 'nintendo', 'apple', 'google play'],
      answer: faqById.get('estado-gift-cards')?.answer ?? '',
      actionRoute: '/gift-cards',
      actionLabel: t.supportAssistant.giftCardsLinkLabel,
    },
    {
      id: 'faq-account-status',
      sourceType: 'FAQ',
      phrases: ['crear una cuenta', 'iniciar sesion', 'registrar mi cuenta', 'create an account', 'sign in', 'my account'],
      keywords: ['cuenta', 'login', 'registro', 'registrar', 'sesion', 'account', 'register', 'auth'],
      answer: `${faqById.get('acceso-cuenta-actual')?.answer ?? ''} ${faqById.get('para-que-sirve-cuenta')?.answer ?? ''}`.trim(),
      actionRoute: '/cuenta',
      actionLabel: t.supportAssistant.accountLinkLabel,
    },
    {
      id: 'faq-refunds-policy',
      sourceType: 'FAQ',
      phrases: ['cambios cancelaciones', 'reembolsos', 'cancelacion', 'refunds', 'cancellations'],
      keywords: ['reembolso', 'reembolsos', 'cancelacion', 'cancelaciones', 'devolucion', 'reclamos', 'refund', 'refunds', 'cancel', 'cancellation'],
      answer: faqById.get('reembolsos-y-condiciones')?.answer ?? '',
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    },
  ];

  return entries.filter((entry) => entry.answer.trim().length > 0);
}

function scoreEntry(
  normalizedQuery: string,
  queryTokens: readonly string[],
  entry: KbEntry,
): number {
  let score = 0;

  for (const phrase of entry.phrases) {
    const cleanPhrase = normalizeSupportText(phrase);
    if (!cleanPhrase) continue;
    if (normalizedQuery === cleanPhrase) {
      score += 12;
    } else if (normalizedQuery.includes(cleanPhrase)) {
      score += 7;
    }
  }

  const normalizedKeywords = new Set(entry.keywords.map((kw) => normalizeSupportText(kw)));
  let keywordHits = 0;
  for (const token of queryTokens) {
    if (normalizedKeywords.has(token)) {
      keywordHits += 1;
      score += 3;
      continue;
    }

    // Simple plural / prefix matching for words >= 4 chars (e.g. entrega/entregas, payment/payments)
    if (token.length >= 4) {
      for (const kw of normalizedKeywords) {
        if (kw.length >= 4 && (kw.startsWith(token) || token.startsWith(kw))) {
          keywordHits += 1;
          score += 2;
          break;
        }
      }
    }
  }

  if (keywordHits >= 2) {
    score += 2;
  }

  return score;
}

export function resolveSupportReply(
  query: string,
  language: ViceLanguage,
  context: SupportCatalogContext = {},
): SupportAssistantReply {
  const t = getDictionary(language);
  const normalized = normalizeSupportText(query);
  const tokens = tokenizeNormalized(normalized);

  if (!normalized || (tokens.length === 0 && normalized.length < 3)) {
    return {
      matched: false,
      sourceType: 'FALLBACK',
      topicId: 'fallback-empty',
      title: t.supportAssistant.fallbackTitle,
      answer: t.supportAssistant.fallbackBody,
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    };
  }

  const guardrail = matchGuardrail(normalized, language);
  if (guardrail) {
    return guardrail;
  }

  const games = context.games ?? catalogService.getAllGames();
  const products = context.products ?? catalogService.getProducts();

  const gameMatch = matchSpecificGame(normalized, tokens, games, products, language);
  if (gameMatch) {
    return gameMatch;
  }

  const kbEntries = buildKnowledgeBase(language, games, products);
  let bestEntry: KbEntry | null = null;
  let bestScore = 0;

  for (const entry of kbEntries) {
    const score = scoreEntry(normalized, tokens, entry);
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  // Require at least one clear keyword hit (>= 3) or phrase hit (>= 7)
  if (!bestEntry || bestScore < 3) {
    return {
      matched: false,
      sourceType: 'FALLBACK',
      topicId: 'fallback-no-match',
      title: t.supportAssistant.fallbackTitle,
      answer: t.supportAssistant.fallbackBody,
      actionRoute: '/ayuda',
      actionLabel: t.supportAssistant.helpLinkLabel,
    };
  }

  return {
    matched: true,
    sourceType: bestEntry.sourceType,
    topicId: bestEntry.id,
    title: bestEntry.title,
    answer: bestEntry.answer,
    actionRoute: bestEntry.actionRoute,
    actionLabel: bestEntry.actionLabel,
  };
}

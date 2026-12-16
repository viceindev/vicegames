import type { Category, Game, GiftCardBrand, Product, Variant } from '../types/catalog';
import type { ViceLanguage } from '../utils/preferencesLogic';

interface LocalizedGameOverlay {
  tagline: string;
  upcomingSummary?: string;
  restrictionSummary?: string;
  commercialEvaluationNote?: string;
}

interface LocalizedProductOverlay {
  name: string;
  description: string;
  badgeCode: string;
  unitLabel: string;
  region: string;
  regionShort: string;
  compatibilityNote: string;
  restrictions: string;
  estimatedDeliveryText: string;
}

interface LocalizedGiftCardOverlay {
  summary: string;
  supportedRegionsNote: string;
  redemptionNote: string;
}

/**
 * Traducciones al inglés para descripciones editoriales del catálogo sin alterar
 * nombres comerciales, juegos, marcas, SKUs oficiales ni importes en ARS.
 */
const EN_GAME_OVERLAYS: Record<string, LocalizedGameOverlay> = {
  valorant: {
    tagline: 'Valorant Points and seasonal Battle Pass top-ups for the LAS server.',
  },
  fortnite: {
    tagline: 'Digital V-Bucks cards and seasonal cosmetic bundles.',
  },
  roblox: {
    tagline: 'Digital balance cards to redeem Robux on your account.',
  },
  'league-of-legends': {
    tagline: 'Riot Points and prepaid digital codes for the LAS server.',
  },
  'clash-of-clans': {
    tagline: 'Mobile strategy info dossier and official Supercell rules.',
    upcomingSummary:
      'Clash of Clans is part of VICE’s mobile expansion directory. No purchasable products or top-ups are available yet.',
    restrictionSummary:
      'Supercell prohibits account buying/selling, boosting services, or credential sharing. VICE will never ask for your Supercell ID or password.',
    commercialEvaluationNote:
      'Evaluating only authorized digital distribution channels compatible with Argentina (ARS), such as official mobile store balance cards or publisher-enabled codes.',
  },
  'counter-strike-2': {
    tagline: 'Competitive PC info dossier and Steam / Valve ecosystem conditions.',
    upcomingSummary:
      'Counter-Strike 2 is part of VICE’s PC informational directory. No items, skins, or purchasable balance are listed yet.',
    restrictionSummary:
      'VICE is a centralized store and does not operate a P2P marketplace, skin trading bots, or Steam account sales under the Steam Subscriber Agreement.',
    commercialEvaluationNote:
      'Evaluating future addition of Steam digital wallet codes compatible with Argentina accounts (USD/ARS) and official passes with no intermediaries.',
  },
  'clash-royale': {
    tagline: 'Under evaluation for future digital listings in ARS.',
    upcomingSummary:
      'Clash Royale is part of VICE’s planned mobile catalog expansion. No products or prices are published until publisher terms are confirmed.',
  },
  'brawl-stars': {
    tagline: 'Under evaluation for future digital listings in ARS.',
    upcomingSummary:
      'Brawl Stars is planned within VICE’s mobile lineup. Real product listings will open once distribution rules are verified.',
  },
  minecraft: {
    tagline: 'Catalog structure ready for compatible digital codes and cards.',
    upcomingSummary:
      'Minecraft is on VICE’s multi-platform roadmap. No stock or denominations are published at this stage.',
  },
  'call-of-duty': {
    tagline: 'Under evaluation for multi-platform digital codes in ARS.',
    upcomingSummary:
      'Call of Duty is part of the planned catalog for PC and consoles. No active products are published yet.',
  },
  'ea-sports-fc': {
    tagline: 'Under evaluation for digital codes on consoles and PC.',
    upcomingSummary:
      'EA SPORTS FC is scheduled for VICE’s sports expansion. Prices and packs are not published until commercial terms are confirmed.',
  },
};

const EN_CATEGORY_NAMES: Record<string, string> = {
  'cat-global-gift-cards': 'Gift Cards',
  'cat-val-points': 'Valorant Points',
  'cat-val-passes': 'Battle Passes',
  'cat-fn-vbucks': 'V-Bucks',
  'cat-fn-packs': 'Digital Bundles',
  'cat-rblx-cards': 'Balance Cards',
  'cat-lol-rp': 'Riot Points',
};

const EN_PRODUCT_OVERLAYS: Record<string, LocalizedProductOverlay> = {
  'valorant-points-las': {
    name: 'Valorant Points — LAS Digital Code',
    description:
      'Digital prepaid code to redeem Valorant Points directly from the in-game client on the Latin America South (LAS) server.',
    badgeCode: 'VP',
    unitLabel: 'VALORANT POINTS',
    region: 'Argentina / LAS',
    regionShort: 'AR · LAS',
    compatibilityNote: 'Redeemable from the Valorant client on accounts registered in LAS.',
    restrictions:
      'Valid exclusively for accounts registered on the LAS server. Check your region before confirming your order.',
    estimatedDeliveryText: 'Automatic delivery once payment is confirmed',
  },
  'valorant-pase-acto-asistido': {
    name: 'Valorant — Act Pass Assisted Top-Up',
    description:
      'Assisted fulfillment by the VICE team to credit the exact points equivalent for the current Battle Pass on your account.',
    badgeCode: 'PASS',
    unitLabel: 'ACT PASS',
    region: 'Argentina / LAS',
    regionShort: 'AR · LAS',
    compatibilityNote: 'Requires an active Riot ID and Tag in the Latin America South (LAS) region.',
    restrictions:
      'Requires verifiable Riot ID + Tag. VICE never asks for your account password.',
    estimatedDeliveryText: 'Estimated manual delivery: 15 to 45 minutes during operating hours',
  },
  'fortnite-pavos-tarjeta-digital': {
    name: 'Fortnite V-Bucks — Digital Card',
    description:
      'Digital code redeemable on your Epic Games account to add V-Bucks and purchase items inside the in-game shop.',
    badgeCode: 'V-BUCKS',
    unitLabel: 'V-BUCKS TOP-UP',
    region: 'Argentina / Global compatible',
    regionShort: 'AR · GLOBAL',
    compatibilityNote: 'Compatible with Epic Games accounts linked to your redemption platform.',
    restrictions:
      'Verify platform compatibility and linked account before redeeming the code.',
    estimatedDeliveryText: 'Automatic delivery once payment is confirmed',
  },
  'fortnite-lote-inicio-editorial': {
    name: 'Fortnite — Season Cosmetic Bundle',
    description:
      'Digital pack managed by VICE including themed outfit, back bling accessory, and seasonal bonus balance.',
    badgeCode: 'BUNDLE',
    unitLabel: 'SEASON BUNDLE',
    region: 'Argentina',
    regionShort: 'ARGENTINA',
    compatibilityNote: 'Requires your public Epic Games account identifier for coordination.',
    restrictions:
      'One redemption per account during the active season. Subject to in-store bundle availability.',
    estimatedDeliveryText: 'Estimated manual delivery: up to 2 hours during operating hours',
  },
  'roblox-tarjeta-robux-digital': {
    name: 'Roblox Digital Card — Robux Balance',
    description:
      'Digital PIN redeemable on your Roblox account to add credit and convert it into Robux or eligible subscriptions.',
    badgeCode: 'ROBUX',
    unitLabel: 'BALANCE CARD',
    region: 'Argentina / Global',
    regionShort: 'AR · GLOBAL',
    compatibilityNote: 'Redeem via web browser on your official Roblox account.',
    restrictions:
      'Credit is redeemed into a single account and is non-transferable once the PIN is revealed.',
    estimatedDeliveryText: 'Automatic delivery once payment is confirmed',
  },
  'league-of-legends-riot-points-las': {
    name: 'Riot Points — LAS Digital Top-Up',
    description:
      'Prepaid Riot Points code to unlock skins, chromas, and event passes in League of Legends.',
    badgeCode: 'RP',
    unitLabel: 'RIOT POINTS',
    region: 'Argentina / LAS',
    regionShort: 'AR · LAS',
    compatibilityNote: 'Redeemable inside the League of Legends client on LAS accounts.',
    restrictions:
      'Compatible exclusively with accounts on the Latin America South (LAS) server.',
    estimatedDeliveryText: 'Automatic delivery once payment is confirmed',
  },
};

const EN_VARIANT_NAMES: Record<string, string> = {
  'var-val-475': '475 VP',
  'var-val-1000': '1,000 VP',
  'var-val-2050': '2,050 VP',
  'var-val-bp-std': 'Standard Pass Equivalent (1,000 VP)',
  'var-fn-1000': '1,000 V-Bucks',
  'var-fn-2800': '2,800 V-Bucks',
  'var-fn-5000': '5,000 V-Bucks',
  'var-fn-pack-base': 'Standard Season Edition',
  'var-fn-pack-plus': 'Season Edition + 600 V-Bucks',
  'var-rblx-800': '800 Robux',
  'var-rblx-1700': '1,700 Robux',
  'var-lol-575': '575 RP',
  'var-lol-1380': '1,380 RP',
  'var-lol-2800': '2,800 RP',
};

const EN_GIFT_CARD_OVERLAYS: Record<string, LocalizedGiftCardOverlay> = {
  'playstation-store': {
    summary:
      'Prepaid digital balance for games, add-ons, and subscriptions on the PlayStation Store.',
    supportedRegionsNote: 'Region and face currency to be confirmed as each listing is published.',
    redemptionNote: 'Redeemed via digital code on a matching PlayStation Network account.',
  },
  xbox: {
    summary:
      'Digital balance cards and passes compatible with Xbox consoles and Microsoft Store.',
    supportedRegionsNote: 'Region and denominations subject to official distribution confirmation.',
    redemptionNote: 'Credited via digital code on the corresponding Microsoft account.',
  },
  steam: {
    summary: 'Digital Steam Wallet codes to buy PC games, DLCs, and in-store content.',
    supportedRegionsNote: 'Regional compatibility and wallet currency detailed upon publication.',
    redemptionNote: 'Direct redemption into your Steam account digital wallet.',
  },
  'nintendo-eshop': {
    summary: 'Prepaid digital balance for Nintendo eShop titles and downloadable content.',
    supportedRegionsNote: 'Compatible account region to be confirmed prior to activation.',
    redemptionNote: 'Redeemed by code on the official Nintendo console storefront.',
  },
  'google-play': {
    summary: 'Digital prepaid balance for mobile games, apps, and in-app purchases on Android.',
    supportedRegionsNote: 'Availability and regional currency subject to distribution agreements.',
    redemptionNote: 'Redeemed on a Google Play account matching the supported country.',
  },
  'apple-gift-card': {
    summary:
      'Digital balance cards for App Store, mobile games, and services in the Apple ecosystem.',
    supportedRegionsNote: 'Apple Account region and denominations pending confirmation.',
    redemptionNote: 'Direct redemption in the App Store from a matching Apple Account.',
  },
};

const EN_WORLD_MEDIA_ALT: Record<string, string> = {
  'world-valorant':
    'Original VICE illustration of a tactical arena with orange monoliths and a cyan portal',
  'world-fortnite':
    'Original VICE illustration of a floating island with a cyan waterfall and glowing towers',
  'world-roblox':
    'Original VICE illustration of a modular archipelago with golden arches and cyan canals',
  'world-league-of-legends':
    'Original VICE illustration of an arcane sanctuary with violet monoliths and cyan cascades',
  'game-clash-of-clans':
    'Original VICE editorial illustration of a sunlit stone bastion citadel with watchtowers and a glowing cyan moat',
  'game-counter-strike-2':
    'Original VICE editorial illustration of a tactical sandstone courtyard and steel archway arena without third-party logos',
};

export function localizePlatform(platform: string, language: ViceLanguage): string {
  if (language === 'es') return platform;
  if (platform === 'Consolas') return 'Consoles';
  if (platform === 'Móvil') return 'Mobile';
  return platform;
}

export function localizeGame(game: Game, language: ViceLanguage): Game {
  if (language === 'es') return game;
  const overlay = EN_GAME_OVERLAYS[game.slug];
  if (!overlay) return game;
  return {
    ...game,
    tagline: overlay.tagline || game.tagline,
    upcomingSummary: overlay.upcomingSummary ?? game.upcomingSummary,
    restrictionSummary: overlay.restrictionSummary ?? game.restrictionSummary,
    commercialEvaluationNote:
      overlay.commercialEvaluationNote ?? game.commercialEvaluationNote,
  };
}

export function localizeCategory(category: Category, language: ViceLanguage): Category {
  if (language === 'es') return category;
  const enName = category.nameEn?.trim() || EN_CATEGORY_NAMES[category.id];
  const enDescription = category.descriptionEn?.trim() || category.description;
  if (!enName && !enDescription) return category;
  return {
    ...category,
    name: enName || category.name,
    description: enDescription,
  };
}

export function localizeVariant(variant: Variant, language: ViceLanguage): Variant {
  if (language === 'es') return variant;
  const enName = EN_VARIANT_NAMES[variant.id];
  if (!enName) return variant;
  return { ...variant, name: enName };
}

export function localizeProduct(product: Product, language: ViceLanguage): Product {
  if (language === 'es') return product;
  const overlay = EN_PRODUCT_OVERLAYS[product.slug];
  const localizedVariants = product.variants.map((v) => localizeVariant(v, language));
  if (!overlay) {
    return { ...product, variants: localizedVariants };
  }
  return {
    ...product,
    name: overlay.name || product.name,
    description: overlay.description || product.description,
    badgeCode: overlay.badgeCode || product.badgeCode,
    unitLabel: overlay.unitLabel || product.unitLabel,
    region: overlay.region || product.region,
    regionShort: overlay.regionShort || product.regionShort,
    compatibilityNote: overlay.compatibilityNote || product.compatibilityNote,
    restrictions: overlay.restrictions || product.restrictions,
    estimatedDeliveryText:
      overlay.estimatedDeliveryText || product.estimatedDeliveryText,
    variants: localizedVariants,
  };
}

export function localizeGiftCardBrand(
  brand: GiftCardBrand,
  language: ViceLanguage,
): GiftCardBrand {
  if (language === 'es') return brand;
  const overlay = EN_GIFT_CARD_OVERLAYS[brand.slug];
  if (!overlay) return brand;
  return {
    ...brand,
    summary: overlay.summary || brand.summary,
    supportedRegionsNote: overlay.supportedRegionsNote || brand.supportedRegionsNote,
    redemptionNote: overlay.redemptionNote || brand.redemptionNote,
  };
}

export function localizeWorldMediaAlt(
  mediaAssetKey: string,
  gameName: string,
  language: ViceLanguage,
  spanishAlt: string,
): string {
  if (language === 'es') return spanishAlt;
  return EN_WORLD_MEDIA_ALT[mediaAssetKey] ?? `VICE editorial visual identity for ${gameName}`;
}

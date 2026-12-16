import campaignBannerArt from '../../assets/images/vice_campaign_citadel_banner_1797286235309.webp';
import footerTerrainFriezeArt from '../../assets/images/vice_footer_terrain_frieze_1797287167105.webp';
import giftCardsVaultArt from '../../assets/images/vice_giftcards_vault_banner_1797290333541.webp';
import heroCitadelArt from '../../assets/images/vice_hero_citadel_clean.webp';
import notFoundPortalArt from '../../assets/images/vice_notfound_portal_1797290334584.webp';
import clashOfClansWorldArt from '../../assets/images/vice_world_clash_of_clans_1797309540979.webp';
import cs2WorldArt from '../../assets/images/vice_world_counter_strike_2_1797309541971.webp';
import fortniteWorldArt from '../../assets/images/vice_world_fortnite_1797286230638.webp';
import lolWorldArt from '../../assets/images/vice_world_lol_1797286232822.webp';
import robloxWorldArt from '../../assets/images/vice_world_roblox_1797286231310.webp';
import valorantWorldArt from '../../assets/images/vice_world_valorant_1797286228073.webp';
import { localizeWorldMediaAlt } from '../../i18n';
import type { Game } from '../../types/catalog';
import type { ViceLanguage } from '../../utils/preferencesLogic';

export interface GameWorldArtSpec {
  src: string | null;
  alt: string;
  cardPosition: string;
  badgeBg: string;
  badgeText: string;
  accentHex: string;
  secondaryHex: string;
  darkGradient: string;
}

export const VICE_HERO_WORLD_ART = heroCitadelArt;
export const VICE_CAMPAIGN_BANNER_ART = campaignBannerArt;
export const VICE_FOOTER_TERRAIN_ART = footerTerrainFriezeArt;
export const VICE_GIFTCARDS_VAULT_ART = giftCardsVaultArt;
export const VICE_NOTFOUND_PORTAL_ART = notFoundPortalArt;

/**
 * Mapea únicamente claves `mediaAssetKey` aprobadas a sus archivos locales importados.
 * Los colores, insignias y gradientes provienen directamente de `Game.visualSpec`.
 */
const WORLD_MEDIA_BY_KEY: Record<string, { src: string; alt: string }> = {
  'world-valorant': {
    src: valorantWorldArt,
    alt: 'Ilustración ambiental original VICE de arena táctica con monolitos naranjas y portal cian',
  },
  'world-fortnite': {
    src: fortniteWorldArt,
    alt: 'Ilustración ambiental original VICE de isla flotante con cascada cian y torres luminosas',
  },
  'world-roblox': {
    src: robloxWorldArt,
    alt: 'Ilustración ambiental original VICE de archipiélago modular con arcos dorados y canales cian',
  },
  'world-league-of-legends': {
    src: lolWorldArt,
    alt: 'Ilustración ambiental original VICE de santuario arcano con monolitos violetas y cascadas cian',
  },
  'game-clash-of-clans': {
    src: clashOfClansWorldArt,
    alt: 'Ilustración editorial original VICE de bastión de piedra con torres vigía y foso cian luminoso',
  },
  'game-counter-strike-2': {
    src: cs2WorldArt,
    alt: 'Ilustración editorial original VICE de patio táctico de arenisca y arco de acero sin marcas de terceros',
  },
};

export function resolveGameWorldArtwork(
  game: Game,
  language: ViceLanguage = 'es',
): GameWorldArtSpec {
  const media = WORLD_MEDIA_BY_KEY[game.mediaAssetKey];
  const fallbackEs = `Identidad visual editorial de VICE para ${game.name}`;
  return {
    src: media?.src ?? null,
    alt: localizeWorldMediaAlt(
      game.mediaAssetKey,
      game.name,
      language,
      media?.alt ?? fallbackEs,
    ),
    cardPosition: game.visualSpec.cardPosition,
    badgeBg: game.visualSpec.badgeBg,
    badgeText: game.visualSpec.badgeText,
    accentHex: game.visualSpec.accentHex,
    secondaryHex: game.visualSpec.secondaryHex,
    darkGradient: game.visualSpec.darkGradient,
  };
}

/**
 * Motivo arquitectónico original de VICE para títulos informativos del directorio
 * (como Clash of Clans y Counter-Strike 2) que no utilizan arte oficial de terceros.
 */
export function GameDirectoryMotif({
  game,
  className = '',
}: {
  game: Game;
  className?: string;
}) {
  const isBastion = game.slug === 'clash-of-clans';

  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ background: game.visualSpec.darkGradient }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(250,245,232,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,245,232,0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      <div
        className="absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-30 blur-2xl"
        style={{ backgroundColor: game.visualSpec.accentHex }}
      />
      <div
        className="absolute -bottom-12 left-8 h-36 w-36 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: game.visualSpec.secondaryHex }}
      />

      {/* Emblema geométrico abstracto sin marca registrada */}
      <svg
        viewBox="0 0 180 120"
        fill="none"
        className="absolute right-4 top-1/2 h-28 w-44 -translate-y-1/2 opacity-[0.26]"
      >
        {isBastion ? (
          <>
            <path
              d="M36 96V42L56 28L76 42V54H104V42L124 28L144 42V96H36Z"
              stroke={game.visualSpec.accentHex}
              strokeWidth="3"
            />
            <path
              d="M72 96V68C72 58 80 52 90 52C100 52 108 58 108 68V96"
              stroke={game.visualSpec.secondaryHex}
              strokeWidth="3"
            />
            <circle cx="90" cy="24" r="7" stroke={game.visualSpec.secondaryHex} strokeWidth="2.5" />
          </>
        ) : (
          <>
            <circle cx="100" cy="60" r="38" stroke={game.visualSpec.accentHex} strokeWidth="2.5" />
            <circle cx="100" cy="60" r="20" stroke={game.visualSpec.secondaryHex} strokeWidth="2.5" />
            <path
              d="M100 12V30M100 90V108M52 60H70M130 60H148"
              stroke={game.visualSpec.accentHex}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}

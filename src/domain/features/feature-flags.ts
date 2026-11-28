import { SERVICE_IDS, isServiceId } from '../models/service';
import type { ServiceId } from '../models/service';
import { SPECIALTY_AREAS } from '../models/specialty';
import type { SpecialtyArea } from '../models/specialty';
import type { Stylist } from '../models/stylist';

/**
 * Features that are built but can be switched on or off without changing code.
 *
 * `mensServices`: men's haircuts, beard trims, and barbers. Round-2 testers who were not in our
 * persona (busy moms) asked for them, so they are built and ready but off until we test them
 * with the people they are for. Kids' cuts are not behind this flag: moms book those.
 */
export interface FeatureFlags {
  readonly mensServices: boolean;
}

export type FeatureFlagName = keyof FeatureFlags;

export const DEFAULT_FLAGS: FeatureFlags = { mensServices: false };

/** The short names used in `VITE_FEATURE_FLAGS` and the `?flags=` link override. */
const FLAG_NAMES: Readonly<Record<string, FeatureFlagName>> = { mens: 'mensServices' };

const MENS_SERVICES: ReadonlySet<ServiceId> = new Set<ServiceId>(['mens-haircut', 'beard-trim']);
const MENS_AREA: SpecialtyArea = 'mens';

/**
 * Reads a comma-separated list on top of `base`: "mens" turns a flag on, "-mens" turns it off.
 * Unknown names are ignored, because links get typed and shared and nothing here may throw.
 */
export function parseFeatureFlags(
  value: string | null | undefined,
  base: FeatureFlags = DEFAULT_FLAGS,
): FeatureFlags {
  if (!value) return base;
  const next = { ...base };
  for (const part of value.split(',')) {
    const token = part.trim().toLowerCase();
    const off = token.startsWith('-');
    const flag = FLAG_NAMES[off ? token.slice(1) : token];
    if (flag) next[flag] = !off;
  }
  return next;
}

function serviceIsOn(id: ServiceId, flags: FeatureFlags): boolean {
  return flags.mensServices || !MENS_SERVICES.has(id);
}

/** The services the site offers right now, in catalog order. */
export function offeredServiceIds(flags: FeatureFlags): readonly ServiceId[] {
  return SERVICE_IDS.filter((id) => serviceIsOn(id, flags));
}

/** The specialty filters worth showing right now. */
export function offeredSpecialtyAreas(flags: FeatureFlags): readonly SpecialtyArea[] {
  return SPECIALTY_AREAS.filter((area) => flags.mensServices || area !== MENS_AREA);
}

/**
 * The roster as it should look with these flags. With men's services off, barbers (stylists
 * whose only specialty is men's) are hidden, and everyone else loses their men's prices,
 * specialty, and photos, so nothing on screen points at a service she cannot book.
 */
export function applyFeatureFlags(
  stylists: readonly Stylist[],
  flags: FeatureFlags,
): readonly Stylist[] {
  if (flags.mensServices) return stylists;
  return stylists
    .filter((stylist) => !stylist.areas.every((area) => area === MENS_AREA))
    .map((stylist) => ({
      ...stylist,
      areas: stylist.areas.filter((area) => area !== MENS_AREA),
      prices: Object.fromEntries(
        Object.entries(stylist.prices).filter(
          ([id]) => !(isServiceId(id) && MENS_SERVICES.has(id)),
        ),
      ),
      portfolio: stylist.portfolio.filter((photo) => photo.area !== MENS_AREA),
    }));
}

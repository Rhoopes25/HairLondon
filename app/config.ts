/**
 * The only file allowed to read import.meta.env (enforced by lint).
 * Everything host-specific (base path, router mode, API url) comes through here,
 * so changing hosts is a configuration change, never a code change.
 */

import { DEFAULT_FLAGS, parseFeatureFlags } from '@src/domain/features/feature-flags';
import type { FeatureFlags } from '@src/domain/features/feature-flags';

export type RouterMode = 'hash' | 'browser';

export interface AppConfig {
  /** Public path the app is served from. Always starts and ends with "/". */
  readonly base: string;
  readonly routerMode: RouterMode;
  /** Unused until a real backend exists. */
  readonly apiUrl: string | null;
  /** Built features that can be switched on or off. Defaults come from VITE_FEATURE_FLAGS ("mens"). */
  readonly featureFlags: FeatureFlags;
}

type Env = Readonly<Record<string, string | boolean | undefined>>;

function parseRouterMode(value: unknown): RouterMode {
  if (value === undefined || value === '') return 'hash';
  if (value === 'hash' || value === 'browser') return value;
  throw new Error(`VITE_ROUTER_MODE must be "hash" or "browser", received "${String(value)}"`);
}

function normalizeBase(value: unknown): string {
  const raw = typeof value === 'string' && value.trim() !== '' ? value.trim() : '/';
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/** Pure so it can be tested with any environment. */
export function createConfig(env: Env): AppConfig {
  const apiUrl = env.VITE_API_URL;
  return {
    base: normalizeBase(env.BASE_URL),
    routerMode: parseRouterMode(env.VITE_ROUTER_MODE),
    apiUrl: typeof apiUrl === 'string' && apiUrl !== '' ? apiUrl : null,
    featureFlags: parseFeatureFlags(
      typeof env.VITE_FEATURE_FLAGS === 'string' ? env.VITE_FEATURE_FLAGS : undefined,
      DEFAULT_FLAGS,
    ),
  };
}

export const config: AppConfig = createConfig(import.meta.env);

/**
 * The flags for this page load: the build's defaults, then `?flags=` before the `#` in the link
 * (`?flags=mens` on, `?flags=-mens` off). The link override lets us turn a feature on for a demo
 * or a test session without a new deploy.
 */
export function featureFlagsFor(
  search: string,
  base: FeatureFlags = config.featureFlags,
): FeatureFlags {
  return parseFeatureFlags(new URLSearchParams(search).get('flags'), base);
}

/** Builds a URL for a file in app/public, honoring the deployed base path. */
export function assetUrl(path: string, base: string = config.base): string {
  return `${base}${path.replace(/^\/+/, '')}`;
}

/**
 * The widths each photo is generated at (scripts/optimize-images.ts). The data refers to the
 * middle one, `images/name.jpg`; the others are `images/name-640.jpg` and `images/name-1160.jpg`.
 */
export const PHOTO_WIDTHS = { small: 640, base: 900, large: 1160 } as const;

/**
 * The `srcSet` for a photo that has all three widths, so a phone downloads the small one and a
 * wide screen the sharp one. Goes through assetUrl, so the deployed base path still applies.
 */
export function photoSrcSet(path: string, base: string = config.base): string {
  const extension = /\.[^./]+$/.exec(path)?.[0] ?? '';
  const stem = path.slice(0, path.length - extension.length);
  return [
    `${assetUrl(`${stem}-${PHOTO_WIDTHS.small}${extension}`, base)} ${PHOTO_WIDTHS.small}w`,
    `${assetUrl(path, base)} ${PHOTO_WIDTHS.base}w`,
    `${assetUrl(`${stem}-${PHOTO_WIDTHS.large}${extension}`, base)} ${PHOTO_WIDTHS.large}w`,
  ].join(', ');
}

/** React Router basename: the base without its trailing slash ("" for the root). */
export function routerBasename(base: string = config.base): string {
  return base === '/' ? '' : base.replace(/\/$/, '');
}

import { describe, expect, it } from 'vitest';
import { assetUrl, createConfig, featureFlagsFor, photoSrcSet, routerBasename } from './config';

describe('createConfig', () => {
  it('defaults to hash routing at the root', () => {
    expect(createConfig({})).toEqual({
      base: '/',
      routerMode: 'hash',
      apiUrl: null,
      featureFlags: { mensServices: false },
    });
  });

  it('turns features on from VITE_FEATURE_FLAGS', () => {
    expect(createConfig({ VITE_FEATURE_FLAGS: 'mens' }).featureFlags).toEqual({
      mensServices: true,
    });
  });

  it('reads the router mode and api url', () => {
    const config = createConfig({
      VITE_ROUTER_MODE: 'browser',
      VITE_API_URL: 'https://api.example.com',
    });
    expect(config.routerMode).toBe('browser');
    expect(config.apiUrl).toBe('https://api.example.com');
  });

  it('rejects an unknown router mode', () => {
    expect(() => createConfig({ VITE_ROUTER_MODE: 'memory' })).toThrow(/VITE_ROUTER_MODE/);
  });

  it('normalizes the base path', () => {
    expect(createConfig({ BASE_URL: 'HairLondon' }).base).toBe('/HairLondon/');
    expect(createConfig({ BASE_URL: '/HairLondon' }).base).toBe('/HairLondon/');
    expect(createConfig({ BASE_URL: '' }).base).toBe('/');
  });
});

describe('assetUrl', () => {
  it('prefixes the deployed base', () => {
    expect(assetUrl('images/home.jpg', '/HairLondon/')).toBe('/HairLondon/images/home.jpg');
    expect(assetUrl('/images/home.jpg', '/')).toBe('/images/home.jpg');
  });
});

describe('photoSrcSet', () => {
  it('lists the three widths of a photo, each with its own width descriptor', () => {
    expect(photoSrcSet('images/work-1.jpg', '/')).toBe(
      '/images/work-1-640.jpg 640w, /images/work-1.jpg 900w, /images/work-1-1160.jpg 1160w',
    );
  });

  it('keeps the deployed base path on every variant', () => {
    const urls = photoSrcSet('images/home.jpg', '/HairLondon/')
      .split(', ')
      .map((entry) => entry.split(' ')[0]);
    expect(urls).toHaveLength(3);
    for (const url of urls) expect(url).toMatch(/^\/HairLondon\/images\/home/);
  });
});

describe('routerBasename', () => {
  it('drops the trailing slash and is empty at the root', () => {
    expect(routerBasename('/HairLondon/')).toBe('/HairLondon');
    expect(routerBasename('/')).toBe('');
  });
});

describe('featureFlagsFor', () => {
  it('lets a link turn a feature on or off for one visit', () => {
    expect(featureFlagsFor('?flags=mens', { mensServices: false })).toEqual({ mensServices: true });
    expect(featureFlagsFor('?flags=-mens', { mensServices: true })).toEqual({
      mensServices: false,
    });
  });

  it('keeps the build defaults when the link says nothing', () => {
    expect(featureFlagsFor('', { mensServices: false })).toEqual({ mensServices: false });
  });
});

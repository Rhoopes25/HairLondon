import { describe, expect, it } from 'vitest';
import { STYLISTS } from '../../data/seed/stylists';
import {
  DEFAULT_FLAGS,
  applyFeatureFlags,
  offeredServiceIds,
  offeredSpecialtyAreas,
  parseFeatureFlags,
} from './feature-flags';

const OFF = { mensServices: false };
const ON = { mensServices: true };

describe('parseFeatureFlags', () => {
  it('is off by default', () => {
    expect(DEFAULT_FLAGS).toEqual(OFF);
    expect(parseFeatureFlags(undefined)).toEqual(OFF);
  });

  it('turns a flag on by name and off with a minus', () => {
    expect(parseFeatureFlags('mens')).toEqual(ON);
    expect(parseFeatureFlags(' MENS ')).toEqual(ON);
    expect(parseFeatureFlags('-mens', ON)).toEqual(OFF);
  });

  it('ignores names it does not know', () => {
    expect(parseFeatureFlags('rocket,,', OFF)).toEqual(OFF);
  });
});

describe('with men’s services off', () => {
  const roster = applyFeatureFlags(STYLISTS, OFF);

  it('offers no men’s haircut or beard trim, but keeps kids’ cuts', () => {
    expect(offeredServiceIds(OFF)).not.toContain('mens-haircut');
    expect(offeredServiceIds(OFF)).not.toContain('beard-trim');
    expect(offeredServiceIds(OFF)).toContain('kids-cut');
    expect(offeredSpecialtyAreas(OFF)).not.toContain('mens');
  });

  it('hides the barbers and leaves everyone else', () => {
    const ids = roster.map((stylist) => stylist.id);
    expect(ids).not.toContain('marcus');
    expect(ids).not.toContain('diego');
    expect(ids).toContain('london');
  });

  it('leaves no men’s prices, specialty, or photos on anyone', () => {
    for (const stylist of roster) {
      expect(stylist.prices['mens-haircut']).toBeUndefined();
      expect(stylist.prices['beard-trim']).toBeUndefined();
      expect(stylist.areas).not.toContain('mens');
      expect(stylist.portfolio.some((photo) => photo.area === 'mens')).toBe(false);
    }
  });
});

describe('with men’s services on', () => {
  it('shows the full roster and every service', () => {
    expect(applyFeatureFlags(STYLISTS, ON)).toBe(STYLISTS);
    expect(offeredServiceIds(ON)).toContain('mens-haircut');
    expect(offeredSpecialtyAreas(ON)).toContain('mens');
  });
});

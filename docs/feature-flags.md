# Feature flags

Built features we can switch on or off without changing code. The logic is in
`src/domain/features/feature-flags.ts`; `app/config.ts` reads the defaults.

| Flag | Name in config/links | Default | What it switches |
| --- | --- | --- | --- |
| `mensServices` | `mens` | off | Men's Haircut and Beard Trim, the barbers (Marcus, Diego), the "Men's cuts & beards" filter, men's photos in other galleries, and the "for everyone" Home copy. Kids' Cut is not affected. |

## Why men's services are off

Round-2 testers asked for men's services, but they were outside our persona (busy moms). Following
Gall's Law, we keep the working simple version for the people it is for and hold the new audience
behind a flag until we test it with them.

## Turning it on

- **One visit (demo or test session):** put `?flags=mens` before the `#`, e.g.
  `https://rhoopes25.github.io/HairLondon/?flags=mens#/`. `?flags=-mens` turns it off.
- **For a whole build:** set `VITE_FEATURE_FLAGS=mens` when building.

Tests run with every flag on (`renderApp` default) so they cover the whole product;
`app/shell/app.feature-flags.test.tsx` checks the site as it ships, with men's services off.

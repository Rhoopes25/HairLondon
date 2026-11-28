import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@app/test/renderApp';

/**
 * Men's services are built but switched off by default: our persona is busy moms, and the testers
 * who asked for men's cuts were outside it. With the flag off, nothing on screen points at them.
 */
const OFF = { flags: { mensServices: false } };

describe('men’s services switched off (the default)', () => {
  it('says on Home who it is for, without barbers', async () => {
    renderApp('/', OFF);
    expect(await screen.findByText('Local stylists you can trust.')).toBeInTheDocument();
    expect(screen.queryByText(/women, men, and kids/)).not.toBeInTheDocument();
  });

  it('lists no barbers on the Stylists page', async () => {
    renderApp('/stylists', OFF);
    const list = await screen.findByRole('region', { name: 'Stylists' });
    expect(within(list).queryByRole('link', { name: 'Marcus Bell' })).not.toBeInTheDocument();
    expect(within(list).getByRole('link', { name: 'London' })).toBeInTheDocument();
  });

  it('offers kids’ cuts but no men’s cut or beard trim on the Book page', async () => {
    renderApp('/book', OFF);
    await screen.findByRole('heading', { level: 1, name: 'Book' });
    expect(screen.getByRole('button', { name: /Kids’ Cut/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Men’s Haircut/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Beard Trim/ })).not.toBeInTheDocument();
  });

  it('drops a switched-off service named in an old link', async () => {
    renderApp('/book?services=mens-haircut', OFF);
    await screen.findByRole('heading', { level: 1, name: 'Book' });
    expect(screen.queryByText(/Men’s Haircut/)).not.toBeInTheDocument();
  });
});

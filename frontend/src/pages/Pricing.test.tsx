import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Pricing from './Pricing';
import { renderWithRouter } from '../test/render';

const useAuthMock = vi.fn();
const getPackagesMock = vi.fn();

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => useAuthMock(),
}));

vi.mock('../api/packages', () => ({
  getPackages: () => getPackagesMock(),
}));

vi.mock('../api/credits', () => ({
  purchasePackage: vi.fn(),
}));

const packageFixture = {
  id: 'starter',
  name: 'Starter',
  description: 'Starter package',
  price: 49000,
  credits: 100,
  is_active: true,
  created_at: '2026-05-18T00:00:00Z',
  updated_at: '2026-05-18T00:00:00Z',
  features: [],
};

describe('Pricing', () => {
  beforeEach(() => {
    getPackagesMock.mockResolvedValue({ data: [packageFixture] });
  });

  it('sends anonymous users to login when they try to buy', async () => {
    useAuthMock.mockReturnValue({ user: null, refetchUser: vi.fn() });
    const user = userEvent.setup();

    renderWithRouter(
      <Routes>
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/login" element={<div>Login route</div>} />
      </Routes>,
      ['/pricing'],
    );

    await user.click(await screen.findByRole('button', { name: 'Sign in to buy' }));

    expect(screen.getByText('Login route')).toBeInTheDocument();
  });

  it('opens the purchase confirmation modal for authenticated users', async () => {
    useAuthMock.mockReturnValue({
      user: { id: 'user-1' },
      refetchUser: vi.fn(),
    });
    const user = userEvent.setup();

    renderWithRouter(
      <Routes>
        <Route path="/pricing" element={<Pricing />} />
      </Routes>,
      ['/pricing'],
    );

    await user.click(await screen.findByRole('button', { name: 'Buy package' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Confirm purchase' })).toBeInTheDocument();
    expect(within(dialog).getByText('Starter')).toBeInTheDocument();
  });

  it('recalculates prices and credits for yearly billing', async () => {
    useAuthMock.mockReturnValue({ user: null, refetchUser: vi.fn() });
    const user = userEvent.setup();

    renderWithRouter(
      <Routes>
        <Route path="/pricing" element={<Pricing />} />
      </Routes>,
      ['/pricing'],
    );

    expect(await screen.findAllByText('1,200 credits / yr')).toHaveLength(2);
    expect(screen.getByText('470.4k')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Monthly' }));

    expect(screen.getAllByText('100 credits / mo')).toHaveLength(2);
    expect(screen.getByText('49k')).toBeInTheDocument();
  });
});

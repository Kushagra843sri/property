import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.fn();
vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, api: (...a: unknown[]) => api(...a) };
});
const auth = { user: null as null | { id: string }, ready: true, openAuth: vi.fn() };
vi.mock('@/components/auth/AuthProvider', () => ({ useAuth: () => auth }));

import { Reviews } from '@/components/listings/Reviews';

beforeEach(() => {
  auth.user = null;
  api.mockReset();
  api.mockImplementation(async (path: string) => ({
    data: path.includes('/mine') ? null : { average: null, count: 0, items: [] },
  }));
});

describe('Reviews', () => {
  it('asks a visitor to sign in', async () => {
    render(<Reviews propertyId="p1" />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in to write a review' }));
    expect(auth.openAuth).toHaveBeenCalled();
  });

  it('needs a star rating, then posts it', async () => {
    auth.user = { id: 'u1' };
    const u = userEvent.setup();
    render(<Reviews propertyId="p1" />);
    await u.click(await screen.findByRole('button', { name: 'Post review' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a star rating');
    await u.click(screen.getByRole('radio', { name: '4 stars' }));
    await u.click(screen.getByRole('button', { name: 'Post review' }));
    expect(api).toHaveBeenCalledWith('/properties/p1/reviews', {
      method: 'POST',
      body: { rating: 4, comment: '' },
    });
  });
});

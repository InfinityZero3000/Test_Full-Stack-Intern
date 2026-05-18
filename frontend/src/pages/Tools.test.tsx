import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Tools from './Tools';
import { renderWithRouter } from '../test/render';

const getCurrentUserFeaturesMock = vi.fn();

vi.mock('../api/users', () => ({
  getCurrentUserFeatures: () => getCurrentUserFeaturesMock(),
}));

vi.mock('../api/tools', () => ({
  runTool: vi.fn(),
}));

describe('Tools', () => {
  beforeEach(() => {
    getCurrentUserFeaturesMock.mockResolvedValue({ data: { features: [] } });
  });

  it('shows locked tools with an upgrade CTA when features are unavailable', async () => {
    renderWithRouter(
      <Routes>
        <Route path="/tools" element={<Tools />} />
      </Routes>,
      ['/tools'],
    );

    expect(await screen.findAllByText('Locked')).toHaveLength(4);
    expect(screen.getAllByText('Upgrade package')).toHaveLength(4);
  });
});

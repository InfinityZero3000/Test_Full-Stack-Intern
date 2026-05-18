import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Tools from './Tools';
import { renderWithRouter } from '../test/render';

const getCurrentUserFeaturesMock = vi.fn();
const getToolCatalogMock = vi.fn();

vi.mock('../api/users', () => ({
  getCurrentUserFeatures: () => getCurrentUserFeaturesMock(),
}));

vi.mock('../api/tools', () => ({
  getToolCatalog: () => getToolCatalogMock(),
  runTool: vi.fn(),
}));

describe('Tools', () => {
  beforeEach(() => {
    getCurrentUserFeaturesMock.mockResolvedValue({ data: { features: [] } });
    getToolCatalogMock.mockResolvedValue({
      data: [
        { id: '1', code: 'BASIC_CHAT', name: 'Basic Chat', description: 'Basic chat feature' },
        { id: '2', code: 'IMAGE_GENERATION', name: 'Image Generation', description: 'Image feature' },
        { id: '3', code: 'AUTO_POST', name: 'Auto Post', description: 'Auto post feature' },
        { id: '4', code: 'ADVANCED_ANALYTICS', name: 'Advanced Analytics', description: 'Analytics feature' },
      ],
    });
  });

  it('shows locked tools with an upgrade CTA when features are unavailable', async () => {
    renderWithRouter(
      <Routes>
        <Route path="/tools" element={<Tools />} />
      </Routes>,
      ['/tools'],
    );

    expect(await screen.findAllByText('Locked', { selector: '.tl-badge' })).toHaveLength(4);
    expect(screen.getAllByText('Upgrade to Unlock')).toHaveLength(4);
  });
});

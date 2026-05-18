import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ManageFeatures from './ManageFeatures';
import { renderWithRouter } from '../../test/render';

const getFeaturesMock = vi.fn();

vi.mock('../../api/features', () => ({
  getFeatures: () => getFeaturesMock(),
  createFeature: vi.fn(),
  updateFeature: vi.fn(),
  deleteFeature: vi.fn(),
}));

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ManageFeatures', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    getFeaturesMock.mockResolvedValue({
      data: [
        {
          id: 'feature-1',
          code: 'BASIC_CHAT',
          name: 'Basic Chat',
          description: 'Access to basic chat features',
        },
      ],
    });
  });

  it('switches the form into edit mode when the edit button is clicked', async () => {
    renderWithRouter(<ManageFeatures />);

    fireEvent.click(await screen.findByRole('button', { name: 'Edit Basic Chat' }));

    expect(screen.getByText('Edit Feature')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Basic Chat')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Access to basic chat features')).toBeInTheDocument();
  });
});

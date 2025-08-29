import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useServices } from '../../hooks/useServices';
import * as apiService from '../../services/api';

// Mock the API service
vi.mock('../../services/api');

describe('useServices', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch services successfully', async () => {
    const mockServices = [
      {
        id: 1,
        name: 'Massage relaxant',
        description: 'Un massage relaxant',
        duration_minutes: 60,
        requires_practitioners: 1,
        buffer_before_minutes: 0,
        buffer_after_minutes: 0,
        is_active: true
      }
    ];

    vi.mocked(apiService.getServices).mockResolvedValue(mockServices);

    const { result } = renderHook(() => useServices());

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.services).toEqual([]);
    expect(result.current.error).toBe(null);

    // Wait for the API call to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.services).toEqual(mockServices);
    expect(result.current.error).toBe(null);
    expect(apiService.getServices).toHaveBeenCalledOnce();
  });

  it('should handle API errors', async () => {
    const errorMessage = 'Failed to fetch services';
    vi.mocked(apiService.getServices).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useServices());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.services).toEqual([]);
    expect(result.current.error).toBe(errorMessage);
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getServices, getAvailableSlots, createBooking } from '../../services/api';
import type { BookingRequest } from '../../types/api';

// Mock fetch globally
global.fetch = vi.fn();

describe('API Services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getServices', () => {
    it('should fetch services from backend API', async () => {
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

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockServices
      });

      const result = await getServices();

      expect(fetch).toHaveBeenCalledWith('http://localhost:8000/api/services');
      expect(result).toEqual(mockServices);
    });

    it('should throw error when API call fails', async () => {
      (fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500
      });

      await expect(getServices()).rejects.toThrow('Failed to fetch services');
    });
  });

  describe('getAvailableSlots', () => {
    it('should fetch available slots for a service and date', async () => {
      const mockSlots = [
        {
          start_time: '2025-08-30T09:00:00',
          end_time: '2025-08-30T10:00:00'
        },
        {
          start_time: '2025-08-30T10:00:00',
          end_time: '2025-08-30T11:00:00'
        }
      ];

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSlots
      });

      const result = await getAvailableSlots(1, '2025-08-30');

      expect(fetch).toHaveBeenCalledWith('http://localhost:8000/api/slots?service_id=1&date=2025-08-30');
      expect(result).toEqual(mockSlots);
    });

    it('should throw error when slots API call fails', async () => {
      (fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404
      });

      await expect(getAvailableSlots(1, '2025-08-30')).rejects.toThrow('Failed to fetch available slots');
    });
  });

  describe('createBooking', () => {
    it('should create a booking successfully', async () => {
      const bookingRequest: BookingRequest = {
        service_id: 1,
        start_time: '2025-08-30T10:00:00',
        customer_name: 'John Doe',
        customer_email: 'john@example.com',
        customer_phone: '+33123456789',
        notes: 'First visit'
      };

      const mockResponse = {
        id: 1,
        service_id: 1,
        start_time: '2025-08-30T10:00:00',
        end_time: '2025-08-30T11:00:00',
        status: 'confirmed',
        customer_name: 'John Doe',
        customer_email: 'john@example.com',
        customer_phone: '+33123456789',
        notes: 'First visit',
        created_at: '2025-08-29T18:00:00',
        practitioners: [
          {
            id: 1,
            name: 'Marie Dupont'
          }
        ]
      };

      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await createBooking(bookingRequest);

      expect(fetch).toHaveBeenCalledWith('http://localhost:8000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingRequest)
      });
      expect(result).toEqual(mockResponse);
    });

    it('should throw error when booking creation fails', async () => {
      const bookingRequest: BookingRequest = {
        service_id: 1,
        start_time: '2025-08-30T10:00:00',
        customer_name: 'John Doe',
        customer_email: 'john@example.com',
        customer_phone: '+33123456789'
      };

      (fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({ detail: 'No practitioners available' })
      });

      await expect(createBooking(bookingRequest)).rejects.toThrow('Failed to create booking');
    });
  });
});

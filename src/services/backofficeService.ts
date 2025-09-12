import { API_BASE_URL } from '../api';
import { authService } from './authService';

export interface BookingResponse {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes?: string;
  created_at: string;
  practitioners: Array<{
    id: number;
    name: string;
  }>;
  room?: {
    id: number;
    name: string;
    type?: string;
  };
}

export interface DashboardStats {
  today_bookings: number;
  week_bookings: number;
  month_bookings: number;
  canceled_bookings: number;
  practitioner_name: string;
}

class BackofficeService {
  async getBookings(startDate?: string, endDate?: string): Promise<BookingResponse[]> {
    const headers = await authService.getAuthHeaders();
    
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    
    const url = `${API_BASE_URL}/api/backoffice/bookings${params.toString() ? `?${params.toString()}` : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch bookings');
    }

    return response.json();
  }

  async getBookingDetail(bookingId: number): Promise<BookingResponse> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings/${bookingId}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch booking details');
    }

    return response.json();
  }

  async updateBookingNotes(bookingId: number, notes: string): Promise<void> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings/${bookingId}/notes`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ notes }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update booking notes');
    }
  }

  async cancelBooking(bookingId: number, reason?: string): Promise<void> {
    const headers = await authService.getAuthHeaders();
    
    const body: any = {};
    if (reason) body.reason = reason;
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings/${bookingId}`, {
      method: 'DELETE',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to cancel booking');
    }
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/dashboard/stats`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch dashboard stats');
    }

    return response.json();
  }
}

export const backofficeService = new BackofficeService();

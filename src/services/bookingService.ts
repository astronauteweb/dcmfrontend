import { API_BASE_URL } from '../api';
import { BookingLimits, DailyLimits, RoomConstraint, StartupConfig } from '../types/booking';

export const bookingService = {
  // Récupérer les limites de réservation
  async getBookingLimits(): Promise<BookingLimits> {
    const response = await fetch(`${API_BASE_URL}/api/booking-limits/window-info`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération des limites');
    }
    
    return response.json();
  },

  // Valider une date de réservation
  async validateBookingDate(bookingDate: string): Promise<{ is_valid: boolean; message?: string }> {
    const response = await fetch(`${API_BASE_URL}/api/booking-limits/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_date: bookingDate }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la validation');
    }
    
    return response.json();
  },

  // Récupérer les limites quotidiennes
  async getDailyLimits(targetDate: string): Promise<DailyLimits> {
    const response = await fetch(`${API_BASE_URL}/api/daily-limits/summary?target_date=${targetDate}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération des limites quotidiennes');
    }
    
    return response.json();
  },

  // Récupérer le praticien recommandé pour un massage
  async getPreferredMassagePractitioner(targetDate: string): Promise<{ practitioner_id: number; practitioner_name: string }> {
    const response = await fetch(`${API_BASE_URL}/api/daily-limits/massage/preferred-practitioner?target_date=${targetDate}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération du praticien');
    }
    
    return response.json();
  },

  // Vérifier les contraintes de salles
  async checkRoomConstraints(date: string, time: string, serviceId: number): Promise<{ available: boolean; message?: string }> {
    const response = await fetch(`${API_BASE_URL}/api/rooms/constraints/check?date=${date}&time=${time}&service_id=${serviceId}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la vérification des contraintes');
    }
    
    return response.json();
  },

  // Récupérer les contraintes de salles
  async getRoomConstraints(): Promise<RoomConstraint[]> {
    const response = await fetch(`${API_BASE_URL}/api/rooms/constraints`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération des contraintes');
    }
    
    return response.json();
  },

  // Récupérer la configuration de démarrage
  async getStartupConfig(): Promise<StartupConfig> {
    const response = await fetch(`${API_BASE_URL}/api/startup/config`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération de la configuration');
    }
    
    return response.json();
  },

  // Récupérer les buffers par service
  async getServiceBuffers(): Promise<Record<string, { original_duration: number; effective_duration: number; buffer_minutes: number }>> {
    const response = await fetch(`${API_BASE_URL}/api/startup/services/buffers`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération des buffers');
    }
    
    return response.json();
  },
};

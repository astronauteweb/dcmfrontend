import { API_BASE_URL } from '../api';
import type { 
  BackendService, 
  AvailableSlot, 
  BookingRequest, 
  BookingResponse
} from '../types/api';

/**
 * Récupère la liste des services depuis le backend
 */
export async function getServices(): Promise<BackendService[]> {
  const response = await fetch(`${API_BASE_URL}/api/services`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch services');
  }
  
  return response.json();
}

/**
 * Récupère les créneaux disponibles pour un service et une date
 */
export async function getAvailableSlots(
  serviceId: number, 
  date: string
): Promise<AvailableSlot[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/slots?service_id=${serviceId}&date=${date}`
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch available slots');
  }
  
  return response.json();
}

/**
 * Crée une nouvelle réservation
 */
export async function createBooking(
  bookingData: BookingRequest
): Promise<BookingResponse> {
  const response = await fetch(`${API_BASE_URL}/api/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bookingData)
  });
  
  if (!response.ok) {
    throw new Error('Failed to create booking');
  }
  
  return response.json();
}

/**
 * Récupère la liste des praticiens
 */
export async function getPractitioners(): Promise<any[]> {
  const response = await fetch(`${API_BASE_URL}/api/practitioners`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch practitioners');
  }
  
  return response.json();
}

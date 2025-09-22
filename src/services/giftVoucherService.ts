import { API_BASE_URL } from '../api';
import { GiftVoucher, CreateGiftVoucherRequest, GiftVoucherStats } from '../types/giftVoucher';

export const giftVoucherService = {
  // Créer un bon cadeau
  async create(data: CreateGiftVoucherRequest): Promise<GiftVoucher> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la création du bon cadeau');
    }
    
    return response.json();
  },

  // Récupérer un bon cadeau par numéro
  async getByNumber(voucherNumber: string): Promise<GiftVoucher> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers/${voucherNumber}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Bon cadeau non trouvé');
    }
    
    return response.json();
  },

  // Récupérer un bon cadeau avec les informations du service
  async getWithService(voucherNumber: string): Promise<{
    found: boolean;
    error?: string;
    voucher?: GiftVoucher;
    service?: {
      id: number;
      name: string;
      price?: number;
      duration_minutes: number;
      category_name?: string;
    };
    is_valid: boolean;
  }> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers/${voucherNumber}/with-service`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération du bon cadeau');
    }
    
    return response.json();
  },

  // Rechercher des bons cadeaux par email
  async searchByEmail(email: string): Promise<GiftVoucher[]> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers/search?email=${encodeURIComponent(email)}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la recherche');
    }
    
    return response.json();
  },

  // Valider un bon cadeau
  async validate(voucherNumber: string): Promise<GiftVoucher> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers/${voucherNumber}/validate`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la validation');
    }
    
    return response.json();
  },

  // Utiliser un bon cadeau
  async use(voucherNumber: string, bookingId: number): Promise<GiftVoucher> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers/${voucherNumber}/use`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: bookingId }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de l\'utilisation du bon');
    }
    
    return response.json();
  },

  // Obtenir les statistiques
  async getStats(): Promise<GiftVoucherStats> {
    const response = await fetch(`${API_BASE_URL}/api/gift-vouchers/stats`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erreur lors de la récupération des statistiques');
    }
    
    return response.json();
  },
};

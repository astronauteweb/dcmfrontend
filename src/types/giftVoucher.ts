export interface GiftVoucher {
  id: number;
  voucher_number: string;
  amount_cents: number;
  status: 'pending' | 'paid' | 'validated' | 'used' | 'expired';
  payment_status?: 'pending' | 'paid' | 'failed';
  stripe_payment_intent_id?: string;
  purchaser_firstname: string;
  purchaser_name: string;
  purchaser_email: string;
  purchaser_phone?: string;
  recipient_firstname?: string;
  recipient_lastname?: string;
  recipient_email?: string;
  personal_message?: string;
  validity_months: number;
  created_at: string;
  expires_at: string;
  used_at?: string;
  booking_id?: number;
}

export interface CreateGiftVoucherRequest {
  amount_cents: number;
  purchaser_name: string;
  purchaser_email: string;
  recipient_firstname?: string;
  recipient_lastname?: string;
  personal_message?: string;
  validity_months?: number;
}

export interface GiftVoucherStats {
  total_vouchers: number;
  total_value_cents: number;
  pending_count: number;
  paid_count: number;
  used_count: number;
  expired_count: number;
}

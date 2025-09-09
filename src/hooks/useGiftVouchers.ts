import { useState, useEffect } from 'react';
import { giftVoucherService } from '../services/giftVoucherService';
import { GiftVoucher, GiftVoucherStats } from '../types/giftVoucher';

export const useGiftVoucher = (voucherNumber?: string) => {
  const [voucher, setVoucher] = useState<GiftVoucher | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVoucher = async (number: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await giftVoucherService.getByNumber(number);
      setVoucher(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      setVoucher(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (voucherNumber) {
      fetchVoucher(voucherNumber);
    }
  }, [voucherNumber]);

  return { voucher, loading, error, refetch: fetchVoucher };
};

export const useGiftVoucherSearch = () => {
  const [vouchers, setVouchers] = useState<GiftVoucher[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchByEmail = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await giftVoucherService.searchByEmail(email);
      setVouchers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      setVouchers([]);
    } finally {
      setLoading(false);
    }
  };

  return { vouchers, loading, error, searchByEmail };
};

export const useGiftVoucherStats = () => {
  const [stats, setStats] = useState<GiftVoucherStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await giftVoucherService.getStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return { stats, loading, error, refetch: fetchStats };
};

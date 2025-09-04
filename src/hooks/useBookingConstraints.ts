import { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import { BookingLimits, DailyLimits, RoomConstraint, StartupConfig } from '../types/booking';

export const useBookingLimits = () => {
  const [limits, setLimits] = useState<BookingLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLimits = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getBookingLimits();
      setLimits(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLimits();
  }, []);

  return { limits, loading, error, refetch: fetchLimits };
};

export const useDailyLimits = (targetDate?: string) => {
  const [limits, setLimits] = useState<DailyLimits | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLimits = async (date: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getDailyLimits(date);
      setLimits(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetDate) {
      fetchLimits(targetDate);
    }
  }, [targetDate]);

  return { limits, loading, error, refetch: fetchLimits };
};

export const useRoomConstraints = () => {
  const [constraints, setConstraints] = useState<RoomConstraint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConstraints = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getRoomConstraints();
      setConstraints(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConstraints();
  }, []);

  return { constraints, loading, error, refetch: fetchConstraints };
};

export const useStartupConfig = () => {
  const [config, setConfig] = useState<StartupConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingService.getStartupConfig();
      setConfig(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  return { config, loading, error, refetch: fetchConfig };
};

import { useState, useEffect } from 'react';
import { getServices, getServicesByCategorySlug } from '../services/api';
import type { BackendService } from '../types/api';

export const useServices = (categoryId?: number) => {
  const [services, setServices] = useState<BackendService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getServices(categoryId);
        setServices(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch services');
        console.error('Error fetching services:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [categoryId]);

  return { services, loading, error };
};

export const useServicesByCategory = (categorySlug: string) => {
  const [services, setServices] = useState<BackendService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Ne pas faire d'appel API si le slug est vide
        if (!categorySlug) {
          setServices([]);
          return;
        }
        
        const data = await getServicesByCategorySlug(categorySlug);
        setServices(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch services');
        console.error('Error fetching services:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [categorySlug]);

  return { services, loading, error };
};

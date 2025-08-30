import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Euro, Users } from 'lucide-react';
import { useServiceCategories } from '../../hooks/useServiceCategories';
import { useServices } from '../../hooks/useServices';
import type { BackendService } from '../../types/api';

interface ServiceSelectorProps {
  selectedServiceId: number | null;
  onServiceSelect: (serviceId: number) => void;
  categoryFilter?: number;
}

const ServiceSelector: React.FC<ServiceSelectorProps> = ({
  selectedServiceId,
  onServiceSelect,
  categoryFilter
}) => {
  const { categories, loading: categoriesLoading } = useServiceCategories();
  const { services, loading: servicesLoading } = useServices(categoryFilter);
  const loading = categoriesLoading || servicesLoading;

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Choisissez votre service</h3>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-24 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Choisissez votre service</h3>
      <div className="grid gap-4">
        {services.map((service) => (
          <motion.div
            key={service.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              p-4 border-2 rounded-lg cursor-pointer transition-all duration-200
              ${selectedServiceId === service.id
                ? 'border-pink-400 bg-pink-50 shadow-md'
                : 'border-gray-200 hover:border-pink-300 hover:shadow-sm'
              }
            `}
            onClick={() => onServiceSelect(service.id)}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 mb-2">{service.name}</h4>
                {service.description && (
                  <p className="text-gray-600 text-sm mb-3">{service.description}</p>
                )}
                
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{service.duration_minutes} min</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>
                      {service.requires_practitioners} praticien{service.requires_practitioners > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="flex items-center gap-1 text-lg font-semibold text-pink-600">
                  <Euro className="w-5 h-5" />
                  <span>65</span> {/* Prix par défaut, à adapter selon la logique métier */}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ServiceSelector;

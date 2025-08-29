import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { AvailableSlot } from '../../types/api';

interface SlotSelectorProps {
  slots: AvailableSlot[];
  selectedSlot: string | null;
  onSlotSelect: (slot: string) => void;
  loading?: boolean;
  selectedDate?: Date | null;
}

const SlotSelector: React.FC<SlotSelectorProps> = ({
  slots,
  selectedSlot,
  onSlotSelect,
  loading = false,
  selectedDate
}) => {
  if (!selectedDate) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Choisissez un horaire</h3>
        <p className="text-gray-500">Veuillez d'abord sélectionner une date</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Choisissez un horaire</h3>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-12 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Choisissez un horaire</h3>
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            Aucun créneau disponible pour le {format(selectedDate, 'dd MMMM yyyy', { locale: fr })}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Essayez une autre date
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">
        Choisissez un horaire - {format(selectedDate, 'dd MMMM yyyy', { locale: fr })}
      </h3>
      
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {slots.map((slot) => {
          const startTime = new Date(slot.start_time);
          const timeString = format(startTime, 'HH:mm');
          const isSelected = selectedSlot === slot.start_time;
          
          return (
            <motion.button
              key={slot.start_time}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`
                p-3 rounded-lg border-2 transition-all duration-200 text-sm font-medium
                ${isSelected
                  ? 'border-pink-400 bg-pink-400 text-white shadow-md'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-pink-300 hover:bg-pink-50'
                }
              `}
              onClick={() => onSlotSelect(slot.start_time)}
            >
              <div className="flex items-center justify-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{timeString}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
      
      <p className="text-xs text-gray-500">
        {slots.length} créneau{slots.length > 1 ? 'x' : ''} disponible{slots.length > 1 ? 's' : ''}
      </p>
    </div>
  );
};

export default SlotSelector;

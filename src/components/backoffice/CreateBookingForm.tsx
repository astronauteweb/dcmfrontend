import React, { useState } from 'react';
import { User, Mail, Phone, FileText, AlertCircle, CheckCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { backofficeService } from '../../services/backofficeService';
import TimeSlotSelector from '../reservation/TimeSlotSelector';
import { useServiceCategories } from '../../hooks/useServiceCategories';
import { useServicesByCategory } from '../../hooks/useServices';

interface CreateBookingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateBookingForm: React.FC<CreateBookingFormProps> = ({ onSuccess, onCancel }) => {
  // Step management
  const [currentStep, setCurrentStep] = useState<'category' | 'service' | 'datetime' | 'details'>('category');
  
  // Category and service selection
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(null);
  
  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  // UI states
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Load categories and services
  const { categories, loading: categoriesLoading } = useServiceCategories();
  const { services: categoryServices, loading: servicesLoading } = useServicesByCategory(selectedCategorySlug || '');

  const selectedService = categoryServices.find(s => s.id === selectedServiceId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (!selectedServiceId || !selectedDateTime) {
        throw new Error('Veuillez sélectionner un service et un créneau');
      }

      // Format datetime en heure locale sans timezone (pas de 'Z')
      // Pour éviter les problèmes de conversion UTC
      const year = selectedDateTime.getFullYear();
      const month = String(selectedDateTime.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDateTime.getDate()).padStart(2, '0');
      const hours = String(selectedDateTime.getHours()).padStart(2, '0');
      const minutes = String(selectedDateTime.getMinutes()).padStart(2, '0');
      const seconds = String(selectedDateTime.getSeconds()).padStart(2, '0');
      const localDateTimeString = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;

      await backofficeService.createAdminBooking({
        service_id: selectedServiceId,
        start_time: localDateTimeString,
        customer_name: `${firstName} ${lastName}`.trim(),
        customer_email: email,
        customer_phone: phone || undefined,
        notes: notes || undefined,
        admin_notes: adminNotes || undefined,
      });

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la création de la réservation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategorySelect = (slug: string) => {
    setSelectedCategorySlug(slug);
    setCurrentStep('service');
  };

  const handleServiceSelect = (serviceId: number) => {
    setSelectedServiceId(serviceId);
    setCurrentStep('datetime');
  };

  const handleDateTimeSelect = (dateTime: Date) => {
    setSelectedDateTime(dateTime);
    setCurrentStep('details');
  };

  const isFormValid = () => {
    return (
      firstName.trim().length >= 2 &&
      lastName.trim().length >= 2 &&
      email.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      phone.trim()
    );
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center p-8 text-center"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Réservation créée avec succès !
        </h3>
        <p className="text-gray-600">
          La réservation a été confirmée et ajoutée au calendrier.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step 1: Category Selection */}
      {currentStep === 'category' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Choisissez une catégorie
          </h3>
          {categoriesLoading ? (
            <div className="text-center py-8 text-gray-500">Chargement...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategorySelect(category.slug)}
                  className="p-6 border-2 border-gray-200 rounded-lg hover:border-brand hover:bg-brand/5 transition-all text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 group-hover:text-brand transition-colors">
                        {category.name}
                      </h4>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                      )}
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-brand transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Step 2: Service Selection */}
      {currentStep === 'service' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <button
            onClick={() => setCurrentStep('category')}
            className="text-sm text-brand hover:text-brand-dark mb-4 flex items-center"
          >
            ← Retour aux catégories
          </button>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Choisissez un service
          </h3>
          {servicesLoading ? (
            <div className="text-center py-8 text-gray-500">Chargement...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {categoryServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => handleServiceSelect(service.id)}
                  className="p-6 border-2 border-gray-200 rounded-lg hover:border-brand hover:bg-brand/5 transition-all text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900 group-hover:text-brand transition-colors">
                        {service.name}
                      </h4>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>{service.duration_minutes} min</span>
                        <span className="font-semibold text-brand">{service.price}€</span>
                      </div>
                      {service.description && (
                        <p className="text-sm text-gray-600 mt-2">{service.description}</p>
                      )}
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-brand transition-colors ml-4" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Step 3: DateTime Selection */}
      {currentStep === 'datetime' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <button
            onClick={() => setCurrentStep('service')}
            className="text-sm text-brand hover:text-brand-dark mb-4 flex items-center"
          >
            ← Retour aux services
          </button>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Choisissez une date et un horaire
          </h3>
          {selectedService && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Service sélectionné :</p>
              <p className="font-semibold text-gray-900">{selectedService.name}</p>
            </div>
          )}
          <TimeSlotSelector
            serviceId={selectedServiceId}
            selectedDateTime={selectedDateTime}
            onDateTimeSelect={handleDateTimeSelect}
          />
        </motion.div>
      )}

      {/* Step 4: Customer Details */}
      {currentStep === 'details' && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <button
            onClick={() => setCurrentStep('datetime')}
            className="text-sm text-brand hover:text-brand-dark mb-4 flex items-center"
          >
            ← Modifier le créneau
          </button>
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Informations client
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="inline w-4 h-4 mr-1" />
                  Prénom *
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                  placeholder="Prénom"
                  required
                  minLength={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="inline w-4 h-4 mr-1" />
                  Nom *
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                  placeholder="Nom"
                  required
                  minLength={2}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="inline w-4 h-4 mr-1" />
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                placeholder="email@exemple.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="inline w-4 h-4 mr-1" />
                Téléphone *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                placeholder="06 12 34 56 78"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="inline w-4 h-4 mr-1" />
                Notes client
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                placeholder="Notes visibles par le client..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="inline w-4 h-4 mr-1" />
                Notes administratives (internes)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent bg-yellow-50"
                placeholder="Notes internes (non visibles par le client)..."
              />
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800"
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={submitting}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={!isFormValid() || submitting}
                className="flex-1 px-6 py-3 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Création...' : 'Créer la réservation'}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
};

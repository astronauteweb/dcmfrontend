import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, addDays, isWeekend } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar, Info, CheckCircle, AlertCircle } from 'lucide-react';
import DatePicker, { registerLocale } from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Button from '../components/ui/Button';
import ServiceSelector from '../components/reservation/ServiceSelector';
import SlotSelector from '../components/reservation/SlotSelector';
import { useServices } from '../hooks/useServices';
import { useAvailableSlots } from '../hooks/useAvailableSlots';
import { createBooking } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import type { BookingRequest } from '../types/api';

// Enregistrer la locale française
registerLocale('fr', fr);

const reservationSchema = z.object({
  service_id: z.number().min(1, "Veuillez choisir un service"),
  start_time: z.string().min(1, "Veuillez choisir un horaire"),
  customer_name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  customer_email: z.string().email("Adresse email invalide"),
  customer_phone: z.string().regex(/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/, "Numéro de téléphone invalide").optional().or(z.literal("")),
  notes: z.string().optional(),
  terms: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter les conditions générales" })
  })
});

type ReservationForm = z.infer<typeof reservationSchema>;

const ReservationNew: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const { slots, loading: slotsLoading } = useAvailableSlots(
    selectedServiceId, 
    selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null
  );

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isSubmitting },
    reset
  } = useForm<ReservationForm>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      service_id: undefined,
      start_time: '',
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      notes: '',
      terms: false
    }
  });

  // Synchroniser les valeurs du formulaire avec les états locaux
  React.useEffect(() => {
    if (selectedServiceId) {
      // Le service_id sera géré par le formulaire
    }
  }, [selectedServiceId]);

  React.useEffect(() => {
    if (selectedSlot) {
      // Le start_time sera géré par le formulaire
    }
  }, [selectedSlot]);

  const onSubmit = async (data: ReservationForm) => {
    try {
      setBookingError(null);
      
      const bookingData: BookingRequest = {
        service_id: selectedServiceId!,
        start_time: selectedSlot!,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone || undefined,
        notes: data.notes || undefined
      };

      const result = await createBooking(bookingData);
      setBookingSuccess(true);
      
      // Reset form after successful booking
      reset();
      setSelectedDate(null);
      setSelectedServiceId(null);
      setSelectedSlot(null);
      
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : 'Une erreur est survenue');
    }
  };

  // Filter out weekends and past dates
  const isDateAvailable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today && !isWeekend(date);
  };

  if (bookingSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-12"
      >
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              Réservation confirmée !
            </h1>
            <p className="text-gray-600 mb-6">
              Votre réservation a été enregistrée avec succès. Vous recevrez un email de confirmation sous peu.
            </p>
            <Button
              onClick={() => setBookingSuccess(false)}
              className="bg-pink-500 hover:bg-pink-600"
            >
              Faire une nouvelle réservation
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">Réserver votre séance</h1>
            <p className="text-pink-100">
              Choisissez votre service et créneaux préférés
            </p>
          </div>

          {/* Content */}
          <div className="p-8">
            {servicesError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-red-700">Erreur: {servicesError}</p>
              </div>
            )}

            {bookingError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <p className="text-red-700">Erreur: {bookingError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Step 1: Service Selection */}
              <div className="space-y-4">
                <ServiceSelector
                  services={services}
                  selectedServiceId={selectedServiceId}
                  onServiceSelect={(serviceId) => {
                    setSelectedServiceId(serviceId);
                    setSelectedDate(null);
                    setSelectedSlot(null);
                  }}
                  loading={servicesLoading}
                />
                <input
                  type="hidden"
                  {...register('service_id', { 
                    value: selectedServiceId || undefined,
                    valueAsNumber: true 
                  })}
                />
                {errors.service_id && (
                  <p className="text-red-500 text-sm">{errors.service_id.message}</p>
                )}
              </div>

              {/* Step 2: Date Selection */}
              {selectedServiceId && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Choisissez une date</h3>
                  <div className="flex justify-center">
                    <DatePicker
                      selected={selectedDate}
                      onChange={(date) => {
                        setSelectedDate(date);
                        setSelectedSlot(null);
                      }}
                      filterDate={isDateAvailable}
                      minDate={new Date()}
                      maxDate={addDays(new Date(), 60)}
                      locale="fr"
                      inline
                      calendarClassName="border rounded-lg shadow-lg"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 3: Time Slot Selection */}
              {selectedServiceId && selectedDate && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  <SlotSelector
                    slots={slots}
                    selectedSlot={selectedSlot}
                    onSlotSelect={setSelectedSlot}
                    loading={slotsLoading}
                    selectedDate={selectedDate}
                  />
                  <input
                    type="hidden"
                    {...register('start_time', { value: selectedSlot || '' })}
                  />
                  {errors.start_time && (
                    <p className="text-red-500 text-sm">{errors.start_time.message}</p>
                  )}
                </motion.div>
              )}

              {/* Step 4: Customer Information */}
              {selectedSlot && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-6"
                >
                  <h3 className="text-lg font-semibold text-gray-800">Vos informations</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom complet *
                      </label>
                      <input
                        {...register('customer_name')}
                        type="text"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        placeholder="Votre nom complet"
                      />
                      {errors.customer_name && (
                        <p className="text-red-500 text-sm mt-1">{errors.customer_name.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        {...register('customer_email')}
                        type="email"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        placeholder="votre@email.com"
                      />
                      {errors.customer_email && (
                        <p className="text-red-500 text-sm mt-1">{errors.customer_email.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone
                    </label>
                    <input
                      {...register('customer_phone')}
                      type="tel"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="06 12 34 56 78"
                    />
                    {errors.customer_phone && (
                      <p className="text-red-500 text-sm mt-1">{errors.customer_phone.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes (optionnel)
                    </label>
                    <textarea
                      {...register('notes')}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Informations complémentaires..."
                    />
                  </div>

                  <div className="flex items-start gap-3">
                    <Controller
                      name="terms"
                      control={control}
                      render={({ field }) => (
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="mt-1 w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
                        />
                      )}
                    />
                    <label className="text-sm text-gray-600">
                      J'accepte les{' '}
                      <a href="/mentions-legales" className="text-pink-600 hover:underline">
                        conditions générales
                      </a>{' '}
                      et la politique de confidentialité *
                    </label>
                  </div>
                  {errors.terms && (
                    <p className="text-red-500 text-sm">{errors.terms.message}</p>
                  )}

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white py-4 text-lg font-semibold"
                  >
                    {isSubmitting ? 'Réservation en cours...' : 'Confirmer la réservation'}
                  </Button>
                </motion.div>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ReservationNew;

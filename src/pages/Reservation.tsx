import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { API_BASE_URL } from '../api';
import { Calendar, Info, Clock, Euro, ChevronRight, Heart } from 'lucide-react';
import TimeSlotSelector from '../components/reservation/TimeSlotSelector';
import Button from '../components/ui/Button';
import { useServiceCategories } from '../hooks/useServiceCategories';
import { useServicesByCategory } from '../hooks/useServices';
import { motion, AnimatePresence } from 'framer-motion';

const reservationSchema = z.object({
  service: z.string().min(1, "Veuillez choisir un service"),
  datetime: z.date({
    required_error: "Veuillez choisir une date et un horaire",
    invalid_type_error: "Format de date invalide",
  }),
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Adresse email invalide"),
  phone: z.string().regex(/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/, "Numéro de téléphone invalide"),
  notes: z.string().optional(),
  pregnancy_week: z.string().optional(),
  baby_age: z.string().optional(),
  terms: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter les conditions générales" })
  })
});

type ReservationForm = z.infer<typeof reservationSchema>;

const Reservation: React.FC = () => {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [showServices, setShowServices] = useState(false);
  
  // Fetch categories and services from API
  const { categories, loading: categoriesLoading } = useServiceCategories();
  const { services, loading: servicesLoading } = useServicesByCategory(selectedCategorySlug || '');

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isSubmitting }
  } = useForm<ReservationForm>({
    resolver: zodResolver(reservationSchema)
  });

  const selectedService = watch('service');
  const selectedServiceData = services.find(s => s.id.toString() === selectedService);

  const handleCategorySelect = (categorySlug: string) => {
    setSelectedCategorySlug(categorySlug);
    setShowServices(true);
  };

  const onSubmit = async (data: ReservationForm) => {
    try {
      // Debug: Log des données avant envoi
      console.log('=== DEBUG ONSUBMIT ===');
      console.log('Data.datetime:', data.datetime);
      console.log('Data.datetime.toISOString():', data.datetime.toISOString());
      console.log('Data.datetime timezone offset:', data.datetime.getTimezoneOffset());
      
      // Créer une date locale sans conversion UTC - NOUVELLE APPROCHE
      const year = data.datetime.getFullYear();
      const month = data.datetime.getMonth();
      const day = data.datetime.getDate();
      const hours = data.datetime.getHours();
      const minutes = data.datetime.getMinutes();
      
      // Format ISO local sans timezone (YYYY-MM-DDTHH:MM:SS)
      const localISOString = `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}T${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
      
      console.log('Heure sélectionnée:', `${hours}:${minutes}`);
      console.log('ISO local généré:', localISOString);
      
      const payload = {
        service_id: parseInt(data.service),
        start_time: localISOString,
        customer_name: `${data.firstName} ${data.lastName}`,
        customer_email: data.email,
        customer_phone: data.phone,
        notes: data.notes || ''
      };
      
      console.log('Payload envoyé:', JSON.stringify(payload, null, 2));
      
      const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Erreur lors de la réservation');
      }
      
      const result = await response.json();
      alert('Réservation confirmée avec succès !');
      console.log('Booking created:', result);
      // Vous pouvez ici reset le formulaire ou rediriger l'utilisateur
    } catch (error) {
      console.error('Erreur lors de la réservation:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      alert(`Une erreur est survenue : ${errorMessage}`);
    }
  };

  return (
    <div className="pt-24 pb-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Réservation
          </h1>
          <p className="font-nunito text-gray-600 max-w-2xl mx-auto text-lg">
            Prenez rendez-vous pour l'un de nos services et offrez-vous un moment de détente et de bien-être.
          </p>
        </div>

        {/* Formulaire de réservation */}
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Sélection de la catégorie */}
            <div className="space-y-4">
              <label className="block font-playfair font-bold text-gray-800 mb-6 text-center text-2xl">
                Choisissez votre catégorie de soin
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categoriesLoading ? (
                  <div className="col-span-full text-center py-8">
                    <p className="text-gray-500">Chargement des catégories...</p>
                  </div>
                ) : categories.length === 0 ? (
                  <div className="col-span-full text-center py-8">
                    <p className="text-gray-500">Aucune catégorie disponible pour le moment.</p>
                  </div>
                ) : (
                  categories.map((category) => (
                    <motion.div
                    key={category.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleCategorySelect(category.slug)}
                      className={`w-full h-48 relative overflow-hidden rounded-2xl transition-all duration-300 group
                        ${selectedCategorySlug === category.slug ? 'ring-4 ring-[#F7D9D9]' : 'hover:ring-2 hover:ring-[#F7D9D9]'}`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60" />
                      <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                        <div className="flex items-center mb-2">
                          <Heart className="text-[#F7D9D9] mr-2" size={20} />
                          <h3 className="font-playfair font-bold text-xl">{category.name}</h3>
                        </div>
                        <p className="font-nunito text-sm opacity-90">{category.description}</p>
                        <ChevronRight 
                          className={`absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-300
                            ${selectedCategorySlug === category.slug ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}
                          `} 
                          size={24}
                        />
                      </div>
                    </button>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Liste des services */}
            <AnimatePresence>
              {showServices && selectedCategorySlug && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="space-y-4"
                >
                  <h3 className="font-playfair font-bold text-2xl text-center text-gray-800 mb-6">
                    Sélectionnez votre soin
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {servicesLoading ? (
                      <div className="col-span-full text-center py-8">
                        <p className="text-gray-500">Chargement des services...</p>
                      </div>
                    ) : services.length === 0 ? (
                      <div className="col-span-full text-center py-8">
                        <p className="text-gray-500">Aucun service disponible dans cette catégorie.</p>
                      </div>
                    ) : (
                      services.map((service) => (
                        <motion.label
                          key={service.id}
                          className={`
                            relative border-2 rounded-xl p-6 cursor-pointer transition-all
                            ${watch('service') === service.id.toString()
                              ? 'border-[#F7D9D9] bg-[#F7D9D9]/10'
                              : 'border-gray-200 hover:border-[#F7D9D9]'
                            }
                          `}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <input
                            type="radio"
                            value={service.id.toString()}
                            {...register('service')}
                            className="sr-only"
                          />
                          <div className="flex flex-col h-full">
                            <span className="font-playfair font-bold text-lg mb-2">{service.name}</span>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                              <div className="flex items-center">
                                <Clock size={16} className="mr-1" />
                                <span>{service.duration_minutes} min</span>
                              </div>
                              <div className="flex items-center">
                                <Euro size={16} className="mr-1" />
                                <span>{service.price}€</span>
                              </div>
                              {service.sessions_count && service.sessions_count > 1 && (
                                <div className="flex items-center">
                                  <Calendar size={16} className="mr-1" />
                                  <span>{service.sessions_count} séances</span>
                                </div>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-4">{service.description}</p>
                          </div>
                        </motion.label>
                      ))
                    )}
                  </div>
                  {errors.service && (
                    <p className="text-red-500 text-sm text-center">{errors.service.message}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {selectedService && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Sélection de créneaux */}
                <div>
                  <Controller
                    control={control}
                    name="datetime"
                    render={({ field }) => (
                      <TimeSlotSelector
                        serviceId={selectedService ? parseInt(selectedService) : null}
                        selectedDateTime={field.value}
                        onDateTimeSelect={field.onChange}
                        className="w-full"
                      />
                    )}
                  />
                  {errors.datetime && (
                    <p className="text-red-500 text-sm mt-1">{errors.datetime.message}</p>
                  )}
                </div>

                {/* Informations personnelles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-playfair font-bold text-gray-800 mb-2">
                      Prénom
                    </label>
                    <input
                      type="text"
                      {...register('firstName')}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                      placeholder="Votre prénom"
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-playfair font-bold text-gray-800 mb-2">
                      Nom
                    </label>
                    <input
                      type="text"
                      {...register('lastName')}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                      placeholder="Votre nom"
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-playfair font-bold text-gray-800 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                      placeholder="votre@email.com"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-playfair font-bold text-gray-800 mb-2">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      {...register('phone')}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                      placeholder="06 12 34 56 78"
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                {/* Champs conditionnels selon le service */}
                {selectedServiceData?.category?.slug === 'prenatal' && (
                  <div>
                    <label className="block font-playfair font-bold text-gray-800 mb-2">
                      Semaine de grossesse
                    </label>
                    <select
                      {...register('pregnancy_week')}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                    >
                      <option value="">Sélectionnez votre semaine de grossesse</option>
                      {Array.from({ length: 37 }, (_, i) => i + 14).map((week) => (
                        <option key={week} value={week}>Semaine {week}</option>
                      ))}
                    </select>
                  </div>
                )}

                {(selectedServiceData?.category?.slug === 'spa' || selectedServiceData?.category?.slug === 'bebe') && (
                  <div>
                    <label className="block font-playfair font-bold text-gray-800 mb-2">
                      Âge du bébé
                    </label>
                    <select
                      {...register('baby_age')}
                      className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                    >
                      <option value="">Sélectionnez l'âge de votre bébé</option>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                        <option key={month} value={month}>{month} mois</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block font-playfair font-bold text-gray-800 mb-2">
                    Notes ou demandes particulières
                  </label>
                  <textarea
                    {...register('notes')}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl font-nunito focus:border-[#F7D9D9] focus:outline-none"
                    rows={4}
                    placeholder="Informations complémentaires..."
                  />
                </div>

                {/* Conditions générales */}
                <div className="flex items-start space-x-2">
                  <div className="flex items-center h-5">
                    <input
                      type="checkbox"
                      {...register('terms')}
                      id="terms"
                      className="h-4 w-4 rounded border-gray-300 text-[#F7D9D9] focus:ring-[#F7D9D9]"
                    />
                  </div>
                  <label 
                    htmlFor="terms" 
                    className="font-nunito text-gray-600 cursor-pointer select-none"
                  >
                    J'accepte les conditions générales et la politique de confidentialité
                  </label>
                </div>
                {errors.terms && (
                  <p className="text-red-500 text-sm">{errors.terms.message}</p>
                )}

                {/* Information importante */}
                <div className="bg-[#FFF8F4] rounded-xl p-4 flex items-start space-x-3">
                  <Info className="text-[#F7D9D9] flex-shrink-0" size={24} />
                  <p className="font-nunito text-gray-600 text-sm">
                    {selectedServiceData?.category?.slug === 'prenatal' && 
                      "Un certificat médical de non contre-indication est requis pour les massages prénatals."}
                    {(selectedServiceData?.category?.slug === 'spa' || selectedServiceData?.category?.slug === 'bebe') && 
                      "Merci de prévoir le carnet de santé de votre enfant."}
                    {selectedServiceData?.category?.slug === 'postnatal' && 
                      "Un délai minimum de 6 semaines après l'accouchement est requis. En cas de césarienne, ce délai est de 8 semaines."}
                  </p>
                </div>

                {/* Prix et durée */}
                {selectedServiceData && (
                  <div className="bg-[#F7D9D9]/10 rounded-xl p-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Clock className="text-[#F7D9D9] mr-2" size={20} />
                          <span className="font-nunito">{selectedServiceData.duration_minutes} minutes</span>
                        </div>
                        <div className="flex items-center">
                          <Euro className="text-[#F7D9D9] mr-2" size={20} />
                          <span className="font-nunito">{selectedServiceData.price}€</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bouton de soumission */}
                <div className="text-center">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full md:w-auto"
                  >
                    {isSubmitting ? 'Envoi en cours...' : 'Confirmer la réservation'}
                  </Button>
                </div>
              </motion.div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Reservation;
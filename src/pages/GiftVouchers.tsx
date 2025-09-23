import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Gift, Heart, Clock, Euro, User, MessageSquare, Download } from 'lucide-react';
import Button from '../components/ui/Button';
import { useServiceCategories } from '../hooks/useServiceCategories';
import { useServicesByCategory } from '../hooks/useServices';
import { giftVoucherService } from '../services/giftVoucherService';
import GiftVoucherCard from '../components/gift-voucher/GiftVoucherCard';
import html2canvas from 'html2canvas';
import { useRef } from 'react';

const giftVoucherSchema = z.object({
  service_id: z.string().min(1, "Veuillez choisir un service"),
  purchaser_firstname: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  purchaser_name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  purchaser_email: z.string().email("Adresse email invalide"),
  purchaser_phone: z.string().regex(/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/, "Numéro de téléphone invalide").optional().or(z.literal("")),
  recipient_name: z.string().min(2, "Le nom du bénéficiaire doit contenir au moins 2 caractères").optional().or(z.literal("")),
  recipient_email: z.string().email("Adresse email invalide").optional().or(z.literal("")),
  personal_message: z.string().max(500, "Le message ne peut pas dépasser 500 caractères").optional(),
  validity_months: z.number().default(9),
});

type GiftVoucherForm = z.infer<typeof giftVoucherSchema>;

const GiftVouchers: React.FC = () => {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [showServices, setShowServices] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdVoucher, setCreatedVoucher] = useState<any>(null);
    const voucherCardRef = useRef<HTMLDivElement>(null);

  // Fetch categories and services from API
  const { categories, loading: categoriesLoading } = useServiceCategories();
  const { services, loading: servicesLoading } = useServicesByCategory(selectedCategorySlug || '');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<GiftVoucherForm>({
    resolver: zodResolver(giftVoucherSchema),
    defaultValues: {
      validity_months: 9
    }
  });

  const selectedServiceId = watch('service_id');
  const selectedService = services.find(s => s.id.toString() === selectedServiceId);

  const handleCategorySelect = (categorySlug: string) => {
    setSelectedCategorySlug(categorySlug);
    setShowServices(true);
  };

  const handleDownloadVoucher = () => {
    if (voucherCardRef.current) {
      html2canvas(voucherCardRef.current, {
        backgroundColor: null, // Transparent background
        scale: 2, // Higher resolution
      }).then((canvas) => {
        const link = document.createElement('a');
        link.download = `bon-cadeau-${createdVoucher.voucher_number}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    }
  };

  useEffect(() => {
    if (createdVoucher) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Use a timeout to ensure the component is rendered before downloading
      setTimeout(() => {
        handleDownloadVoucher();
      }, 500);
    }
  }, [createdVoucher]);

  const onSubmit = async (data: GiftVoucherForm) => {
    if (!selectedService) return;

    setIsSubmitting(true);
    try {
      const voucherData = {
        amount_cents: selectedService.price || 0,
        service_id: parseInt(data.service_id),
        purchaser_firstname: data.purchaser_firstname,
        purchaser_name: data.purchaser_name,
        purchaser_email: data.purchaser_email,
        purchaser_phone: data.purchaser_phone || undefined,
        recipient_name: data.recipient_name || undefined,
        recipient_email: data.recipient_email || undefined,
        personal_message: data.personal_message || undefined,
        validity_months: data.validity_months,
      };

      const voucher = await giftVoucherService.create(voucherData);
      setCreatedVoucher(voucher);
    } catch (error) {
      console.error('Erreur lors de la création du bon cadeau:', error);
      alert('Erreur lors de la création du bon cadeau');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdVoucher) {
    return (
      <div className="pt-24 pb-16 bg-neutral-offwhite">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg p-8 md:p-12"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
                <Gift className="text-green-600" size={32} />
              </div>
              
              <h2 className="font-playfair text-3xl font-bold text-neutral-ink mb-4">
                Bon cadeau créé !
              </h2>
              
              <p className="font-nunito text-neutral-body mb-8">
                Votre bon cadeau a été créé avec succès. Vous pouvez le télécharger ou en créer un autre.
              </p>

              <div className="mb-8">
                <GiftVoucherCard 
                  ref={voucherCardRef} 
                  voucher={createdVoucher} 
                  service={selectedService}
                />
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <p className="text-yellow-800 text-sm">
                  <strong>Important :</strong> Ce bon cadeau doit être payé pour être activé. 
                  Un email avec les instructions de paiement sera envoyé à {createdVoucher.purchaser_email}.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  variant="secondary"
                  onClick={handleDownloadVoucher}
                  className="inline-flex items-center"
                >
                  <Download className="mr-2" size={16} />
                  Télécharger
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setCreatedVoucher(null);
                    setSelectedCategorySlug(null);
                    setShowServices(false);
                  }}
                >
                  Créer un autre bon
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 bg-neutral-offwhite">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-neutral-ink mb-6">
            Bons Cadeaux
          </h1>
          <p className="font-nunito text-neutral-body max-w-2xl mx-auto text-lg">
            Offrez un moment de détente et de bien-être avec nos bons cadeaux personnalisés.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          
          {/* Section Vérification Bon Cadeau */}
          <div className="bg-gradient-to-r from-accent-rose/20 to-accent-sand/20 rounded-2xl p-6 border border-brand/30 mb-8">
            <div className="flex items-center justify-center mb-4">
              <Gift className="text-brand mr-3" size={24} />
              <h3 className="font-playfair font-bold text-xl text-neutral-ink">
                Vous avez déjà un bon cadeau ?
              </h3>
            </div>
            <p className="text-center text-neutral-body mb-6 font-nunito">
              Utilisez votre bon cadeau existant pour réserver directement votre séance
            </p>
            
            <div className="text-center">
              <Button
                variant="secondary"
                to="/reservation?expand_gift_voucher=true"
                className="inline-flex items-center"
              >
                <Gift className="mr-2" size={16} />
                Utiliser mon bon cadeau
              </Button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Sélection du service */}
            <div className="space-y-6">
              <h2 className="font-playfair font-bold text-2xl text-center text-neutral-ink">
                Choisissez le service à offrir
              </h2>
              
              {/* Sélection de la catégorie */}
              <div className="space-y-4">
                <label className="block font-playfair font-bold text-neutral-ink mb-6 text-center text-xl">
                  Catégorie de soin
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {categoriesLoading ? (
                    <div className="col-span-full text-center py-8">
                      <p className="text-neutral-body">Chargement des catégories...</p>
                    </div>
                  ) : categories.length === 0 ? (
                    <div className="col-span-full text-center py-8">
                      <p className="text-neutral-body">Aucune catégorie disponible pour le moment.</p>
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
                          className={`w-full h-32 relative overflow-hidden rounded-xl transition-all duration-200 group border-2
                            ${selectedCategorySlug === category.slug 
                              ? 'bg-brand text-neutral-offwhite ring-2 ring-brand shadow-lg border-brand' 
                              : 'bg-white border-neutral-line hover:border-brand hover:bg-brand/10'
                            }`}
                        >
                          <div className="absolute inset-0 flex flex-col justify-center items-center p-4">
                            <div className="flex items-center mb-2">
                              <Heart className={`mr-2 ${selectedCategorySlug === category.slug ? 'text-neutral-offwhite' : 'text-brand'}`} size={24} />
                              <h3 className={`font-playfair font-bold text-lg ${selectedCategorySlug === category.slug ? 'text-neutral-offwhite' : 'text-neutral-ink'}`}>{category.name}</h3>
                            </div>
                            <p className={`font-nunito text-sm text-center ${selectedCategorySlug === category.slug ? 'text-neutral-offwhite/90' : 'text-neutral-body'}`}>{category.description}</p>
                          </div>
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>

              {/* Liste des services */}
              {showServices && selectedCategorySlug && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <h3 className="font-playfair font-bold text-xl text-center text-neutral-ink mb-6">
                    Sélectionnez le service
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {servicesLoading ? (
                      <div className="col-span-full text-center py-8">
                        <p className="text-neutral-body">Chargement des services...</p>
                      </div>
                    ) : services.length === 0 ? (
                      <div className="col-span-full text-center py-8">
                        <p className="text-neutral-body">Aucun service disponible dans cette catégorie.</p>
                      </div>
                    ) : (
                      services.map((service) => (
                        <motion.label
                          key={service.id}
                          className={`
                            relative border-2 rounded-xl p-6 cursor-pointer transition-all duration-200
                            ${selectedServiceId === service.id.toString()
                              ? 'bg-brand text-neutral-offwhite ring-2 ring-brand shadow-lg border-brand'
                              : 'bg-white border-neutral-line hover:border-brand hover:bg-brand/10'
                            }
                          `}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <input
                            type="radio"
                            value={service.id.toString()}
                            {...register('service_id')}
                            className="sr-only"
                          />
                          <div className="flex flex-col h-full">
                            <span className={`font-playfair font-bold text-lg mb-2 ${selectedServiceId === service.id.toString() ? 'text-neutral-offwhite' : 'text-neutral-ink'}`}>{service.name}</span>
                            <div className={`flex items-center space-x-4 text-sm mb-2 ${selectedServiceId === service.id.toString() ? 'text-neutral-offwhite/90' : 'text-neutral-body'}`}>
                              <div className="flex items-center">
                                <Clock size={16} className="mr-1" />
                                <span>{service.duration_minutes} min</span>
                              </div>
                              <div className="flex items-center">
                                <Euro size={16} className="mr-1" />
                                <span>{service.price ? (service.price / 100).toFixed(0) : '0'}€</span>
                              </div>
                            </div>
                            <p className={`text-sm ${selectedServiceId === service.id.toString() ? 'text-neutral-offwhite/80' : 'text-neutral-body'}`}>{service.description}</p>
                          </div>
                        </motion.label>
                      ))
                    )}
                  </div>
                  {errors.service_id && (
                    <p className="text-red-500 text-sm text-center">{errors.service_id.message}</p>
                  )}
                </motion.div>
              )}
            </div>

            {selectedService && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Informations acheteur */}
                <div className="bg-neutral-offwhite rounded-xl p-6">
                  <h3 className="font-playfair font-bold text-xl text-neutral-ink mb-6 flex items-center">
                    <User className="mr-2" size={20} />
                    Vos informations
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-nunito font-semibold text-neutral-body mb-2">
                        Prénom *
                      </label>
                      <input
                        type="text"
                        {...register('purchaser_firstname')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        placeholder="Votre prénom"
                      />
                      {errors.purchaser_firstname && (
                        <p className="text-red-500 text-sm mt-1">{errors.purchaser_firstname.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block font-nunito font-semibold text-neutral-body mb-2">
                        Nom *
                      </label>
                      <input
                        type="text"
                        {...register('purchaser_name')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        placeholder="Votre nom"
                      />
                      {errors.purchaser_name && (
                        <p className="text-red-500 text-sm mt-1">{errors.purchaser_name.message}</p>
                      )}
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-nunito font-semibold text-neutral-body mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        {...register('purchaser_email')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        placeholder="votre@email.com"
                      />
                      {errors.purchaser_email && (
                        <p className="text-red-500 text-sm mt-1">{errors.purchaser_email.message}</p>
                      )}
                    </div>
                    <div className="md:col-span-2">
                      <label className="block font-nunito font-semibold text-neutral-body mb-2">
                        Téléphone (optionnel)
                      </label>
                      <input
                        type="tel"
                        {...register('purchaser_phone')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        placeholder="06 12 34 56 78"
                      />
                      {errors.purchaser_phone && (
                        <p className="text-red-500 text-sm mt-1">{errors.purchaser_phone.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Informations bénéficiaire */}
                <div className="bg-brand/10 rounded-xl p-6">
                  <h3 className="font-playfair font-bold text-xl text-neutral-ink mb-6 flex items-center">
                    <Gift className="mr-2" size={20} />
                    Bénéficiaire du bon cadeau
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-nunito font-semibold text-neutral-body mb-2">
                        Nom du bénéficiaire (optionnel)
                      </label>
                      <input
                        type="text"
                        {...register('recipient_name')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        placeholder="Nom de la personne qui recevra le bon"
                      />
                      {errors.recipient_name && (
                        <p className="text-red-500 text-sm mt-1">{errors.recipient_name.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block font-nunito font-semibold text-neutral-body mb-2">
                        Email du bénéficiaire (optionnel)
                      </label>
                      <input
                        type="email"
                        {...register('recipient_email')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        placeholder="email@beneficiaire.com"
                      />
                      {errors.recipient_email && (
                        <p className="text-red-500 text-sm mt-1">{errors.recipient_email.message}</p>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block font-nunito font-semibold text-neutral-body mb-2 flex items-center">
                        <MessageSquare className="mr-2" size={16} />
                        Message personnel (optionnel)
                      </label>
                      <textarea
                        {...register('personal_message')}
                        className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                        rows={4}
                        placeholder="Ajoutez un message personnel pour accompagner votre bon cadeau..."
                      />
                      {errors.personal_message && (
                        <p className="text-red-500 text-sm mt-1">{errors.personal_message.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Récapitulatif */}
                <div className="bg-gradient-to-r from-accent-rose/20 to-accent-sand/20 rounded-xl p-6 border border-brand/30">
                  <h3 className="font-playfair font-bold text-xl text-neutral-ink mb-4">
                    Récapitulatif
                  </h3>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-nunito">Service :</span>
                      <span className="font-semibold">{selectedService.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-nunito">Durée :</span>
                      <span>{selectedService.duration_minutes} minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-nunito">Validité :</span>
                      <span>9 mois</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span>Prix :</span>
                      <span>{selectedService.price ? (selectedService.price / 100).toFixed(0) : '0'}€</span>
                    </div>
                  </div>
                </div>

                {/* Bouton de soumission */}
                <div className="text-center">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full md:w-auto"
                  >
                    {isSubmitting ? 'Création en cours...' : 'Créer le bon cadeau'}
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

export default GiftVouchers;

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Gift, Mail, User, MessageSquare, Calendar } from 'lucide-react';
import Button from '../ui/Button';
import { giftVoucherService } from '../../services/giftVoucherService';
import { CreateGiftVoucherRequest } from '../../types/giftVoucher';

const giftVoucherSchema = z.object({
  amount_cents: z.number().min(2000, "Le montant minimum est de 20€").max(50000, "Le montant maximum est de 500€"),
  purchaser_name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  purchaser_email: z.string().email("Adresse email invalide"),
  recipient_name: z.string().optional(),
  recipient_email: z.string().email("Adresse email invalide").optional().or(z.literal("")),
  personal_message: z.string().max(500, "Le message ne peut pas dépasser 500 caractères").optional(),
  validity_months: z.number().min(6).max(12).default(12),
});

type GiftVoucherForm = z.infer<typeof giftVoucherSchema>;

interface GiftVoucherFormProps {
  onSuccess?: (voucherNumber: string) => void;
  onCancel?: () => void;
}

const PRESET_AMOUNTS = [20, 50, 75, 100, 150, 200];

const GiftVoucherForm: React.FC<GiftVoucherFormProps> = ({ onSuccess, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customAmount, setCustomAmount] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<GiftVoucherForm>({
    resolver: zodResolver(giftVoucherSchema),
    defaultValues: {
      validity_months: 12,
      amount_cents: 5000, // 50€ par défaut
    }
  });

  const selectedAmount = watch('amount_cents');

  const onSubmit = async (data: GiftVoucherForm) => {
    setIsSubmitting(true);
    try {
      const request: CreateGiftVoucherRequest = {
        ...data,
        recipient_email: data.recipient_email || undefined,
      };
      
      const voucher = await giftVoucherService.create(request);
      onSuccess?.(voucher.voucher_number);
    } catch (error) {
      console.error('Erreur lors de la création du bon cadeau:', error);
      alert(error instanceof Error ? error.message : 'Erreur inconnue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand rounded-full mb-4">
            <Gift className="text-neutral-offwhite" size={32} />
          </div>
          <h2 className="font-playfair text-3xl font-bold text-neutral-ink mb-2">
            Créer un Bon Cadeau
          </h2>
          <p className="text-neutral-body">
            Offrez un moment de bien-être à vos proches
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Montant */}
          <div>
            <label className="block font-playfair font-bold text-neutral-ink mb-4">
              Montant du bon cadeau
            </label>
            
            {/* Montants prédéfinis */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {PRESET_AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setValue('amount_cents', amount * 100);
                    setCustomAmount(false);
                  }}
                  className={`p-3 rounded-xl border-2 transition-all font-nunito font-semibold
                    ${selectedAmount === amount * 100
                      ? 'border-brand bg-brand/10 text-brand-dark'
                      : 'border-neutral-line hover:border-brand text-neutral-body'
                    }`}
                >
                  {amount}€
                </button>
              ))}
            </div>

            {/* Montant personnalisé */}
            <div className="flex items-center space-x-2 mb-2">
              <input
                type="checkbox"
                id="custom-amount"
                checked={customAmount}
                onChange={(e) => setCustomAmount(e.target.checked)}
                className="rounded border-neutral-line text-brand focus:ring-brand"
              />
              <label htmlFor="custom-amount" className="font-nunito text-neutral-body">
                Montant personnalisé
              </label>
            </div>

            {customAmount && (
              <div className="relative">
                <input
                  type="number"
                  min="20"
                  max="500"
                  step="5"
                  {...register('amount_cents', { 
                    setValueAs: (value) => parseInt(value) * 100 
                  })}
                  className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none pr-8"
                  placeholder="Montant en euros"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-body">€</span>
              </div>
            )}
            
            {errors.amount_cents && (
              <p className="text-red-500 text-sm mt-1">{errors.amount_cents.message}</p>
            )}
          </div>

          {/* Informations acheteur */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-playfair font-bold text-neutral-ink mb-2">
                <User className="inline mr-2" size={18} />
                Votre nom
              </label>
              <input
                type="text"
                {...register('purchaser_name')}
                className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                placeholder="Votre nom complet"
              />
              {errors.purchaser_name && (
                <p className="text-red-500 text-sm mt-1">{errors.purchaser_name.message}</p>
              )}
            </div>

            <div>
              <label className="block font-playfair font-bold text-neutral-ink mb-2">
                <Mail className="inline mr-2" size={18} />
                Votre email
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
          </div>

          {/* Informations bénéficiaire (optionnel) */}
          <div className="border-t pt-6">
            <h3 className="font-playfair font-bold text-neutral-ink mb-4">
              Bénéficiaire du bon cadeau (optionnel)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-nunito text-neutral-body mb-2">
                  Nom du bénéficiaire
                </label>
                <input
                  type="text"
                  {...register('recipient_name')}
                  className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
                  placeholder="Nom du bénéficiaire"
                />
              </div>

              <div>
                <label className="block font-nunito text-neutral-body mb-2">
                  Email du bénéficiaire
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
            </div>
          </div>

          {/* Message personnel */}
          <div>
            <label className="block font-playfair font-bold text-neutral-ink mb-2">
              <MessageSquare className="inline mr-2" size={18} />
              Message personnel (optionnel)
            </label>
            <textarea
              {...register('personal_message')}
              className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
              rows={3}
              placeholder="Votre message personnel..."
            />
            {errors.personal_message && (
              <p className="text-red-500 text-sm mt-1">{errors.personal_message.message}</p>
            )}
          </div>

          {/* Validité */}
          <div>
            <label className="block font-playfair font-bold text-neutral-ink mb-2">
              <Calendar className="inline mr-2" size={18} />
              Durée de validité
            </label>
            <select
              {...register('validity_months', { valueAsNumber: true })}
              className="w-full p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
            >
              <option value={6}>6 mois</option>
              <option value={12}>12 mois</option>
            </select>
          </div>

          {/* Information importante */}
          <div className="bg-neutral-offwhite rounded-xl p-4">
            <p className="font-nunito text-neutral-body text-sm">
              <strong>Important :</strong> Après création, vous recevrez le bon cadeau par email. 
              Le paiement devra être effectué avant que le bon ne soit utilisable.
            </p>
          </div>

          {/* Boutons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            {onCancel && (
              <Button
                type="button"
                variant="secondary"
                onClick={onCancel}
                className="flex-1"
              >
                Annuler
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? 'Création en cours...' : 'Créer le bon cadeau'}
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default GiftVoucherForm;

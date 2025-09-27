import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Search, Plus, BarChart3 } from 'lucide-react';
import GiftVoucherForm from '../components/gift-voucher/GiftVoucherForm';
import GiftVoucherCard from '../components/gift-voucher/GiftVoucherCard';
import Button from '../components/ui/Button';
import { useGiftVoucherSearch, useGiftVoucherStats } from '../hooks/useGiftVouchers';
import { giftVoucherService } from '../services/giftVoucherService';

type ViewMode = 'home' | 'create' | 'search' | 'stats' | 'purchase-confirmation';

const GiftVoucher: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [searchEmail, setSearchEmail] = useState('');
  const [voucherNumber, setVoucherNumber] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { vouchers, loading: searchLoading, error: searchError, searchByEmail } = useGiftVoucherSearch();
  const { stats, loading: statsLoading, error: statsError } = useGiftVoucherStats();

  const handleCreateSuccess = (createdVoucherNumber: string) => {
    setSuccessMessage(`Bon cadeau créé avec succès ! Numéro : ${createdVoucherNumber}`);
    setViewMode('purchase-confirmation');
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const handleSearch = async () => {
    if (searchEmail.trim()) {
      await searchByEmail(searchEmail.trim());
    }
  };

  const handleValidateVoucher = async (voucherNum: string) => {
    try {
      await giftVoucherService.validate(voucherNum);
      alert('Bon cadeau validé avec succès !');
      // Rafraîchir la recherche si on est dans les résultats
      if (searchEmail) {
        await searchByEmail(searchEmail);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erreur lors de la validation');
    }
  };

  const renderHomeView = () => (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-accent-rose rounded-full mb-6">
          <Gift className="text-brand" size={40} />
        </div>
        <h1 className="font-playfair text-4xl md:text-5xl font-bold text-neutral-ink mb-4">
          Bons Cadeaux
        </h1>
        <p className="font-nunito text-neutral-body max-w-2xl mx-auto text-lg">
          Offrez un moment de bien-être à vos proches avec nos bons cadeaux personnalisables
        </p>
      </div>

      {/* Message de succès */}
      {successMessage && viewMode !== 'purchase-confirmation' && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 rounded-xl p-4 text-center"
        >
          <p className="text-green-800 font-medium">{successMessage}</p>
        </motion.div>
      )}

      {/* Actions principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <motion.button
          onClick={() => setViewMode('create')}
          className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-rose rounded-full mb-4 group-hover:bg-brand transition-colors">
            <Plus className="text-white" size={32} />
          </div>
          <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-2">
            Créer un bon cadeau
          </h3>
          <p className="text-neutral-body text-sm">
            Créez un bon cadeau personnalisé pour offrir un moment de détente
          </p>
        </motion.button>

        <motion.button
          onClick={() => setViewMode('search')}
          className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-sand rounded-full mb-4 group-hover:bg-brand transition-colors">
            <Search className="text-brand group-hover:text-neutral-offwhite" size={32} />
          </div>
          <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-2">
            Rechercher un bon
          </h3>
          <p className="text-neutral-body text-sm">
            Retrouvez vos bons cadeaux existants par email
          </p>
        </motion.button>

        <motion.button
          onClick={() => setViewMode('stats')}
          className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-all group"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-rose rounded-full mb-4 group-hover:bg-brand transition-colors">
            <BarChart3 className="text-brand group-hover:text-neutral-offwhite" size={32} />
          </div>
          <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-2">
            Statistiques
          </h3>
          <p className="text-neutral-body text-sm">
            Consultez les statistiques des bons cadeaux
          </p>
        </motion.button>
      </div>

      {/* Recherche rapide par numéro */}
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-4 text-center">
            Recherche rapide
          </h3>
          <div className="flex space-x-3">
            <input
              type="text"
              value={voucherNumber}
              onChange={(e) => setVoucherNumber(e.target.value)}
              placeholder="Numéro du bon cadeau"
              className="flex-1 p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
            />
            <Button
              variant="primary"
              onClick={() => {
                if (voucherNumber.trim()) {
                  // Rediriger vers la recherche avec le numéro
                  setSearchEmail('');
                  setViewMode('search');
                }
              }}
            >
              <Search size={20} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSearchView = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="font-playfair text-3xl font-bold text-neutral-ink mb-4">
          Rechercher vos bons cadeaux
        </h2>
        <p className="text-neutral-body">
          Entrez votre adresse email pour retrouver tous vos bons cadeaux
        </p>
      </div>

      <div className="max-w-md mx-auto">
        <div className="flex space-x-3">
          <input
            type="email"
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            placeholder="votre@email.com"
            className="flex-1 p-3 border-2 border-neutral-line rounded-xl font-nunito focus:border-brand focus:outline-none"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button
            variant="primary"
            onClick={handleSearch}
            disabled={searchLoading}
          >
            {searchLoading ? 'Recherche...' : 'Rechercher'}
          </Button>
        </div>
      </div>

      {searchError && (
        <div className="text-center text-red-600">
          <p>{searchError}</p>
        </div>
      )}

      {vouchers.length > 0 && (
        <div className="space-y-6">
          <h3 className="font-playfair text-2xl font-bold text-neutral-ink text-center">
            Vos bons cadeaux ({vouchers.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {vouchers.map((voucher) => (
              <GiftVoucherCard
                key={voucher.id}
                voucher={voucher}
                onValidate={handleValidateVoucher}
                showActions={true}
              />
            ))}
          </div>
        </div>
      )}

      {!searchLoading && vouchers.length === 0 && searchEmail && (
        <div className="text-center text-neutral-body">
          <p>Aucun bon cadeau trouvé pour cette adresse email.</p>
        </div>
      )}
    </div>
  );

  const renderStatsView = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="font-playfair text-3xl font-bold text-neutral-ink mb-4">
          Statistiques des bons cadeaux
        </h2>
      </div>

      {statsLoading ? (
        <div className="text-center">
          <p className="text-neutral-body">Chargement des statistiques...</p>
        </div>
      ) : statsError ? (
        <div className="text-center text-red-600">
          <p>{statsError}</p>
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-brand mb-2">
              {stats.total_vouchers}
            </div>
            <div className="text-neutral-body">Total des bons</div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-accent-sage mb-2">
              {(stats.total_value_cents / 100).toFixed(0)}€
            </div>
            <div className="text-neutral-body">Valeur totale</div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-brand mb-2">
              {stats.used_count}
            </div>
            <div className="text-neutral-body">Bons utilisés</div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-accent-rose mb-2">
              {stats.pending_count}
            </div>
            <div className="text-neutral-body">En attente</div>
          </div>
        </div>
      ) : null}
    </div>
  );

  const renderPurchaseConfirmation = () => (
    <div className="space-y-8 max-w-3xl mx-auto text-center">
      <div className="bg-white rounded-3xl shadow-xl p-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-accent-rose rounded-full mb-6">
          <Gift className="text-brand" size={40} />
        </div>
        <h2 className="font-playfair text-4xl font-bold text-neutral-ink mb-4">
          Merci pour votre achat !
        </h2>
        <p className="font-nunito text-neutral-body text-lg mb-4">
          Nous avons bien reçu votre demande de bon cadeau.
        </p>
        <p className="font-nunito text-neutral-body text-lg mb-4">
          Une fois le paiement validé par notre partenaire Stripe, le bon sera généré et envoyé par email à l’adresse indiquée.
        </p>
        <p className="font-nunito text-neutral-body">
          Vous recevrez également un email de confirmation de paiement. N’hésitez pas à nous contacter si vous ne recevez rien dans les prochaines minutes.
        </p>
      </div>

      <div>
        <Button variant="primary" onClick={() => setViewMode('home')}>
          Retour à l’accueil des bons cadeaux
        </Button>
      </div>
    </div>
  );

  return (
    <div className="pt-24 pb-16 bg-neutral-offwhite min-h-screen">
      <div className="container mx-auto px-4">
        {/* Navigation */}
        {viewMode !== 'home' && viewMode !== 'purchase-confirmation' && (
          <div className="mb-8">
            <Button
              variant="secondary"
              onClick={() => setViewMode('home')}
            >
              ← Retour à l'accueil
            </Button>
          </div>
        )}

        {/* Contenu principal */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {viewMode === 'home' && renderHomeView()}
            {viewMode === 'create' && (
              <GiftVoucherForm
                onSuccess={handleCreateSuccess}
                onCancel={() => setViewMode('home')}
              />
            )}
            {viewMode === 'search' && renderSearchView()}
            {viewMode === 'stats' && renderStatsView()}
            {viewMode === 'purchase-confirmation' && renderPurchaseConfirmation()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default GiftVoucher;

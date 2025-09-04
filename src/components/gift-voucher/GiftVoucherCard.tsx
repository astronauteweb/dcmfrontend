import React from 'react';
import { motion } from 'framer-motion';
import { Gift, Calendar, Mail, User, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { GiftVoucher } from '../../types/giftVoucher';
import Button from '../ui/Button';

interface GiftVoucherCardProps {
  voucher: GiftVoucher;
  onValidate?: (voucherNumber: string) => void;
  onUse?: (voucherNumber: string) => void;
  showActions?: boolean;
}

const GiftVoucherCard: React.FC<GiftVoucherCardProps> = ({ 
  voucher, 
  onValidate, 
  onUse, 
  showActions = false 
}) => {
  const getStatusIcon = () => {
    switch (voucher.status) {
      case 'validated':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'used':
        return <CheckCircle className="text-blue-500" size={20} />;
      case 'expired':
        return <XCircle className="text-red-500" size={20} />;
      case 'paid':
        return <CheckCircle className="text-green-500" size={20} />;
      default:
        return <Clock className="text-orange-500" size={20} />;
    }
  };

  const getStatusText = () => {
    switch (voucher.status) {
      case 'pending':
        return 'En attente de paiement';
      case 'paid':
        return 'Payé';
      case 'validated':
        return 'Validé';
      case 'used':
        return 'Utilisé';
      case 'expired':
        return 'Expiré';
      default:
        return voucher.status;
    }
  };

  const getStatusColor = () => {
    switch (voucher.status) {
      case 'validated':
      case 'paid':
        return 'text-green-600 bg-green-50';
      case 'used':
        return 'text-blue-600 bg-blue-50';
      case 'expired':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-orange-600 bg-orange-50';
    }
  };

  const formatAmount = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const isExpiringSoon = () => {
    const expiryDate = new Date(voucher.expires_at);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
    >
      {/* Header avec gradient */}
      <div className="bg-gradient-to-r from-[#F7D9D9] to-[#D4A574] p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 rounded-full p-2">
              <Gift size={24} />
            </div>
            <div>
              <h3 className="font-playfair text-xl font-bold">Bon Cadeau</h3>
              <p className="text-white/80 font-mono text-sm">{voucher.voucher_number}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{formatAmount(voucher.amount_cents)}€</div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="p-6">
        {/* Statut */}
        <div className="flex items-center justify-between mb-4">
          <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
            {getStatusIcon()}
            <span>{getStatusText()}</span>
          </div>
          
          {isExpiringSoon() && voucher.status === 'validated' && (
            <div className="flex items-center space-x-1 text-orange-600">
              <AlertTriangle size={16} />
              <span className="text-sm">Expire bientôt</span>
            </div>
          )}
        </div>

        {/* Informations */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center space-x-2 text-gray-600">
            <User size={16} />
            <span className="text-sm">
              Acheté par <strong>{voucher.purchaser_name}</strong>
            </span>
          </div>
          
          <div className="flex items-center space-x-2 text-gray-600">
            <Mail size={16} />
            <span className="text-sm">{voucher.purchaser_email}</span>
          </div>

          {voucher.recipient_name && (
            <div className="flex items-center space-x-2 text-gray-600">
              <Gift size={16} />
              <span className="text-sm">
                Pour <strong>{voucher.recipient_name}</strong>
                {voucher.recipient_email && ` (${voucher.recipient_email})`}
              </span>
            </div>
          )}

          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar size={16} />
            <span className="text-sm">
              Expire le {formatDate(voucher.expires_at)}
            </span>
          </div>

          {voucher.used_at && (
            <div className="flex items-center space-x-2 text-gray-600">
              <CheckCircle size={16} />
              <span className="text-sm">
                Utilisé le {formatDate(voucher.used_at)}
              </span>
            </div>
          )}
        </div>

        {/* Message personnel */}
        {voucher.personal_message && (
          <div className="bg-[#FFF8F4] rounded-xl p-4 mb-6">
            <h4 className="font-playfair font-semibold text-gray-800 mb-2">Message personnel :</h4>
            <p className="text-gray-600 text-sm italic">"{voucher.personal_message}"</p>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex flex-col sm:flex-row gap-3">
            {voucher.status === 'paid' && onValidate && (
              <Button
                variant="primary"
                onClick={() => onValidate(voucher.voucher_number)}
                className="flex-1"
              >
                Valider le bon
              </Button>
            )}
            
            {voucher.status === 'validated' && onUse && (
              <Button
                variant="secondary"
                onClick={() => onUse(voucher.voucher_number)}
                className="flex-1"
              >
                Utiliser pour réservation
              </Button>
            )}
            
            {voucher.status === 'pending' && (
              <div className="text-center text-gray-500 text-sm py-2">
                En attente de paiement
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default GiftVoucherCard;

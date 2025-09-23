import { forwardRef } from 'react';
import { Heart } from 'lucide-react';
import Button from '../ui/Button';

interface GiftVoucherCardProps {
  voucher: any;
  service?: any;
  onValidate?: (voucherNum: string) => void | Promise<void>;
  showActions?: boolean;
}

const GiftVoucherCard = forwardRef<HTMLDivElement, GiftVoucherCardProps>(({ voucher, service, onValidate, showActions }, ref) => {
  return (
    <div ref={ref} className="bg-white rounded-2xl shadow-lg p-6 relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-accent-rose rounded-full opacity-30"></div>
      <div className="absolute -bottom-16 -left-12 w-40 h-40 bg-accent-sand rounded-full opacity-20"></div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="font-playfair text-2xl font-bold text-neutral-ink">Bon Cadeau Doux ce Moman</h2>
            <p className="font-nunito text-neutral-body">Offert par {voucher.purchaser_firstname} {voucher.purchaser_name}</p>
          </div>
          <Heart className="text-brand" size={32} />
        </div>

        <div className="my-6 border-t border-dashed border-neutral-line"></div>

        <div className="space-y-3 text-left mb-6">
          <div className="flex justify-between">
            <span className="font-nunito text-sm text-neutral-body">Pour le service :</span>
            <span className="font-semibold text-neutral-ink">{service?.name || 'Service non spécifié'}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-nunito text-sm text-neutral-body">Valable jusqu'au :</span>
            <span className="font-semibold text-neutral-ink">{new Date(voucher.expires_at).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>

        <div className="my-6 border-t border-dashed border-neutral-line"></div>

        <div className="text-center">
          <p className="font-nunito text-sm text-neutral-body mb-2">Numéro du bon</p>
          <p className="font-mono text-xl tracking-widest bg-neutral-offwhite px-4 py-2 rounded-lg inline-block">
            {voucher.voucher_number}
          </p>
        </div>

        {showActions && onValidate && (
          <div className="mt-6 text-center">
            <Button
              variant="primary"
              onClick={() => onValidate(voucher.voucher_number)}
            >
              Valider ce bon
            </Button>
          </div>
        )}
      </div>
    </div>
  );
});

export default GiftVoucherCard;

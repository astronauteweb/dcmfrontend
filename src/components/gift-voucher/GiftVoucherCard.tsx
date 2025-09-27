import { forwardRef } from 'react';
import GiftCardTemplate from '../../assets/gift-card-template.png';
import Button from '../ui/Button';
import type { GiftVoucher } from '../../types/giftVoucher';

interface GiftVoucherCardProps {
  voucher: GiftVoucher;
  showActions?: boolean;
  onValidate?: (voucherNum: string) => void | Promise<void>;
}

// The template image is 1024x726 (approx 1.41 aspect). We keep this ratio responsively.
const GiftVoucherCard = forwardRef<HTMLDivElement, GiftVoucherCardProps>(({ voucher, showActions = false, onValidate }, ref) => {
  return (
    <div className="space-y-4">
      <div
        ref={ref}
        className="relative rounded-2xl shadow-lg overflow-hidden mx-auto"
        style={{
          width: '100%',
          maxWidth: 560, // desktop max width
          aspectRatio: '1024 / 726',
        }}
      >
        {/* Background image as <img> so html2canvas loads it reliably */}
        <img
          src={GiftCardTemplate}
          alt="Modèle de carte cadeau"
          crossOrigin="anonymous"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Overlay content positioned to avoid template's built-in title */}
        <div className="absolute inset-0">
          {/* Purchaser Name */}
          <div className="absolute w-full text-center" style={{ top: '42%' }}>
            <p className="text-[10px] md:text-xs uppercase tracking-[0.15em] text-stone-700/90 mb-1">OFFERT PAR</p>
            <p className="font-nunito text-stone-800 text-sm md:text-base">
              {voucher?.purchaser_firstname} {voucher?.purchaser_name}
            </p>
          </div>

          {/* Voucher Code */}
          <div className="absolute w-full flex justify-center" style={{ top: '65%' }}>
            <div className="bg-white/85 backdrop-blur-sm rounded-lg px-4 py-2 border border-stone-300/50 text-center">
              <p className="font-mono tracking-[0.25em] text-stone-800 text-xs md:text-base">
                {voucher?.voucher_number}
              </p>
            </div>
          </div>

          {/* Expiration Date */}
          <div className="absolute w-full text-center" style={{ top: '75%' }}>
            <p className="text-[10px] md:text-xs text-stone-700/80">
              Valable jusqu'au {new Date(voucher?.expires_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </p>
            <p className="text-[9px] md:text-[10px] text-stone-700/60 mt-1">
              Utilisable pour une réservation sur https://douxcemoman.fr/reservation
            </p>
          </div>
        </div>
      </div>

      {showActions && onValidate && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="primary"
            onClick={() => onValidate(voucher?.voucher_number)}
            className="px-5"
          >
            Valider ce bon
          </Button>
        </div>
      )}
    </div>
  );
});

export default GiftVoucherCard;

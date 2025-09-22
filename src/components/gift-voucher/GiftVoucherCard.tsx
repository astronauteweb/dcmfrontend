import { forwardRef } from 'react';
import { Heart } from 'lucide-react';

interface GiftVoucherCardProps {
  voucher: any;
  service: any;
}

const GiftVoucherCard = forwardRef<HTMLDivElement, GiftVoucherCardProps>(({ voucher, service }, ref) => {
  return (
    <div ref={ref} className="bg-white rounded-2xl shadow-lg p-6 relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#F7D9D9] rounded-full opacity-30"></div>
      <div className="absolute -bottom-16 -left-12 w-40 h-40 bg-[#E8C5C5] rounded-full opacity-20"></div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="font-playfair text-2xl font-bold text-gray-800">Bon Cadeau Doux ce Moman</h2>
            <p className="font-nunito text-gray-500">Offert par {voucher.purchaser_firstname} {voucher.purchaser_name}</p>
          </div>
          <Heart className="text-[#F7D9D9]" size={32} />
        </div>

        <div className="my-6 border-t border-dashed border-gray-300"></div>

        <div className="space-y-3 text-left mb-6">
          <div className="flex justify-between">
            <span className="font-nunito text-sm text-gray-500">Pour le service :</span>
            <span className="font-semibold text-gray-800">{service?.name || 'Service non spécifié'}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-nunito text-sm text-gray-500">Valable jusqu'au :</span>
            <span className="font-semibold text-gray-800">{new Date(voucher.expires_at).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>

        <div className="my-6 border-t border-dashed border-gray-300"></div>

        <div className="text-center">
          <p className="font-nunito text-sm text-gray-500 mb-2">Numéro du bon</p>
          <p className="font-mono text-xl tracking-widest bg-gray-100 px-4 py-2 rounded-lg inline-block">
            {voucher.voucher_number}
          </p>
        </div>
      </div>
    </div>
  );
});

export default GiftVoucherCard;

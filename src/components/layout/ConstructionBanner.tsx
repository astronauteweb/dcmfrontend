import React from 'react';
import { AlertTriangle } from 'lucide-react';

const ConstructionBanner: React.FC = () => {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40">
      <div className="mx-4 mb-4 rounded-2xl bg-brand text-neutral-offwhite shadow-lg shadow-brand/30 backdrop-blur-sm">
        <div className="container mx-auto flex flex-col gap-2 px-4 py-3 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <div className="flex items-center justify-center gap-2 text-lg font-playfair md:justify-start">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <span>Site en construction</span>
          </div>
          <p className="font-nunito text-sm md:text-base">
            Les réservations en ligne et les bons cadeaux ouvrent bientôt. Merci de votre patience&nbsp;!
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConstructionBanner;

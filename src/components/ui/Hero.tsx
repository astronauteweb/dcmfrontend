import React from 'react';
import Button from './Button';

const Hero: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-neutral-offwhite min-h-[60vh]">
      {/* Background gentle pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <svg className="text-accent-rose" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,0 C40,40 60,40 100,0 V100 H0 Z" fill="currentColor" />
        </svg>
      </div>
      
      <div className="container mx-auto px-4 py-8 sm:py-12 md:py-16 relative z-10">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 md:pr-8 mb-10 md:mb-0">
            <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl leading-tight text-neutral-ink mb-4">
              <span className="block">Douceur et Bien-être</span>
              <span className="block text-brand">pour la maternité</span>
            </h1>
            <p className="font-nunito text-neutral-body text-lg mb-8 max-w-md">
              Découvrez notre havre de paix dédié aux futures mamans et aux nouveaux-nés. 
              Un accompagnement personnalisé pour vous chouchouter pendant cette période unique.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button variant="primary" size="lg" to="/reservation">
                Réserver
              </Button>
              <Button variant="outline" size="lg" to="/services">
                Nos services
              </Button>
            </div>
          </div>
          
          <div className="md:w-1/2 relative">
            <div className="rounded-lg overflow-hidden shadow-xl transform rotate-2 hover:rotate-0 transition-transform duration-500">
              <img 
                src="/accueil_image.png" 
                alt="Image d'accueil" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
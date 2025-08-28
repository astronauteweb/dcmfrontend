import React from 'react';
import Button from './Button';

const Hero: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-[#FFF8F4] min-h-[85vh]">
      {/* Background gentle pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,0 C40,40 60,40 100,0 V100 H0 Z" fill="#F7D9D9" />
        </svg>
      </div>
      
      <div className="container mx-auto px-4 py-16 sm:py-24 md:py-32 relative z-10">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 md:pr-8 mb-10 md:mb-0">
            <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl leading-tight text-gray-800 mb-4">
              <span className="block">Douceur et Bien-être</span>
              <span className="block text-[#F7D9D9]">pour la maternité</span>
            </h1>
            <p className="font-nunito text-gray-600 text-lg mb-8 max-w-md">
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
                src="https://images.pexels.com/photos/4473870/pexels-photo-4473870.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
                alt="Femme enceinte détendue" 
                className="w-full h-auto"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-[#D7E5D1] rounded-full opacity-40 blur-md"></div>
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-[#F7D9D9] rounded-full opacity-40 blur-md"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
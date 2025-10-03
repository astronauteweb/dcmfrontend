import React from 'react';
import Button from '../ui/Button';
import heroLogo from '../../assets/logo.png';

const Hero: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-neutral-offwhite min-h-[60vh] pb-16">
      {/* Background gentle pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <svg className="text-accent-rose" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,0 C40,40 60,40 100,0 V100 H0 Z" fill="currentColor" />
        </svg>
      </div>
      
      {/* Transition ondulée élégante vers le bas */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        <svg className="w-full h-24 md:h-32" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path 
            d="M0,0 C150,80 350,80 600,40 C850,0 1050,0 1200,40 L1200,120 L0,120 Z" 
            fill="white"
            className="drop-shadow-sm"
          />
        </svg>
      </div>
      
      <div className="container mx-auto px-4 py-8 sm:py-12 md:py-16 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
          <div className="md:w-5/12 md:pr-8 relative z-20">
            <h1 className="font-playfair text-3xl sm:text-4xl md:text-5xl leading-tight text-neutral-ink mb-4">
              <span className="block animate-fade-in-up">
                Douceur et Bien-être
              </span>
              <span className="block text-brand relative inline-block animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <span className="relative">
                  pour la maternité
                  {/* Soulignement animé élégant */}
                  <span className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-accent-rose via-brand to-accent-sand animate-underline-expand"></span>
                </span>
              </span>
            </h1>
            <p className="font-nunito text-neutral-body text-lg mb-8 max-w-md">
              Découvrez notre havre de paix dédié aux futures mamans et aux nouveaux-nés. 
              Un accompagnement personnalisé pour vous chouchouter pendant cette période unique.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
              {/* Bouton Réserver - Effet de vague */}
              <Button 
                variant="primary" 
                size="lg" 
                to="/reservation"
                className="group relative overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-brand-dark to-brand opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                <span className="relative z-10 flex items-center justify-center gap-2 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="font-semibold">Réserver</span>
                </span>
              </Button>
              
              {/* Bouton Services - Effet de brillance */}
              <Button 
                variant="outline" 
                size="lg" 
                to="/services"
                className="group relative overflow-hidden border-2 border-brand hover:border-brand-dark transition-all duration-300"
              >
                <span className="absolute inset-0 bg-brand translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>
                <span className="relative z-10 flex items-center justify-center gap-2 text-brand group-hover:text-white transition-colors duration-300">
                  <svg className="w-5 h-5 group-hover:scale-125 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <span className="font-semibold">Nos services</span>
                </span>
              </Button>
              
              {/* Bouton Bons cadeaux - Effet pulsant */}
              <Button 
                variant="outline" 
                size="lg" 
                to="/bons-cadeaux"
                className="group relative overflow-hidden border-2 border-accent-rose hover:border-accent-sand transition-all duration-300"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-accent-rose to-accent-sand opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative z-10 flex items-center justify-center gap-2 text-brand group-hover:text-neutral-ink transition-colors duration-300">
                  <span className="text-2xl group-hover:animate-bounce">🎁</span>
                  <span className="font-semibold">Bons cadeaux</span>
                </span>
              </Button>
            </div>
          </div>
          
          <div className="w-full md:w-7/12 relative flex items-center justify-center">
            {/* Conteneur global réduit de 10% */}
            <div className="relative w-[80%] sm:w-[70%] md:w-full aspect-square max-w-lg">
              {/* Cercles d'aura animés directement autour du logo */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="absolute w-[110%] h-[110%] rounded-full bg-gradient-to-r from-accent-rose/20 to-accent-sand/20 animate-pulse"></div>
                <div className="absolute w-[90%] h-[90%] rounded-full bg-gradient-to-r from-accent-sand/30 to-accent-rose/30 animate-ping" style={{ animationDuration: '3s' }}></div>
              </div>
              
              {/* Particules flottantes */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-accent-rose/40 rounded-full animate-float" style={{ animationDelay: '0s', animationDuration: '4s' }}></div>
                <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-accent-sand/40 rounded-full animate-float" style={{ animationDelay: '1s', animationDuration: '5s' }}></div>
                <div className="absolute bottom-1/4 left-1/3 w-2 h-2 bg-accent-sage/40 rounded-full animate-float" style={{ animationDelay: '2s', animationDuration: '6s' }}></div>
                <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-accent-rose/30 rounded-full animate-float" style={{ animationDelay: '1.5s', animationDuration: '4.5s' }}></div>
              </div>
              
              {/* Logo avec tous les effets directement appliqués */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full">
                {/* Halo doux derrière le logo */}
                <div className="absolute inset-0 rounded-full bg-gradient-radial from-accent-rose/15 via-accent-sand/10 to-transparent animate-pulse blur-xl" style={{ animationDuration: '4s' }}></div>
                
                {/* Effet de brillance tournant */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent animate-shine rounded-full"></div>
                
                {/* Logo avec battement de coeur et ombre douce */}
                <img 
                  src={heroLogo} 
                  alt="Logo Doux ce Moman" 
                  className="relative z-10 w-full h-full object-contain animate-heartbeat drop-shadow-2xl"
                  style={{ filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.1))' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
import React from 'react';
import Hero from '../components/ui/Hero';
import ServiceCard from '../components/ui/ServiceCard';
import Button from '../components/ui/Button';
import { services } from '../data/services';

const Home: React.FC = () => {
  return (
    <div>
      {/* Hero Section */}
      <Hero />
      
      {/* Services Section */}
      <section className="py-16 bg-white" id="services">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Nos Services
            </h2>
            <p className="font-nunito text-gray-600 max-w-2xl mx-auto">
              Découvrez notre gamme de services spécialement conçus pour accompagner les futures mamans 
              et les nouveaux-nés dans cette période unique de la vie.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Button variant="secondary" size="lg" to="/services">
              Voir tous nos services
            </Button>
          </div>
        </div>
      </section>
      
      {/* Testimonial Section */}
      <section className="py-16 bg-[#F0E5D8]/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Ce que disent nos clients
            </h2>
            <p className="font-nunito text-gray-600 max-w-2xl mx-auto">
              Les témoignages de mamans qui ont vécu l'expérience Perle Périnatal.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-md p-8 md:p-12">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-[#F7D9D9]">
                  <img 
                    src="https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
                    alt="Sophie Martin" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#F7D9D9] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">"</span>
                </div>
              </div>
              
              <blockquote className="italic text-gray-600 font-nunito mb-6">
                Les massages prénatals de Perle Périnatal ont été ma bouée de sauvetage pendant ma grossesse. 
                J'ai ressenti un soulagement immédiat de mes douleurs lombaires et j'ai pu enfin retrouver un sommeil réparateur. 
                Une équipe à l'écoute et des soins de qualité dans un cadre apaisant.
              </blockquote>
              
              <cite className="font-playfair font-bold text-gray-800 not-italic">
                Sophie Martin
              </cite>
              <p className="text-sm text-gray-500">Maman d'Emma, 3 mois</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16 bg-[#D7E5D1]/20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-2/5">
                <img 
                  src="https://images.pexels.com/photos/5759933/pexels-photo-5759933.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
                  alt="Réservez votre séance" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="md:w-3/5 p-8 md:p-12 flex flex-col justify-center">
                <h2 className="font-playfair text-2xl md:text-3xl font-bold text-gray-800 mb-4">
                  Offrez-vous un moment de bien-être
                </h2>
                <p className="font-nunito text-gray-600 mb-8">
                  Réservez dès maintenant votre séance et laissez-vous porter par nos soins experts. 
                  Votre bien-être et celui de votre bébé sont notre priorité.
                </p>
                <div>
                  <Button variant="primary" size="lg" to="/reservation">
                    Prendre rendez-vous
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
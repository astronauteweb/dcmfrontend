import React from 'react';
import { Clock, Euro, MapPin } from 'lucide-react';
import Button from '../components/ui/Button';
import { services } from '../data/services';

const Services: React.FC = () => {
  return (
    <div className="pt-24 pb-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Nos Services
          </h1>
          <p className="font-nunito text-gray-600 max-w-2xl mx-auto text-lg">
            Découvrez notre gamme complète de services dédiés au bien-être des futures mamans et de leurs bébés.
          </p>
        </div>

        {/* Services Details */}
        {services.map((service) => (
          <div key={service.id} id={service.id} className="mb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="relative">
                <div className="rounded-2xl overflow-hidden shadow-lg">
                  <img 
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-[400px] object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-[#F7D9D9] rounded-full opacity-40 blur-md"></div>
              </div>
              
              <div>
                <h2 className="font-playfair text-2xl md:text-3xl font-bold text-gray-800 mb-6">
                  {service.title}
                </h2>
                <p className="font-nunito text-gray-600 mb-6">
                  {service.description}
                </p>
                
                <div className="space-y-4 mb-8">
                  {service.benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start">
                      <span className="text-[#F7D9D9] mr-2 text-xl">•</span>
                      <span className="font-nunito text-gray-600">{benefit}</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div className="flex items-center space-x-2">
                    <Clock className="text-[#F7D9D9]" size={20} />
                    <span className="font-nunito text-gray-600">60 min</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Euro className="text-[#F7D9D9]" size={20} />
                    <span className="font-nunito text-gray-600">À partir de 65€</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="text-[#F7D9D9]" size={20} />
                    <span className="font-nunito text-gray-600">Geneuille</span>
                  </div>
                </div>

                <Button variant="primary" size="lg" to="/reservation">
                  Réserver une séance
                </Button>
              </div>
            </div>
          </div>
        ))}

        {/* FAQ Section */}
        <div className="bg-[#FFF8F4] rounded-2xl p-8 md:p-12 mt-16">
          <h2 className="font-playfair text-2xl md:text-3xl font-bold text-gray-800 mb-8 text-center">
            Questions Fréquentes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                question: "À partir de quel mois de grossesse puis-je commencer les massages ?",
                answer: "Les massages prénatals peuvent commencer à partir du 4ème mois de grossesse, après accord de votre sage-femme ou médecin."
              },
              {
                question: "Quel est l'âge idéal pour le spa bébé ?",
                answer: "Le spa bébé est adapté dès la naissance jusqu'à 9 mois, avec des protocoles spécifiques selon l'âge de votre bébé."
              },
              {
                question: "Les séances sont-elles remboursées ?",
                answer: "Certaines mutuelles peuvent prendre en charge une partie des soins. N'hésitez pas à vous renseigner auprès de votre assurance."
              },
              {
                question: "Comment se déroule la première consultation ?",
                answer: "La première consultation comprend un entretien approfondi pour comprendre vos besoins et adapter nos soins en conséquence."
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-soft">
                <h3 className="font-playfair font-bold text-gray-800 mb-3">
                  {faq.question}
                </h3>
                <p className="font-nunito text-gray-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;
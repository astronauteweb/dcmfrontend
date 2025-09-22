import React, { useState, useEffect } from 'react';
import { Clock, Euro } from 'lucide-react';
import Button from '../components/ui/Button';
import { getServiceCategories, getServicesByCategorySlug } from '../services/api';
import type { ServiceCategory, BackendService } from '../types/api';

const Services: React.FC = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [servicesByCategory, setServicesByCategory] = useState<Record<string, BackendService[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadServicesData = async () => {
      try {
        setLoading(true);
        
        // Récupérer les catégories
        const categoriesData = await getServiceCategories();
        setCategories(categoriesData);
        
        // Récupérer les services pour chaque catégorie
        const servicesData: Record<string, BackendService[]> = {};
        for (const category of categoriesData) {
          const services = await getServicesByCategorySlug(category.slug);
          servicesData[category.slug] = services;
        }
        setServicesByCategory(servicesData);
        
      } catch (err) {
        console.error('Error loading services:', err);
        setError('Erreur lors du chargement des services');
      } finally {
        setLoading(false);
      }
    };

    loadServicesData();
  }, []);

  // Mapping des catégories vers les titres d'affichage
  const categoryTitles: Record<string, string> = {
    'pour-moman': 'Pour Moman',
    'pour-bebe': 'Pour Bébé',
    'pour-bambin': 'Pour Bambin'
  };

  if (loading) {
    return (
      <div className="pt-24 pb-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F7D9D9] mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des services...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-24 pb-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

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

        {/* Services par catégorie */}
        {categories.map((category) => {
          const categoryServices = servicesByCategory[category.slug] || [];
          const displayTitle = categoryTitles[category.slug] || category.name;
          
          if (categoryServices.length === 0) return null;
          
          return (
            <div key={category.id} className="mb-20">
              {/* Titre de la catégorie */}
              <div className="text-center mb-12">
                <h2 className="font-playfair text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                  {displayTitle}
                </h2>
                <p className="font-nunito text-gray-600 max-w-xl mx-auto">
                  {category.description}
                </p>
              </div>
              
              {/* Services de la catégorie */}
              <div className="flex flex-wrap justify-center gap-8">
                {categoryServices.map((service) => (
                  <div key={service.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 w-full max-w-sm">
                    <div className="relative h-48 bg-gradient-to-br from-[#F7D9D9] to-[#E8C5C5]">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-white text-6xl opacity-20">
                          {displayTitle === 'Pour Moman' && '🤱'}
                          {displayTitle === 'Pour Bébé' && '👶'}
                          {displayTitle === 'Pour Bambin' && '🧒'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="font-playfair text-xl font-bold text-gray-800 mb-3">
                        {service.name}
                      </h3>
                      
                      {/* Description détaillée */}
                      <p className="font-nunito text-gray-600 mb-4 text-sm leading-relaxed">
                        {service.detailed_description || service.description}
                      </p>
                      
                      {/* Public cible */}
                      {service.target_audience && (
                        <div className="mb-4">
                          <span className="inline-block bg-[#F7D9D9] text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                            {service.target_audience}
                          </span>
                        </div>
                      )}
                      
                      {/* Bienfaits */}
                      {service.benefits && (
                        <div className="mb-4">
                          <h4 className="font-nunito font-semibold text-gray-700 text-sm mb-2">Bienfaits :</h4>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {service.benefits.split(', ').map((benefit, index) => (
                              <li key={index} className="flex items-start">
                                <span className="text-[#F7D9D9] mr-2">•</span>
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <Clock className="text-[#F7D9D9]" size={16} />
                          <span className="font-nunito text-gray-600 text-sm">
                            {service.duration_minutes} min
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Euro className="text-[#F7D9D9]" size={16} />
                          <span className="font-nunito text-gray-600 text-sm">
                            {service.price ? `${(service.price / 100).toFixed(0)}€` : 'Sur devis'}
                          </span>
                        </div>
                      </div>
                      
                      <Button 
                        variant="primary" 
                        size="sm" 
                        to={`/reservation?service=${service.id}&category=${category.slug}`}
                        className="w-full"
                      >
                        Réserver
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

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
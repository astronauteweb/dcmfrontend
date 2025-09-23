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
      <div className="pt-24 pb-16 bg-neutral-offwhite">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto"></div>
            <p className="mt-4 text-neutral-body">Chargement des services...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-24 pb-16 bg-neutral-offwhite">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 bg-neutral-offwhite">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-neutral-ink mb-6">
            Nos Services
          </h1>
          <p className="font-nunito text-neutral-body max-w-2xl mx-auto text-lg">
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
                <h2 className="font-playfair text-3xl md:text-4xl font-bold text-neutral-ink mb-4">
                  {displayTitle}
                </h2>
                <p className="font-nunito text-neutral-body max-w-xl mx-auto">
                  {category.description}
                </p>
              </div>
              
              {/* Services de la catégorie */}
              <div className="flex flex-wrap justify-center gap-8">
                {categoryServices.map((service) => (
                  <div key={service.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 w-full max-w-sm">
                    <div className="relative h-48 bg-gradient-to-br from-accent-rose to-accent-sand">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-white text-6xl opacity-20">
                          {displayTitle === 'Pour Moman' && '🤱'}
                          {displayTitle === 'Pour Bébé' && '👶'}
                          {displayTitle === 'Pour Bambin' && '🧒'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-3">
                        {service.name}
                      </h3>
                      
                      {/* Description détaillée */}
                      <p className="font-nunito text-neutral-body mb-4 text-sm leading-relaxed">
                        {service.detailed_description || service.description}
                      </p>
                      
                      {/* Public cible */}
                      {service.target_audience && (
                        <div className="mb-4">
                          <span className="inline-block bg-accent-rose text-neutral-ink px-3 py-1 rounded-full text-xs font-medium">
                            {service.target_audience}
                          </span>
                        </div>
                      )}
                      
                      {/* Bienfaits */}
                      {service.benefits && (
                        <div className="mb-4">
                          <h4 className="font-nunito font-semibold text-neutral-ink text-sm mb-2">Bienfaits :</h4>
                          <ul className="text-xs text-neutral-body space-y-1">
                            {service.benefits.split(', ').map((benefit, index) => (
                              <li key={index} className="flex items-start">
                                <span className="text-brand mr-2">•</span>
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <Clock className="text-brand" size={16} />
                          <span className="font-nunito text-neutral-body text-sm">
                            {service.duration_minutes} min
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Euro className="text-brand" size={16} />
                          <span className="font-nunito text-neutral-body text-sm">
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

        {/* Call to action FAQ */}
        <div className="bg-neutral-offwhite rounded-2xl p-8 md:p-12 mt-20 text-center">
          <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-4">
            Vous avez des questions ?
          </h2>
          <p className="font-nunito text-neutral-body max-w-xl mx-auto mb-8">
            Consultez notre page FAQ pour trouver des réponses détaillées sur nos services, les contre-indications et les informations pratiques.
          </p>
          <Button to="/faq" variant="primary" size="lg">
            Consulter la FAQ
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Services;
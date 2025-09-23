import React, { useState, useEffect } from 'react';
import Hero from '../components/ui/Hero';
import Button from '../components/ui/Button';
import { getServiceCategories } from '../services/api';
import type { ServiceCategory } from '../types/api';

const Home: React.FC = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getServiceCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Mapping des emojis par slug de catégorie
  const categoryEmojis: Record<string, string> = {
    'pour-bebe': '👶',
    'pour-moman': '🤱',
    'pour-bambin': '🧒'
  };

  return (
    <div className="bg-neutral-offwhite">
      {/* Hero Section */}
      <Hero />
      
      {/* Pourquoi nous choisir */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-neutral-ink mb-4">
              Pourquoi choisir Doux ce Moman ?
            </h2>
            <p className="font-nunito text-neutral-body max-w-2xl mx-auto">
              Une approche unique et bienveillante pour accompagner les futures mamans et leurs bébés
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👩‍⚕️</span>
              </div>
              <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-3">Expertise Professionnelle</h3>
              <p className="font-nunito text-neutral-body text-sm">
                Équipe formée aux techniques spécialisées pour futures mamans et nouveau-nés
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🏠</span>
              </div>
              <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-3">Cadre Apaisant</h3>
              <p className="font-nunito text-neutral-body text-sm">
                Environnement chaleureux et sécurisé, pensé pour votre bien-être
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💝</span>
              </div>
              <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-3">Approche Personnalisée</h3>
              <p className="font-nunito text-neutral-body text-sm">
                Chaque soin est adapté à vos besoins spécifiques et à votre situation
              </p>
            </div>
          </div>
          
          <div className="text-center">
            <Button variant="primary" size="lg" to="/services">
              Découvrir nos services
            </Button>
          </div>
        </div>
      </section>

      {/* Nos catégories */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-neutral-ink mb-4">
              Nos Spécialités
            </h2>
            <p className="font-nunito text-neutral-body max-w-2xl mx-auto">
              Des services adaptés à chaque étape de votre parcours
            </p>
          </div>
          
          {loading ? (
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
              <p className="font-nunito text-neutral-body mt-2">Chargement des spécialités...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {categories.map((category) => (
                <div key={category.id} className="bg-white rounded-2xl p-8 text-center shadow-soft hover:shadow-lg transition-shadow">
                  <div className="text-6xl mb-4">
                    {categoryEmojis[category.slug] || '✨'}
                  </div>
                  <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-3">
                    {category.name}
                  </h3>
                  <p className="font-nunito text-neutral-body text-sm mb-4">
                    {category.description}
                  </p>
                  <Button variant="secondary" size="sm" to={`/services#${category.slug}`}>
                    Voir les services
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16 bg-accent-sage/10">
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
                <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-4">
                  Offrez-vous un moment de bien-être
                </h2>
                <p className="font-nunito text-neutral-body mb-8">
                  Réservez dès maintenant votre séance et laissez-vous porter par nos soins experts. 
                  Votre bien-être et celui de votre bébé sont notre priorité.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="primary" size="lg" to="/reservation">
                    Prendre rendez-vous
                  </Button>
                  <Button variant="secondary" size="lg" to="/bons-cadeaux">
                    Offrir un bon cadeau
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
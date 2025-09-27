import React from 'react';
import { Heart } from 'lucide-react';
import teamPhoto from '../assets/team/MarieMorgane2.jpg';
import centreGeneuille from '../assets/centre_geneuille.jpeg';

const About: React.FC = () => {
  return (
    <div className="pt-24 pb-16 bg-neutral-offwhite">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-neutral-ink mb-6">
            Notre Histoire
          </h1>
          <p className="font-nunito text-neutral-body max-w-2xl mx-auto text-lg">
            Une rencontre professionnelle qui s'est transformée en une belle aventure entrepreneuriale dédiée au bien-être des futures mamans et de leurs bébés.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-lg">
              <img 
                src={teamPhoto}
                alt="Marie et Morgane - Notre équipe"
                className="w-full h-[400px] object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-accent-rose rounded-full opacity-40 blur-md"></div>
          </div>
          
          <div>
            <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-6">
              Du laboratoire à l'entrepreneuriat
            </h2>
            <p className="font-nunito text-neutral-body mb-6">
              Notre histoire commence dans un laboratoire médical, où nous nous sommes rencontrées en tant qu'infirmières. Partageant la même passion pour les soins et le bien-être, nous avons rapidement développé une vision commune : créer un espace dédié à l'accompagnement des futures et nouvelles mamans.
            </p>
            <p className="font-nunito text-neutral-body">
              Notre expérience en laboratoire nous a donné une compréhension approfondie et technique des soins, nous permettant d'offrir un accompagnement professionnel et bienveillant aux femmes enceintes et aux nouveaux-nés.
            </p>
          </div>
        </div>

        {/* Notre Centre */}
        <div className="bg-neutral-offwhite rounded-2xl p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-6">
                Notre Centre à Geneuille
              </h2>
              <p className="font-nunito text-neutral-body mb-6">
                Situé dans le charmant village de Geneuille, dans le Doubs, notre centre est un véritable havre de paix. Nous avons créé un environnement chaleureux et apaisant, où chaque détail a été pensé pour le confort et le bien-être de nos clients.
              </p>
              <div className="flex items-center space-x-4 text-neutral-body">
                <Heart className="text-brand" size={24} />
                <span className="font-nunito">Geneuille, Doubs (25)</span>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img 
                  src={centreGeneuille}
                  alt="Notre centre à Geneuille"
                  className="w-full h-[300px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Nos Valeurs */}
        <div className="text-center mb-12">
          <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-12">
            Nos Valeurs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Expertise",
                description: "Notre formation d'infirmières et notre expérience en laboratoire nous permettent d'offrir des soins professionnels et sécurisés."
              },
              {
                title: "Bienveillance",
                description: "Nous créons un environnement chaleureux et accueillant où chaque maman se sent écoutée et comprise."
              },
              {
                title: "Innovation",
                description: "Nous restons à la pointe des techniques de bien-être pour offrir les meilleurs soins à nos clients."
              }
            ].map((value, index) => (
              <div key={index} className="bg-white p-6 rounded-2xl shadow-soft">
                <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-4">
                  {value.title}
                </h3>
                <p className="font-nunito text-neutral-body">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default About;
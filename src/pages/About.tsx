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
              Notre rencontre
            </h2>
            <p className="font-nunito text-neutral-body mb-6">
            Il y a deux ans, nos chemins se sont croisés dans le cadre de notre profession d'infirmières. Au-delà de notre travail, nous partagions une intuition forte : le désir de créer ensemble un projet qui nous ressemble vraiment.
c'est au fil de nos discussions, notamment autour de notre propre maternité, que nous avons réalisé à quel point la découverte de ce nouveau rôle - avec ses joies, mais aussi ses défis - nécessitait un soutien bienveillant. C'est là qu'a germé l'idée de Doux ce Moman.

            </p>
            <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-6">
                Le Rêve devient Réalité.
            </h2>
            <p className="font-nunito text-neutral-body">
            ​Après des mois de réflexion intense, de formations ciblées et la recherche d'un local qui respire la sérénité, notre projet a pris forme.
            ​Notre ambition, elle, est simple : offrir un cadre apaisant, un véritable havre de paix où vous pouvez vous ressourcer, échanger et prendre soin de vous, car ces moments de vie méritent toute la douceur du monde.
            ​Doux ce Moman est né de notre volonté de vous accompagner avec cœur et professionnalisme.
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
                title: "Professionnalisme",
                description: "Nous sommes formées à toutes nos pratiques et veillons sans cesse à enrichir nos connaissances. C'est notre garantie pour un accompagnement fiable et de qualité"
              },
              {
                title: "Bienveillance",
                description: "Nous vous accueillons dans un environnement chaleureux et sans jugement. Notre bienveillance assure que vous vous sentez écoutée, comprise et profondément soutenue à chaque étape."
              },
              {
                title: "Écoute",
                description: "Nous vous accordons une écoute profonde et non-jugeante. Chaque accompagnement est entièrement personnalisé et respecte votre parcours et vos convictions profondes"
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
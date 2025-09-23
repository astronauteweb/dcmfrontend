import React from 'react';
import { Heart, Mail, Phone, MapPin, Clock } from 'lucide-react';
import Button from '../components/ui/Button';

const Contact: React.FC = () => {
  return (
    <div className="pt-24 pb-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-neutral-ink mb-6">
            Contactez-nous
          </h1>
          <p className="font-nunito text-neutral-body max-w-2xl mx-auto text-lg">
            Notre équipe est à votre écoute pour répondre à toutes vos questions et vous accompagner dans votre parcours de bien-être.
          </p>
        </div>

        {/* Notre équipe */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Laura */}
          <div className="bg-neutral-offwhite rounded-2xl p-6 md:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-32 h-32 rounded-full overflow-hidden mb-4 border-4 border-accent-rose">
                <img 
                  src="https://images.pexels.com/photos/5722158/pexels-photo-5722158.jpeg"
                  alt="Laura Lambert"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-2">
                Laura Lambert
              </h3>
              <p className="font-nunito text-neutral-body mb-4">
                Infirmière DE & Praticienne en massage prénatal
              </p>
              <div className="flex justify-center space-x-2">
                <Heart className="text-brand" size={20} />
                <span className="font-nunito text-neutral-body">Spécialiste du massage prénatal</span>
              </div>
            </div>
          </div>

          {/* Sophie */}
          <div className="bg-neutral-offwhite rounded-2xl p-6 md:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-32 h-32 rounded-full overflow-hidden mb-4 border-4 border-accent-rose">
                <img 
                  src="https://images.pexels.com/photos/5723926/pexels-photo-5723926.jpeg"
                  alt="Sophie Martin"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-playfair text-xl font-bold text-neutral-ink mb-2">
                Sophie Martin
              </h3>
              <p className="font-nunito text-neutral-body mb-4">
                Infirmière DE & Experte en spa bébé
              </p>
              <div className="flex justify-center space-x-2">
                <Heart className="text-brand" size={20} />
                <span className="font-nunito text-neutral-body">Spécialiste du spa bébé</span>
              </div>
            </div>
          </div>
        </div>

        {/* Informations de contact */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start mb-16">
          <div>
            <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-8">
              Nos Coordonnées
            </h2>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <MapPin className="text-brand flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-playfair font-bold text-neutral-ink mb-1">Adresse</h3>
                  <p className="font-nunito text-neutral-body">
                    32 Rue Lyautey<br />
                    25870 Geneuille<br />
                    France
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Phone className="text-brand flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-playfair font-bold text-neutral-ink mb-1">Téléphone</h3>
                  <p className="font-nunito text-neutral-body">03 81 12 34 56</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Mail className="text-brand flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-playfair font-bold text-neutral-ink mb-1">Email</h3>
                  <p className="font-nunito text-neutral-body">contact@douxcemoman.fr</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Clock className="text-brand flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-playfair font-bold text-neutral-ink mb-1">Horaires d'ouverture</h3>
                  <div className="font-nunito text-neutral-body">
                    <p>Lundi - Vendredi : 9h00 - 17h00</p>
                    <p>Samedi : Sur rendez-vous</p>
                    <p>Dimanche : Fermé</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Button variant="primary" size="lg" to="/reservation">
                Prendre rendez-vous
              </Button>
            </div>
          </div>

          {/* Carte */}
          <div>
            <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-8">
              Notre Localisation
            </h2>
            <div className="relative h-[400px] rounded-2xl overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2765.8!2d6.0758!3d47.3086!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x479234c1467f78e2d%3A0x409ce34b30ed750!2s32%20Rue%20Lyautey%2C%2025870%20Geneuille!5e0!3m2!1sfr!2sfr!4v1726148130000!5m2!1sfr!2sfr"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>

        {/* FAQ rapide */}
        <div className="bg-neutral-offwhite rounded-2xl p-8 md:p-12">
          <h2 className="font-playfair text-2xl md:text-3xl font-bold text-neutral-ink mb-8 text-center">
            Questions Fréquentes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                question: "Comment prendre rendez-vous ?",
                answer: "Vous pouvez prendre rendez-vous en ligne via notre formulaire de réservation, par téléphone ou par email."
              },
              {
                question: "Acceptez-vous les urgences ?",
                answer: "Nous faisons notre possible pour accommoder les demandes urgentes, contactez-nous par téléphone pour plus d'informations."
              },
              {
                question: "Quels moyens de paiement acceptez-vous ?",
                answer: "Nous acceptons les paiements par carte bancaire, espèces et chèques."
              },
              {
                question: "Puis-je annuler ou reporter mon rendez-vous ?",
                answer: "Oui, vous pouvez modifier votre rendez-vous jusqu'à 24h avant la séance prévue."
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white p-6 rounded-2xl shadow-soft">
                <h3 className="font-playfair font-bold text-neutral-ink mb-3">
                  {faq.question}
                </h3>
                <p className="font-nunito text-neutral-body">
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

export default Contact;
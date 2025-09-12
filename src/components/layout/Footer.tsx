import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Instagram, Facebook } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#FFF8F4] pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <Link to="/" className="flex items-center text-gray-800 font-playfair text-xl font-bold mb-4">
              <Heart className="text-[#F7D9D9] mr-2" size={24} />
              <span>Doux ce Moman</span>
            </Link>
            <p className="text-gray-600 font-nunito mb-6">
              Votre havre de paix dédié au bien-être des futures mamans et des nouveaux-nés.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.instagram.com/douxcemoman/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#F7D9D9] flex items-center justify-center text-gray-800 hover:bg-[#f0c4c4] transition-colors duration-300"
              >
                <Instagram size={18} />
              </a>
              <a 
                href="https://www.facebook.com/profile.php?id=61578749108434" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#F7D9D9] flex items-center justify-center text-gray-800 hover:bg-[#f0c4c4] transition-colors duration-300"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="font-playfair text-lg font-bold text-gray-800 mb-4">Liens Rapides</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/services" className="text-gray-600 hover:text-[#F7D9D9] transition-colors duration-300 font-nunito">
                  Nos Services
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="text-gray-600 hover:text-[#F7D9D9] transition-colors duration-300 font-nunito">
                  À Propos
                </Link>
              </li>
              <li>
                <Link to="/reservation" className="text-gray-600 hover:text-[#F7D9D9] transition-colors duration-300 font-nunito">
                  Réservation
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-[#F7D9D9] transition-colors duration-300 font-nunito">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/mentions-legales" className="text-gray-600 hover:text-[#F7D9D9] transition-colors duration-300 font-nunito">
                  Mentions Légales
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h3 className="font-playfair text-lg font-bold text-gray-800 mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="text-[#F7D9D9] mr-2 mt-1 flex-shrink-0" size={18} />
                <span className="text-gray-600 font-nunito">32 Rue Lyautey, 25870 Geneuille</span>
              </li>
              <li className="flex items-center">
                <Phone className="text-[#F7D9D9] mr-2 flex-shrink-0" size={18} />
                <span className="text-gray-600 font-nunito">01 23 45 67 89</span>
              </li>
              <li className="flex items-center">
                <Mail className="text-[#F7D9D9] mr-2 flex-shrink-0" size={18} />
                <span className="text-gray-600 font-nunito">contact@douxcemoman.fr</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-200 mt-12 pt-8">
          <p className="text-center text-gray-500 font-nunito text-sm">
            © {new Date().getFullYear()} Doux ce Moman. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
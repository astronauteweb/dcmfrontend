import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu as MenuIcon, X } from 'lucide-react';
import { navItems } from '../../data/navigation';
import Button from '../ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import MobileMenu from './MobileMenu';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();


  // Gérer le changement de style et la fermeture du menu au scroll
  useEffect(() => {
    const handleScroll = () => {
      // Ferme le menu si l'utilisateur commence à scroller
      if (isOpen) {
        setIsOpen(false);
      }
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOpen]); // Ajout de 'isOpen' aux dépendances

  return (
    <>
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled || isOpen ? 'bg-neutral-offwhite/95 shadow-md py-2' : 'bg-transparent py-4'
        }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center text-neutral-ink font-playfair text-xl font-bold z-50"
              onClick={() => isOpen && setIsOpen(false)}
            >
              <Heart className="text-accent-sage mr-2" size={24} />
              <span>Doux ce Moman</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`font-nunito transition-colors duration-300 ${
                    location.pathname === item.path
                      ? 'text-brand font-semibold'
                      : 'text-neutral-body hover:text-brand'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Button variant="primary" size="sm" to="/reservation">
                Prendre RDV
              </Button>
            </div>

            {/* Mobile menu button */}
            <motion.button
              className="md:hidden text-neutral-ink focus:outline-none z-50"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Ouvrir le menu"
              animate={isOpen ? 'open' : 'closed'}
            >
              <motion.div
                variants={{
                  open: { rotate: 90, transition: { duration: 0.3 } },
                  closed: { rotate: 0, transition: { duration: 0.3 } },
                }}
              >
                {isOpen ? <X size={24} /> : <MenuIcon size={24} />}
              </motion.div>
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu using Framer Motion */}
      <AnimatePresence>
        {isOpen && <MobileMenu closeMenu={() => setIsOpen(false)} location={location} />}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
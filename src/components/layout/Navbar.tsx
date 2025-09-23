import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X } from 'lucide-react';
import { navItems } from '../../data/navigation';
import Button from '../ui/Button';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close mobile menu when changing pages or clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    // Use capture phase to handle clicks on links before they navigate
    document.addEventListener('click', handleClickOutside, true);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('click', handleClickOutside, true);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <>
      {/* Overlay for mobile menu */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <nav
        ref={menuRef}
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled ? 'bg-neutral-offwhite/95 shadow-md py-2' : 'bg-transparent py-4'
        }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center text-neutral-ink font-playfair text-xl font-bold"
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
            <button
              className="md:hidden text-neutral-ink focus:outline-none"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden absolute top-full left-0 right-0 bg-neutral-offwhite shadow-md transition-all duration-300 overflow-auto z-50 ${
            isOpen ? 'max-h-[80vh] pb-8' : 'max-h-0 overflow-hidden'
          }`}
        >
          <div className="container mx-auto px-4 py-2">
            <div className="flex flex-col space-y-4 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                    // Prevent the click from bubbling up to the parent
                    e.stopPropagation();
                    setIsOpen(false);
                  }}
                  className={`font-nunito transition-colors duration-300 block py-2 ${
                    location.pathname === item.path
                      ? 'text-brand font-semibold'
                      : 'text-neutral-body'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Button 
                variant="primary" 
                size="sm" 
                to="/reservation" 
                className="mt-2 w-full"
                onClick={() => {
                  setIsOpen(false);
                }}
              >
                Prendre RDV
              </Button>
              {/* Add some extra space at the bottom */}
              <div className="h-8"></div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
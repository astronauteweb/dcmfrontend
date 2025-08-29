import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, test, expect } from 'vitest';
import Footer from '../components/layout/Footer';

describe('Footer Component', () => {
  const renderWithRouter = () => {
    return render(
      <BrowserRouter>
        <Footer />
      </BrowserRouter>
    );
  };

  test('renders logo and brand name', () => {
    renderWithRouter();
    expect(screen.getByText('Doux ce Moman')).toBeInTheDocument();
  });

  test('renders social media links', () => {
    renderWithRouter();
    const socialLinks = screen.getAllByRole('link', { name: '' });
    expect(socialLinks.length).toBeGreaterThanOrEqual(2);
  });

  test('renders quick links section with navigation items', () => {
    renderWithRouter();
    expect(screen.getByText('Liens Rapides')).toBeInTheDocument();
    expect(screen.getByText('Nos Services')).toBeInTheDocument();
    expect(screen.getByText('À Propos')).toBeInTheDocument();
    expect(screen.getByText('Réservation')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByText('Mentions Légales')).toBeInTheDocument();
  });

  test('renders contact information', () => {
    renderWithRouter();
    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByText('123 Avenue de la Maternité, 75001 Paris')).toBeInTheDocument();
    expect(screen.getByText('01 23 45 67 89')).toBeInTheDocument();
    expect(screen.getByText('contact@douxcemoman.fr')).toBeInTheDocument();
  });

  test('renders copyright notice with current year', () => {
    renderWithRouter();
    const currentYear = new Date().getFullYear();
    expect(screen.getByText(`© ${currentYear} Doux ce Moman. Tous droits réservés.`)).toBeInTheDocument();
  });
});
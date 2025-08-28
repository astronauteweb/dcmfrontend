import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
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
    expect(screen.getByText('Perle Périnatal')).toBeInTheDocument();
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
    expect(screen.getByText('Contact')).toBeInTheDocument();
    expect(screen.getByText('Mentions Légales')).toBeInTheDocument();
  });

  test('renders contact information', () => {
    renderWithRouter();
    expect(screen.getByText('Contact')).toBeInTheDocument();
    expect(screen.getByText('123 Avenue de la Maternité, 75001 Paris')).toBeInTheDocument();
    expect(screen.getByText('01 23 45 67 89')).toBeInTheDocument();
    expect(screen.getByText('contact@perleperinatal.fr')).toBeInTheDocument();
  });

  test('renders copyright notice with current year', () => {
    renderWithRouter();
    const currentYear = new Date().getFullYear();
    expect(screen.getByText(`© ${currentYear} Perle Périnatal. Tous droits réservés.`)).toBeInTheDocument();
  });
});
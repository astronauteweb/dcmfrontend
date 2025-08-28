import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Hero from '../components/ui/Hero';

describe('Hero Component', () => {
  const renderWithRouter = () => {
    return render(
      <BrowserRouter>
        <Hero />
      </BrowserRouter>
    );
  };

  test('renders hero title', () => {
    renderWithRouter();
    expect(screen.getByText('Douceur et Bien-être')).toBeInTheDocument();
    expect(screen.getByText('pour la maternité')).toBeInTheDocument();
  });

  test('renders hero description', () => {
    renderWithRouter();
    const description = screen.getByText(/Découvrez notre havre de paix/i);
    expect(description).toBeInTheDocument();
  });

  test('renders CTA buttons', () => {
    renderWithRouter();
    expect(screen.getByText('Réserver')).toBeInTheDocument();
    expect(screen.getByText('Nos services')).toBeInTheDocument();
  });

  test('renders hero image', () => {
    renderWithRouter();
    const image = screen.getByAltText('Femme enceinte détendue');
    expect(image).toBeInTheDocument();
  });

  test('CTA buttons have correct links', () => {
    renderWithRouter();
    const reserveButton = screen.getByText('Réserver');
    const servicesButton = screen.getByText('Nos services');
    
    expect(reserveButton.closest('a')).toHaveAttribute('href', '/reservation');
    expect(servicesButton.closest('a')).toHaveAttribute('href', '/services');
  });
});
/**
 * Test d'intégration simple pour le flux de réservation
 */
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

import Reservation from '../../pages/Reservation';

// Wrapper pour les tests avec Router
const ReservationWrapper = () => (
  <BrowserRouter>
    <Reservation />
  </BrowserRouter>
);

describe('Test simple du flux de réservation', () => {
  it('devrait charger la page de réservation', async () => {
    render(<ReservationWrapper />);

    // Vérifier que la page se charge
    expect(screen.getByText(/Réserver votre moment/i)).toBeInTheDocument();

    // Attendre que les services se chargent
    await waitFor(() => {
      expect(screen.getByText('Massage relaxant')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Vérifier qu'il y a des services disponibles
    expect(screen.getByText('Spa bébé')).toBeInTheDocument();
  });

  it('devrait afficher les catégories de services', async () => {
    render(<ReservationWrapper />);

    // Attendre que les services se chargent
    await waitFor(() => {
      expect(screen.getByText('Massage relaxant')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Vérifier que les services sont organisés par catégorie
    const serviceCards = screen.getAllByRole('button');
    expect(serviceCards.length).toBeGreaterThan(0);
  });
});

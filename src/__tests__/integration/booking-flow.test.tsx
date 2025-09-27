/**
 * Tests d'intégration pour le flux de réservation (version corrigée)
 * Teste l'interaction utilisateur complète avec les APIs mockées
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/mocks/server';

import Reservation from '../../pages/Reservation';

// Wrapper pour les tests avec Router
const ReservationWrapper = () => (
  <BrowserRouter>
    <Reservation />
  </BrowserRouter>
);

describe('Flux de réservation complet (corrigé)', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    // Reset des mocks avant chaque test
    server.resetHandlers();
  });

  it('devrait permettre de faire une réservation complète', async () => {
    render(<ReservationWrapper />);

    // 1. Vérifier que la page se charge
    expect(screen.getByText(/Réserver votre moment/i)).toBeInTheDocument();

    // 2. Attendre que les services se chargent
    await waitFor(() => {
      expect(screen.getByText('Massage relaxant')).toBeInTheDocument();
    });

    // 3. Sélectionner un service
    const serviceCard = screen.getByText('Massage relaxant').closest('div');
    expect(serviceCard).toBeInTheDocument();
    await user.click(serviceCard!);

    // 4. Vérifier que le formulaire de réservation apparaît
    await waitFor(() => {
      expect(screen.getByText(/Choisir un créneau/i)).toBeInTheDocument();
    });

    // 5. Sélectionner une date (demain)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateButton = screen.getByText(tomorrow.getDate().toString());
    await user.click(dateButton);

    // 6. Attendre et sélectionner un créneau horaire
    await waitFor(() => {
      expect(screen.getByText('09:00')).toBeInTheDocument();
    });
    const timeSlot = screen.getByText('09:00');
    await user.click(timeSlot);

    // 7. Remplir les informations client
    await user.type(screen.getByLabelText(/Prénom/i), 'Jean');
    await user.type(screen.getByLabelText(/Nom/i), 'Dupont');
    await user.type(screen.getByLabelText(/Email/i), 'jean.dupont@example.com');
    await user.type(screen.getByLabelText(/Téléphone/i), '0123456789');

    // 8. Soumettre la réservation
    const submitButton = screen.getByText(/Confirmer la réservation/i);
    await user.click(submitButton);

    // 9. Vérifier la confirmation
    await waitFor(() => {
      expect(screen.getByText(/Réservation confirmée/i)).toBeInTheDocument();
    });
  });

  it('devrait gérer les erreurs de réservation', async () => {
    // Mock d'une erreur serveur
    server.use(
      http.post('http://localhost:8000/api/bookings', () => {
        return new HttpResponse(null, { status: 409 });
      })
    );

    render(<ReservationWrapper />);

    // Suivre le même flux jusqu'à la soumission
    await waitFor(() => {
      expect(screen.getByText('Massage relaxant')).toBeInTheDocument();
    });

    const serviceCard = screen.getByText('Massage relaxant').closest('div');
    await user.click(serviceCard!);

    await waitFor(() => {
      expect(screen.getByText(/Choisir un créneau/i)).toBeInTheDocument();
    });

    // Sélectionner date et heure
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateButton = screen.getByText(tomorrow.getDate().toString());
    await user.click(dateButton);

    await waitFor(() => {
      expect(screen.getByText('09:00')).toBeInTheDocument();
    });
    const timeSlot = screen.getByText('09:00');
    await user.click(timeSlot);

    // Remplir le formulaire
    await user.type(screen.getByLabelText(/Prénom/i), 'Jean');
    await user.type(screen.getByLabelText(/Nom/i), 'Dupont');
    await user.type(screen.getByLabelText(/Email/i), 'jean.dupont@example.com');
    await user.type(screen.getByLabelText(/Téléphone/i), '0123456789');

    // Soumettre et vérifier l'erreur
    const submitButton = screen.getByText(/Confirmer la réservation/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Erreur lors de la réservation/i)).toBeInTheDocument();
    });
  });

  it('devrait valider les champs obligatoires', async () => {
    render(<ReservationWrapper />);

    await waitFor(() => {
      expect(screen.getByText('Massage relaxant')).toBeInTheDocument();
    });

    // Sélectionner le service
    const serviceCard = screen.getByText('Massage relaxant').closest('div');
    await user.click(serviceCard!);

    await waitFor(() => {
      expect(screen.getByText(/Choisir un créneau/i)).toBeInTheDocument();
    });

    // Essayer de soumettre sans remplir les champs
    const submitButton = screen.getByText(/Confirmer la réservation/i);
    await user.click(submitButton);

    // Vérifier les messages d'erreur de validation
    await waitFor(() => {
      expect(screen.getByText(/Veuillez choisir une date/i)).toBeInTheDocument();
      expect(screen.getByText(/Le prénom doit contenir/i)).toBeInTheDocument();
      expect(screen.getByText(/Le nom doit contenir/i)).toBeInTheDocument();
    });
  });
});

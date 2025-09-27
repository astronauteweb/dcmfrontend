/**
 * Handlers MSW pour mocker les APIs backend
 */
import { http, HttpResponse } from 'msw';
import { faker } from '@faker-js/faker/locale/fr';

const API_BASE_URL = 'http://localhost:8000/api';

// Types pour les mocks
interface MockService {
  id: number;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  requires_practitioners: number;
  category_id: number;
  room_type_required: string;
}

interface MockBooking {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
}

// Données de test
const mockServices: MockService[] = [
  {
    id: 1,
    name: "Massage relaxant",
    description: "Massage de détente de 60 minutes",
    duration_minutes: 60,
    price: 8500,
    requires_practitioners: 1,
    category_id: 1,
    room_type_required: "MASSAGE_ROOM"
  },
  {
    id: 2,
    name: "Spa bébé",
    description: "Bain relaxant pour bébé",
    duration_minutes: 45,
    price: 6500,
    requires_practitioners: 1,
    category_id: 2,
    room_type_required: "SPA_BATH_ROOM"
  }
];

const mockCategories = [
  { id: 1, name: "Massages", description: "Massages bien-être" },
  { id: 2, name: "Spa", description: "Soins spa et bains" }
];

// Handlers des endpoints
export const handlers = [
  // Services
  http.get(`${API_BASE_URL}/services`, () => {
    return HttpResponse.json({ services: mockServices });
  }),

  http.get(`${API_BASE_URL}/services/:id`, ({ params }) => {
    const id = parseInt(params.id as string);
    const service = mockServices.find(s => s.id === id);
    
    if (!service) {
      return new HttpResponse(null, { status: 404 });
    }
    
    return HttpResponse.json(service);
  }),

  // Catégories
  http.get(`${API_BASE_URL}/categories`, () => {
    return HttpResponse.json(mockCategories);
  }),

  // Créneaux disponibles
  http.get(`${API_BASE_URL}/slots`, ({ request }) => {
    const url = new URL(request.url);
    // const serviceId = url.searchParams.get('service_id'); // Utilisé pour filtrer les créneaux
    const date = url.searchParams.get('date');
    
    // Générer des créneaux fictifs
    const slots = [
      {
        start_time: `${date}T09:00:00`,
        end_time: `${date}T10:00:00`,
        available: true,
        practitioners: [{ id: 1, name: "Marie Dubois" }]
      },
      {
        start_time: `${date}T10:00:00`,
        end_time: `${date}T11:00:00`,
        available: true,
        practitioners: [{ id: 1, name: "Marie Dubois" }]
      },
      {
        start_time: `${date}T14:00:00`,
        end_time: `${date}T15:00:00`,
        available: false,
        practitioners: []
      }
    ];
    
    return HttpResponse.json(slots);
  }),

  // Créer une réservation
  http.post(`${API_BASE_URL}/bookings`, async ({ request }) => {
    const bookingData = await request.json() as any;
    
    const mockBooking: MockBooking = {
      id: faker.number.int({ min: 1000, max: 9999 }),
      service_id: bookingData.service_id,
      start_time: bookingData.start_time,
      end_time: bookingData.end_time || new Date(new Date(bookingData.start_time).getTime() + 60 * 60 * 1000).toISOString(),
      status: "confirmed",
      customer_name: bookingData.customer_name,
      customer_email: bookingData.customer_email,
      customer_phone: bookingData.customer_phone
    };
    
    return HttpResponse.json(mockBooking);
  }),

  // Authentification (pour les tests backoffice)
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const credentials = await request.json() as any;
    
    if (credentials.email === 'test@douxcemoman.fr' && credentials.password === 'password') {
      return HttpResponse.json({
        access_token: 'mock-jwt-token',
        token_type: 'bearer',
        user: {
          id: 1,
          email: 'test@douxcemoman.fr',
          name: 'Test User',
          role: 'admin'
        }
      });
    }
    
    return new HttpResponse(null, { status: 401 });
  }),

  // Vérification du token
  http.get(`${API_BASE_URL}/auth/verify`, ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    
    if (authHeader?.includes('mock-jwt-token')) {
      return HttpResponse.json({
        id: 1,
        email: 'test@douxcemoman.fr',
        name: 'Test User',
        role: 'admin'
      });
    }
    
    return new HttpResponse(null, { status: 401 });
  }),

  // Questionnaires
  http.get(`${API_BASE_URL}/questionnaires/:serviceId`, ({ params }) => {
    const serviceId = parseInt(params.serviceId as string);
    
    // Mock questionnaire pour service spa bébé
    if (serviceId === 2) {
      return HttpResponse.json({
        questionnaire_required: true,
        questionnaire: {
          id: 1,
          service_id: serviceId,
          title: "Questionnaire Spa bébé",
          questions: [
            {
              id: 1,
              question: "Votre bébé pèse-t-il plus de 5kg ?",
              question_type: "boolean",
              is_contraindication: false
            }
          ]
        }
      });
    }
    
    return HttpResponse.json({
      questionnaire_required: false,
      questionnaire: null
    });
  }),

  // Soumission questionnaire
  http.post(`${API_BASE_URL}/questionnaires/submit`, () => {
    // Mock de soumission de questionnaire - pas besoin de traiter les données
    
    return HttpResponse.json({
      success: true,
      has_contraindications: false,
      message: "Questionnaire validé avec succès"
    });
  })
];

// Export des données pour les tests
export { mockServices, mockCategories };

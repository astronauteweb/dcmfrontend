/**
 * Fixtures de données pour les tests
 */
import { faker } from '@faker-js/faker/locale/fr';

// Types
export interface TestService {
  id: number;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  requires_practitioners: number;
  category_id: number;
  room_type_required: string;
}

export interface TestBooking {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
}

export interface TestUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

// Factories
export const createMockService = (overrides: Partial<TestService> = {}): TestService => ({
  id: faker.number.int({ min: 1, max: 1000 }),
  name: faker.lorem.words(2),
  description: faker.lorem.sentence(),
  duration_minutes: faker.helpers.arrayElement([30, 45, 60, 90]),
  price: faker.number.int({ min: 3000, max: 15000 }),
  requires_practitioners: faker.helpers.arrayElement([1, 2]),
  category_id: faker.number.int({ min: 1, max: 5 }),
  room_type_required: faker.helpers.arrayElement(['MASSAGE_ROOM', 'SPA_BATH_ROOM']),
  ...overrides
});

export const createMockBooking = (overrides: Partial<TestBooking> = {}): TestBooking => {
  const startTime = faker.date.future();
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1h
  
  return {
    id: faker.number.int({ min: 1000, max: 9999 }),
    service_id: faker.number.int({ min: 1, max: 10 }),
    start_time: startTime.toISOString(),
    end_time: endTime.toISOString(),
    status: faker.helpers.arrayElement(['confirmed', 'pending_hold', 'canceled']),
    customer_name: faker.person.fullName(),
    customer_email: faker.internet.email(),
    customer_phone: faker.phone.number({ style: 'national' }),
    ...overrides
  };
};

export const createMockUser = (overrides: Partial<TestUser> = {}): TestUser => ({
  id: faker.number.int({ min: 1, max: 100 }),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  role: faker.helpers.arrayElement(['admin', 'practitioner']),
  ...overrides
});

// Données prédéfinies pour les tests
export const MOCK_SERVICES: TestService[] = [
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
  },
  {
    id: 3,
    name: "Massage prénatal duo",
    description: "Massage prénatal avec 2 praticiens",
    duration_minutes: 60,
    price: 12000,
    requires_practitioners: 2,
    category_id: 1,
    room_type_required: "MASSAGE_ROOM"
  }
];

export const MOCK_ADMIN_USER: TestUser = {
  id: 1,
  email: 'admin@douxcemoman.fr',
  name: 'Admin Test',
  role: 'admin'
};

import '@testing-library/jest-dom/vitest';
import { beforeAll, afterEach, afterAll, vi } from 'vitest';
import { server } from './mocks/server';

// Configuration MSW (Mock Service Worker)
beforeAll(() => {
  // Démarrer le serveur de mocks
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  // Nettoyer les handlers après chaque test
  server.resetHandlers();
});

afterAll(() => {
  // Fermer le serveur après tous les tests
  server.close();
});

// Configuration globale des tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock pour les APIs du navigateur
Object.defineProperty(window, 'scrollTo', {
  value: vi.fn(),
  writable: true
});

// Mock pour IntersectionObserver
(globalThis as any).IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

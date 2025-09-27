/**
 * Configuration MSW (Mock Service Worker) pour les tests
 * Mock des APIs backend pour les tests d'intégration
 */
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Configuration du serveur de mocks pour les tests Node.js
export const server = setupServer(...handlers);

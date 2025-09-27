# DouxCeMoman – Livre blanc (Frontend)

Ce document décrit précisément l’architecture, les endpoints consommés, les types, l’infrastructure de test et de déploiement du frontend, tels qu’implémentés dans le dépôt `douxcemomanfrontend/`.

## 1. Bootstrap & Configuration

- Entrée de l’application
  - `src/main.tsx`
  - `src/App.tsx`
- Configuration Vite / Vitest
  - `vite.config.ts`
  - `vitest.config.ts`
    - `globals: true`
    - `environment: 'jsdom'`
    - `setupFiles: './src/test/setup.ts'`
- Styles & Typage
  - `src/index.css`
  - `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
  - `tailwind.config.js`, `postcss.config.js`

## 2. Base URL API

- `src/api.ts`
  - `export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';`

## 3. Services (consommation d’API)

- `src/services/api.ts`
  - `GET ${API_BASE_URL}/api/categories`
  - `GET ${API_BASE_URL}/api/services` (option `?category_id=`)
  - `GET ${API_BASE_URL}/api/categories/${categorySlug}/services`
  - `GET ${API_BASE_URL}/api/services/${serviceId}`
  - `GET ${API_BASE_URL}/api/slots?service_id=${serviceId}&date=${date}`
  - `POST ${API_BASE_URL}/api/bookings`
  - `GET ${API_BASE_URL}/api/practitioners`

- `src/services/bookingService.ts`
  - `GET ${API_BASE_URL}/api/booking-limits/window-info`
  - `POST ${API_BASE_URL}/api/booking-limits/validate`
  - `GET ${API_BASE_URL}/api/daily-limits/summary?target_date=`
  - `GET ${API_BASE_URL}/api/daily-limits/massage/preferred-practitioner?target_date=`
  - `GET ${API_BASE_URL}/api/rooms/constraints/check?date=&time=&service_id=`
  - `GET ${API_BASE_URL}/api/rooms/constraints`
  - `GET ${API_BASE_URL}/api/startup/config`
  - `GET ${API_BASE_URL}/api/startup/services/buffers`
  - `GET ${API_BASE_URL}/api/startup/services/${service_id}/buffer`

- `src/services/paymentService.ts`
  - `POST ${API_BASE_URL}/api/payments/create-intent`
  - `GET ${API_BASE_URL}/api/payments/overview` (avec query params)
  - `GET ${API_BASE_URL}/api/payments/stripe/${payment_intent_id}`
  - `POST ${API_BASE_URL}/api/payments/resync/${p_type}/${entity_id}`

- `src/services/giftVoucherService.ts`
  - `POST ${API_BASE_URL}/api/gift-vouchers`
  - `PUT  ${API_BASE_URL}/api/gift-vouchers/${voucherId}/mark-paid?stripe_payment_intent_id=`
  - `GET ${API_BASE_URL}/api/gift-vouchers/by-id/${voucherId}`
  - `GET ${API_BASE_URL}/api/gift-vouchers/${voucherNumber}`
  - `GET ${API_BASE_URL}/api/gift-vouchers/${voucherNumber}/with-service`
  - `GET ${API_BASE_URL}/api/gift-vouchers/search?email=`
  - `POST ${API_BASE_URL}/api/gift-vouchers/${voucherNumber}/validate`
  - `POST ${API_BASE_URL}/api/gift-vouchers/${voucherNumber}/use`
  - `GET ${API_BASE_URL}/api/gift-vouchers/stats`

- `src/services/questionnaireService.ts`
  - `GET ${API_BASE_URL}/api/questionnaires/for-service/${serviceName}`
  - `POST ${API_BASE_URL}/api/questionnaires/submit`
  - `GET ${API_BASE_URL}/api/questionnaires/validate-booking/${bookingId}`

## 4. Hooks (consommation et orchestration)

- `src/hooks/useServiceCategories.ts`
  - Utilise `getServiceCategories()`
- `src/hooks/useServices.ts`
  - `useServices(categoryId?)` → `getServices`
  - `useServicesByCategory(categorySlug)` → `getServicesByCategorySlug`
- `src/hooks/useAvailableSlots.ts`
  - `getAvailableSlots(serviceId, date)`
- `src/hooks/useGiftVouchers.ts`
  - `giftVoucherService.getByNumber`, `searchByEmail`, `getStats`
- `src/hooks/useQuestionnaires.ts`
  - `questionnaireService.getForService`, `validateBooking`, `submit`
- `src/hooks/useBookingConstraints.ts`
  - `bookingService.getBookingLimits`, `getDailyLimits`, `getPreferredMassagePractitioner`, `getRoomConstraints`, `getStartupConfig`

## 5. Types (contrats côté frontend)

- `src/types/api.ts`
  - `ServiceCategory`:
    - `id: number`, `name: string`, `slug: string`, `description?: string`, `is_active: boolean`, `display_order: number`
  - `BackendService`:
    - `id: number`, `category_id: number`, `category: ServiceCategory`, `name: string`, `description?: string`, `detailed_description?: string`, `benefits?: string`, `target_audience?: string`, `duration_minutes: number`, `requires_practitioners: number`, `buffer_before_minutes: number`, `buffer_after_minutes: number`, `is_active: boolean`, `price?: number`, `service_type?: string`, `sessions_count: number`
  - `PractitionerInfo`: `id: number`, `name: string`
  - `BookingRequest`:
    - `service_id: number`, `start_time: string`, `customer_name: string`, `customer_email: string`, `customer_phone?: string`, `notes?: string`
  - `BookingResponse`:
    - `id: number`, `service_id: number`, `start_time: string`, `end_time: string`, `status: string`, `customer_name: string`, `customer_email: string`, `customer_phone?: string`, `notes?: string`, `created_at: string`, `practitioners: PractitionerInfo[]`
  - `AvailableSlot`:
    - `start_time: string`, `end_time: string`, `practitioners: PractitionerInfo[]`
  - `ApiError`: `detail: string`

- `src/types/booking.ts`
  - `BookingLimits`: `max_booking_days: number`, `max_booking_date: string`, `current_date: string`
  - `DailyLimits`: `date: string`, `spa_baby_count: number`, `spa_baby_limit: number`, `massage_count: number`, `massage_limit: number`, `massage_by_practitioner: Record<string, number>`, `massage_limit_per_practitioner: number`
  - `RoomConstraint`: `room_id: number`, `room_name: string`, `service_types: string[]`, `is_exclusive: boolean`, `max_concurrent_services: number`
  - `StartupConfig`: `is_active: boolean`, `buffer_hours: number`, `description: string`

## 6. Pages & Composants (extraits)

- Pages
  - `src/pages/Reservation.tsx`
  - `src/pages/Services.tsx`
  - `src/pages/GiftVouchers.tsx`, `src/pages/GiftVoucher.tsx`
  - `src/pages/PaymentStatus.tsx`
  - `src/pages/About.tsx`, `src/pages/Contact.tsx`, `src/pages/Faq.tsx`, `src/pages/Legal.tsx`
  - Backoffice: `src/pages/backoffice/{Dashboard.tsx, Stats.tsx, Bookings.tsx, Users.tsx, Login.tsx, Layout.tsx, index.ts}`

- Composants
  - Layout: `src/components/layout/{Header.tsx, Footer.tsx, Container.tsx}`, `src/components/ScrollToTop.tsx`
  - Réservation: `src/components/reservation/TimeSlotSelector.tsx`, `src/components/booking/BookingConfirmation.tsx`
  - Paiements: `src/components/payments/PaymentSection.tsx`, UI générique `src/components/ui/Button.tsx`
  - Questionnaire: `src/components/questionnaire/{QuestionnaireForm.tsx, QuestionnaireResult.tsx}`
  - Backoffice: `src/components/backoffice/{BookingsTable.tsx, StatsCards.tsx}`
  - FAQ, Gift-voucher: `src/components/faq/*`, `src/components/gift-voucher/*`

## 7. Tests (Vitest + MSW)

- Configuration
  - `vitest.config.ts` → `setupFiles: './src/test/setup.ts'`
  - `src/test/setup.ts` → `server.listen({ onUnhandledRequest: 'error' })`, `server.resetHandlers()`, `server.close()`
  - `src/test/mocks/server.ts` → `setupServer(...handlers)`

- Handlers MSW (`src/test/mocks/handlers.ts`)
  - Base locale: `const API_BASE_URL = 'http://localhost:8000/api'`
  - `GET  ${API_BASE_URL}/services` → retourne `{ services: mockServices }`
  - `GET  ${API_BASE_URL}/services/:id`
  - `GET  ${API_BASE_URL}/categories`
  - `GET  ${API_BASE_URL}/slots?service_id=&date=` → retourne tableau de créneaux mockés
  - `POST ${API_BASE_URL}/bookings` → crée un booking mocké
  - Auth mocks: `POST ${API_BASE_URL}/auth/login`, `GET ${API_BASE_URL}/auth/verify`
  - Questionnaires: `GET ${API_BASE_URL}/questionnaires/:serviceId`, `POST ${API_BASE_URL}/questionnaires/submit`

- Suites d’intégration (`src/__tests__/integration/`)
  - `booking-flow.test.tsx`
  - `simple-booking.test.tsx`

## 8. Contexte & Intégrations

- Contexte d’authentification: `src/contexts/AuthContext.tsx`
- Stripe: `src/lib/stripe.ts`

## 9. Déploiement & Environnements

- Documentation: `DEPLOYMENT.md`
- Environnements: `.env.example`, `.env.local`, `.env.production`
- Paramètre critique: `VITE_API_BASE_URL` (utilisé par `src/api.ts`)

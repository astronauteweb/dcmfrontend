import { Service } from '../types';

export const services: Service[] = [
  // Massages Prénatals
  {
    id: 'massage-prenatal',
    title: 'Massage Prénatal',
    category: 'prenatal',
    type: 'individual',
    description: 'Un massage doux et adapté pour les futures mamans, procurant détente et soulagement pendant la grossesse.',
    imageUrl: 'https://images.pexels.com/photos/3900816/pexels-photo-3900816.jpeg',
    benefits: [
      'Soulage les douleurs lombaires',
      'Réduit les tensions musculaires',
      'Améliore la circulation',
      'Favorise le bien-être'
    ],
    duration: 60,
    price: 65
  },
  {
    id: 'massage-prenatal-duo',
    title: 'Massage Prénatal Duo',
    category: 'prenatal',
    type: 'duo',
    description: 'Partagez un moment de détente en duo avec ce massage prénatal.',
    imageUrl: 'https://images.pexels.com/photos/3900816/pexels-photo-3900816.jpeg',
    benefits: [
      'Expérience partagée',
      'Moment de complicité',
      'Détente totale',
      'Suivi personnalisé'
    ],
    duration: 60,
    price: 115
  },
  {
    id: 'pack-3-massages-prenatals',
    title: '3 Massages Prénatals',
    category: 'pack',
    type: 'individual',
    sessions: 3,
    description: 'Profitez d\'un pack de 3 massages prénatals à prix avantageux.',
    imageUrl: 'https://images.pexels.com/photos/3900816/pexels-photo-3900816.jpeg',
    benefits: [
      'Suivi régulier',
      'Prix avantageux',
      'Accompagnement personnalisé',
      'Bien-être optimal'
    ],
    duration: 60,
    price: 175
  },

  // Massages Postnatals
  {
    id: 'massage-postnatal',
    title: 'Massage Postnatal',
    category: 'postnatal',
    type: 'individual',
    description: 'Un massage spécialement conçu pour les mamans après l\'accouchement, aidant à la récupération.',
    imageUrl: 'https://images.pexels.com/photos/3900437/pexels-photo-3900437.jpeg',
    benefits: [
      'Aide à la récupération post-partum',
      'Soulage les tensions',
      'Favorise la relaxation',
      'Moment de détente'
    ],
    duration: 60,
    price: 65
  },
  {
    id: 'massage-postnatal-duo',
    title: 'Massage Postnatal Duo',
    category: 'postnatal',
    type: 'duo',
    description: 'Partagez un moment de détente en duo avec ce massage postnatal.',
    imageUrl: 'https://images.pexels.com/photos/3900437/pexels-photo-3900437.jpeg',
    benefits: [
      'Expérience partagée',
      'Moment de complicité',
      'Détente totale',
      'Suivi personnalisé'
    ],
    duration: 60,
    price: 115
  },

  // Massages Bébé
  {
    id: 'massage-bebe-individual',
    title: 'Massage Bébé Individuel',
    category: 'bebe',
    type: 'individual',
    description: 'Un massage doux pour votre bébé en séance individuelle.',
    imageUrl: 'https://images.pexels.com/photos/3875440/pexels-photo-3875440.jpeg',
    benefits: [
      'Attention personnalisée',
      'Apprentissage adapté',
      'Environnement calme',
      'Suivi personnalisé'
    ],
    duration: 90,
    price: 50
  },
  {
    id: 'massage-bebe-group',
    title: 'Massage Bébé Collectif',
    category: 'bebe',
    type: 'group',
    description: 'Apprenez à masser votre bébé en groupe dans une ambiance conviviale.',
    imageUrl: 'https://images.pexels.com/photos/3875440/pexels-photo-3875440.jpeg',
    benefits: [
      'Échange entre parents',
      'Ambiance conviviale',
      'Apprentissage partagé',
      'Prix avantageux'
    ],
    duration: 90,
    price: 35
  },
  {
    id: 'cycle-4-massages-bebe-group',
    title: 'Cycle 4 Ateliers Collectifs',
    category: 'bebe',
    type: 'group',
    sessions: 4,
    description: 'Un cycle complet de 4 ateliers collectifs pour maîtriser le massage bébé.',
    imageUrl: 'https://images.pexels.com/photos/3875440/pexels-photo-3875440.jpeg',
    benefits: [
      'Progression structurée',
      'Prix avantageux',
      'Suivi régulier',
      'Apprentissage complet'
    ],
    duration: 90,
    price: 120
  },
  {
    id: 'cycle-4-massages-bebe-individual',
    title: 'Cycle 4 Ateliers Individuels',
    category: 'bebe',
    type: 'individual',
    sessions: 4,
    description: 'Un cycle complet de 4 ateliers individuels pour un apprentissage personnalisé.',
    imageUrl: 'https://images.pexels.com/photos/3875440/pexels-photo-3875440.jpeg',
    benefits: [
      'Suivi personnalisé',
      'Progression adaptée',
      'Attention individuelle',
      'Apprentissage optimal'
    ],
    duration: 90,
    price: 150
  },

  // Spa Bébé
  {
    id: 'spa-bebe-massage',
    title: 'Spa Bébé + Massage',
    category: 'spa',
    type: 'individual',
    description: 'Une expérience complète combinant spa et massage pour votre bébé.',
    imageUrl: 'https://images.pexels.com/photos/3875445/pexels-photo-3875445.jpeg',
    benefits: [
      'Détente complète',
      'Double bienfait',
      'Moment privilégié',
      'Bien-être total'
    ],
    duration: 90,
    price: 65
  },
  {
    id: 'spa-bebe',
    title: 'Spa Bébé',
    category: 'spa',
    type: 'individual',
    description: 'Une séance de spa relaxante pour votre bébé.',
    imageUrl: 'https://images.pexels.com/photos/3875445/pexels-photo-3875445.jpeg',
    benefits: [
      'Relaxation',
      'Stimulation sensorielle',
      'Détente aquatique',
      'Moment apaisant'
    ],
    duration: 45,
    price: 50
  },
  {
    id: 'spa-bebe-duo-massage',
    title: 'Spa Bébé Duo + Massage',
    category: 'spa',
    type: 'duo',
    description: 'Une expérience spa et massage pour deux bébés.',
    imageUrl: 'https://images.pexels.com/photos/3875445/pexels-photo-3875445.jpeg',
    benefits: [
      'Expérience partagée',
      'Double bienfait',
      'Moment convivial',
      'Prix avantageux'
    ],
    duration: 90,
    price: 115
  },
  {
    id: 'spa-bebe-duo',
    title: 'Spa Bébé Duo',
    category: 'spa',
    type: 'duo',
    description: 'Une séance de spa pour deux bébés.',
    imageUrl: 'https://images.pexels.com/photos/3875445/pexels-photo-3875445.jpeg',
    benefits: [
      'Expérience partagée',
      'Moment convivial',
      'Prix avantageux',
      'Détente commune'
    ],
    duration: 45,
    price: 90
  },

  // Packs et Formules
  {
    id: 'pack-maternite',
    title: 'Pack Maternité',
    category: 'pack',
    type: 'individual',
    description: 'Un massage prénatal suivi d\'un bain enveloppé.',
    imageUrl: 'https://images.pexels.com/photos/3900816/pexels-photo-3900816.jpeg',
    benefits: [
      'Accompagnement complet',
      'Prix avantageux',
      'Expérience unique',
      'Bien-être optimal'
    ],
    duration: 120,
    price: 125
  },
  {
    id: 'pack-maman',
    title: 'Pack Maman',
    category: 'pack',
    type: 'individual',
    description: 'Un massage prénatal et un massage postnatal.',
    imageUrl: 'https://images.pexels.com/photos/3900816/pexels-photo-3900816.jpeg',
    benefits: [
      'Suivi complet',
      'Prix avantageux',
      'Accompagnement global',
      'Bien-être continu'
    ],
    duration: 120,
    price: 120
  },
  {
    id: 'pack-bebe',
    title: 'Pack Bébé',
    category: 'pack',
    type: 'individual',
    description: 'Un bain enveloppé suivi d\'une séance de spa.',
    imageUrl: 'https://images.pexels.com/photos/3875445/pexels-photo-3875445.jpeg',
    benefits: [
      'Expérience complète',
      'Prix avantageux',
      'Double bienfait',
      'Moment unique'
    ],
    duration: 90,
    price: 125
  }
];

export const serviceCategories = [
  {
    id: 'prenatal',
    title: 'Massage Prénatal',
    description: 'Massages adaptés aux futures mamans'
  },
  {
    id: 'postnatal',
    title: 'Massage Postnatal',
    description: 'Massages pour la récupération post-accouchement'
  },
  {
    id: 'bebe',
    title: 'Massage Bébé',
    description: 'Massages et ateliers pour les bébés'
  },
  {
    id: 'spa',
    title: 'Spa Bébé',
    description: 'Séances de spa relaxantes pour bébé'
  },
  {
    id: 'pack',
    title: 'Packs & Formules',
    description: 'Combinaisons de services à prix avantageux'
  }
];
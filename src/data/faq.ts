export type FaqItem = {
  q: string;
  a: string;
  tags?: string[];
};

export type FaqCategory = {
  id: string; // slug
  title: string;
  items: FaqItem[];
};

export const faqCategories: FaqCategory[] = [
  {
    id: 'massage-prenatal',
    title: 'Massage prénatal',
    items: [
      {
        q: 'À partir de quand puis-je faire un massage prénatal ?',
        a: `Le massage prénatal est proposé à partir du deuxième trimestre de la grossesse, soit environ la 14ème semaine d'aménorrhée. Le premier trimestre étant une période plus sensible, il est préférable d'attendre pour plus de sécurité et de confort.`,
        tags: ['grossesse', '2e trimestre', '14 SA'],
      },
      {
        q: 'Y a-t-il des contre-indications pour le massage prénatal ?',
        a: `Oui, le massage est contre-indiqué en cas de :\n\n- Grossesse à risque, menace d'accouchement prématuré ou col de l'utérus modifié.\n- Perte de liquide ou saignements.\n- Problèmes circulatoires graves (thromboses, phlébites).\n- Fièvre, plaies ouvertes ou problèmes de peau importants.\n\nDe plus, une autorisation écrite d'un professionnel de santé est obligatoire pour toute contre-indication ou pathologie (diabète gestationnel, hypertension, etc.). Les séances sont possibles à partir de 3 mois de grossesse révolus.`,
        tags: ['contre-indications', 'autorisation médicale'],
      },
    ],
  },
  {
    id: 'bain-enveloppe',
    title: 'Bain enveloppé (nouveau-né)',
    items: [
      {
        q: "Qu'est-ce qu'un bain enveloppé ?",
        a: `Le bain enveloppé est un rituel de bain pour nouveau-né qui recrée les sensations rassurantes du ventre maternel. Le bébé est délicatement maintenu dans un lange et baigné dans une eau à 37°C. Cela l'aide à se sentir en sécurité et apaisé, facilitant la transition avec le monde extérieur.`,
        tags: ['nouveau-né', 'lange', '37°C'],
      },
      {
        q: 'À quel âge peut-on faire un bain enveloppé ?',
        a: `Ce soin est idéal pour les nouveau-nés, généralement dès la première semaine de vie et jusqu'à un mois, le temps que les réflexes archaïques soient encore très présents.`,
      },
      {
        q: "Qui peut être présent lors de l'atelier bain enveloppé ?",
        a: `L'atelier peut se faire en présence d'un ou des deux parents. Afin de préserver le calme et le bien-être du nouveau-né, cet atelier n'est pas adapté à la présence des frères et sœurs aînés.`,
      },
      {
        q: "Combien de temps dure l'atelier bain enveloppé ?",
        a: `L'atelier dure environ 1h30. La séance commence par un temps d'échange, suivi d'une démonstration des techniques d'emmaillotage sur un poupon, et enfin, le moment du bain enveloppé pour votre bébé.`,
      },
      {
        q: 'Que faut-il emmener ?',
        a: `Pour une séance en toute sérénité, vous n'avez qu'à apporter :\n\n- Les couches de votre bébé.\n- Le nécessaire pour le nourrir si vous en avez besoin (biberon, tétine...).\n\nPour le reste, nous nous occupons de tout. Nous mettons à votre disposition les serviettes, le coton, et le liniment pour le change.`,
      },
      {
        q: 'Y a-t-il des contre-indications au bain enveloppé ?',
        a: `Oui, pour le bien-être et la sécurité de votre bébé, le bain enveloppé est déconseillé dans les cas suivants :\n\n- Température corporelle inférieure à 36,5°C ou supérieure à 38°C.\n- Chute de poids ou hypotrophie.\n- Problèmes cutanés, plaies ou infections (notamment autour du cordon ombilical).\n- Fracture de la clavicule ou lésions du plexus brachial.\n- Vaccination datant de moins de 48 heures.\n- Circoncision datant de moins de 5 jours.\n\nSi votre bébé a une particularité médicale, nous vous invitons à valider ce soin avec un professionnel de santé au préalable.`,
        tags: ['contre-indications', 'sécurité'],
      },
    ],
  },
  {
    id: 'spa-bebe',
    title: 'Spa bébé / Hydrothérapie',
    items: [
      {
        q: "Spa bébé / Hydrothérapie : qu'est-ce que c'est ?",
        a: `L'hydrothérapie est l'utilisation de l'eau pour ses bienfaits relaxants et thérapeutiques. Dans le cadre de notre spa bébé, c'est un moment de détente où votre nourrisson profite d'une eau chauffée à 37°C dans un bain spécialement conçu pour lui. Notre eau est non traitée pour respecter la peau délicate de votre bébé.\n\nLes plus petits sont équipés d'une bouée sécurisée autour du cou, tandis que les plus grands utilisent une bouée arceau pour leur permettre de flotter et de bouger librement. Cette expérience unique favorise le développement sensoriel, la motricité, et procure un état de relaxation profonde qui peut aider à soulager les coliques et améliorer le sommeil.`,
        tags: ['hydrothérapie', '37°C', 'bouée'],
      },
      {
        q: 'Combien de temps dure une séance de spa bébé ?',
        a: `Nous proposons deux formules pour s'adapter au mieux au rythme de votre bébé :\n\n- Une séance d'une durée de 45 minutes, elle comprend uniquement la session d'hydrothérapie.\n- Une séance d'1 heure : elle inclut la session de spa bébé, suivie de l'apprentissage de quelques gestes de massage doux pour prolonger la relaxation et le moment de partage avec votre enfant.`,
      },
      {
        q: 'À quel âge peut-on faire du spa bébé ?',
        a: `Pour profiter de la séance, votre bébé doit avoir au minimum 2 mois et peser au moins 5 kg. Les séances sont ensuite possibles jusqu'à l'âge de 6 ans.`,
        tags: ['2 mois', '5 kg', 'jusqu’à 6 ans'],
      },
      {
        q: 'Que faut-il apporter pour une séance de spa bébé ?',
        a: `Pour la séance, il vous suffira d'apporter les couches pour votre bébé.\n\nTout le reste est fourni sur place : les serviettes, les bouées adaptées, ainsi que le coton et le liniment pour le change.`,
      },
      {
        q: 'Proposez-vous des séances pour les frères et sœurs ?',
        a: `Oui ! Notre Spa Bébé Duo est parfait pour que deux bébés ou un bébé et un bambin profitent d'un moment de détente ensemble. C'est l'occasion idéale de créer un moment de complicité, que ce soit entre frères et sœurs, ou même entre amis.`,
      },
      {
        q: 'Y a-t-il des contre-indications pour le spa bébé ?',
        a: `Oui, il est recommandé de reporter la séance dans les cas suivants :\n\n- Le bébé est fiévreux.\n- Le bébé a subi une opération chirurgicale récente.\n- Le bébé a des lésions cutanées.\n- Vaccination datant de moins de 48h.`,
        tags: ['contre-indications'],
      },
    ],
  },
  {
    id: 'infos-pratiques',
    title: 'Infos pratiques',
    items: [
      {
        q: 'Où puis-je me garer ?',
        a: `Nous disposons d'un parking privé juste devant le local. Vous pouvez vous stationner sur l'une des six places de parking situées à gauche en entrant. Pour rappel, les deux places les plus à droite sont réservées aux appartements.\n\nSi toutes les places sont déjà occupées, pas d'inquiétude : vous trouverez facilement à vous garer un peu plus haut dans la rue Lyautey, notamment aux alentours du 16 rue Lyautey à 400m.`,
        tags: ['parking'],
      },
      {
        q: 'Faut-il arriver en avance pour mon rendez-vous ?',
        a: `Oui, nous vous conseillons d'arriver 10 minutes avant l'heure de votre séance. Vous aurez ainsi le temps de vous détendre dans notre salle d'attente et de commencer votre prestation en toute sérénité.`,
        tags: ['ponctualité'],
      },
      {
        q: 'Puis-je reporter mon rendez-vous ?',
        a: `Oui, vous pouvez reporter votre rendez-vous en nous contactant directement par téléphone, jusqu'à 48 heures avant l'heure de votre séance. Passé ce délai, et sauf cas de force majeure, votre séance ne pourra malheureusement pas être remboursée.`,
        tags: ['report', 'annulation'],
      },
    ],
  },
];

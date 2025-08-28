export interface Service {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  benefits: string[];
  duration: number;
  price: number;
  category: 'prenatal' | 'postnatal' | 'bebe' | 'spa' | 'pack';
  type?: 'individual' | 'group' | 'duo';
  sessions?: number;
}

export interface NavItem {
  label: string;
  path: string;
}

export interface TestimonialType {
  id: string;
  name: string;
  role: string;
  content: string;
  avatarUrl?: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}
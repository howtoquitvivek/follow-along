import type { Product } from '../types/routine';

export const PRODUCTS: Record<string, Product> = {
  'joy-face-wash': {
    id: 'joy-face-wash',
    name: 'Joy Skin Fruits Face Wash',
    category: 'cleanser',
    activeInRoutine: true,
    notes: 'Used every morning and night as the first step.',
  },
  'aziderm-10': {
    id: 'aziderm-10',
    name: 'Aziderm 10% Gel',
    subtitle: 'Azelaic Acid',
    category: 'treatment',
    activeInRoutine: true,
    notes: 'Scheduled on Monday, Wednesday, and Friday mornings.',
  },
  'tretin-0025': {
    id: 'tretin-0025',
    name: 'Tretin 0.025%',
    subtitle: 'Tretinoin',
    category: 'treatment',
    activeInRoutine: true,
    notes: 'Scheduled on Monday and Thursday nights. Use a pea-sized amount on completely dry skin.',
  },
  'ponds-hydra-gel': {
    id: 'ponds-hydra-gel',
    name: "Pond's Hydra Miracle Gel",
    category: 'moisturizer',
    activeInRoutine: true,
    notes: 'Used every morning and night to hydrate and protect the skin barrier.',
  },
  'derma-co-spf50': {
    id: 'derma-co-spf50',
    name: 'The Derma Co SPF 50',
    category: 'sunscreen',
    activeInRoutine: true,
    notes: 'Final step of every morning routine.',
  },
};

export const INACTIVE_PRODUCTS: Product[] = [
  {
    id: 'minimalist-vit-c',
    name: 'Minimalist Vitamin C 10%',
    category: 'treatment',
    activeInRoutine: false,
  },
  {
    id: 'minimalist-alpha-arbutin',
    name: 'Minimalist Alpha Arbutin 2%',
    category: 'treatment',
    activeInRoutine: false,
  },
  {
    id: 'minimalist-salicylic',
    name: 'Minimalist Salicylic Acid 2%',
    category: 'treatment',
    activeInRoutine: false,
  },
  {
    id: 'no-scars-face-wash',
    name: 'No Scars Salicylic Acid Face Wash',
    category: 'cleanser',
    activeInRoutine: false,
  },
  {
    id: 'oxyglow-dtan-mask',
    name: 'Oxyglow D-Tan Mask',
    category: 'treatment',
    activeInRoutine: false,
  },
  {
    id: 'lotus-spf30',
    name: 'Lotus SPF 30',
    category: 'sunscreen',
    activeInRoutine: false,
  },
  {
    id: 'lacto-calamine',
    name: 'Lacto Calamine',
    category: 'moisturizer',
    activeInRoutine: false,
  },
];

export const ACTIVE_PRODUCT_LIST: Product[] = Object.values(PRODUCTS);

import type { Product } from '../types/routine';

export const PRODUCTS: Record<string, Product> = {
  cleanser: {
    id: 'cleanser',
    name: 'Gentle Cleanser',
    category: 'cleanser',
    activeInRoutine: true,
    notes: 'Used morning and night as the first step.',
  },
  'am-treatment': {
    id: 'am-treatment',
    name: 'Morning Treatment',
    category: 'treatment',
    activeInRoutine: true,
    notes: 'Optional morning serum or treatment step.',
  },
  'pm-treatment': {
    id: 'pm-treatment',
    name: 'Night Treatment',
    category: 'treatment',
    activeInRoutine: true,
    notes: 'Optional evening treatment step.',
  },
  moisturizer: {
    id: 'moisturizer',
    name: 'Daily Moisturizer',
    category: 'moisturizer',
    activeInRoutine: true,
    notes: 'Used morning and night to hydrate skin.',
  },
  sunscreen: {
    id: 'sunscreen',
    name: 'Sunscreen SPF 50',
    category: 'sunscreen',
    activeInRoutine: true,
    notes: 'Final step of every morning routine.',
  },
};

export const INACTIVE_PRODUCTS: Product[] = [];

export const ACTIVE_PRODUCT_LIST: Product[] = Object.values(PRODUCTS);

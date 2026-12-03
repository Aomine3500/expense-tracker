import { createId } from './storage';
import { roundToCents, toISODate } from './format';
import type { Category, Expense } from './types';

const TEMPLATES: Record<Category, { items: string[]; min: number; max: number; perMonth: number }> = {
  Food: {
    items: ['Grocery run', 'Lunch with team', 'Coffee', 'Pizza night', 'Farmers market', 'Sushi dinner', 'Bakery'],
    min: 4,
    max: 95,
    perMonth: 7,
  },
  Transportation: {
    items: ['Gas', 'Metro card top-up', 'Rideshare home', 'Parking', 'Train tickets'],
    min: 3,
    max: 70,
    perMonth: 3,
  },
  Entertainment: {
    items: ['Movie tickets', 'Streaming subscription', 'Concert', 'Board game cafe', 'Bowling'],
    min: 9,
    max: 85,
    perMonth: 2,
  },
  Shopping: {
    items: ['Running shoes', 'Books', 'Kitchen supplies', 'Birthday gift', 'Headphones', 'Clothing'],
    min: 15,
    max: 180,
    perMonth: 2,
  },
  Bills: {
    items: ['Electricity bill', 'Internet', 'Phone plan', 'Water bill', 'Renter’s insurance'],
    min: 30,
    max: 140,
    perMonth: 3,
  },
  Other: {
    items: ['Haircut', 'Charity donation', 'Pharmacy', 'Post office'],
    min: 5,
    max: 60,
    perMonth: 1,
  },
};

/** Small seeded PRNG so the demo data is stable between loads. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSampleExpenses(months = 6, ref = new Date()): Expense[] {
  const rand = mulberry32(42);
  const out: Expense[] = [];
  const now = new Date().toISOString();

  for (let m = months - 1; m >= 0; m--) {
    const monthStart = new Date(ref.getFullYear(), ref.getMonth() - m, 1);
    const lastDay =
      m === 0
        ? ref.getDate()
        : new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();

    (Object.keys(TEMPLATES) as Category[]).forEach((category) => {
      const t = TEMPLATES[category];
      const count = Math.max(1, Math.round(t.perMonth * (0.6 + rand() * 0.8) * (m === 0 ? lastDay / 30 : 1)));
      for (let i = 0; i < count; i++) {
        const day = 1 + Math.floor(rand() * lastDay);
        out.push({
          id: createId(),
          date: toISODate(new Date(monthStart.getFullYear(), monthStart.getMonth(), day)),
          amount: roundToCents(t.min + rand() * (t.max - t.min)),
          category,
          description: t.items[Math.floor(rand() * t.items.length)],
          createdAt: now,
          updatedAt: now,
        });
      }
    });
  }
  return out;
}

export * from './colors';

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Typography = {
  h1: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  h2: { fontSize: 24, fontWeight: '600' as const, lineHeight: 32 },
  h3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food & Dining', icon: 'restaurant', color: '#F97316', type: 'expense' as const, isDefault: true, order: 1 },
  { id: 'transport', name: 'Transport', icon: 'car', color: '#3B82F6', type: 'expense' as const, isDefault: true, order: 2 },
  { id: 'shopping', name: 'Shopping', icon: 'bag', color: '#EC4899', type: 'expense' as const, isDefault: true, order: 3 },
  { id: 'health', name: 'Health', icon: 'heart', color: '#EF4444', type: 'expense' as const, isDefault: true, order: 4 },
  { id: 'entertainment', name: 'Entertainment', icon: 'film', color: '#8B5CF6', type: 'expense' as const, isDefault: true, order: 5 },
  { id: 'education', name: 'Education', icon: 'book', color: '#06B6D4', type: 'expense' as const, isDefault: true, order: 6 },
  { id: 'housing', name: 'Housing', icon: 'home', color: '#10B981', type: 'expense' as const, isDefault: true, order: 7 },
  { id: 'utilities', name: 'Utilities', icon: 'flash', color: '#F59E0B', type: 'expense' as const, isDefault: true, order: 8 },
  { id: 'salary', name: 'Salary', icon: 'wallet', color: '#22C55E', type: 'income' as const, isDefault: true, order: 9 },
  { id: 'freelance', name: 'Freelance', icon: 'laptop', color: '#6366F1', type: 'income' as const, isDefault: true, order: 10 },
  { id: 'investment', name: 'Investment', icon: 'trending-up', color: '#14B8A6', type: 'income' as const, isDefault: true, order: 11 },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280', type: 'both' as const, isDefault: true, order: 12 },
];

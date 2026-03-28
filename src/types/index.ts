export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
  budgetLimit?: number;
  isDefault: boolean;
  order: number;
}

export interface Budget {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  categoryBudgets: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  currency: string;
  currencySymbol: string;
  theme: 'light' | 'dark' | 'auto';
  language: 'fr' | 'en' | 'ar';
  notifications: boolean;
  monthlyBudget: number;
  firstDayOfWeek: 0 | 1;
  hasCompletedOnboarding: boolean;
}

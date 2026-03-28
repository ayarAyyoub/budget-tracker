import { create } from 'zustand';
import { Budget } from '../types';
import { BudgetService } from '../services/database/budgetService';
import uuid from 'react-native-uuid';
import { format, addMonths } from 'date-fns';

interface BudgetStore {
  budgets: Budget[];
  isLoading: boolean;

  fetchBudgets: () => Promise<void>;
  addBudget: (data: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Budget>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getActiveBudget: (date: string) => Budget | undefined;
  buildDefaultBudget: () => Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>;
}

export const useBudgetStore = create<BudgetStore>((set, get) => ({
  budgets: [],
  isLoading: false,

  fetchBudgets: async () => {
    set({ isLoading: true });
    try {
      const data = await BudgetService.getAll();
      set({ budgets: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addBudget: async (data) => {
    const now = new Date().toISOString();
    const budget: Budget = {
      ...data,
      id: uuid.v4() as string,
      createdAt: now,
      updatedAt: now,
    };
    await BudgetService.create(budget);
    set(state => ({ budgets: [budget, ...state.budgets] }));
    return budget;
  },

  updateBudget: async (id, updates) => {
    await BudgetService.update(id, updates);
    set(state => ({
      budgets: state.budgets.map(b =>
        b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
      ),
    }));
  },

  deleteBudget: async (id) => {
    await BudgetService.delete(id);
    set(state => ({ budgets: state.budgets.filter(b => b.id !== id) }));
  },

  getActiveBudget: (date) => {
    return get().budgets.find(b => b.startDate <= date && b.endDate >= date);
  },

  buildDefaultBudget: () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const nextMonth = format(addMonths(new Date(), 1), 'yyyy-MM-dd');
    return {
      name: format(new Date(), 'MMMM yyyy'),
      startDate: today,
      endDate: nextMonth,
      totalBudget: 0,
      categoryBudgets: {},
    };
  },
}));

import { create } from 'zustand';
import { Transaction } from '../types';
import { TransactionService } from '../services/database/transactionService';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import uuid from 'react-native-uuid';

interface TransactionStore {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  currentMonth: string; // 'YYYY-MM'

  fetchTransactions: (startDate?: string, endDate?: string) => Promise<void>;
  fetchCurrentMonth: () => Promise<void>;
  addTransaction: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  setCurrentMonth: (month: string) => void;
  clearError: () => void;
}

export const useTransactionStore = create<TransactionStore>((set, get) => ({
  transactions: [],
  isLoading: false,
  error: null,
  currentMonth: format(new Date(), 'yyyy-MM'),

  fetchTransactions: async (startDate, endDate) => {
    set({ isLoading: true, error: null });
    try {
      const data = await TransactionService.getAll(startDate, endDate);
      set({ transactions: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  fetchCurrentMonth: async () => {
    const { currentMonth } = get();
    const [year, month] = currentMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    const start = format(startOfMonth(date), 'yyyy-MM-dd');
    const end = format(endOfMonth(date), 'yyyy-MM-dd');
    await get().fetchTransactions(start, end);
  },

  addTransaction: async (data) => {
    const now = new Date().toISOString();
    const transaction: Transaction = {
      ...data,
      id: uuid.v4() as string,
      createdAt: now,
      updatedAt: now,
    };
    await TransactionService.create(transaction);
    set(state => ({ transactions: [transaction, ...state.transactions] }));
  },

  updateTransaction: async (id, updates) => {
    await TransactionService.update(id, updates);
    set(state => ({
      transactions: state.transactions.map(t =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  deleteTransaction: async (id) => {
    await TransactionService.delete(id);
    set(state => ({
      transactions: state.transactions.filter(t => t.id !== id),
    }));
  },

  setCurrentMonth: (month) => set({ currentMonth: month }),
  clearError: () => set({ error: null }),
}));

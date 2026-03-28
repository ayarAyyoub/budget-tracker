import { create } from 'zustand';
import { Category } from '../types';
import { CategoryService } from '../services/database/categoryService';
import uuid from 'react-native-uuid';

interface CategoryStore {
  categories: Category[];
  isLoading: boolean;

  fetchCategories: () => Promise<void>;
  addCategory: (data: Omit<Category, 'id' | 'isDefault' | 'order'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getCategoriesByType: (type: 'expense' | 'income') => Category[];
}

export const useCategoryStore = create<CategoryStore>((set, get) => ({
  categories: [],
  isLoading: false,

  fetchCategories: async () => {
    set({ isLoading: true });
    try {
      const data = await CategoryService.getAll();
      set({ categories: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addCategory: async (data) => {
    const cats = get().categories;
    const category: Category = {
      ...data,
      id: uuid.v4() as string,
      isDefault: false,
      order: cats.length + 1,
    };
    await CategoryService.create(category);
    set(state => ({ categories: [...state.categories, category] }));
  },

  updateCategory: async (id, updates) => {
    await CategoryService.update(id, updates);
    set(state => ({
      categories: state.categories.map(c =>
        c.id === id ? { ...c, ...updates } : c
      ),
    }));
  },

  deleteCategory: async (id) => {
    await CategoryService.delete(id);
    set(state => ({
      categories: state.categories.filter(c => c.id !== id),
    }));
  },

  getCategoriesByType: (type) => {
    const { categories } = get();
    return categories.filter(c => c.type === type || c.type === 'both');
  },
}));

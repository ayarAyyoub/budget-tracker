import { create } from 'zustand';
import { Settings } from '../types';
import { SettingsService } from '../services/database/settingsService';

interface SettingsStore {
  settings: Settings;
  isLoaded: boolean;

  fetchSettings: () => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  formatAmount: (amount: number) => string;
}

const defaultSettings: Settings = {
  currency: 'MAD',
  currencySymbol: 'DH',
  theme: 'auto',
  language: 'fr',
  notifications: true,
  monthlyBudget: 5000,
  firstDayOfWeek: 1,
  hasCompletedOnboarding: false,
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: defaultSettings,
  isLoaded: false,

  fetchSettings: async () => {
    try {
      const data = await SettingsService.getAll();
      set({ settings: data, isLoaded: true });
    } catch {
      set({ isLoaded: true });
    }
  },

  updateSettings: async (updates) => {
    await SettingsService.update(updates);
    set(state => ({ settings: { ...state.settings, ...updates } }));
  },

  formatAmount: (amount) => {
    const { settings } = get();
    return `${amount.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${settings.currencySymbol}`;
  },
}));

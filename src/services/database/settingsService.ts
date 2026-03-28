import * as SQLite from 'expo-sqlite';
import { Settings } from '../../types';

let _db: SQLite.SQLiteDatabase | null = null;

export const setSettingsDatabase = (db: SQLite.SQLiteDatabase) => {
  _db = db;
};

const getDb = () => {
  if (!_db) throw new Error('Database not initialized');
  return _db;
};

export const SettingsService = {
  async getAll(): Promise<Settings> {
    const db = getDb();
    const rows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM settings'
    );
    const map: Record<string, string> = {};
    rows.forEach(r => (map[r.key] = r.value));

    return {
      currency: map.currency ?? 'MAD',
      currencySymbol: map.currencySymbol ?? 'DH',
      theme: (map.theme as Settings['theme']) ?? 'auto',
      language: (map.language as Settings['language']) ?? 'fr',
      notifications: map.notifications === 'true',
      monthlyBudget: parseFloat(map.monthlyBudget ?? '5000'),
      firstDayOfWeek: parseInt(map.firstDayOfWeek ?? '1') as 0 | 1,
      hasCompletedOnboarding: map.hasCompletedOnboarding === 'true',
    };
  },

  async set(key: keyof Settings, value: any): Promise<void> {
    const db = getDb();
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      [key, String(value)]
    );
  },

  async update(updates: Partial<Settings>): Promise<void> {
    for (const [key, value] of Object.entries(updates)) {
      await this.set(key as keyof Settings, value);
    }
  },
};

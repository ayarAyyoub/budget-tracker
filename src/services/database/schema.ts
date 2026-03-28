import * as SQLite from 'expo-sqlite';
import * as Localization from 'expo-localization';
import { DEFAULT_CATEGORIES } from '../../constants';

const CURRENCY_MAP: Record<string, { code: string; symbol: string }> = {
  MAD: { code: 'MAD', symbol: 'DH' },
  EUR: { code: 'EUR', symbol: '€' },
  USD: { code: 'USD', symbol: '$' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'CA$' },
  AUD: { code: 'AUD', symbol: 'A$' },
  CHF: { code: 'CHF', symbol: 'CHF' },
  JPY: { code: 'JPY', symbol: '¥' },
  CNY: { code: 'CNY', symbol: '¥' },
  INR: { code: 'INR', symbol: '₹' },
  BRL: { code: 'BRL', symbol: 'R$' },
  MXN: { code: 'MXN', symbol: 'MX$' },
  SAR: { code: 'SAR', symbol: '﷼' },
  AED: { code: 'AED', symbol: 'د.إ' },
  TRY: { code: 'TRY', symbol: '₺' },
  RUB: { code: 'RUB', symbol: '₽' },
  KRW: { code: 'KRW', symbol: '₩' },
  SEK: { code: 'SEK', symbol: 'kr' },
  NOK: { code: 'NOK', symbol: 'kr' },
  DKK: { code: 'DKK', symbol: 'kr' },
};

const LANGUAGE_WHITELIST = new Set(['fr', 'en', 'ar']);

const getDeviceDefaults = (): { currency: string; currencySymbol: string; language: string } => {
  try {
    const locales = Localization.getLocales();
    const locale = locales[0];
    const rawLang = locale?.languageCode ?? 'en';
    const language = LANGUAGE_WHITELIST.has(rawLang) ? rawLang : 'en';
    const rawCurrency = locale?.currencyCode ?? 'USD';
    const matched = CURRENCY_MAP[rawCurrency];
    return {
      currency: matched ? matched.code : 'USD',
      currencySymbol: matched ? matched.symbol : '$',
      language,
    };
  } catch {
    return { currency: 'USD', currencySymbol: '$', language: 'en' };
  }
};

export const initDatabase = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  // Pragmas must run outside transactions, one at a time
  await db.runAsync('PRAGMA journal_mode = WAL');
  await db.runAsync('PRAGMA foreign_keys = ON');

  // DDL — each statement separately
  await db.runAsync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      category_icon TEXT NOT NULL,
      category_color TEXT NOT NULL,
      date TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.runAsync(
    'CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date)'
  );
  await db.runAsync(
    'CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id)'
  );
  await db.runAsync(
    'CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type)'
  );

  await db.runAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL,
      budget_limit REAL,
      is_default INTEGER DEFAULT 0,
      display_order INTEGER DEFAULT 0
    )
  `);

  await db.runAsync(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  await db.runAsync(`
    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      total_budget REAL NOT NULL DEFAULT 0,
      category_budgets TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  await db.runAsync(
    'CREATE INDEX IF NOT EXISTS idx_budgets_start ON budgets(start_date)'
  );
  await db.runAsync(
    'CREATE INDEX IF NOT EXISTS idx_budgets_end ON budgets(end_date)'
  );

  await seedDefaultCategories(db);
  await seedDefaultSettings(db);
};

const seedDefaultCategories = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  const existing = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM categories'
  );
  if (existing && existing.count > 0) return;

  await db.withTransactionAsync(async () => {
    for (const cat of DEFAULT_CATEGORIES) {
      await db.runAsync(
        `INSERT OR IGNORE INTO categories (id, name, icon, color, type, is_default, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [cat.id, cat.name, cat.icon, cat.color, cat.type, cat.isDefault ? 1 : 0, cat.order]
      );
    }
  });
};

const seedDefaultSettings = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  const deviceDefaults = getDeviceDefaults();
  const defaults: Record<string, string> = {
    currency: deviceDefaults.currency,
    currencySymbol: deviceDefaults.currencySymbol,
    theme: 'auto',
    language: deviceDefaults.language,
    notifications: 'true',
    monthlyBudget: '5000',
    firstDayOfWeek: '1',
    hasCompletedOnboarding: 'false',
  };

  await db.withTransactionAsync(async () => {
    for (const [key, value] of Object.entries(defaults)) {
      await db.runAsync(
        'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
        [key, value]
      );
    }
  });
};

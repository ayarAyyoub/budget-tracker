import * as SQLite from 'expo-sqlite';
import { Category } from '../../types';

let _db: SQLite.SQLiteDatabase | null = null;

export const setCategoryDatabase = (db: SQLite.SQLiteDatabase) => {
  _db = db;
};

const getDb = () => {
  if (!_db) throw new Error('Database not initialized');
  return _db;
};

const rowToCategory = (row: any): Category => ({
  id: row.id,
  name: row.name,
  icon: row.icon,
  color: row.color,
  type: row.type,
  budgetLimit: row.budget_limit ?? undefined,
  isDefault: row.is_default === 1,
  order: row.display_order,
});

export const CategoryService = {
  async getAll(): Promise<Category[]> {
    const db = getDb();
    const rows = await db.getAllAsync<any>(
      'SELECT * FROM categories ORDER BY display_order ASC'
    );
    return rows.map(rowToCategory);
  },

  async getByType(type: 'expense' | 'income'): Promise<Category[]> {
    const db = getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT * FROM categories WHERE type = ? OR type = 'both' ORDER BY display_order ASC`,
      [type]
    );
    return rows.map(rowToCategory);
  },

  async create(category: Category): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO categories (id, name, icon, color, type, budget_limit, is_default, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category.id,
        category.name,
        category.icon,
        category.color,
        category.type,
        category.budgetLimit ?? null,
        category.isDefault ? 1 : 0,
        category.order,
      ]
    );
  },

  async update(id: string, updates: Partial<Category>): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `UPDATE categories SET
        name = COALESCE(?, name),
        icon = COALESCE(?, icon),
        color = COALESCE(?, color),
        budget_limit = ?
       WHERE id = ?`,
      [
        updates.name ?? null,
        updates.icon ?? null,
        updates.color ?? null,
        updates.budgetLimit ?? null,
        id,
      ]
    );
  },

  async delete(id: string): Promise<void> {
    const db = getDb();
    await db.runAsync(
      'DELETE FROM categories WHERE id = ? AND is_default = 0',
      [id]
    );
  },
};

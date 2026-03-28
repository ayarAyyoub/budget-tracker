import * as SQLite from 'expo-sqlite';
import { Budget } from '../../types';

let _db: SQLite.SQLiteDatabase | null = null;

export const setBudgetDatabase = (db: SQLite.SQLiteDatabase) => {
  _db = db;
};

const getDb = () => {
  if (!_db) throw new Error('Database not initialized');
  return _db;
};

const rowToBudget = (row: any): Budget => ({
  id: row.id,
  name: row.name,
  startDate: row.start_date,
  endDate: row.end_date,
  totalBudget: row.total_budget,
  categoryBudgets: JSON.parse(row.category_budgets || '{}'),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const BudgetService = {
  async getAll(): Promise<Budget[]> {
    const db = getDb();
    const rows = await db.getAllAsync<any>(
      'SELECT * FROM budgets ORDER BY start_date DESC'
    );
    return rows.map(rowToBudget);
  },

  async getById(id: string): Promise<Budget | null> {
    const db = getDb();
    const row = await db.getFirstAsync<any>('SELECT * FROM budgets WHERE id = ?', [id]);
    return row ? rowToBudget(row) : null;
  },

  async getActive(date: string): Promise<Budget | null> {
    const db = getDb();
    const row = await db.getFirstAsync<any>(
      'SELECT * FROM budgets WHERE start_date <= ? AND end_date >= ? ORDER BY start_date DESC LIMIT 1',
      [date, date]
    );
    return row ? rowToBudget(row) : null;
  },

  async create(budget: Budget): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO budgets (id, name, start_date, end_date, total_budget, category_budgets, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        budget.id,
        budget.name,
        budget.startDate,
        budget.endDate,
        budget.totalBudget,
        JSON.stringify(budget.categoryBudgets),
        budget.createdAt,
        budget.updatedAt,
      ]
    );
  },

  async update(id: string, updates: Partial<Budget>): Promise<void> {
    const db = getDb();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE budgets SET
        name = COALESCE(?, name),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        total_budget = COALESCE(?, total_budget),
        category_budgets = COALESCE(?, category_budgets),
        updated_at = ?
       WHERE id = ?`,
      [
        updates.name ?? null,
        updates.startDate ?? null,
        updates.endDate ?? null,
        updates.totalBudget ?? null,
        updates.categoryBudgets ? JSON.stringify(updates.categoryBudgets) : null,
        now,
        id,
      ]
    );
  },

  async delete(id: string): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM budgets WHERE id = ?', [id]);
  },
};

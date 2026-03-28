import * as SQLite from 'expo-sqlite';
import { Transaction } from '../../types';

let _db: SQLite.SQLiteDatabase | null = null;

export const setDatabase = (db: SQLite.SQLiteDatabase) => {
  _db = db;
};

const getDb = (): SQLite.SQLiteDatabase => {
  if (!_db) throw new Error('Database not initialized');
  return _db;
};

const rowToTransaction = (row: any): Transaction => ({
  id: row.id,
  type: row.type,
  amount: row.amount,
  category: row.category_id,
  categoryName: row.category_name,
  categoryIcon: row.category_icon,
  categoryColor: row.category_color,
  date: row.date,
  note: row.note ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const TransactionService = {
  async getAll(startDate?: string, endDate?: string): Promise<Transaction[]> {
    const db = getDb();
    let query = 'SELECT * FROM transactions';
    const params: string[] = [];

    if (startDate && endDate) {
      query += ' WHERE date >= ? AND date <= ?';
      params.push(startDate, endDate);
    } else if (startDate) {
      query += ' WHERE date >= ?';
      params.push(startDate);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const rows = await db.getAllAsync<any>(query, params);
    return rows.map(rowToTransaction);
  },

  async getById(id: string): Promise<Transaction | null> {
    const db = getDb();
    const row = await db.getFirstAsync<any>(
      'SELECT * FROM transactions WHERE id = ?',
      [id]
    );
    return row ? rowToTransaction(row) : null;
  },

  async create(transaction: Transaction): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO transactions (id, type, amount, category_id, category_name, category_icon, category_color, date, note, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        transaction.id,
        transaction.type,
        transaction.amount,
        transaction.category,
        transaction.categoryName,
        transaction.categoryIcon,
        transaction.categoryColor,
        transaction.date,
        transaction.note ?? null,
        transaction.createdAt,
        transaction.updatedAt,
      ]
    );
  },

  async update(id: string, updates: Partial<Transaction>): Promise<void> {
    const db = getDb();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE transactions SET
        type = COALESCE(?, type),
        amount = COALESCE(?, amount),
        category_id = COALESCE(?, category_id),
        category_name = COALESCE(?, category_name),
        category_icon = COALESCE(?, category_icon),
        category_color = COALESCE(?, category_color),
        date = COALESCE(?, date),
        note = ?,
        updated_at = ?
       WHERE id = ?`,
      [
        updates.type ?? null,
        updates.amount ?? null,
        updates.category ?? null,
        updates.categoryName ?? null,
        updates.categoryIcon ?? null,
        updates.categoryColor ?? null,
        updates.date ?? null,
        updates.note ?? null,
        now,
        id,
      ]
    );
  },

  async delete(id: string): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
  },

  async getByMonth(monthYear: string): Promise<Transaction[]> {
    const db = getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT * FROM transactions WHERE strftime('%Y-%m', date) = ?
       ORDER BY date DESC, created_at DESC`,
      [monthYear]
    );
    return rows.map(rowToTransaction);
  },

  async getSummaryByCategory(startDate: string, endDate: string): Promise<Array<{
    categoryId: string;
    categoryName: string;
    categoryColor: string;
    categoryIcon: string;
    total: number;
    count: number;
    type: string;
  }>> {
    const db = getDb();
    return db.getAllAsync<any>(
      `SELECT category_id as categoryId, category_name as categoryName,
              category_color as categoryColor, category_icon as categoryIcon,
              type, SUM(amount) as total, COUNT(*) as count
       FROM transactions
       WHERE date >= ? AND date <= ?
       GROUP BY category_id, type
       ORDER BY total DESC`,
      [startDate, endDate]
    );
  },

  async getDailyTotals(startDate: string, endDate: string): Promise<Array<{
    date: string;
    income: number;
    expense: number;
  }>> {
    const db = getDb();
    return db.getAllAsync<any>(
      `SELECT date,
        SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as expense
       FROM transactions
       WHERE date >= ? AND date <= ?
       GROUP BY date
       ORDER BY date ASC`,
      [startDate, endDate]
    );
  },
};

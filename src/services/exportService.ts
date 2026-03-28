import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { format } from 'date-fns';
import { Transaction } from '../types';

const sanitizeCSVField = (value: string | number | undefined): string => {
  if (value === undefined || value === null) return '';
  const str = String(value);
  // Wrap in quotes if contains comma, quote, or newline
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportToCSV = async (
  transactions: Transaction[],
  currencySymbol: string
): Promise<void> => {
  const isSharingAvailable = await Sharing.isAvailableAsync();
  if (!isSharingAvailable) {
    throw new Error('Sharing is not available on this device');
  }

  const header = ['Date', 'Type', 'Category', 'Amount', 'Currency', 'Note', 'Created At'].join(',');

  const rows = transactions.map(t =>
    [
      sanitizeCSVField(t.date),
      sanitizeCSVField(t.type),
      sanitizeCSVField(t.categoryName),
      sanitizeCSVField(t.amount),
      sanitizeCSVField(currencySymbol),
      sanitizeCSVField(t.note ?? ''),
      sanitizeCSVField(format(new Date(t.createdAt), 'yyyy-MM-dd HH:mm:ss')),
    ].join(',')
  );

  const csv = [header, ...rows].join('\n');
  const fileName = `budget-tracker-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  const fileUri = FileSystem.documentDirectory + fileName;

  await FileSystem.writeAsStringAsync(fileUri, csv, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  await Sharing.shareAsync(fileUri, {
    mimeType: 'text/csv',
    dialogTitle: 'Export Transactions',
    UTI: 'public.comma-separated-values-text',
  });
};

export const exportToJSON = async (transactions: Transaction[]): Promise<void> => {
  const isSharingAvailable = await Sharing.isAvailableAsync();
  if (!isSharingAvailable) {
    throw new Error('Sharing is not available on this device');
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    totalTransactions: transactions.length,
    transactions,
  };

  const json = JSON.stringify(payload, null, 2);
  const fileName = `budget-tracker-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
  const fileUri = FileSystem.documentDirectory + fileName;

  await FileSystem.writeAsStringAsync(fileUri, json, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  await Sharing.shareAsync(fileUri, {
    mimeType: 'application/json',
    dialogTitle: 'Export Backup',
    UTI: 'public.json',
  });
};

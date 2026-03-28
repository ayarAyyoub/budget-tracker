import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Alert,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO, isToday, isYesterday, isThisWeek } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme';
import { useTransactionStore } from '../store/transactionStore';
import { Transaction } from '../types';
import { TransactionCard } from '../components/common/TransactionCard';
import { TransactionSkeleton } from '../components/common/SkeletonLoader';
import { EmptyState } from '../components/common/EmptyState';
import { PressableScale } from '../components/common/PressableScale';
import { Spacing, BorderRadius } from '../constants';

interface Props {
  navigation: any;
}

const getDateLabel = (dateStr: string): string => {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  if (isThisWeek(date)) return format(date, 'EEEE');
  return format(date, 'MMMM d, yyyy');
};

export const TransactionsScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const transactions = useTransactionStore(s => s.transactions);
  const isLoading = useTransactionStore(s => s.isLoading);
  const fetchTransactions = useTransactionStore(s => s.fetchTransactions);
  const deleteTransaction = useTransactionStore(s => s.deleteTransaction);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const matchType = filterType === 'all' || t.type === filterType;
      const matchSearch =
        !search ||
        t.categoryName.toLowerCase().includes(search.toLowerCase()) ||
        t.note?.toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    });
  }, [transactions, filterType, search]);

  const sections = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filtered.forEach(t => {
      const label = getDateLabel(t.date);
      if (!groups[label]) groups[label] = [];
      groups[label].push(t);
    });
    return Object.entries(groups).map(([title, data]) => ({ title, data }));
  }, [filtered]);

  const handleDelete = useCallback((transaction: Transaction) => {
    Alert.alert('Delete Transaction', `Delete "${transaction.categoryName}" for ${transaction.amount}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteTransaction(transaction.id);
        },
      },
    ]);
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Transactions</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Ionicons name="search-outline" size={18} color={theme.colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder="Search transactions..."
          placeholderTextColor={theme.colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <PressableScale
            onPress={() => setSearch('')}
            accessibilityLabel="Clear search"
            accessibilityRole="button"
          >
            <Ionicons name="close-circle" size={18} color={theme.colors.textSecondary} />
          </PressableScale>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {(['all', 'expense', 'income'] as const).map(f => (
          <PressableScale
            key={f}
            style={[
              styles.filterTab,
              {
                backgroundColor: filterType === f ? theme.colors.primary : theme.colors.surface,
                borderColor: filterType === f ? theme.colors.primary : theme.colors.border,
              },
            ]}
            onPress={() => setFilterType(f)}
          >
            <Text
              style={[
                styles.filterTabText,
                { color: filterType === f ? '#fff' : theme.colors.textSecondary },
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </PressableScale>
        ))}
      </View>

      {isLoading ? (
        <View>
          {Array.from({ length: 8 }).map((_, i) => <TransactionSkeleton key={i} />)}
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TransactionCard
              transaction={item}
              onPress={t => navigation.navigate('AddTransaction', { transaction: t })}
              onLongPress={handleDelete}
              showDate={false}
            />
          )}
          renderSectionHeader={({ section }) => (
            <View style={[styles.sectionHeader, { backgroundColor: theme.colors.background }]}>
              <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
                {section.title}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title={search ? 'No results found' : 'No transactions'}
              subtitle={search ? 'Try a different search term' : 'Add your first transaction using the + button'}
            />
          }
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled
          initialNumToRender={20}
          maxToRenderPerBatch={20}
          updateCellsBatchingPeriod={50}
          windowSize={10}
          removeClippedSubviews
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  title: { fontSize: 28, fontWeight: '700' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 15 },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: 8,
    marginBottom: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterTabText: { fontSize: 13, fontWeight: '500' },
  sectionHeader: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  sectionTitle: { fontSize: 13, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
});

import React, { useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { useTheme } from '../theme';
import { useTransactionStore } from '../store/transactionStore';
import { useSettingsStore } from '../store/settingsStore';
import { AnimatedCard } from '../components/common/AnimatedCard';
import { CircularProgress } from '../components/common/CircularProgress';
import { TransactionCard } from '../components/common/TransactionCard';
import { PressableScale } from '../components/common/PressableScale';
import { SkeletonLoader, TransactionSkeleton } from '../components/common/SkeletonLoader';
import { EmptyState } from '../components/common/EmptyState';
import { Spacing, BorderRadius } from '../constants';

interface Props {
  navigation: any;
}

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const transactions = useTransactionStore(s => s.transactions);
  const isLoading = useTransactionStore(s => s.isLoading);
  const fetchCurrentMonth = useTransactionStore(s => s.fetchCurrentMonth);
  const settings = useSettingsStore(s => s.settings);
  const formatAmount = useSettingsStore(s => s.formatAmount);

  const now = new Date();
  const monthLabel = format(now, 'MMMM yyyy');

  useEffect(() => {
    fetchCurrentMonth();
  }, [fetchCurrentMonth]);

  const { totalIncome, totalExpenses, balance, categoryBreakdown } = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    const catMap: Record<string, { name: string; color: string; icon: string; total: number }> = {};

    for (const t of transactions) {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
        if (!catMap[t.category]) {
          catMap[t.category] = { name: t.categoryName, color: t.categoryColor, icon: t.categoryIcon, total: 0 };
        }
        catMap[t.category].total += t.amount;
      }
    }

    const balance = totalIncome - totalExpenses;
    const categoryBreakdown = Object.entries(catMap)
      .sort(([, a], [, b]) => b.total - a.total)
      .slice(0, 4);

    return { totalIncome, totalExpenses, balance, categoryBreakdown };
  }, [transactions]);

  const budgetProgress = settings.monthlyBudget > 0 ? totalExpenses / settings.monthlyBudget : 0;
  const budgetRemaining = settings.monthlyBudget - totalExpenses;

  const recentTransactions = useMemo(() => transactions.slice(0, 8), [transactions]);

  const onRefresh = useCallback(async () => {
    await fetchCurrentMonth();
  }, [fetchCurrentMonth]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={theme.colors.primary} />
        }
        contentContainerStyle={styles.scroll}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
              {monthLabel}
            </Text>
            <Text style={[styles.appTitle, { color: theme.colors.text }]}>Budget Tracker</Text>
          </View>
          <PressableScale
            onPress={() => navigation.navigate('Settings')}
            style={[styles.avatarBtn, { backgroundColor: theme.colors.primary + '15' }]}
            accessibilityLabel="Open settings"
            accessibilityRole="button"
          >
            <Ionicons name="settings-outline" size={22} color={theme.colors.primary} />
          </PressableScale>
        </View>

        {/* Budget Overview Card */}
        <AnimatedCard delay={0} style={[styles.budgetCard, { backgroundColor: theme.colors.primary }]}>
          <View style={styles.budgetCardInner}>
            <View style={styles.budgetLeft}>
              {isLoading ? (
                <>
                  <SkeletonLoader width={120} height={36} borderRadius={6} style={{ marginBottom: 8 }} />
                  <SkeletonLoader width={160} height={16} borderRadius={4} style={{ marginBottom: 4 }} />
                  <SkeletonLoader width={100} height={14} borderRadius={4} />
                </>
              ) : (
                <>
                  <Text style={styles.budgetBalance}>{formatAmount(Math.abs(balance))}</Text>
                  <Text style={styles.budgetBalanceLabel}>
                    {balance >= 0 ? 'Available Balance' : 'Over Budget'}
                  </Text>
                  <View style={styles.budgetStats}>
                    <View style={styles.budgetStat}>
                      <Ionicons name="arrow-down-circle" size={14} color="#6EE7B7" />
                      <Text style={styles.budgetStatText}>{formatAmount(totalIncome)}</Text>
                    </View>
                    <View style={styles.budgetStat}>
                      <Ionicons name="arrow-up-circle" size={14} color="#FCA5A5" />
                      <Text style={styles.budgetStatText}>{formatAmount(totalExpenses)}</Text>
                    </View>
                  </View>
                </>
              )}
            </View>
            <CircularProgress
              size={110}
              strokeWidth={10}
              progress={budgetProgress}
              color={budgetProgress > 0.9 ? '#F87171' : '#A5F3FC'}
              backgroundColor="rgba(255,255,255,0.2)"
              centerText={`${Math.round(budgetProgress * 100)}%`}
              centerSubText="used"
              textColor="#fff"
            />
          </View>

          {/* Budget bar */}
          <View style={styles.budgetBarContainer}>
            <View style={[styles.budgetBarBg, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <View
                style={[
                  styles.budgetBarFill,
                  {
                    width: `${Math.min(budgetProgress * 100, 100)}%`,
                    backgroundColor: budgetProgress > 0.9 ? '#F87171' : '#A5F3FC',
                  },
                ]}
              />
            </View>
            <Text style={styles.budgetBarLabel}>
              {formatAmount(budgetRemaining)} remaining of {formatAmount(settings.monthlyBudget)}
            </Text>
          </View>
        </AnimatedCard>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <AnimatedCard delay={100} style={[styles.statCard, { flex: 1 }]}>
            <View style={[styles.statIcon, { backgroundColor: theme.colors.success + '15' }]}>
              <Ionicons name="trending-up" size={20} color={theme.colors.success} />
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Income</Text>
            {isLoading ? (
              <SkeletonLoader width="80%" height={20} borderRadius={4} />
            ) : (
              <Text style={[styles.statValue, { color: theme.colors.success }]} numberOfLines={1}>
                {formatAmount(totalIncome)}
              </Text>
            )}
          </AnimatedCard>

          <AnimatedCard delay={150} style={[styles.statCard, { flex: 1 }]}>
            <View style={[styles.statIcon, { backgroundColor: theme.colors.danger + '15' }]}>
              <Ionicons name="trending-down" size={20} color={theme.colors.danger} />
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Expenses</Text>
            {isLoading ? (
              <SkeletonLoader width="80%" height={20} borderRadius={4} />
            ) : (
              <Text style={[styles.statValue, { color: theme.colors.danger }]} numberOfLines={1}>
                {formatAmount(totalExpenses)}
              </Text>
            )}
          </AnimatedCard>

          <AnimatedCard delay={200} style={[styles.statCard, { flex: 1 }]}>
            <View style={[styles.statIcon, { backgroundColor: theme.colors.primary + '15' }]}>
              <Ionicons name="receipt-outline" size={20} color={theme.colors.primary} />
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Txns</Text>
            {isLoading ? (
              <SkeletonLoader width="60%" height={20} borderRadius={4} />
            ) : (
              <Text style={[styles.statValue, { color: theme.colors.text }]}>
                {transactions.length}
              </Text>
            )}
          </AnimatedCard>
        </View>

        {/* Top Categories */}
        {categoryBreakdown.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Top Spending</Text>
              <PressableScale onPress={() => navigation.navigate('Statistics')}>
                <Text style={[styles.seeAll, { color: theme.colors.primary }]}>See all</Text>
              </PressableScale>
            </View>
            <AnimatedCard delay={250} style={styles.categoriesCard}>
              {categoryBreakdown.map(([id, cat], idx) => {
                const pct = totalExpenses > 0 ? cat.total / totalExpenses : 0;
                return (
                  <View key={id} style={[styles.categoryRow, idx > 0 && { marginTop: 12 }]}>
                    <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                    <Text style={[styles.categoryRowName, { color: theme.colors.text }]} numberOfLines={1}>
                      {cat.name}
                    </Text>
                    <View style={styles.categoryBarWrap}>
                      <View style={[styles.categoryBarBg, { backgroundColor: theme.colors.border }]}>
                        <View
                          style={[
                            styles.categoryBarFill,
                            { width: `${pct * 100}%`, backgroundColor: cat.color },
                          ]}
                        />
                      </View>
                    </View>
                    <Text style={[styles.categoryRowAmount, { color: theme.colors.textSecondary }]}>
                      {formatAmount(cat.total)}
                    </Text>
                  </View>
                );
              })}
            </AnimatedCard>
          </>
        )}

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recent</Text>
          <PressableScale onPress={() => navigation.navigate('Transactions')}>
            <Text style={[styles.seeAll, { color: theme.colors.primary }]}>See all</Text>
          </PressableScale>
        </View>

        <AnimatedCard delay={300} style={styles.transactionsCard}>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <TransactionSkeleton key={i} />)
          ) : recentTransactions.length === 0 ? (
            <EmptyState
              icon="receipt-outline"
              title="No transactions yet"
              subtitle="Tap + to add your first transaction"
            />
          ) : (
            recentTransactions.map(t => (
              <TransactionCard
                key={t.id}
                transaction={t}
                onPress={() => navigation.navigate('AddTransaction', { transaction: t })}
              />
            ))
          )}
        </AnimatedCard>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <PressableScale
        style={[styles.fab, { backgroundColor: theme.colors.primary, shadowColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('AddTransaction')}
        scaleValue={0.92}
        accessibilityLabel="Add new transaction"
        accessibilityRole="button"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </PressableScale>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  greeting: { fontSize: 14 },
  appTitle: { fontSize: 24, fontWeight: '700' },
  avatarBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetCard: {
    padding: 20,
    borderRadius: 24,
    marginBottom: Spacing.md,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  budgetCardInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  budgetLeft: { flex: 1 },
  budgetBalance: { fontSize: 32, fontWeight: '700', color: '#fff' },
  budgetBalanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2, marginBottom: 8 },
  budgetStats: { flexDirection: 'row', gap: 12 },
  budgetStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  budgetStatText: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' },
  budgetBarContainer: { gap: 6 },
  budgetBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  budgetBarFill: { height: '100%', borderRadius: 3 },
  budgetBarLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  statCard: { padding: 12, gap: 6 },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: { fontSize: 12 },
  statValue: { fontSize: 15, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  sectionTitle: { fontSize: 17, fontWeight: '600' },
  seeAll: { fontSize: 14 },
  categoriesCard: { padding: 16, marginBottom: Spacing.md },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryDot: { width: 8, height: 8, borderRadius: 4 },
  categoryRowName: { fontSize: 13, width: 80 },
  categoryBarWrap: { flex: 1 },
  categoryBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  categoryBarFill: { height: '100%', borderRadius: 3 },
  categoryRowAmount: { fontSize: 12, width: 70, textAlign: 'right' },
  transactionsCard: { padding: 0, overflow: 'hidden' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
});

import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear, parseISO } from 'date-fns';
import { useTheme } from '../theme';
import { useTransactionStore } from '../store/transactionStore';
import { useSettingsStore } from '../store/settingsStore';
import { AnimatedCard } from '../components/common/AnimatedCard';
import { PressableScale } from '../components/common/PressableScale';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { Spacing, BorderRadius } from '../constants';

type Period = 'week' | 'month' | 'year';

interface Props {
  navigation: any;
}

export const StatisticsScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const transactions = useTransactionStore(s => s.transactions);
  const fetchTransactions = useTransactionStore(s => s.fetchTransactions);
  const formatAmount = useSettingsStore(s => s.formatAmount);
  const [period, setPeriod] = useState<Period>('month');

  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'week':
        return {
          startDate: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
          endDate: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        };
      case 'year':
        return {
          startDate: format(startOfYear(now), 'yyyy-MM-dd'),
          endDate: format(endOfYear(now), 'yyyy-MM-dd'),
        };
      default:
        return {
          startDate: format(startOfMonth(now), 'yyyy-MM-dd'),
          endDate: format(endOfMonth(now), 'yyyy-MM-dd'),
        };
    }
  }, [period]);

  useEffect(() => {
    fetchTransactions(startDate, endDate);
  }, [startDate, endDate, fetchTransactions]);

  const { totalIncome, totalExpenses, categoryStats, dailyData, maxDailyValue, avgDaily } = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const catMap: Record<string, {
      name: string; color: string; icon: string; total: number; count: number;
    }> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (!catMap[t.category]) {
          catMap[t.category] = { name: t.categoryName, color: t.categoryColor, icon: t.categoryIcon, total: 0, count: 0 };
        }
        catMap[t.category].total += t.amount;
        catMap[t.category].count++;
      });
    const categoryStats = Object.entries(catMap).sort(([, a], [, b]) => b.total - a.total);

    // Daily data for bar chart
    const dailyMap: Record<string, { income: number; expense: number }> = {};
    transactions.forEach(t => {
      if (!dailyMap[t.date]) dailyMap[t.date] = { income: 0, expense: 0 };
      if (t.type === 'income') dailyMap[t.date].income += t.amount;
      else dailyMap[t.date].expense += t.amount;
    });
    const dailyData = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14); // last 14 data points

    const maxDailyValue = Math.max(...dailyData.map(([, d]) => Math.max(d.income, d.expense)), 1);
    const avgDaily = dailyData.length > 0 ? totalExpenses / dailyData.length : 0;

    return { totalIncome, totalExpenses, categoryStats, dailyData, maxDailyValue, avgDaily };
  }, [transactions]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Statistics</Text>

        {/* Period Selector */}
        <View style={[styles.periodRow, { backgroundColor: theme.colors.surface }]}>
          {(['week', 'month', 'year'] as Period[]).map(p => (
            <PressableScale
              key={p}
              style={[
                styles.periodBtn,
                period === p && { backgroundColor: theme.colors.primary },
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.periodBtnText,
                  { color: period === p ? '#fff' : theme.colors.textSecondary },
                ]}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </PressableScale>
          ))}
        </View>

        {/* Income vs Expense Overview Card */}
        <AnimatedCard delay={0} style={styles.overviewCard}>
          {/* Income row */}
          <View style={styles.overviewRow}>
            <View style={[styles.overviewIconWrap, { backgroundColor: theme.colors.success + '18' }]}>
              <Ionicons name="arrow-down-circle" size={22} color={theme.colors.success} />
            </View>
            <View style={styles.overviewMeta}>
              <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>Total Income</Text>
              <Text style={[styles.overviewAmount, { color: theme.colors.success }]}>
                {formatAmount(totalIncome)}
              </Text>
            </View>
            <View style={[styles.overviewBadge, { backgroundColor: theme.colors.success + '15' }]}>
              <Text style={[styles.overviewBadgeText, { color: theme.colors.success }]}>
                {totalIncome > 0 ? '+' : ''}{totalIncome > 0 && totalExpenses > 0 ? ((totalIncome / (totalIncome + totalExpenses)) * 100).toFixed(0) : '0'}%
              </Text>
            </View>
          </View>

          {/* Divider with comparison bar */}
          <View style={styles.comparisonBarWrap}>
            <View style={[styles.comparisonBarBg, { backgroundColor: theme.colors.border }]}>
              <View
                style={[
                  styles.comparisonBarIncome,
                  {
                    backgroundColor: theme.colors.success,
                    flex: totalIncome,
                  },
                ]}
              />
              <View
                style={[
                  styles.comparisonBarExpense,
                  {
                    backgroundColor: theme.colors.danger,
                    flex: totalExpenses,
                  },
                ]}
              />
            </View>
          </View>

          {/* Expense row */}
          <View style={styles.overviewRow}>
            <View style={[styles.overviewIconWrap, { backgroundColor: theme.colors.danger + '18' }]}>
              <Ionicons name="arrow-up-circle" size={22} color={theme.colors.danger} />
            </View>
            <View style={styles.overviewMeta}>
              <Text style={[styles.overviewLabel, { color: theme.colors.textSecondary }]}>Total Expenses</Text>
              <Text style={[styles.overviewAmount, { color: theme.colors.danger }]}>
                {formatAmount(totalExpenses)}
              </Text>
            </View>
            <View style={[styles.overviewBadge, { backgroundColor: theme.colors.danger + '15' }]}>
              <Text style={[styles.overviewBadgeText, { color: theme.colors.danger }]}>
                {totalExpenses > 0 && totalIncome > 0 ? ((totalExpenses / (totalIncome + totalExpenses)) * 100).toFixed(0) : '0'}%
              </Text>
            </View>
          </View>

          {/* Savings footer */}
          <View style={[styles.overviewFooter, { borderTopColor: theme.colors.border, backgroundColor: theme.colors.surfaceSecondary }]}>
            <View style={styles.overviewFooterItem}>
              <Text style={[styles.overviewFooterLabel, { color: theme.colors.textSecondary }]}>Net Savings</Text>
              <Text style={[
                styles.overviewFooterValue,
                { color: totalIncome - totalExpenses >= 0 ? theme.colors.success : theme.colors.danger },
              ]}>
                {totalIncome - totalExpenses >= 0 ? '+' : ''}{formatAmount(totalIncome - totalExpenses)}
              </Text>
            </View>
            <View style={[styles.overviewFooterDivider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.overviewFooterItem}>
              <Text style={[styles.overviewFooterLabel, { color: theme.colors.textSecondary }]}>Daily Avg</Text>
              <Text style={[styles.overviewFooterValue, { color: theme.colors.text }]}>
                {formatAmount(Math.round(avgDaily))}
              </Text>
            </View>
          </View>
        </AnimatedCard>

        {/* Daily Bar Chart */}
        {dailyData.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Daily Spending</Text>
            <AnimatedCard delay={200} style={styles.chartCard}>
              <View style={styles.barChart}>
                {dailyData.map(([date, data], idx) => {
                  const expenseHeight = (data.expense / maxDailyValue) * 80;
                  const incomeHeight = (data.income / maxDailyValue) * 80;
                  return (
                    <View key={date} style={styles.barGroup}>
                      <View style={styles.bars}>
                        {data.income > 0 && (
                          <View
                            style={[
                              styles.bar,
                              { height: incomeHeight, backgroundColor: theme.colors.success + '80' },
                            ]}
                          />
                        )}
                        <View
                          style={[
                            styles.bar,
                            { height: expenseHeight, backgroundColor: theme.colors.danger },
                          ]}
                        />
                      </View>
                      <Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>
                        {format(parseISO(date), 'd')}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <View style={styles.chartLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: theme.colors.danger }]} />
                  <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Expense</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: theme.colors.success + '80' }]} />
                  <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Income</Text>
                </View>
              </View>
            </AnimatedCard>
          </>
        )}

        {/* Category Breakdown */}
        {categoryStats.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Spending by Category</Text>
            <AnimatedCard delay={250} style={styles.categoriesCard}>
              {categoryStats.map(([id, cat], idx) => {
                const pct = totalExpenses > 0 ? (cat.total / totalExpenses) * 100 : 0;
                return (
                  <View key={id} style={[styles.catRow, idx > 0 && { marginTop: 16 }]}>
                    <CategoryIcon icon={cat.icon} color={cat.color} size={40} iconSize={20} />
                    <View style={styles.catContent}>
                      <View style={styles.catHeader}>
                        <Text style={[styles.catName, { color: theme.colors.text }]}>{cat.name}</Text>
                        <Text style={[styles.catAmount, { color: theme.colors.text }]}>
                          {formatAmount(cat.total)}
                        </Text>
                      </View>
                      <View style={styles.catBarWrap}>
                        <View style={[styles.catBarBg, { backgroundColor: theme.colors.border }]}>
                          <View
                            style={[styles.catBarFill, { width: `${pct}%`, backgroundColor: cat.color }]}
                          />
                        </View>
                        <Text style={[styles.catPct, { color: theme.colors.textSecondary }]}>
                          {pct.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </AnimatedCard>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md },
  title: { fontSize: 28, fontWeight: '700', marginBottom: Spacing.md },
  periodRow: {
    flexDirection: 'row',
    borderRadius: BorderRadius.xl,
    padding: 4,
    marginBottom: Spacing.md,
    gap: 4,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
  },
  periodBtnText: { fontSize: 14, fontWeight: '600' },
  overviewCard: { padding: 0, overflow: 'hidden', marginBottom: Spacing.md },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  overviewIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewMeta: { flex: 1 },
  overviewLabel: { fontSize: 12, fontWeight: '500', marginBottom: 3 },
  overviewAmount: { fontSize: 20, fontWeight: '700', letterSpacing: -0.5 },
  overviewBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  overviewBadgeText: { fontSize: 13, fontWeight: '700' },
  comparisonBarWrap: { paddingHorizontal: 16, marginVertical: 2 },
  comparisonBarBg: {
    height: 4,
    borderRadius: 2,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  comparisonBarIncome: { height: '100%' },
  comparisonBarExpense: { height: '100%' },
  overviewFooter: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
  },
  overviewFooterItem: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
  },
  overviewFooterDivider: { width: StyleSheet.hairlineWidth },
  overviewFooterLabel: { fontSize: 12, fontWeight: '500', marginBottom: 4 },
  overviewFooterValue: { fontSize: 16, fontWeight: '700' },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginTop: Spacing.md, marginBottom: Spacing.sm },
  chartCard: { padding: 16, marginBottom: Spacing.md },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    gap: 4,
    marginBottom: 8,
  },
  barGroup: { flex: 1, alignItems: 'center', gap: 4 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 1, height: 80 },
  bar: { width: 6, borderRadius: 3, minHeight: 2 },
  barLabel: { fontSize: 9 },
  chartLegend: { flexDirection: 'row', gap: 16, justifyContent: 'center', marginTop: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12 },
  categoriesCard: { padding: 16, marginBottom: Spacing.md },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catContent: { flex: 1 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { fontSize: 14, fontWeight: '500' },
  catAmount: { fontSize: 14, fontWeight: '600' },
  catBarWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catBarBg: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 3 },
  catPct: { fontSize: 11, width: 36, textAlign: 'right' },
});

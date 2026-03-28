import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, addMonths, parseISO } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme';
import { useBudgetStore } from '../store/budgetStore';
import { Category } from '../types';
import { useCategoryStore } from '../store/categoryStore';
import { useTransactionStore } from '../store/transactionStore';
import { useSettingsStore } from '../store/settingsStore';
import { Budget } from '../types';
import { DateStepperPicker } from '../components/budget/DateStepperPicker';
import { BudgetCategoryRow } from '../components/budget/BudgetCategoryRow';
import { AnimatedCard } from '../components/common/AnimatedCard';
import { PressableScale } from '../components/common/PressableScale';
import { EmptyState } from '../components/common/EmptyState';
import { Spacing, BorderRadius } from '../constants';

// Stable wrapper so BudgetCategoryRow never re-renders from inline arrow changes
const CategoryBudgetRow = React.memo(({
  cat, idx, budgetAmount, spent, setCategoryBudgets, borderColor,
}: {
  cat: Category;
  idx: number;
  budgetAmount: number;
  spent: number;
  setCategoryBudgets: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  borderColor: string;
}) => {
  const handleChange = useCallback((val: number) => {
    setCategoryBudgets(prev => ({ ...prev, [cat.id]: val }));
  }, [cat.id, setCategoryBudgets]);

  return (
    <View>
      {idx > 0 && <View style={[{ height: StyleSheet.hairlineWidth }, { backgroundColor: borderColor }]} />}
      <BudgetCategoryRow
        category={cat}
        budgetAmount={budgetAmount}
        spent={spent}
        onChangeAmount={handleChange}
      />
    </View>
  );
});

interface Props {
  navigation: any;
  route?: { params?: { budgetId?: string } };
}

export const BudgetPlannerScreen: React.FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const budgets = useBudgetStore(s => s.budgets);
  const fetchBudgets = useBudgetStore(s => s.fetchBudgets);
  const addBudget = useBudgetStore(s => s.addBudget);
  const updateBudget = useBudgetStore(s => s.updateBudget);
  const deleteBudget = useBudgetStore(s => s.deleteBudget);
  const buildDefaultBudget = useBudgetStore(s => s.buildDefaultBudget);
  const categories = useCategoryStore(s => s.categories);
  const fetchTransactions = useTransactionStore(s => s.fetchTransactions);
  const transactions = useTransactionStore(s => s.transactions);
  const formatAmount = useSettingsStore(s => s.formatAmount);
  const settings = useSettingsStore(s => s.settings);

  const editingId = route?.params?.budgetId;
  const isEditing = !!editingId;

  // Form state
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(addMonths(new Date(), 1), 'yyyy-MM-dd'));
  const [totalBudget, setTotalBudget] = useState('');
  const [categoryBudgets, setCategoryBudgets] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<'list' | 'edit'>('list');
  const fetchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const debouncedFetch = useCallback((start: string, end: string) => {
    clearTimeout(fetchTimer.current);
    fetchTimer.current = setTimeout(() => fetchTransactions(start, end), 400);
  }, [fetchTransactions]);

  useEffect(() => {
    fetchBudgets();
    return () => clearTimeout(fetchTimer.current);
  }, []);

  useEffect(() => {
    if (editingId) {
      const b = budgets.find(x => x.id === editingId);
      if (b) loadBudget(b);
    }
  }, [editingId, budgets]);

  const loadBudget = useCallback((b: Budget) => {
    setName(b.name);
    setStartDate(b.startDate);
    setEndDate(b.endDate);
    setTotalBudget(b.totalBudget > 0 ? String(b.totalBudget) : '');
    setCategoryBudgets(b.categoryBudgets);
    setMode('edit');
    fetchTransactions(b.startDate, b.endDate);
  }, [fetchTransactions]);

  const startNewBudget = useCallback(() => {
    const def = buildDefaultBudget();
    setName(def.name);
    setStartDate(def.startDate);
    setEndDate(def.endDate);
    setTotalBudget('');
    setCategoryBudgets({});
    setMode('edit');
    fetchTransactions(def.startDate, def.endDate);
  }, [buildDefaultBudget, fetchTransactions]);

  const handleStartChange = useCallback((d: string) => {
    setStartDate(d);
    setEndDate(prev => {
      const newEnd = d >= prev ? format(addMonths(parseISO(d), 1), 'yyyy-MM-dd') : prev;
      debouncedFetch(d, newEnd);
      return newEnd;
    });
  }, [debouncedFetch]);

  const handleEndChange = useCallback((d: string) => {
    setEndDate(prev => {
      if (d <= startDate) return prev;
      debouncedFetch(startDate, d);
      return d;
    });
  }, [debouncedFetch, startDate]);

  const expenseCategories = useMemo(
    () => categories.filter(c => c.type === 'expense' || c.type === 'both'),
    [categories]
  );

  // Spending per category for the selected period
  const spendingMap = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [transactions]);

  const allocatedTotal = useMemo(
    () => Object.values(categoryBudgets).reduce((s, v) => s + v, 0),
    [categoryBudgets]
  );
  const totalBudgetNum = useMemo(() => parseFloat(totalBudget) || 0, [totalBudget]);
  const unallocated = totalBudgetNum - allocatedTotal;

  const handleDistributeEvenly = useCallback(() => {
    if (totalBudgetNum <= 0 || expenseCategories.length === 0) return;
    const perCat = Math.floor(totalBudgetNum / expenseCategories.length);
    const map: Record<string, number> = {};
    expenseCategories.forEach(c => { map[c.id] = perCat; });
    setCategoryBudgets(map);
    Haptics.selectionAsync();
  }, [totalBudgetNum, expenseCategories]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this budget plan a name');
      return;
    }
    setIsSubmitting(true);
    try {
      const data = {
        name: name.trim(),
        startDate,
        endDate,
        totalBudget: totalBudgetNum,
        categoryBudgets,
      };
      if (isEditing && editingId) {
        await updateBudget(editingId, data);
      } else {
        await addBudget(data);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setMode('list');
      await fetchBudgets();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Budget', 'Are you sure you want to delete this budget plan?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBudget(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        },
      },
    ]);
  };

  // ── List view ──────────────────────────────────────────────────────────────
  if (mode === 'list') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.listHeader}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Budgets</Text>
          <PressableScale
            style={[styles.newBtn, { backgroundColor: theme.colors.primary }]}
            onPress={startNewBudget}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.newBtnText}>New</Text>
          </PressableScale>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listScroll}>
          {budgets.length === 0 ? (
            <EmptyState
              icon="wallet-outline"
              title="No budget plans yet"
              subtitle="Tap 'New' to create your first budget plan"
            />
          ) : (
            budgets.map((b, i) => {
              const totalSpent = Object.values(spendingMap).reduce((s, v) => s + v, 0);
              const pct = b.totalBudget > 0
                ? Math.min(
                    transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0) / b.totalBudget,
                    1
                  )
                : 0;
              const catCount = Object.keys(b.categoryBudgets).filter(k => b.categoryBudgets[k] > 0).length;
              return (
                <AnimatedCard key={b.id} delay={i * 60} style={styles.budgetCard}>
                  <PressableScale onPress={() => loadBudget(b)}>
                    <View style={styles.budgetCardTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.budgetName, { color: theme.colors.text }]}>{b.name}</Text>
                        <Text style={[styles.budgetDates, { color: theme.colors.textSecondary }]}>
                          {format(parseISO(b.startDate), 'MMM d')} – {format(parseISO(b.endDate), 'MMM d, yyyy')}
                        </Text>
                      </View>
                      <PressableScale
                        onPress={() => handleDelete(b.id)}
                        style={[styles.deleteBtn, { backgroundColor: theme.colors.danger + '15' }]}
                      >
                        <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
                      </PressableScale>
                    </View>

                    <View style={styles.budgetCardMeta}>
                      <Text style={[styles.budgetTotal, { color: theme.colors.primary }]}>
                        {formatAmount(b.totalBudget)}
                      </Text>
                      <Text style={[styles.budgetCatCount, { color: theme.colors.textSecondary }]}>
                        {catCount} {catCount === 1 ? 'category' : 'categories'}
                      </Text>
                    </View>

                    {b.totalBudget > 0 && (
                      <View style={[styles.miniBarBg, { backgroundColor: theme.colors.border }]}>
                        <View
                          style={[
                            styles.miniBarFill,
                            {
                              width: `${pct * 100}%`,
                              backgroundColor: pct > 0.9 ? theme.colors.danger : theme.colors.primary,
                            },
                          ]}
                        />
                      </View>
                    )}
                  </PressableScale>
                </AnimatedCard>
              );
            })
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Edit / Create view ──────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.editHeader, { borderBottomColor: theme.colors.border }]}>
        <PressableScale onPress={() => setMode('list')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </PressableScale>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {isEditing ? 'Edit Budget' : 'New Budget'}
        </Text>
        <PressableScale
          style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}
          onPress={handleSave}
          disabled={isSubmitting}
        >
          <Text style={styles.saveBtnText}>Save</Text>
        </PressableScale>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.editScroll}>
        {/* Budget name */}
        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>PLAN NAME</Text>
        <TextInput
          style={[styles.nameInput, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
          value={name}
          onChangeText={setName}
          placeholder="e.g. March 2026"
          placeholderTextColor={theme.colors.textSecondary}
        />

        {/* Date range */}
        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>DATE RANGE</Text>
        <DateStepperPicker
          label="Start Date"
          value={startDate}
          onChange={handleStartChange}
          maxDate={endDate}
        />
        <DateStepperPicker
          label="End Date"
          value={endDate}
          onChange={handleEndChange}
          minDate={startDate}
        />

        {/* Total budget */}
        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>TOTAL BUDGET</Text>
        <View style={[styles.totalInputRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <TextInput
            style={[styles.totalInput, { color: theme.colors.text }]}
            value={totalBudget}
            onChangeText={setTotalBudget}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={theme.colors.textSecondary}
            selectTextOnFocus
          />
          <Text style={[styles.totalSymbol, { color: theme.colors.textSecondary }]}>
            {settings.currencySymbol}
          </Text>
        </View>

        {/* Category budgets */}
        <View style={styles.catSectionHeader}>
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary, marginBottom: 0 }]}>
            BY CATEGORY
          </Text>
          <View style={styles.catHeaderRight}>
            {unallocated !== 0 && totalBudgetNum > 0 && (
              <Text style={[styles.unallocated, { color: unallocated < 0 ? theme.colors.danger : theme.colors.warning }]}>
                {unallocated > 0 ? '+' : ''}{formatAmount(Math.abs(unallocated))} {unallocated > 0 ? 'remaining' : 'over'}
              </Text>
            )}
            <PressableScale
              style={[styles.distributeBtn, { backgroundColor: theme.colors.primary + '15' }]}
              onPress={handleDistributeEvenly}
            >
              <Ionicons name="git-branch-outline" size={14} color={theme.colors.primary} />
              <Text style={[styles.distributeBtnText, { color: theme.colors.primary }]}>Distribute</Text>
            </PressableScale>
          </View>
        </View>

        <AnimatedCard delay={0} style={styles.categoriesCard}>
          {expenseCategories.map((cat, idx) => (
            <CategoryBudgetRow
              key={cat.id}
              cat={cat}
              idx={idx}
              budgetAmount={categoryBudgets[cat.id] || 0}
              spent={spendingMap[cat.id] || 0}
              setCategoryBudgets={setCategoryBudgets}
              borderColor={theme.colors.border}
            />
          ))}
        </AnimatedCard>

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },

  // List view
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  title: { fontSize: 28, fontWeight: '700' },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  newBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  listScroll: { padding: Spacing.md, paddingTop: 4 },
  budgetCard: { marginBottom: 12, padding: 16 },
  budgetCardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  budgetName: { fontSize: 16, fontWeight: '600', marginBottom: 3 },
  budgetDates: { fontSize: 13 },
  deleteBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  budgetCardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  budgetTotal: { fontSize: 20, fontWeight: '700' },
  budgetCatCount: { fontSize: 13 },
  miniBarBg: { height: 4, borderRadius: 2, overflow: 'hidden' },
  miniBarFill: { height: '100%', borderRadius: 2 },

  // Edit view
  editHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.full },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  editScroll: { padding: Spacing.md },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 8,
  },
  nameInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: 14,
    fontSize: 16,
    marginBottom: Spacing.sm,
  },
  totalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: Spacing.sm,
  },
  totalInput: { flex: 1, fontSize: 24, fontWeight: '700', paddingVertical: 8 },
  totalSymbol: { fontSize: 18 },
  catSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    marginTop: 8,
  },
  catHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unallocated: { fontSize: 12, fontWeight: '500' },
  distributeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  distributeBtnText: { fontSize: 12, fontWeight: '600' },
  categoriesCard: { padding: 12 },
  separator: { height: StyleSheet.hairlineWidth, marginVertical: 2 },
});

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme';
import { useCategoryStore } from '../store/categoryStore';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { PressableScale } from '../components/common/PressableScale';
import { AddCategoryModal } from '../components/budget/AddCategoryModal';
import { EmptyState } from '../components/common/EmptyState';
import { Spacing, BorderRadius } from '../constants';
import { Category } from '../types';

interface Props {
  navigation: any;
}

type Filter = 'all' | 'expense' | 'income' | 'both';

export const ManageCategoriesScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const { categories, deleteCategory } = useCategoryStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() =>
    filter === 'all' ? categories : categories.filter(c => c.type === filter),
    [categories, filter]
  );

  const handleDelete = (cat: Category) => {
    Alert.alert(
      'Delete Category',
      `Delete "${cat.name}"? Existing transactions will not be affected.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCategory(cat.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const TYPE_LABELS: Record<string, string> = {
    expense: 'Expense',
    income: 'Income',
    both: 'Both',
  };

  const FILTERS: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' },
    { value: 'both', label: 'Both' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <PressableScale onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </PressableScale>
        <Text style={[styles.title, { color: theme.colors.text }]}>Categories</Text>
        <PressableScale
          style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
          onPress={() => setShowModal(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addBtnText}>Add</Text>
        </PressableScale>
      </View>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {FILTERS.map(f => (
          <PressableScale
            key={f.value}
            style={[
              styles.filterTab,
              {
                backgroundColor: filter === f.value ? theme.colors.primary : theme.colors.surface,
                borderColor: filter === f.value ? theme.colors.primary : theme.colors.border,
              },
            ]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.filterTabText, { color: filter === f.value ? '#fff' : theme.colors.textSecondary }]}>
              {f.label}
            </Text>
          </PressableScale>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {filtered.length === 0 ? (
          <EmptyState icon="grid-outline" title="No categories" subtitle="Add a new category using the button above" />
        ) : (
          filtered.map((cat, idx) => (
            <View
              key={cat.id}
              style={[
                styles.row,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  marginBottom: idx === filtered.length - 1 ? 0 : 8,
                },
              ]}
            >
              <CategoryIcon icon={cat.icon} color={cat.color} size={46} iconSize={22} />
              <View style={styles.rowContent}>
                <Text style={[styles.catName, { color: theme.colors.text }]}>{cat.name}</Text>
                <View style={styles.rowMeta}>
                  <View style={[styles.typeBadge, { backgroundColor: cat.color + '20' }]}>
                    <Text style={[styles.typeBadgeText, { color: cat.color }]}>
                      {TYPE_LABELS[cat.type]}
                    </Text>
                  </View>
                  {cat.isDefault && (
                    <View style={[styles.defaultBadge, { backgroundColor: theme.colors.surfaceSecondary }]}>
                      <Ionicons name="lock-closed" size={10} color={theme.colors.textSecondary} />
                      <Text style={[styles.defaultText, { color: theme.colors.textSecondary }]}>Default</Text>
                    </View>
                  )}
                </View>
              </View>
              {!cat.isDefault ? (
                <PressableScale
                  style={[styles.deleteBtn, { backgroundColor: theme.colors.danger + '12' }]}
                  onPress={() => handleDelete(cat)}
                >
                  <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
                </PressableScale>
              ) : (
                <View style={styles.lockSpacer} />
              )}
            </View>
          ))
        )}
        <View style={{ height: 80 }} />
      </ScrollView>

      <AddCategoryModal visible={showModal} onClose={() => setShowModal(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 8,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 22, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  addBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  filterRow: { paddingHorizontal: Spacing.md, paddingBottom: 12, gap: 8 },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterTabText: { fontSize: 13, fontWeight: '500' },
  scroll: { paddingHorizontal: Spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: 12,
  },
  rowContent: { flex: 1 },
  catName: { fontSize: 15, fontWeight: '500', marginBottom: 5 },
  rowMeta: { flexDirection: 'row', gap: 6 },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  defaultText: { fontSize: 11 },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockSpacer: { width: 36 },
});

import React, { useEffect, memo, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Category } from '../../types';
import { CategoryIcon } from '../common/CategoryIcon';
import { useTheme } from '../../theme';
import { useSettingsStore } from '../../store/settingsStore';

interface Props {
  category: Category;
  budgetAmount: number;
  spent: number;
  onChangeAmount: (val: number) => void;
}

export const BudgetCategoryRow: React.FC<Props> = memo(({ category, budgetAmount, spent, onChangeAmount }) => {
  const theme = useTheme();
  const currencySymbol = useSettingsStore(s => s.settings.currencySymbol);

  const pct = budgetAmount > 0 ? Math.min(spent / budgetAmount, 1) : 0;
  const isOver = budgetAmount > 0 && spent > budgetAmount;
  const barColor = isOver ? theme.colors.danger : spent > 0 ? category.color : theme.colors.border;

  const barWidth = useSharedValue(0);
  const animatedBarColor = useSharedValue(barColor);

  useEffect(() => {
    barWidth.value = withTiming(pct, { duration: 500 });
    animatedBarColor.value = barColor;
  }, [pct, barColor]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value * 100}%` as any,
    backgroundColor: animatedBarColor.value,
  }));

  const handleChangeText = useCallback((v: string) => {
    const n = parseFloat(v);
    onChangeAmount(isNaN(n) ? 0 : n);
  }, [onChangeAmount]);

  return (
    <View style={styles.container}>
      <CategoryIcon icon={category.icon} color={category.color} size={40} iconSize={20} />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={1}>
            {category.name}
          </Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              value={budgetAmount > 0 ? String(budgetAmount) : ''}
              onChangeText={handleChangeText}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={theme.colors.textSecondary}
              selectTextOnFocus
            />
            <Text style={[styles.symbol, { color: theme.colors.textSecondary }]}>
              {currencySymbol}
            </Text>
          </View>
        </View>

        <View style={[styles.barBg, { backgroundColor: theme.colors.border }]}>
          <Animated.View style={[styles.barFill, barStyle]} />
        </View>

        {spent > 0 && (
          <Text style={[styles.spentLabel, { color: isOver ? theme.colors.danger : theme.colors.textSecondary }]}>
            {spent.toLocaleString('fr-FR')} {currencySymbol} spent
            {budgetAmount > 0 && ` · ${Math.round(pct * 100)}%`}
          </Text>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
  },
  content: { flex: 1 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: { fontSize: 14, fontWeight: '500', flex: 1, marginRight: 8 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 14,
    fontWeight: '600',
    width: 80,
    textAlign: 'right',
  },
  symbol: { fontSize: 13 },
  barBg: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 4 },
  barFill: { height: '100%', borderRadius: 2 },
  spentLabel: { fontSize: 11 },
});

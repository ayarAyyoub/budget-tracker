import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Transaction } from '../../types';
import { CategoryIcon } from './CategoryIcon';
import { PressableScale } from './PressableScale';
import { useTheme } from '../../theme';
import { useSettingsStore } from '../../store/settingsStore';
import { format, parseISO } from 'date-fns';

interface Props {
  transaction: Transaction;
  onPress?: (transaction: Transaction) => void;
  onLongPress?: (transaction: Transaction) => void;
  showDate?: boolean;
}

export const TransactionCard: React.FC<Props> = memo(
  ({ transaction, onPress, onLongPress, showDate = false }) => {
    const theme = useTheme();
    const formatAmount = useSettingsStore(s => s.formatAmount);

    const isExpense = transaction.type === 'expense';

    return (
      <PressableScale
        onPress={() => onPress?.(transaction)}
        onLongPress={() => onLongPress?.(transaction)}
        style={[styles.container, { borderBottomColor: theme.colors.border }] as any}
      >
        <CategoryIcon
          icon={transaction.categoryIcon}
          color={transaction.categoryColor}
          size={46}
          iconSize={22}
        />
        <View style={styles.content}>
          <Text style={[styles.category, { color: theme.colors.text }]} numberOfLines={1}>
            {transaction.categoryName}
          </Text>
          {transaction.note ? (
            <Text style={[styles.note, { color: theme.colors.textSecondary }]} numberOfLines={1}>
              {transaction.note}
            </Text>
          ) : showDate ? (
            <Text style={[styles.note, { color: theme.colors.textSecondary }]}>
              {format(parseISO(transaction.date), 'MMM d, yyyy')}
            </Text>
          ) : null}
        </View>
        <Text
          style={[
            styles.amount,
            { color: isExpense ? theme.colors.danger : theme.colors.success },
          ]}
        >
          {isExpense ? '-' : '+'}
          {formatAmount(transaction.amount)}
        </Text>
      </PressableScale>
    );
  },
  (prev, next) =>
    prev.transaction.id === next.transaction.id &&
    prev.transaction.updatedAt === next.transaction.updatedAt
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  content: {
    flex: 1,
  },
  category: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  note: {
    fontSize: 13,
  },
  amount: {
    fontSize: 15,
    fontWeight: '600',
  },
});

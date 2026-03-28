import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { useTheme } from '../theme';
import { useTransactionStore } from '../store/transactionStore';
import { useCategoryStore } from '../store/categoryStore';
import { useSettingsStore } from '../store/settingsStore';
import { Category } from '../types';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { PressableScale } from '../components/common/PressableScale';
import { Spacing, BorderRadius } from '../constants';

interface Props {
  navigation: any;
  route?: { params?: { transaction?: any } };
}

const CALC_BUTTONS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['.', '0', '⌫'],
];

export const AddTransactionScreen: React.FC<Props> = ({ navigation, route }) => {
  const theme = useTheme();
  const { addTransaction, updateTransaction } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { settings } = useSettingsStore();

  const editingTransaction = route?.params?.transaction;
  const isEditing = !!editingTransaction;

  const [type, setType] = useState<'expense' | 'income'>(editingTransaction?.type ?? 'expense');
  const [amountStr, setAmountStr] = useState(
    editingTransaction ? String(editingTransaction.amount) : '0'
  );
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [note, setNote] = useState(editingTransaction?.note ?? '');
  const [date, setDate] = useState(editingTransaction?.date ?? format(new Date(), 'yyyy-MM-dd'));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const insets = useSafeAreaInsets();
  const typeToggle = useSharedValue(type === 'expense' ? 0 : 1);
  const buttonWidth = useSharedValue(0);

  const handleToggleLayout = (e: LayoutChangeEvent) => {
    // container width minus 2×4px padding, divided by 2 buttons
    buttonWidth.value = (e.nativeEvent.layout.width - 8) / 2;
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (categories.length === 0) return;
    if (editingTransaction) {
      const cat = categories.find(c => c.id === editingTransaction.category);
      if (cat) setSelectedCategory(cat);
    } else if (type === 'income' && !selectedCategory) {
      const salary = categories.find(c => c.id === 'salary');
      if (salary) setSelectedCategory(salary);
    }
  }, [categories]);

  const filteredCategories = categories.filter(
    c => c.type === type || c.type === 'both'
  );

  const handleTypeChange = (newType: 'expense' | 'income') => {
    setType(newType);
    typeToggle.value = withSpring(newType === 'expense' ? 0 : 1);
    // Auto-select Salary when switching to income
    if (newType === 'income') {
      const salary = categories.find(c => c.id === 'salary');
      setSelectedCategory(salary ?? null);
    } else {
      setSelectedCategory(null);
    }
    Haptics.selectionAsync();
  };

  const MAX_AMOUNT = 9_999_999;

  const handleCalcPress = (btn: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (btn === '⌫') {
      setAmountStr(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else if (btn === '.') {
      if (!amountStr.includes('.')) {
        setAmountStr(prev => prev + '.');
      }
    } else {
      setAmountStr(prev => {
        if (prev === '0') return btn;
        // Cap at 7 digits before decimal
        const intPart = prev.split('.')[0];
        if (!prev.includes('.') && intPart.length >= 7) return prev;
        // Cap at 2 decimal places
        const decPart = prev.split('.')[1];
        if (prev.includes('.') && decPart !== undefined && decPart.length >= 2) return prev;
        const next = prev + btn;
        const parsed = parseFloat(next);
        if (!isNaN(parsed) && parsed > MAX_AMOUNT) return prev;
        return next;
      });
    }
  };

  const amount = (() => {
    const parsed = parseFloat(amountStr);
    if (isNaN(parsed) || parsed < 0) return 0;
    return Math.min(parsed, MAX_AMOUNT);
  })();

  const toggleAnimatedStyle = useAnimatedStyle(() => ({
    width: buttonWidth.value,
    transform: [{ translateX: withSpring(typeToggle.value * buttonWidth.value) }],
  }));

  const handleSubmit = useCallback(async () => {
    if (amount <= 0 || isNaN(amount)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Invalid Amount', 'Please enter an amount greater than zero');
      return;
    }
    if (amount > MAX_AMOUNT) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Amount Too Large', `Maximum allowed amount is ${MAX_AMOUNT.toLocaleString()}`);
      return;
    }
    if (!selectedCategory) {
      Alert.alert('No Category', 'Please select a category');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateTransaction(editingTransaction.id, {
          type,
          amount,
          category: selectedCategory.id,
          categoryName: selectedCategory.name,
          categoryIcon: selectedCategory.icon,
          categoryColor: selectedCategory.color,
          date,
          note: note.trim() || undefined,
        });
      } else {
        await addTransaction({
          type,
          amount,
          category: selectedCategory.id,
          categoryName: selectedCategory.name,
          categoryIcon: selectedCategory.icon,
          categoryColor: selectedCategory.color,
          date,
          note: note.trim() || undefined,
        });
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', err.message || 'Failed to save transaction');
    } finally {
      setIsSubmitting(false);
    }
  }, [amount, selectedCategory, type, note, date, isEditing]);

  const accentColor = type === 'expense' ? theme.colors.danger : theme.colors.success;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border, paddingTop: insets.top + 8 }]}>
        <PressableScale
          onPress={() => navigation.goBack()}
          style={styles.closeBtn}
          accessibilityLabel="Close"
          accessibilityRole="button"
        >
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </PressableScale>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {isEditing ? 'Edit Transaction' : 'Add Transaction'}
        </Text>
        <PressableScale
          onPress={handleSubmit}
          style={[styles.saveBtn, { backgroundColor: accentColor }]}
          disabled={isSubmitting}
        >
          <Text style={styles.saveBtnText}>{isEditing ? 'Update' : 'Save'}</Text>
        </PressableScale>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Type Toggle */}
        <View
          style={[styles.typeToggleContainer, { backgroundColor: theme.colors.surfaceSecondary }]}
          onLayout={handleToggleLayout}
        >
          <Animated.View
            style={[
              styles.typeToggleIndicator,
              { backgroundColor: accentColor },
              toggleAnimatedStyle,
            ]}
          />
          <PressableScale
            style={styles.typeToggleBtn}
            onPress={() => handleTypeChange('expense')}
            haptic={false}
          >
            <Text style={[styles.typeToggleText, { color: type === 'expense' ? '#fff' : theme.colors.textSecondary }]}>
              Expense
            </Text>
          </PressableScale>
          <PressableScale
            style={styles.typeToggleBtn}
            onPress={() => handleTypeChange('income')}
            haptic={false}
          >
            <Text style={[styles.typeToggleText, { color: type === 'income' ? '#fff' : theme.colors.textSecondary }]}>
              Income
            </Text>
          </PressableScale>
        </View>

        {/* Amount Display */}
        <View style={styles.amountContainer}>
          <Text style={[styles.currencySymbol, { color: theme.colors.textSecondary }]}>
            {settings.currencySymbol}
          </Text>
          <Text style={[styles.amountText, { color: theme.colors.text }]}>
            {amountStr}
          </Text>
        </View>

        {/* Calculator Pad */}
        <View style={[styles.calcPad, { backgroundColor: theme.colors.surface, shadowColor: theme.colors.shadow }]}>
          {CALC_BUTTONS.map((row, ri) => (
            <View key={ri} style={styles.calcRow}>
              {row.map((btn) => (
                <PressableScale
                  key={btn}
                  style={[styles.calcBtn, btn === '⌫' && { backgroundColor: theme.colors.danger + '15' }]}
                  onPress={() => handleCalcPress(btn)}
                >
                  {btn === '⌫' ? (
                    <Ionicons name="backspace-outline" size={22} color={theme.colors.danger} />
                  ) : (
                    <Text style={[styles.calcBtnText, { color: theme.colors.text }]}>{btn}</Text>
                  )}
                </PressableScale>
              ))}
            </View>
          ))}
        </View>

        {/* Category Grid */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {filteredCategories.map((cat) => (
            <PressableScale
              key={cat.id}
              style={[
                styles.categoryItem,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: selectedCategory?.id === cat.id ? cat.color : theme.colors.border,
                  borderWidth: selectedCategory?.id === cat.id ? 2 : 1,
                },
              ]}
              onPress={() => {
                setSelectedCategory(cat);
                Haptics.selectionAsync();
              }}
            >
              <CategoryIcon icon={cat.icon} color={cat.color} size={36} iconSize={18} />
              <Text
                style={[
                  styles.categoryName,
                  {
                    color:
                      selectedCategory?.id === cat.id ? cat.color : theme.colors.textSecondary,
                    fontWeight: selectedCategory?.id === cat.id ? '600' : '400',
                  },
                ]}
                numberOfLines={1}
              >
                {cat.name}
              </Text>
            </PressableScale>
          ))}
        </View>

        {/* Date */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Date</Text>
        <View style={[styles.dateRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
          <Text style={[styles.dateText, { color: theme.colors.text }]}>
            {format(new Date(date), 'EEEE, MMMM d, yyyy')}
          </Text>
        </View>

        {/* Note */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Note (optional)</Text>
        <TextInput
          style={[
            styles.noteInput,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            },
          ]}
          placeholder="Add a note..."
          placeholderTextColor={theme.colors.textSecondary}
          value={note}
          onChangeText={setNote}
          multiline
          maxLength={200}
        />

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  closeBtn: { padding: 4 },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  scrollContent: { padding: Spacing.md },
  typeToggleContainer: {
    flexDirection: 'row',
    borderRadius: BorderRadius.full,
    padding: 4,
    marginBottom: Spacing.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  typeToggleIndicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    height: '100%',
    borderRadius: BorderRadius.full,
    bottom: 4,
  },
  typeToggleBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    zIndex: 1,
  },
  typeToggleText: { fontSize: 15, fontWeight: '600' },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    gap: 8,
  },
  currencySymbol: { fontSize: 28, fontWeight: '400', paddingBottom: 6 },
  amountText: { fontSize: 52, fontWeight: '700', letterSpacing: -2 },
  calcPad: {
    borderRadius: BorderRadius.xl,
    padding: 8,
    marginBottom: Spacing.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  calcRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  calcBtn: {
    flex: 1,
    aspectRatio: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
  },
  calcBtnText: { fontSize: 22, fontWeight: '500' },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  categoryItem: {
    width: '22%',
    alignItems: 'center',
    padding: 8,
    borderRadius: BorderRadius.md,
    gap: 4,
  },
  categoryName: { fontSize: 10, textAlign: 'center' },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  dateText: { fontSize: 15, flex: 1 },
  noteInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: 14,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
});

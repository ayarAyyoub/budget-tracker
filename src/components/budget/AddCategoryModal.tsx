import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { useCategoryStore } from '../../store/categoryStore';
import { CategoryIcon } from '../common/CategoryIcon';
import { PressableScale } from '../common/PressableScale';
import { CATEGORY_ICONS } from '../../constants/iconList';
import { CategoryColors } from '../../constants/colors';
import { BorderRadius, Spacing } from '../../constants';

interface Props {
  visible: boolean;
  onClose: () => void;
}

type CategoryType = 'expense' | 'income' | 'both';

export const AddCategoryModal: React.FC<Props> = ({ visible, onClose }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { addCategory } = useCategoryStore();

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('expense');
  const [selectedColor, setSelectedColor] = useState(CategoryColors[0]);
  const [selectedIcon, setSelectedIcon] = useState<string>(CATEGORY_ICONS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reset = () => {
    setName('');
    setType('expense');
    setSelectedColor(CategoryColors[0]);
    setSelectedIcon(CATEGORY_ICONS[0]);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a category name');
      return;
    }
    setIsSubmitting(true);
    try {
      await addCategory({
        name: name.trim(),
        icon: selectedIcon,
        color: selectedColor,
        type,
        budgetLimit: undefined,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleClose();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const TYPE_OPTIONS: { value: CategoryType; label: string }[] = [
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' },
    { value: 'both', label: 'Both' },
  ];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.colors.border, paddingTop: insets.top + 8 }]}>
          <PressableScale onPress={handleClose} style={styles.headerBtn}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </PressableScale>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>New Category</Text>
          <PressableScale
            style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </PressableScale>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Preview */}
          <View style={[styles.preview, { backgroundColor: theme.colors.surface }]}>
            <CategoryIcon icon={selectedIcon} color={selectedColor} size={64} iconSize={32} />
            <Text style={[styles.previewName, { color: theme.colors.text }]}>
              {name || 'Category Name'}
            </Text>
          </View>

          {/* Name */}
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>NAME</Text>
          <TextInput
            style={[styles.nameInput, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
            placeholder="Category name..."
            placeholderTextColor={theme.colors.textSecondary}
            value={name}
            onChangeText={setName}
            maxLength={30}
            autoFocus
          />

          {/* Type */}
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>TYPE</Text>
          <View style={[styles.typeRow, { backgroundColor: theme.colors.surface }]}>
            {TYPE_OPTIONS.map(opt => (
              <PressableScale
                key={opt.value}
                style={[
                  styles.typeBtn,
                  type === opt.value && { backgroundColor: theme.colors.primary },
                ]}
                onPress={() => setType(opt.value)}
              >
                <Text style={[styles.typeBtnText, { color: type === opt.value ? '#fff' : theme.colors.textSecondary }]}>
                  {opt.label}
                </Text>
              </PressableScale>
            ))}
          </View>

          {/* Color */}
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>COLOR</Text>
          <View style={styles.colorGrid}>
            {CategoryColors.map(color => (
              <PressableScale
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorSwatchSelected,
                ]}
                onPress={() => { setSelectedColor(color); Haptics.selectionAsync(); }}
              >
                {selectedColor === color && (
                  <Ionicons name="checkmark" size={16} color="#fff" />
                )}
              </PressableScale>
            ))}
          </View>

          {/* Icon */}
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>ICON</Text>
          <View style={styles.iconGrid}>
            {CATEGORY_ICONS.map(icon => (
              <PressableScale
                key={icon}
                style={[
                  styles.iconCell,
                  {
                    backgroundColor: selectedIcon === icon ? selectedColor + '20' : theme.colors.surface,
                    borderColor: selectedIcon === icon ? selectedColor : theme.colors.border,
                    borderWidth: selectedIcon === icon ? 2 : 1,
                  },
                ]}
                onPress={() => { setSelectedIcon(icon); Haptics.selectionAsync(); }}
              >
                <Ionicons name={icon as any} size={22} color={selectedIcon === icon ? selectedColor : theme.colors.textSecondary} />
              </PressableScale>
            ))}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.full },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  scroll: { padding: Spacing.md },
  preview: {
    alignItems: 'center',
    padding: 24,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    gap: 10,
  },
  previewName: { fontSize: 16, fontWeight: '600' },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 4,
  },
  nameInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: 14,
    fontSize: 16,
    marginBottom: Spacing.md,
  },
  typeRow: {
    flexDirection: 'row',
    borderRadius: BorderRadius.xl,
    padding: 4,
    gap: 4,
    marginBottom: Spacing.md,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
  },
  typeBtnText: { fontSize: 13, fontWeight: '600' },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: Spacing.md,
  },
  colorSwatch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    transform: [{ scale: 1.15 }],
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  iconCell: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

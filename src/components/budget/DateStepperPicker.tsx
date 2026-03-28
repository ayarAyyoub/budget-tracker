import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { format, parseISO, addDays, addMonths, addYears, getDaysInMonth } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { PressableScale } from '../common/PressableScale';
import { useTheme } from '../../theme';
import { BorderRadius } from '../../constants';

interface Props {
  label: string;
  value: string; // 'yyyy-MM-dd'
  onChange: (date: string) => void;
  minDate?: string;
  maxDate?: string;
}

export const DateStepperPicker: React.FC<Props> = ({ label, value, onChange, minDate, maxDate }) => {
  const theme = useTheme();
  const date = parseISO(value);

  const clamp = (d: Date): string => {
    const iso = format(d, 'yyyy-MM-dd');
    if (minDate && iso < minDate) return minDate;
    if (maxDate && iso > maxDate) return maxDate;
    return iso;
  };

  const step = (fn: (d: Date) => Date) => {
    onChange(clamp(fn(date)));
  };

  const Stepper = ({
    label: stepLabel,
    onDec,
    onInc,
  }: {
    label: string;
    onDec: () => void;
    onInc: () => void;
  }) => (
    <View style={styles.stepperGroup}>
      <PressableScale style={[styles.stepBtn, { backgroundColor: theme.colors.surfaceSecondary }]} onPress={onDec} scaleValue={0.88}>
        <Ionicons name="chevron-back" size={14} color={theme.colors.primary} />
      </PressableScale>
      <Text style={[styles.stepValue, { color: theme.colors.text }]}>{stepLabel}</Text>
      <PressableScale style={[styles.stepBtn, { backgroundColor: theme.colors.surfaceSecondary }]} onPress={onInc} scaleValue={0.88}>
        <Ionicons name="chevron-forward" size={14} color={theme.colors.primary} />
      </PressableScale>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
      <View style={styles.row}>
        <Stepper
          label={format(date, 'd')}
          onDec={() => step(d => addDays(d, -1))}
          onInc={() => step(d => addDays(d, 1))}
        />
        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
        <Stepper
          label={format(date, 'MMM')}
          onDec={() => step(d => addMonths(d, -1))}
          onInc={() => step(d => addMonths(d, 1))}
        />
        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
        <Stepper
          label={format(date, 'yyyy')}
          onDec={() => step(d => addYears(d, -1))}
          onInc={() => step(d => addYears(d, 1))}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  stepperGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontSize: 15,
    fontWeight: '600',
    minWidth: 36,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 28,
    marginHorizontal: 2,
  },
});

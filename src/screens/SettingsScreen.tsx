import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { useSettingsStore } from '../store/settingsStore';
import { useTransactionStore } from '../store/transactionStore';
import { AnimatedCard } from '../components/common/AnimatedCard';
import { PressableScale } from '../components/common/PressableScale';
import { Spacing, BorderRadius } from '../constants';
import { exportToCSV, exportToJSON } from '../services/exportService';

interface Props {
  navigation: any;
}

const CURRENCIES = [
  { code: 'MAD', symbol: 'DH', name: 'Moroccan Dirham' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const { settings, updateSettings, fetchSettings } = useSettingsStore();
  const transactions = useTransactionStore(s => s.transactions);
  const fetchTransactions = useTransactionStore(s => s.fetchTransactions);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchTransactions();
  }, []);

  const handleExportCSV = async () => {
    if (transactions.length === 0) {
      Alert.alert('No Data', 'There are no transactions to export.');
      return;
    }
    setIsExporting(true);
    try {
      await exportToCSV(transactions, settings.currencySymbol);
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export data.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJSON = async () => {
    if (transactions.length === 0) {
      Alert.alert('No Data', 'There are no transactions to export.');
      return;
    }
    setIsExporting(true);
    try {
      await exportToJSON(transactions);
    } catch (err: any) {
      Alert.alert('Export Failed', err.message || 'Could not export data.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCurrencyChange = (currency: typeof CURRENCIES[0]) => {
    updateSettings({ currency: currency.code, currencySymbol: currency.symbol });
  };

  const handleBudgetChange = (value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0) {
      updateSettings({ monthlyBudget: num });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <PressableScale
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </PressableScale>
        <Text style={[styles.title, { color: theme.colors.text }]}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Budget */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>BUDGET</Text>
        <AnimatedCard delay={0} style={styles.card}>
          <View style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.primary + '15' }]}>
              <Ionicons name="wallet-outline" size={20} color={theme.colors.primary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Monthly Budget</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                Set your monthly spending limit
              </Text>
            </View>
            <TextInput
              style={[styles.budgetInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
              value={String(settings.monthlyBudget)}
              onChangeText={handleBudgetChange}
              keyboardType="numeric"
              selectTextOnFocus
            />
          </View>
        </AnimatedCard>

        {/* Currency */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>CURRENCY</Text>
        <AnimatedCard delay={60} style={styles.card}>
          {CURRENCIES.map((cur, idx) => (
            <PressableScale
              key={cur.code}
              style={[
                styles.currencyRow,
                idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border },
              ]}
              onPress={() => handleCurrencyChange(cur)}
            >
              <View style={styles.currencyLeft}>
                <Text style={[styles.currencySymbol, { color: theme.colors.primary }]}>{cur.symbol}</Text>
                <View>
                  <Text style={[styles.currencyCode, { color: theme.colors.text }]}>{cur.code}</Text>
                  <Text style={[styles.currencyName, { color: theme.colors.textSecondary }]}>{cur.name}</Text>
                </View>
              </View>
              {settings.currency === cur.code && (
                <Ionicons name="checkmark-circle" size={22} color={theme.colors.primary} />
              )}
            </PressableScale>
          ))}
        </AnimatedCard>

        {/* Categories */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>CATEGORIES</Text>
        <AnimatedCard delay={100} style={styles.card}>
          <PressableScale style={styles.settingRow} onPress={() => navigation.navigate('ManageCategories')}>
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.secondary + '15' }]}>
              <Ionicons name="grid-outline" size={20} color={theme.colors.secondary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Manage Categories</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                Add or remove custom categories
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
          </PressableScale>
        </AnimatedCard>

        {/* Preferences */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>PREFERENCES</Text>
        <AnimatedCard delay={120} style={styles.card}>
          <View style={[styles.switchRow, { borderBottomColor: theme.colors.border }]}>
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.warning + '15' }]}>
              <Ionicons name="notifications-outline" size={20} color={theme.colors.warning} />
            </View>
            <Text style={[styles.settingLabel, { color: theme.colors.text, flex: 1 }]}>Notifications</Text>
            <Switch
              value={settings.notifications}
              onValueChange={v => updateSettings({ notifications: v })}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.switchRow}>
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.success + '15' }]}>
              <Ionicons name="calendar-outline" size={20} color={theme.colors.success} />
            </View>
            <Text style={[styles.settingLabel, { color: theme.colors.text, flex: 1 }]}>Week starts on Monday</Text>
            <Switch
              value={settings.firstDayOfWeek === 1}
              onValueChange={v => updateSettings({ firstDayOfWeek: v ? 1 : 0 })}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </AnimatedCard>

        {/* Data */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>DATA</Text>
        <AnimatedCard delay={140} style={styles.card}>
          <PressableScale
            style={styles.settingRow}
            onPress={handleExportCSV}
            disabled={isExporting}
            accessibilityLabel="Export transactions as CSV spreadsheet"
            accessibilityRole="button"
          >
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.success + '15' }]}>
              {isExporting ? (
                <ActivityIndicator size="small" color={theme.colors.success} />
              ) : (
                <Ionicons name="download-outline" size={20} color={theme.colors.success} />
              )}
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Export as CSV</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                Download transactions as a spreadsheet
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
          </PressableScale>
          <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }} />
          <PressableScale
            style={styles.settingRow}
            onPress={handleExportJSON}
            disabled={isExporting}
            accessibilityLabel="Export transactions as JSON backup"
            accessibilityRole="button"
          >
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.primary + '15' }]}>
              {isExporting ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : (
                <Ionicons name="archive-outline" size={20} color={theme.colors.primary} />
              )}
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Backup as JSON</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                Save a full backup of your data
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
          </PressableScale>
        </AnimatedCard>

        {/* About */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>ABOUT</Text>
        <AnimatedCard delay={180} style={styles.card}>
          <View style={styles.settingRow}>
            <View style={[styles.settingIcon, { backgroundColor: theme.colors.secondary + '15' }]}>
              <Ionicons name="information-circle-outline" size={20} color={theme.colors.secondary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Budget Tracker</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                Version 1.0.0
              </Text>
            </View>
          </View>
          <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }} />
          <PressableScale
            style={styles.settingRow}
            onPress={() => navigation.navigate('PrivacyPolicy')}
            accessibilityLabel="View privacy policy"
            accessibilityRole="button"
          >
            <View style={[styles.settingIcon, { backgroundColor: '#6366F1' + '15' }]}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#6366F1" />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Privacy Policy</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                FR / العربية
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
          </PressableScale>
          <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border }} />
          <PressableScale
            style={styles.settingRow}
            onPress={() => navigation.navigate('TermsOfService')}
            accessibilityLabel="View terms of service"
            accessibilityRole="button"
          >
            <View style={[styles.settingIcon, { backgroundColor: '#8B5CF6' + '15' }]}>
              <Ionicons name="document-text-outline" size={20} color="#8B5CF6" />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Terms of Service</Text>
              <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>
                FR / العربية
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
          </PressableScale>
        </AnimatedCard>

        <View style={{ height: 80 }} />
      </ScrollView>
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
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  scroll: { padding: Spacing.md },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: Spacing.sm,
    paddingLeft: 4,
  },
  card: { marginBottom: Spacing.sm, padding: 0, overflow: 'hidden' },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '500' },
  settingSubtitle: { fontSize: 13, marginTop: 1 },
  budgetInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 16,
    fontWeight: '600',
    width: 90,
    textAlign: 'right',
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  currencyLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  currencySymbol: { fontSize: 20, fontWeight: '700', width: 28, textAlign: 'center' },
  currencyCode: { fontSize: 15, fontWeight: '600' },
  currencyName: { fontSize: 13, marginTop: 1 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 0,
  },
});

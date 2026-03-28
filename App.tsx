import * as Sentry from '@sentry/react-native';
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SQLite from 'expo-sqlite';
import { AppNavigator } from './src/navigation';
import { initDatabase } from './src/services/database/schema';
import { setDatabase } from './src/services/database/transactionService';
import { setCategoryDatabase } from './src/services/database/categoryService';
import { setSettingsDatabase } from './src/services/database/settingsService';
import { setBudgetDatabase } from './src/services/database/budgetService';
import { useSettingsStore } from './src/store/settingsStore';
import { useCategoryStore } from './src/store/categoryStore';
import { ErrorBoundary } from './src/components/common/ErrorBoundary';

Sentry.init({
  // Replace with your actual DSN from https://sentry.io
  dsn: 'YOUR_SENTRY_DSN_HERE',
  // Disable in development so you don't pollute your Sentry dashboard
  enabled: !__DEV__,
  tracesSampleRate: 0.2,
  attachStacktrace: true,
});

const AppContent = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { fetchSettings } = useSettingsStore();
  const { fetchCategories } = useCategoryStore();

  useEffect(() => {
    const setup = async () => {
      try {
        const db = await SQLite.openDatabaseAsync('budget_tracker.db');
        await initDatabase(db);
        setDatabase(db);
        setCategoryDatabase(db);
        setSettingsDatabase(db);
        setBudgetDatabase(db);
        await Promise.all([fetchSettings(), fetchCategories()]);
        setIsReady(true);
      } catch (err: any) {
        Sentry.captureException(err);
        setError(err.message);
      }
    };
    setup();
  }, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Failed to initialize: {error}</Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <AppNavigator />
    </>
  );
};

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default Sentry.wrap(App);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB' },
  errorText: { color: '#EF4444', textAlign: 'center', padding: 20 },
});

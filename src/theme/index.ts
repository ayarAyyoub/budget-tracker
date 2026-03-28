import { useColorScheme } from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../constants';

export const useTheme = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;

  return {
    isDark,
    colors,
    spacing: Spacing,
    typography: Typography,
    borderRadius: BorderRadius,
  };
};

export type Theme = ReturnType<typeof useTheme>;

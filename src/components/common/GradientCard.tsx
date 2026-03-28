import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BorderRadius } from '../../constants';

interface Props {
  children: React.ReactNode;
  colors: string[];
  style?: ViewStyle;
}

export const GradientCard: React.FC<Props> = ({ children, colors, style }) => {
  // Simple gradient simulation using overlapping views
  return (
    <View style={[styles.container, { backgroundColor: colors[0] }, style]}>
      <View style={[StyleSheet.absoluteFillObject, styles.overlay, { backgroundColor: colors[1], opacity: 0.6 }]} />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    padding: 20,
  },
  overlay: {
    borderRadius: BorderRadius.xl,
  },
});

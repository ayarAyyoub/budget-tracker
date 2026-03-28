import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  icon: string;
  color: string;
  size?: number;
  iconSize?: number;
}

export const CategoryIcon: React.FC<Props> = ({ icon, color, size = 44, iconSize = 22 }) => {
  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color + '20' },
      ]}
    >
      <Ionicons name={icon as any} size={iconSize} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

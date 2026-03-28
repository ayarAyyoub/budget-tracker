import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

interface Props {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLoader: React.FC<Props> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const theme = useTheme();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: theme.colors.border,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};

export const TransactionSkeleton: React.FC = () => {
  const theme = useTheme();
  return (
    <View style={[styles.skeletonRow, { borderBottomColor: theme.colors.border }]}>
      <SkeletonLoader width={44} height={44} borderRadius={22} />
      <View style={styles.skeletonContent}>
        <SkeletonLoader width="60%" height={16} borderRadius={4} style={{ marginBottom: 8 }} />
        <SkeletonLoader width="40%" height={12} borderRadius={4} />
      </View>
      <SkeletonLoader width={80} height={20} borderRadius={4} />
    </View>
  );
};

const styles = StyleSheet.create({
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  skeletonContent: {
    flex: 1,
  },
});

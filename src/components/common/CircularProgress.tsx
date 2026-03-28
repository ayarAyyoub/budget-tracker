import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
} from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0 to 1
  color: string;
  backgroundColor?: string;
  label?: string;
  sublabel?: string;
  centerText?: string;
  centerSubText?: string;
  textColor?: string;
}

export const CircularProgress: React.FC<Props> = ({
  size = 160,
  strokeWidth = 12,
  progress,
  color,
  backgroundColor = '#E5E7EB',
  centerText,
  centerSubText,
  textColor = '#111827',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(Math.min(Math.max(progress, 0), 1), { duration: 1000 });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animatedProgress.value),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFillObject}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {centerText && (
        <View style={styles.centerContent}>
          <Text style={[styles.centerText, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
            {centerText}
          </Text>
          {centerSubText && (
            <Text style={[styles.centerSubText, { color: textColor + '80' }]}>{centerSubText}</Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centerContent: {
    alignItems: 'center',
  },
  centerText: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  centerSubText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 2,
  },
});

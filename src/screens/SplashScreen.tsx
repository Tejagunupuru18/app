import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { Colors, Fonts } from '../theme';

const { width, height } = Dimensions.get('window');

interface Props {
  onFinish: () => void;
}

const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: Math.random() * width,
  y: Math.random() * height,
  size: Math.random() * 3 + 1,
  delay: Math.random() * 1000,
}));

export const SplashScreen: React.FC<Props> = ({ onFinish }) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const moonOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 800 });
    scale.value = withTiming(1, { duration: 1000 });
    moonOpacity.value = withDelay(400, withTiming(1, { duration: 800 }));
    taglineOpacity.value = withDelay(900, withTiming(1, { duration: 600 }));

    const timer = setTimeout(() => {
      taglineOpacity.value = withTiming(0, { duration: 500 }, () => {
        runOnJS(onFinish)();
      });
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const moonStyle = useAnimatedStyle(() => ({
    opacity: moonOpacity.value,
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  return (
    <View style={styles.container}>
      {STARS.map((star) => (
        <View
          key={star.id}
          style={[
            styles.star,
            {
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              opacity: 0.5 + Math.random() * 0.5,
            },
          ]}
        />
      ))}
      <Animated.View style={[styles.content, containerStyle]}>
        <Animated.Text style={[styles.moon, moonStyle]}>🌙</Animated.Text>
        <Text style={styles.title}>Midnight</Text>
        <Animated.Text style={[styles.tagline, taglineStyle]}>
          Your thoughts, understood.
        </Animated.Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderRadius: 999,
  },
  content: {
    alignItems: 'center',
  },
  moon: {
    fontSize: 72,
    marginBottom: 16,
  },
  title: {
    fontFamily: Fonts.black,
    fontSize: 48,
    color: Colors.text,
    letterSpacing: 2,
  },
  tagline: {
    fontFamily: Fonts.light,
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 8,
    letterSpacing: 0.5,
  },
});

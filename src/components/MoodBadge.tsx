import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Fonts, Spacing, Radii } from '../theme';

interface MoodBadgeProps {
  mood: string;
  size?: 'sm' | 'md' | 'lg';
}

const moodEmoji: Record<string, string> = {
  Happy: '😊',
  Excited: '🤩',
  Content: '😌',
  Neutral: '😐',
  Anxious: '😰',
  Sad: '😢',
  Angry: '😠',
};

export const MoodBadge: React.FC<MoodBadgeProps> = ({ mood, size = 'md' }) => {
  const color = Colors.moods[mood] || Colors.textSecondary;
  const emoji = moodEmoji[mood] || '🌙';

  const sizeStyles = {
    sm: { paddingHorizontal: Spacing.sm, paddingVertical: 3, fontSize: 11 },
    md: { paddingHorizontal: Spacing.md, paddingVertical: 6, fontSize: 13 },
    lg: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, fontSize: 16 },
  }[size];

  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: `${color}22` }]}>
      <Text style={[styles.emoji, { fontSize: sizeStyles.fontSize }]}>{emoji}</Text>
      <Text
        style={[
          styles.label,
          {
            color,
            fontSize: sizeStyles.fontSize,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            paddingVertical: sizeStyles.paddingVertical,
          },
        ]}
      >
        {mood}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  emoji: {
    marginRight: 4,
  },
  label: {
    fontFamily: Fonts.semiBold,
    letterSpacing: 0.3,
  },
});

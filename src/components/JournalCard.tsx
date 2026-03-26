import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Fonts, Spacing, Radii } from '../theme';
import { MoodBadge } from './MoodBadge';
import { JournalEntry } from '../services/journal';

interface JournalCardProps {
  entry: JournalEntry;
  onPress?: () => void;
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export const JournalCard: React.FC<JournalCardProps> = ({ entry, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <MoodBadge mood={entry.mood} size="sm" />
        <Text style={styles.date}>{formatDate(entry.timestamp)}</Text>
      </View>
      <Text style={styles.text} numberOfLines={3}>
        {entry.text}
      </Text>
      {entry.advice ? (
        <View style={styles.adviceContainer}>
          <Text style={styles.adviceLabel}>✨ AI Insight</Text>
          <Text style={styles.advice} numberOfLines={2}>{entry.advice}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  date: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
  },
  text: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
    marginBottom: Spacing.sm,
  },
  adviceContainer: {
    backgroundColor: `${Colors.primary}15`,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: Colors.primaryLight,
  },
  adviceLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.primaryLight,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  advice: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});

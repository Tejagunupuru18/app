import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Colors, Fonts, Spacing, Radii } from '../theme';
import { useAuth } from '../context/AuthContext';
import { getEntries, JournalEntry } from '../services/journal';

const MOOD_VALUES: Record<string, number> = {
  Happy: 5,
  Excited: 5,
  Content: 4,
  Neutral: 3,
  Anxious: 2,
  Sad: 1,
  Angry: 1,
};

const MOOD_EMOJI: Record<string, string> = {
  Happy: '😊', Excited: '🤩', Content: '😌', Neutral: '😐',
  Anxious: '😰', Sad: '😢', Angry: '😠',
};

const screenWidth = Dimensions.get('window').width;

export const MoodGraphScreen: React.FC = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const data = await getEntries(user.uid);
        setEntries(data.slice(0, 30).reverse());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const moodCounts = entries.reduce<Record<string, number>>((acc, e) => {
    acc[e.mood] = (acc[e.mood] || 0) + 1;
    return acc;
  }, {});

  const topMood =
    Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Neutral';

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primaryLight} size="large" />
        <Text style={styles.loadingText}>Loading your moods...</Text>
      </View>
    );
  }

  if (entries.length < 2) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>📊</Text>
        <Text style={styles.emptyTitle}>Not enough data yet</Text>
        <Text style={styles.emptyText}>
          Write at least 2 journal entries to see your mood graph.
        </Text>
      </View>
    );
  }

  const chartData = {
    labels: entries.map((e) =>
      e.timestamp.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })
    ).filter((_, i) => i % Math.ceil(entries.length / 6) === 0 || entries.length <= 6),

    datasets: [
      {
        data: entries.map((e) => MOOD_VALUES[e.mood] || 3),
        color: (opacity = 1) => `rgba(124, 58, 237, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  // Use actual dates for x axis, compress if many
  const displayEntries = entries;
  const chartLabels = displayEntries
    .map((e) => e.timestamp.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }));
  const chartValues = displayEntries.map((e) => MOOD_VALUES[e.mood] || 3);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Mood Journey</Text>
        <Text style={styles.subtitle}>Your emotional patterns over time</Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryEmoji}>{MOOD_EMOJI[topMood] || '🌙'}</Text>
          <Text style={styles.summaryValue}>{topMood}</Text>
          <Text style={styles.summaryLabel}>Top Mood</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryEmoji}>📖</Text>
          <Text style={styles.summaryValue}>{entries.length}</Text>
          <Text style={styles.summaryLabel}>Entries</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryEmoji}>📅</Text>
          <Text style={styles.summaryValue}>
            {entries.length > 0
              ? `${Math.ceil(
                  (Date.now() - entries[0].timestamp.getTime()) / (1000 * 60 * 60 * 24)
                )}d`
              : '0d'}
          </Text>
          <Text style={styles.summaryLabel}>Streak</Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Mood Score Over Time</Text>
        <Text style={styles.chartSubtitle}>5 = Very Happy · 1 = Very Low</Text>
        <LineChart
          data={{ labels: chartLabels, datasets: [{ data: chartValues, strokeWidth: 3 }] }}
          width={screenWidth - Spacing.lg * 2}
          height={220}
          yAxisSuffix=""
          yAxisInterval={1}
          fromZero
          chartConfig={{
            backgroundColor: Colors.surface,
            backgroundGradientFrom: Colors.surface,
            backgroundGradientTo: Colors.surfaceAlt,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(167, 139, 250, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
            style: { borderRadius: Radii.lg },
            propsForDots: {
              r: '5',
              strokeWidth: '2',
              stroke: Colors.primaryLight,
            },
            propsForBackgroundLines: {
              strokeDasharray: '',
              stroke: Colors.border,
              strokeWidth: 0.5,
            },
          }}
          bezier
          style={styles.chart}
          withInnerLines
          withOuterLines={false}
          withShadow={false}
          segments={4}
        />
      </View>

      <Text style={styles.sectionTitle}>Mood Breakdown</Text>
      <View style={styles.breakdownContainer}>
        {Object.entries(moodCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([mood, count]) => {
            const color = Colors.moods[mood] || Colors.textSecondary;
            const pct = Math.round((count / entries.length) * 100);
            return (
              <View key={mood} style={styles.breakdownRow}>
                <Text style={styles.breakdownEmoji}>{MOOD_EMOJI[mood]}</Text>
                <Text style={[styles.breakdownMood, { color }]}>{mood}</Text>
                <View style={styles.barContainer}>
                  <View
                    style={[styles.bar, { width: `${pct}%`, backgroundColor: color }]}
                  />
                </View>
                <Text style={styles.breakdownPct}>{pct}%</Text>
              </View>
            );
          })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing.md },
  emptyTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.md,
  },
  title: {
    fontFamily: Fonts.black,
    fontSize: 32,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryEmoji: { fontSize: 24, marginBottom: 4 },
  summaryValue: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.text,
  },
  summaryLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  chartContainer: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  chartTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  chart: { borderRadius: Radii.lg },
  sectionTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 18,
    color: Colors.text,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  breakdownContainer: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 120,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  breakdownEmoji: { fontSize: 18, width: 28 },
  breakdownMood: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    width: 72,
  },
  barContainer: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: Radii.full,
    marginHorizontal: Spacing.sm,
  },
  bar: { height: 8, borderRadius: Radii.full },
  breakdownPct: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    width: 36,
    textAlign: 'right',
  },
});

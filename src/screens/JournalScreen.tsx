import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Colors, Fonts, Spacing, Radii } from '../theme';
import { useAuth } from '../context/AuthContext';
import { analyzeMood } from '../services/ai';
import { saveEntry } from '../services/journal';
import { MoodBadge } from '../components/MoodBadge';

interface Props {
  navigation: any;
}

export const JournalScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ mood: string; advice: string } | null>(null);
  const [saved, setSaved] = useState(false);

  const resultScale = useSharedValue(0);
  const resultOpacity = useSharedValue(0);

  const resultStyle = useAnimatedStyle(() => ({
    transform: [{ scale: resultScale.value }],
    opacity: resultOpacity.value,
  }));

  const handleAnalyze = async () => {
    if (!text.trim() || text.trim().length < 10) {
      Alert.alert('Too short', 'Please write at least a sentence or two for better AI analysis.');
      return;
    }
    setLoading(true);
    try {
      const aiResult = await analyzeMood(text);
      setResult(aiResult);
      resultScale.value = withSpring(1, { damping: 12 });
      resultOpacity.value = withSpring(1);

      if (user) {
        await saveEntry({
          userId: user.uid,
          text: text.trim(),
          mood: aiResult.mood,
          advice: aiResult.advice,
          timestamp: new Date(),
        });
        setSaved(true);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to analyze your entry. Please check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewEntry = () => {
    setText('');
    setResult(null);
    setSaved(false);
    resultScale.value = 0;
    resultOpacity.value = 0;
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0E0B1F']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Tonight's Entry</Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          {!result ? (
            <>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  multiline
                  placeholder="What's on your mind tonight? Write freely — no judgment here. The AI will understand your feelings... 🌙"
                  placeholderTextColor={Colors.textMuted}
                  value={text}
                  onChangeText={setText}
                  textAlignVertical="top"
                  autoFocus
                />
                <Text style={styles.charCount}>{text.length} characters</Text>
              </View>

              <TouchableOpacity
                style={[styles.analyzeBtn, (loading || text.length < 10) && styles.analyzeBtnDisabled]}
                onPress={handleAnalyze}
                disabled={loading || text.length < 10}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#7C3AED', '#5B21B6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.analyzeBtnGradient}
                >
                  {loading ? (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator color="#fff" size="small" />
                      <Text style={styles.analyzeBtnText}>  Analyzing with AI...</Text>
                    </View>
                  ) : (
                    <Text style={styles.analyzeBtnText}>🤖 Analyze My Mood</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            <Animated.View style={[styles.resultContainer, resultStyle]}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultTitle}>AI Analysis Complete</Text>
                {saved && <Text style={styles.savedBadge}>✓ Saved</Text>}
              </View>

              <View style={styles.moodSection}>
                <Text style={styles.sectionLabel}>DETECTED MOOD</Text>
                <MoodBadge mood={result.mood} size="lg" />
              </View>

              <View style={styles.adviceSection}>
                <Text style={styles.sectionLabel}>✨ MIDNIGHT'S ADVICE</Text>
                <Text style={styles.adviceText}>{result.advice}</Text>
              </View>

              <View style={styles.entryPreview}>
                <Text style={styles.sectionLabel}>YOUR ENTRY</Text>
                <Text style={styles.entryText}>{text}</Text>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.newEntryBtn}
                  onPress={handleNewEntry}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#7C3AED', '#5B21B6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.newEntryGradient}
                  >
                    <Text style={styles.newEntryText}>Write Another Entry</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.homeBtn}
                  onPress={() => navigation.goBack()}
                  activeOpacity={0.85}
                >
                  <Text style={styles.homeBtnText}>Back to Home</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, padding: Spacing.lg, paddingTop: 60 },
  header: { marginBottom: Spacing.lg },
  backBtn: { marginBottom: Spacing.md },
  backText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.primaryLight,
  },
  title: {
    fontFamily: Fonts.black,
    fontSize: 32,
    color: Colors.text,
  },
  date: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  inputContainer: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    minHeight: 200,
    marginBottom: Spacing.md,
  },
  input: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    color: Colors.text,
    lineHeight: 26,
    flex: 1,
    minHeight: 160,
  },
  charCount: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: Spacing.sm,
  },
  analyzeBtn: { borderRadius: Radii.md, overflow: 'hidden' },
  analyzeBtnDisabled: { opacity: 0.5 },
  analyzeBtnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  analyzeBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: '#fff',
    letterSpacing: 0.5,
  },
  resultContainer: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  resultTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
  },
  savedBadge: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.success,
  },
  moodSection: { marginBottom: Spacing.lg },
  sectionLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  adviceSection: {
    backgroundColor: `${Colors.primary}15`,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primaryLight,
    marginBottom: Spacing.lg,
  },
  adviceText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
  },
  entryPreview: { marginBottom: Spacing.xl },
  entryText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  actionRow: { gap: Spacing.sm },
  newEntryBtn: { borderRadius: Radii.md, overflow: 'hidden' },
  newEntryGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  newEntryText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: '#fff',
  },
  homeBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
  },
  homeBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.textSecondary,
  },
});

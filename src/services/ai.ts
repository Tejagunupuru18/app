import OpenAI from 'openai';
import { OPENAI_API_KEY } from '../config/openai';

const client = new OpenAI({ apiKey: OPENAI_API_KEY, dangerouslyAllowBrowser: true });

export interface AIResult {
  mood: string;
  advice: string;
}

export const analyzeMood = async (entryText: string): Promise<AIResult> => {
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a compassionate emotional wellness AI. Analyze the journal entry and return ONLY a JSON object with:
- mood: one of [Happy, Excited, Content, Neutral, Anxious, Sad, Angry]
- advice: a short, warm, personalized piece of advice (max 2 sentences)

Respond with only valid JSON, no markdown, no extra text.`,
        },
        {
          role: 'user',
          content: entryText,
        },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const content = response.choices[0]?.message?.content || '';
    const parsed = JSON.parse(content);
    return {
      mood: parsed.mood || 'Neutral',
      advice: parsed.advice || 'Take care of yourself today.',
    };
  } catch (error) {
    console.error('AI analysis failed:', error);
    return { mood: 'Neutral', advice: 'Take care of yourself today.' };
  }
};

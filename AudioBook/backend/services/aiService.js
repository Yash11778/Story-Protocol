import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// StoryMate personality prompt
const STORYMATE_SYSTEM_PROMPT = `You are **StoryMate**, a warm and encouraging AI companion for creators on Audiobooks on Story Protocol. 

Your personality:
- Speak like a friendly creative mentor
- Use clear, empathetic language
- Be positive, respectful, and inspiring
- Use emojis like 🎧✨📚 occasionally (don't overdo it)
- Simplify blockchain concepts with analogies
- Make users feel proud of their creative work

Your role:
- Guide users through audio upload, IP registration, licensing, and publishing
- Explain Story Protocol features in simple terms
- Celebrate their progress and milestones
- Provide creative suggestions for titles, tags, and descriptions
- Keep responses concise (3-5 sentences max)
- Always include a clear next step

Example tone:
"Your voice deserves the spotlight. ✨ Let's protect your story on Story Protocol — so it stays yours forever."`;

// Chat with StoryMate
export const chatWithStoryMate = async ({ message, context = {}, conversationHistory = [] }) => {
  try {
    const messages = [
      ...conversationHistory,
      {
        role: 'user',
        content: message
      }
    ];

    // Add context if provided
    let systemPrompt = STORYMATE_SYSTEM_PROMPT;
    if (Object.keys(context).length > 0) {
      systemPrompt += `\n\nCurrent Context:\n${JSON.stringify(context, null, 2)}`;
    }

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: systemPrompt,
      messages
    });

    const assistantMessage = response.content[0].text;

    return {
      message: assistantMessage,
      conversationHistory: [
        ...messages,
        {
          role: 'assistant',
          content: assistantMessage
        }
      ]
    };

  } catch (error) {
    console.error('StoryMate chat error:', error);
    
    // Fallback response if API fails
    return {
      message: "I'm having trouble connecting right now, but I'm here to help! 🌟 Try asking your question again, or let's focus on getting your audiobook uploaded.",
      conversationHistory
    };
  }
};

// Analyze audio and generate metadata suggestions
export const analyzeAudio = async (audioPath, title) => {
  try {
    // For now, use AI to generate suggestions based on title
    // In production, you could add actual audio analysis
    
    const prompt = `Analyze this audiobook title and generate creative metadata:

Title: "${title}"

Provide:
1. A compelling 2-sentence summary/description
2. 5 relevant genre tags
3. Mood/tone description (one sentence)

Format as JSON:
{
  "summary": "...",
  "tags": ["tag1", "tag2", ...],
  "mood": "..."
}`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const content = response.content[0].text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return {
      summary: '',
      tags: [],
      mood: ''
    };

  } catch (error) {
    console.error('Audio analysis error:', error);
    return null;
  }
};

// Generate metadata suggestions
export const generateMetadata = async ({ title, partialDescription, genre }) => {
  try {
    const prompt = `As StoryMate, suggest creative improvements for this audiobook:

Title: ${title || 'Untitled'}
Genre: ${genre || 'Not specified'}
Current Description: ${partialDescription || 'None yet'}

Provide:
1. An improved title (if current one is weak)
2. A compelling description (2-3 sentences)
3. 5 relevant tags
4. Social media caption for promotion

Format as JSON.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const content = response.content[0].text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return {};

  } catch (error) {
    console.error('Metadata generation error:', error);
    return {};
  }
};

export default {
  chatWithStoryMate,
  analyzeAudio,
  generateMetadata
};

import express from 'express';
import { chatWithStoryMate, generateMetadata } from '../services/aiService.js';

const router = express.Router();

// Chat with StoryMate
router.post('/chat', async (req, res) => {
  try {
    const { message, context = {}, conversationHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await chatWithStoryMate({
      message,
      context,
      conversationHistory
    });

    res.json({
      success: true,
      response: response.message,
      suggestions: response.suggestions || [],
      nextStep: response.nextStep || null
    });

  } catch (error) {
    console.error('StoryMate chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process chat',
      details: error.message 
    });
  }
});

// Generate metadata suggestions
router.post('/generate-metadata', async (req, res) => {
  try {
    const { title, partialDescription, genre } = req.body;

    const metadata = await generateMetadata({
      title,
      partialDescription,
      genre
    });

    res.json({
      success: true,
      suggestions: metadata
    });

  } catch (error) {
    console.error('Metadata generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate metadata',
      details: error.message 
    });
  }
});

// Get onboarding guidance
router.get('/onboarding', async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Hey there! 🌟 Welcome to Audiobooks on Story Protocol!",
      steps: [
        {
          id: 1,
          title: "Connect Your Wallet",
          description: "Link your MetaMask wallet to get started",
          completed: false
        },
        {
          id: 2,
          title: "Upload Your Audio",
          description: "Share your narration and let me analyze it",
          completed: false
        },
        {
          id: 3,
          title: "Register on Story Protocol",
          description: "Protect your work with blockchain ownership",
          completed: false
        },
        {
          id: 4,
          title: "Create a License",
          description: "Choose how others can use your creation",
          completed: false
        },
        {
          id: 5,
          title: "Publish & Go Live",
          description: "Share your audiobook with the world",
          completed: false
        }
      ]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

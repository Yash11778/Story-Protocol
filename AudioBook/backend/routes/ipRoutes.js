import express from 'express';
import Audiobook from '../models/Audiobook.js';
import { registerIP, getIPDetails } from '../services/storyProtocolService.js';

const router = express.Router();

// Register IP on Story Protocol
router.post('/register', async (req, res) => {
  try {
    console.log('📝 IP Registration request received');
    const { audiobookId, walletAddress } = req.body;

    if (!audiobookId || !walletAddress) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        error: 'Audiobook ID and wallet address are required' 
      });
    }

    console.log('🔍 Looking for audiobook:', audiobookId);

    // Get audiobook from database
    const audiobook = await Audiobook.findById(audiobookId);
    
    if (!audiobook) {
      console.log('❌ Audiobook not found');
      return res.status(404).json({ error: 'Audiobook not found' });
    }

    console.log('✅ Audiobook found:', audiobook.title);

    if (audiobook.walletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      console.log('❌ Wallet mismatch');
      return res.status(403).json({ 
        error: 'Only the creator can register this IP' 
      });
    }

    if (audiobook.ipRegistered) {
      console.log('⚠️  IP already registered');
      return res.status(400).json({ 
        error: 'IP already registered',
        ipId: audiobook.ipId
      });
    }

    console.log('🔐 Registering IP on Story Protocol...');

    // Register on Story Protocol
    const ipRegistration = await registerIP({
      name: audiobook.title,
      description: audiobook.description,
      ipfsHash: audiobook.ipfsHash,
      contentType: 'audio',
      creator: walletAddress
    });

    console.log('✅ IP registered:', ipRegistration.ipId);

    // Update audiobook with IP details
    audiobook.ipId = ipRegistration.ipId;
    audiobook.ipRegistered = true;
    audiobook.ipRegistrationTx = ipRegistration.txHash;
    await audiobook.save();

    console.log('💾 Audiobook updated in database');

    res.json({
      success: true,
      message: 'Your audiobook is now officially protected on Story Protocol!',
      data: {
        ipId: ipRegistration.ipId,
        txHash: ipRegistration.txHash,
        title: audiobook.title,
        owner: walletAddress
      }
    });

  } catch (error) {
    console.error('❌ IP Registration error:', error);
    res.status(500).json({ 
      error: 'Failed to register IP',
      details: error.message 
    });
  }
});

// Get IP details
router.get('/:ipId', async (req, res) => {
  try {
    const ipDetails = await getIPDetails(req.params.ipId);
    
    res.json({
      success: true,
      ipDetails
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch IP details',
      details: error.message 
    });
  }
});

// Check IP registration status
router.get('/status/:audiobookId', async (req, res) => {
  try {
    const audiobook = await Audiobook.findById(req.params.audiobookId);
    
    if (!audiobook) {
      return res.status(404).json({ error: 'Audiobook not found' });
    }

    res.json({
      ipRegistered: audiobook.ipRegistered,
      ipId: audiobook.ipId,
      txHash: audiobook.ipRegistrationTx
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

import express from 'express';
import Audiobook from '../models/Audiobook.js';
import { createLicense } from '../services/storyProtocolService.js';

const router = express.Router();

// Create and attach license to IP
router.post('/create', async (req, res) => {
  try {
    const { 
      audiobookId, 
      walletAddress, 
      licenseType,
      commercialUse = false,
      remixAllowed = false,
      royaltyPercentage = 0
    } = req.body;

    if (!audiobookId || !walletAddress || !licenseType) {
      return res.status(400).json({ 
        error: 'Audiobook ID, wallet address, and license type are required' 
      });
    }

    // Get audiobook
    const audiobook = await Audiobook.findById(audiobookId);
    
    if (!audiobook) {
      return res.status(404).json({ error: 'Audiobook not found' });
    }

    if (!audiobook.ipRegistered) {
      return res.status(400).json({ 
        error: 'IP must be registered before creating a license' 
      });
    }

    if (audiobook.walletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(403).json({ 
        error: 'Only the IP owner can create a license' 
      });
    }

    // Create license on Story Protocol
    const licenseResult = await createLicense({
      ipId: audiobook.ipId,
      licenseType,
      commercialUse,
      remixAllowed,
      royaltyPercentage,
      creator: walletAddress
    });

    // Update audiobook with license details
    audiobook.licenseId = licenseResult.licenseId;
    audiobook.licenseType = licenseType;
    audiobook.licenseTerms = {
      commercialUse,
      remixAllowed,
      attribution: true,
      royaltyPercentage
    };
    await audiobook.save();

    res.json({
      success: true,
      message: '🪪 Your story now carries its license scroll!',
      data: {
        licenseId: licenseResult.licenseId,
        licenseType,
        txHash: licenseResult.txHash,
        terms: audiobook.licenseTerms
      }
    });

  } catch (error) {
    console.error('License creation error:', error);
    res.status(500).json({ 
      error: 'Failed to create license',
      details: error.message 
    });
  }
});

// Get license details
router.get('/:licenseId', async (req, res) => {
  try {
    const audiobook = await Audiobook.findOne({ 
      licenseId: req.params.licenseId 
    });

    if (!audiobook) {
      return res.status(404).json({ error: 'License not found' });
    }

    res.json({
      success: true,
      license: {
        licenseId: audiobook.licenseId,
        licenseType: audiobook.licenseType,
        terms: audiobook.licenseTerms,
        ipId: audiobook.ipId,
        title: audiobook.title
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Publish audiobook (commercialize)
router.post('/publish', async (req, res) => {
  try {
    const { audiobookId, walletAddress, isPaid = false, price = 0 } = req.body;

    const audiobook = await Audiobook.findById(audiobookId);
    
    if (!audiobook) {
      return res.status(404).json({ error: 'Audiobook not found' });
    }

    if (!audiobook.licenseId) {
      return res.status(400).json({ 
        error: 'License must be created before publishing' 
      });
    }

    if (audiobook.walletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(403).json({ error: 'Only the owner can publish' });
    }

    audiobook.isPublished = true;
    audiobook.isPaid = isPaid;
    audiobook.price = price;
    await audiobook.save();

    res.json({
      success: true,
      message: `🎉 Congratulations! Your audiobook "${audiobook.title}" is now live on Story Protocol!`,
      audiobook: {
        id: audiobook._id,
        title: audiobook.title,
        isPublished: true,
        isPaid,
        price
      }
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to publish audiobook',
      details: error.message 
    });
  }
});

export default router;

import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { parseFile } from 'music-metadata';
import Audiobook from '../models/Audiobook.js';
import { uploadToIPFS } from '../services/ipfsService.js';
import { analyzeAudio } from '../services/aiService.js';

const router = express.Router();

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/audio/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
  fileFilter: (req, file, cb) => {
    console.log('File upload attempt:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });

    const allowedExtensions = /\.(mp3|wav|m4a|ogg|mpeg)$/i;
    const allowedMimetypes = /^audio\//i;
    
    const extname = allowedExtensions.test(file.originalname);
    const mimetype = allowedMimetypes.test(file.mimetype);
    
    if (extname || mimetype) {
      console.log('✅ File accepted:', file.originalname);
      return cb(null, true);
    } else {
      console.log('❌ File rejected:', file.originalname, file.mimetype);
      cb(new Error('Only audio files are allowed (mp3, wav, m4a, ogg)'));
    }
  }
});

// Upload audio file
router.post('/upload', upload.single('audio'), async (req, res) => {
  try {
    console.log('📤 Upload request received');
    
    if (!req.file) {
      console.log('❌ No file in request');
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    console.log('✅ File received:', req.file.filename);

    const { walletAddress, title, description, genre } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address is required' });
    }

    console.log('📊 Extracting metadata...');
    
    // Extract audio metadata
    let duration = 0;
    try {
      const metadata = await parseFile(req.file.path);
      duration = metadata.format.duration || 0;
      console.log('✅ Duration:', duration, 'seconds');
    } catch (metaError) {
      console.warn('⚠️  Could not extract metadata:', metaError.message);
    }

    // Upload to IPFS
    console.log('📦 Uploading to IPFS...');
    const ipfsHash = await uploadToIPFS(req.file.path);
    console.log('✅ IPFS Hash:', ipfsHash);

    // Analyze with AI (optional, can be done async)
    let aiAnalysis = null;
    try {
      console.log('🤖 Running AI analysis...');
      aiAnalysis = await analyzeAudio(req.file.path, title || req.file.originalname);
      console.log('✅ AI analysis complete');
    } catch (aiError) {
      console.warn('⚠️  AI Analysis failed:', aiError.message);
    }

    // Create audiobook record
    console.log('💾 Saving to database...');
    const audiobook = new Audiobook({
      walletAddress: walletAddress.toLowerCase(),
      title: title || req.file.originalname.replace(/\.[^/.]+$/, ''),
      description: description || '',
      genre: genre || 'Uncategorized',
      audioUrl: `/uploads/audio/${req.file.filename}`,
      ipfsHash,
      duration: Math.round(duration),
      fileSize: req.file.size,
      format: path.extname(req.file.originalname).substring(1),
      aiSummary: aiAnalysis?.summary || '',
      aiSuggestedTags: aiAnalysis?.tags || [],
      aiMoodAnalysis: aiAnalysis?.mood || ''
    });

    await audiobook.save();
    console.log('✅ Audiobook saved with ID:', audiobook._id);

    res.json({
      success: true,
      message: 'Audio uploaded successfully!',
      audiobook: {
        id: audiobook._id,
        title: audiobook.title,
        duration: audiobook.duration,
        ipfsHash: audiobook.ipfsHash,
        audioUrl: audiobook.audioUrl,
        aiAnalysis: {
          summary: audiobook.aiSummary,
          tags: audiobook.aiSuggestedTags,
          mood: audiobook.aiMoodAnalysis
        }
      }
    });

  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload audio',
      details: error.message 
    });
  }
});

// Get audiobook by ID
router.get('/:id', async (req, res) => {
  try {
    const audiobook = await Audiobook.findById(req.params.id);
    
    if (!audiobook) {
      return res.status(404).json({ error: 'Audiobook not found' });
    }

    res.json({ audiobook });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all audiobooks by wallet
router.get('/wallet/:address', async (req, res) => {
  try {
    const audiobooks = await Audiobook.find({ 
      walletAddress: req.params.address.toLowerCase() 
    }).sort({ createdAt: -1 });

    res.json({ audiobooks, count: audiobooks.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all published audiobooks
router.get('/', async (req, res) => {
  try {
    const { genre, page = 1, limit = 20 } = req.query;
    
    // Include both published audiobooks AND audiobooks listed for sale
    const filter = { 
      $or: [
        { isPublished: true },
        { forSale: true }
      ]
    };
    if (genre) filter.genre = genre;

    console.log('🔍 Fetching audiobooks with filter:', filter);

    const audiobooks = await Audiobook.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Audiobook.countDocuments(filter);

    console.log(`✅ Found ${audiobooks.length} audiobooks (total: ${total})`);
    
    // Log wallet addresses to verify different creators
    const creators = [...new Set(audiobooks.map(ab => ab.walletAddress))];
    console.log(`👥 From ${creators.length} unique creator(s):`, creators);

    res.json({
      audiobooks,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalAudiobooks: total
    });
  } catch (error) {
    console.error('❌ Error fetching audiobooks:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update audiobook metadata
router.put('/:id', async (req, res) => {
  try {
    const { title, description, genre, tags, price, forSale } = req.body;
    
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (genre !== undefined) updateData.genre = genre;
    if (tags !== undefined) updateData.tags = tags;
    if (price !== undefined) updateData.price = price;
    if (forSale !== undefined) updateData.forSale = forSale;
    
    const audiobook = await Audiobook.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!audiobook) {
      return res.status(404).json({ error: 'Audiobook not found' });
    }

    res.json({ 
      success: true,
      message: 'Audiobook updated successfully!',
      audiobook 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

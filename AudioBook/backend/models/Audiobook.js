import mongoose from 'mongoose';

const audiobookSchema = new mongoose.Schema({
  // Creator Information
  walletAddress: {
    type: String,
    required: true,
    lowercase: true,
    index: true
  },
  
  // Audio File Information
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  genre: {
    type: String,
    default: 'Uncategorized'
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // File Details
  audioUrl: {
    type: String,
    required: true
  },
  ipfsHash: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  fileSize: {
    type: Number, // in bytes
    default: 0
  },
  format: {
    type: String,
    default: 'mp3'
  },
  
  // Story Protocol Details
  ipId: {
    type: String,
    unique: true,
    sparse: true
  },
  ipRegistered: {
    type: Boolean,
    default: false
  },
  ipRegistrationTx: {
    type: String,
    default: ''
  },
  
  // Licensing
  licenseId: {
    type: String,
    default: ''
  },
  licenseType: {
    type: String,
    enum: ['commercial', 'non-commercial', 'remix', 'private', 'none'],
    default: 'none'
  },
  licenseTerms: {
    commercialUse: { type: Boolean, default: false },
    remixAllowed: { type: Boolean, default: false },
    attribution: { type: Boolean, default: true },
    royaltyPercentage: { type: Number, default: 0 }
  },
  
  // Commercialization
  isPublished: {
    type: Boolean,
    default: false
  },
  isPaid: {
    type: Boolean,
    default: false
  },
  price: {
    type: String,
    default: '0.001'
  },
  forSale: {
    type: Boolean,
    default: false
  },
  currency: {
    type: String,
    default: 'ETH'
  },
  
  // AI Generated Metadata
  aiSummary: {
    type: String,
    default: ''
  },
  aiSuggestedTags: [{
    type: String
  }],
  aiMoodAnalysis: {
    type: String,
    default: ''
  },
  
  // Stats
  views: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  revenue: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
audiobookSchema.index({ walletAddress: 1, createdAt: -1 });
audiobookSchema.index({ genre: 1 });
audiobookSchema.index({ isPublished: 1 });

export default mongoose.model('Audiobook', audiobookSchema);

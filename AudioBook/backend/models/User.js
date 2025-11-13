import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  
  username: {
    type: String,
    trim: true,
    default: ''
  },
  
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: ''
  },
  
  bio: {
    type: String,
    default: ''
  },
  
  profileImage: {
    type: String,
    default: ''
  },
  
  // Creator Stats
  totalAudiobooks: {
    type: Number,
    default: 0
  },
  
  totalRevenue: {
    type: Number,
    default: 0
  },
  
  // Preferences
  preferences: {
    notificationsEnabled: { type: Boolean, default: true },
    defaultLicenseType: { type: String, default: 'non-commercial' },
    defaultVisibility: { type: String, default: 'public' }
  },
  
  // Onboarding
  onboardingCompleted: {
    type: Boolean,
    default: false
  },
  
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export default mongoose.model('User', userSchema);

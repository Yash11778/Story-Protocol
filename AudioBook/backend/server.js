import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

// Routes
import audioRoutes from './routes/audioRoutes.js';
import ipRoutes from './routes/ipRoutes.js';
import licenseRoutes from './routes/licenseRoutes.js';
import storyMateRoutes from './routes/storyMateRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch((err) => {
  console.error('⚠️  MongoDB connection failed:', err.message);
  console.log('⚠️  App will run without database. Upload feature may not work.');
  console.log('💡 To fix: Install MongoDB or use MongoDB Atlas');
});

// Routes
app.use('/api/audio', audioRoutes);
app.use('/api/ip', ipRoutes);
app.use('/api/license', licenseRoutes);
app.use('/api/storymate', storyMateRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Audiobooks on Story Protocol Backend is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`🎧 Audiobooks on Story Protocol Backend Ready!`);
});

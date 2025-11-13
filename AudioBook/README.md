# 🎧 Audiobooks on Story Protocol

**StoryMate** - Your AI-powered creative companion for blockchain-protected audio stories.

## 🌟 Features

- **Wallet Connection**: Connect with MetaMask to get started
- **Audio Upload**: Upload MP3/WAV files with AI-powered metadata suggestions
- **IP Registration**: Protect your work on Story Protocol blockchain
- **Smart Licensing**: Create custom licenses (commercial, non-commercial, remix)
- **DRM Protection**: Secure audio player with download prevention
- **StoryMate AI**: Interactive chat assistant powered by Claude 4.5
- **IPFS Storage**: Decentralized storage for your audio files
- **Full Creator Control**: Manage, publish, and monetize your audiobooks

---

## 🏗️ Project Structure

```
AudioBook/
├── backend/              # Node.js + Express API
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic (Story Protocol, IPFS, AI)
│   └── server.js        # Express server
│
└── Frontend/            # React + Vite UI
    ├── src/
    │   ├── components/  # Reusable UI components
    │   ├── pages/       # Route pages
    │   ├── services/    # API client
    │   └── store/       # Zustand state management
    └── index.html
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ and npm
- **MongoDB** (local or Atlas)
- **MetaMask** browser extension
- **Anthropic API Key** (for StoryMate AI)

### Backend Setup

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your API keys and configuration

# Start server
npm run dev
```

### Frontend Setup

```bash
cd Frontend
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

Visit **http://localhost:5173** in your browser!

---

## 🔧 Environment Variables

### Backend (.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/audiobook-story-protocol

# Story Protocol
STORY_PROTOCOL_RPC_URL=https://testnet.storyrpc.io
PRIVATE_KEY=your_wallet_private_key

# IPFS (Pinata/Infura)
IPFS_PROJECT_ID=your_project_id
IPFS_PROJECT_SECRET=your_secret

# AI
ANTHROPIC_API_KEY=your_anthropic_key
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📚 API Endpoints

### Audio
- `POST /api/audio/upload` - Upload audio file
- `GET /api/audio/:id` - Get audiobook details
- `GET /api/audio/wallet/:address` - Get user's audiobooks
- `PUT /api/audio/:id` - Update metadata

### IP Registration
- `POST /api/ip/register` - Register IP on Story Protocol
- `GET /api/ip/:ipId` - Get IP details
- `GET /api/ip/status/:audiobookId` - Check registration status

### Licensing
- `POST /api/license/create` - Create license
- `POST /api/license/publish` - Publish audiobook
- `GET /api/license/:licenseId` - Get license details

### StoryMate AI
- `POST /api/storymate/chat` - Chat with StoryMate
- `POST /api/storymate/generate-metadata` - Generate metadata
- `GET /api/storymate/onboarding` - Get onboarding steps

---

## 🎨 Tech Stack

### Backend
- **Node.js + Express** - Server framework
- **MongoDB + Mongoose** - Database
- **Story Protocol SDK** - IP registration & licensing
- **Anthropic Claude** - AI assistant
- **IPFS** - Decentralized storage
- **Ethers.js** - Blockchain interactions

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **Zustand** - State management
- **React Router** - Navigation
- **Axios** - HTTP client

---

## 🛡️ Security Features

- **DRM Protection**: Download button removed, right-click disabled
- **Tokenized Streaming**: Prevents direct link sharing
- **Blockchain Ownership**: Immutable proof of creation
- **Smart Contract Licensing**: Automated royalty enforcement

---

## 🌍 Deployment

### Backend
- Deploy to **Railway**, **Render**, or **Heroku**
- Configure MongoDB Atlas
- Set environment variables

### Frontend
- Deploy to **Vercel** or **Netlify**
- Update `VITE_API_URL` to production backend URL

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📄 License

MIT License - feel free to use this project for learning and commercial purposes.

---

## 💡 StoryMate Personality

StoryMate speaks like a **warm, encouraging storyteller** who understands both creativity and technology:

> "Your voice deserves the spotlight. ✨ Let's protect your story on Story Protocol — so it stays yours forever."

**Core Values:**
- Simple, empathetic language
- Celebrate user progress
- Simplify blockchain with analogies
- Make users feel proud and empowered

---

## 🎯 Roadmap

- [ ] AI voice analysis for emotion detection
- [ ] Multi-language support
- [ ] NFT minting for audiobooks
- [ ] Royalty distribution automation
- [ ] Social sharing & discovery features
- [ ] Mobile app (React Native)

---

**Built with ❤️ for creators who want to own their stories on Web3**

Another story protected. Another creator empowered. 🌍✨

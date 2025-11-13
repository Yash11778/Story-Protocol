# 🎯 COMPLETE SETUP GUIDE - START HERE!

## 📋 Overview

You now have a complete audiobook platform with **real Story Protocol smart contract integration**! This guide will walk you through setting everything up.

## ✅ What's Been Created

### 1. Smart Contracts (/contracts)
- ✅ AudiobookNFT.sol - ERC-721 NFT contract
- ✅ StoryProtocolHelper.sol - IP registration helper
- ✅ Deployment scripts
- ✅ Setup wizard
- ✅ Test scripts

### 2. Backend Integration
- ✅ Smart contract integration
- ✅ Automatic NFT minting
- ✅ IP registration on Story Protocol
- ✅ PIL licensing system
- ✅ Simulation mode fallback

### 3. Frontend (Already Complete)
- ✅ Upload interface
- ✅ IP registration UI
- ✅ License creation
- ✅ Marketplace with filters
- ✅ Story Protocol branding

---

## 🚀 SETUP IN 5 STEPS

### STEP 1: Get Wallet & Testnet Tokens (5 min)

1. **Install MetaMask**
   - Visit: https://metamask.io/
   - Install browser extension
   - Create or import wallet

2. **Add Story Protocol Odyssey Testnet**
   - Network Name: `Story Protocol Odyssey Testnet`
   - RPC URL: `https://rpc.odyssey.storyrpc.io`
   - Chain ID: `1516`
   - Currency: `IP`
   - Explorer: `https://odyssey-explorer.storyscan.app`

3. **Get Testnet Tokens**
   - Visit: https://faucet.odyssey.storyrpc.io/
   - Connect wallet
   - Request IP tokens
   - Wait 30 seconds
   - Check MetaMask balance (need 0.1+ IP)

---

### STEP 2: Deploy Smart Contracts (10 min)

```powershell
# Navigate to contracts directory
cd "d:\personal projects\Blockchain\Story protocol\AudioBook\contracts"

# Run interactive setup wizard
npm run setup
```

**The wizard will:**
1. Ask for your private key (from MetaMask)
2. Create .env file
3. Install dependencies
4. Compile contracts
5. Guide you through deployment

**When prompted for private key:**
1. Open MetaMask
2. Click account icon → Account Details
3. Click "Export Private Key"
4. Enter password
5. Copy private key (64 characters, no 0x)
6. Paste into setup wizard

**Then deploy:**
```powershell
npm run deploy:testnet
```

**Expected output:**
```
🚀 Deploying Audiobook Story Protocol Contracts...
📚 Deploying AudiobookNFT contract...
✅ AudiobookNFT deployed to: 0xABC...
🔧 Deploying StoryProtocolHelper contract...
✅ StoryProtocolHelper deployed to: 0xDEF...
```

**✏️ IMPORTANT: Copy both contract addresses!**

---

### STEP 3: Update Backend Configuration (2 min)

```powershell
# Navigate to backend
cd ..\backend
```

Edit `backend/.env`:
```properties
# Update these lines with your deployed contract addresses
NFT_CONTRACT_ADDRESS=0xABC...  # Paste AudiobookNFT address
STORY_HELPER_ADDRESS=0xDEF...  # Paste StoryProtocolHelper address

# Add your wallet private key (same as contracts)
PRIVATE_KEY=your_64_character_private_key

# Add your wallet address
WALLET_ADDRESS=0x0550283f146af92f0613a894b63ecd4a7f737a29
```

**Restart backend:**
```powershell
npm run dev
```

**Expected output:**
```
✅ Story Protocol wallet initialized: 0x0550...
📡 Connected to Story Protocol Odyssey Testnet
📚 NFT Contract: 0xABC...
🔧 Helper Contract: 0xDEF...
🚀 Server running on port 8000
```

---

### STEP 4: Start Frontend (1 min)

```powershell
# Open new terminal
cd "d:\personal projects\Blockchain\Story protocol\AudioBook\Frontend"
npm run dev
```

Visit: http://localhost:5173

---

### STEP 5: Test Complete Flow (5 min)

#### Test 1: Upload Audiobook
1. Click "Get Started"
2. Connect MetaMask
3. Go to "Upload" page
4. Fill in details:
   - Title: "Test Audiobook"
   - Author: "Test Author"
   - Genre: "Fiction"
5. Upload audio file
6. Click "Upload Audiobook"

**Backend logs will show:**
```
🔐 Starting IP registration for: Test Audiobook
📝 Step 1: Minting Audiobook NFT...
⏳ Waiting for NFT mint confirmation...
✅ NFT Minted! Token ID: 1
📝 Step 2: Registering IP on Story Protocol...
⏳ Waiting for IP registration confirmation...
✅ IP registered on Story Protocol!
   Token ID: 1
   IP ID: 0x789...
   Tx Hash: 0xabc...
```

#### Test 2: Create License
1. Click on your uploaded audiobook
2. Click "Create PIL License"
3. Select:
   - Commercial Use: Yes/No
   - Allow Remix: Yes/No
   - Royalty: 10%
4. Click "Create License"

**Backend logs will show:**
```
⚖️  Creating PIL license for IP: 0x789...
📜 Creating PIL license on Story Protocol...
📋 License Terms ID: 1
⏳ Waiting for license attachment confirmation...
✅ License created on Story Protocol!
```

#### Test 3: Publish to Marketplace
1. Click "Publish to Marketplace"
2. Confirm in MetaMask
3. Should redirect to marketplace
4. See your audiobook listed!

---

## 🎉 SUCCESS CHECKLIST

- [ ] MetaMask installed and wallet created
- [ ] Odyssey testnet added to MetaMask
- [ ] IP testnet tokens received (0.1+ IP)
- [ ] Smart contracts deployed successfully
- [ ] Contract addresses copied
- [ ] Backend .env updated with contract addresses
- [ ] Backend showing "Story Protocol wallet initialized"
- [ ] Frontend running on localhost:5173
- [ ] Test upload successful
- [ ] Test license creation successful
- [ ] Test publish to marketplace successful
- [ ] Audiobook visible in marketplace

---

## 📊 What Happens on Blockchain

### When you upload an audiobook:

1. **NFT Minting** (AudiobookNFT.sol)
   - Creates ERC-721 token
   - Stores metadata (title, author, IPFS hash)
   - Emits `AudiobookMinted` event
   - Returns tokenId

2. **IP Registration** (StoryProtocolHelper.sol)
   - Calls Story Protocol IP Asset Registry
   - Registers NFT as IP Asset
   - Emits `IPRegistered` event
   - Returns ipId (IP Asset address)

3. **License Creation** (StoryProtocolHelper.sol)
   - Determines license type (1-4)
   - Calls Story Protocol Licensing Module
   - Attaches PIL terms to IP
   - Emits `LicenseAttached` event

### All transactions are visible on:
https://odyssey-explorer.storyscan.app/

---

## 🔍 Verify on Blockchain

### Check Your Transactions

1. **Find Transaction Hash**
   - Check backend console logs
   - Copy `Tx Hash: 0xabc...`

2. **View on Explorer**
   - Visit: https://odyssey-explorer.storyscan.app/tx/0xabc...
   - See: Block number, gas used, contract interaction

3. **Verify Contract**
   - Visit: https://odyssey-explorer.storyscan.app/address/<NFT_CONTRACT>
   - See: All minted audiobooks
   - View: Contract code, transactions

---

## 🛠️ Troubleshooting

### Backend shows "simulation mode"
**Cause:** Contract addresses not configured
**Fix:** Update `NFT_CONTRACT_ADDRESS` and `STORY_HELPER_ADDRESS` in backend/.env

### "Insufficient funds" error
**Cause:** Not enough IP tokens
**Fix:** Get more tokens from https://faucet.odyssey.storyrpc.io/

### "Nonce too high" error
**Cause:** MetaMask transaction cache
**Fix:** MetaMask → Settings → Advanced → Reset Account

### Contract deployment failed
**Cause:** Invalid private key or no testnet tokens
**Fix:** 
1. Check private key is 64 characters (no 0x)
2. Check wallet has 0.1+ IP tokens
3. Try deployment again

### Backend can't connect to MongoDB
**Cause:** MongoDB URI incorrect
**Fix:** Check `MONGODB_URI` in backend/.env

---

## 📚 Additional Resources

### Documentation
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Detailed deployment walkthrough
- [SMART_CONTRACTS_SUMMARY.md](./SMART_CONTRACTS_SUMMARY.md) - Contract details
- [contracts/README.md](./contracts/README.md) - Contract-specific docs

### Story Protocol
- [Docs](https://docs.story.foundation/)
- [Discord](https://discord.gg/storyprotocol)
- [Explorer](https://odyssey-explorer.storyscan.app/)
- [Faucet](https://faucet.odyssey.storyrpc.io/)

### Support
- Check backend console for detailed error logs
- Check browser console for frontend errors
- Review transaction on block explorer
- Ask in Story Protocol Discord

---

## 🎯 Next Steps After Setup

### 1. Customize Your Platform
- Update branding colors
- Add custom genres
- Modify license types
- Add more metadata fields

### 2. Add AI Features
- Get Anthropic API key
- Update `ANTHROPIC_API_KEY` in backend/.env
- Test StoryMate AI chat

### 3. Configure IPFS
- Get Pinata/Infura account
- Update IPFS credentials in backend/.env
- Enable decentralized storage

### 4. Prepare for Mainnet
- Test thoroughly on testnet
- Verify all features work
- Get mainnet tokens
- Deploy to mainnet (when ready)

---

## 💡 Quick Commands Reference

### Contracts
```powershell
cd contracts
npm run setup          # Interactive setup
npm run compile        # Compile contracts
npm run deploy:testnet # Deploy to testnet
npm run mint          # Mint test NFT
npm run verify        # Verify on explorer
```

### Backend
```powershell
cd backend
npm install           # Install dependencies
npm run dev           # Start development server
npm test              # Run tests
```

### Frontend
```powershell
cd Frontend
npm install           # Install dependencies
npm run dev           # Start development server
npm run build         # Build for production
```

---

## 🎊 You're All Set!

Your audiobook platform is now running with **real blockchain integration**!

### What You Can Do Now:
✅ Upload audiobooks and mint them as NFTs
✅ Register IP on Story Protocol blockchain
✅ Create PIL licenses with custom royalties
✅ Publish to marketplace
✅ Verify everything on block explorer

### Your audiobooks are now:
🔐 **Protected** - Registered as IP Assets
⚖️ **Licensed** - With PIL programmable terms
🌍 **Discoverable** - In the marketplace
📜 **Verified** - On Story Protocol blockchain

---

**Ready to revolutionize audiobook IP protection! 📚✨**

Questions? Check the documentation or visit Story Protocol Discord!

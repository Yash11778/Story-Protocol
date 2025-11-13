# 🚀 Complete Deployment Guide - Audiobooks on Story Protocol

This guide walks you through deploying smart contracts and connecting them to your audiobook platform.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Get Testnet Tokens](#get-testnet-tokens)
3. [Deploy Smart Contracts](#deploy-smart-contracts)
4. [Update Backend Configuration](#update-backend-configuration)
5. [Test the Integration](#test-the-integration)
6. [Production Deployment](#production-deployment)

---

## 1️⃣ Prerequisites

### Required Software
- ✅ Node.js v18+ installed
- ✅ Git installed
- ✅ MetaMask wallet extension

### Wallet Setup
1. **Create/Import Wallet in MetaMask**
   - Open MetaMask
   - Create new wallet or import existing one
   - **Save your seed phrase securely!**

2. **Export Private Key**
   - Click account icon → Account details → Export Private Key
   - Enter password
   - **Copy private key** (you'll need this for deployment)
   - ⚠️ **NEVER share your private key!**

3. **Add Story Protocol Odyssey Testnet**
   - Network Name: `Story Protocol Odyssey Testnet`
   - RPC URL: `https://rpc.odyssey.storyrpc.io`
   - Chain ID: `1516`
   - Currency Symbol: `IP`
   - Block Explorer: `https://odyssey-explorer.storyscan.app`

---

## 2️⃣ Get Testnet Tokens

You need IP tokens to deploy contracts and perform transactions.

### Option A: Faucet (Recommended)
1. Visit [Story Protocol Faucet](https://faucet.odyssey.storyrpc.io/)
2. Connect your MetaMask wallet
3. Click "Request IP Tokens"
4. Wait ~30 seconds for tokens to arrive
5. Check MetaMask - you should see IP tokens

### Option B: Discord
1. Join [Story Protocol Discord](https://discord.gg/storyprotocol)
2. Go to #faucet channel
3. Use command: `/faucet <your-wallet-address>`

### Verify Balance
```bash
# Check your wallet balance on Odyssey testnet
# You need at least 0.1 IP for deployment
```

---

## 3️⃣ Deploy Smart Contracts

### Step 1: Navigate to Contracts Directory
```powershell
cd "d:\personal projects\Blockchain\Story protocol\AudioBook\contracts"
```

### Step 2: Install Dependencies
```powershell
npm install
```

This installs:
- Hardhat (development framework)
- OpenZeppelin contracts (ERC-721 standard)
- Story Protocol contracts
- Ethers.js

### Step 3: Configure Environment
```powershell
# Copy example env file
cp .env.example .env
```

Edit `.env` file:
```properties
# Replace with YOUR private key (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# Story Protocol RPC (already configured)
STORY_PROTOCOL_RPC_URL=https://rpc.odyssey.storyrpc.io

# Contract addresses (already configured)
IP_ASSET_REGISTRY=0x1a9d0d28a0422F26D31Be72Edc6f13ea4371E11B
LICENSING_MODULE=0x5a7D9Fa17DE09350F481A53B470D798c1c1bab89
```

### Step 4: Compile Contracts
```powershell
npm run compile
```

Expected output:
```
Compiled 10 Solidity files successfully
```

### Step 5: Deploy to Odyssey Testnet
```powershell
npm run deploy:testnet
```

**Expected Output:**
```
🚀 Deploying Audiobook Story Protocol Contracts...

📝 Deploying contracts with account: 0x0550283f146af92f0613a894b63ecd4a7f737a29
💰 Account balance: 1.5 IP

📚 Deploying AudiobookNFT contract...
✅ AudiobookNFT deployed to: 0xABC123...

🔧 Deploying StoryProtocolHelper contract...
✅ StoryProtocolHelper deployed to: 0xDEF456...

⏳ Waiting for block confirmations...

🎉 Deployment Complete!

📋 Contract Addresses:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AudiobookNFT:         0xABC123...
StoryProtocolHelper:  0xDEF456...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**✏️ Copy both contract addresses - you'll need them next!**

### Step 6: Verify Deployment
Visit Story Protocol Explorer:
```
https://odyssey-explorer.storyscan.app/address/<YOUR_CONTRACT_ADDRESS>
```

---

## 4️⃣ Update Backend Configuration

### Step 1: Navigate to Backend
```powershell
cd "d:\personal projects\Blockchain\Story protocol\AudioBook\backend"
```

### Step 2: Update .env File
Open `backend/.env` and update:

```properties
# Replace these with your deployed contract addresses
NFT_CONTRACT_ADDRESS=0xABC123...  # AudiobookNFT address from deployment
STORY_HELPER_ADDRESS=0xDEF456...  # StoryProtocolHelper address from deployment

# Your wallet private key (same as contracts/.env)
PRIVATE_KEY=your_private_key_here

# Your wallet address
WALLET_ADDRESS=0x0550283f146af92f0613a894b63ecd4a7f737a29
```

### Step 3: Restart Backend Server
```powershell
npm run dev
```

Expected output:
```
✅ Story Protocol wallet initialized: 0x0550...
📡 Connected to Story Protocol Odyssey Testnet
📚 NFT Contract: 0xABC123...
🔧 Helper Contract: 0xDEF456...
🌐 Network: odyssey | Chain ID: 1516
🚀 Server running on port 8000
```

---

## 5️⃣ Test the Integration

### Test 1: Upload Audiobook
1. Open frontend: `http://localhost:5173`
2. Click "Get Started" → Connect MetaMask
3. Go to "Upload" page
4. Fill in audiobook details
5. Upload audio file
6. Click "Upload Audiobook"

**Expected Console Output (Backend):**
```
🔐 Starting IP registration for: Your Audiobook Title
📝 Step 1: Minting Audiobook NFT...
⏳ Waiting for NFT mint confirmation...
✅ NFT Minted! Token ID: 1
📝 Step 2: Registering IP on Story Protocol...
⏳ Waiting for IP registration confirmation...
✅ IP registered on Story Protocol!
   Token ID: 1
   IP ID: 0x789...
   Tx Hash: 0xabc...
   Block: 12345
```

### Test 2: Create License
1. Go to audiobook detail page
2. Click "Create PIL License"
3. Select license type (Commercial/Non-Commercial)
4. Set royalty percentage
5. Click "Create License"

**Expected Console Output:**
```
⚖️  Creating PIL license for IP: 0x789...
📜 Creating PIL license on Story Protocol...
📋 License Terms ID: 1
⏳ Waiting for license attachment confirmation...
✅ License created on Story Protocol!
   License Terms ID: 1
   Tx Hash: 0xdef...
   Block: 12346
```

### Test 3: Publish to Marketplace
1. Click "Publish to Marketplace"
2. Confirm transaction in MetaMask
3. Should redirect to marketplace after 2 seconds
4. Verify audiobook appears in marketplace

---

## 6️⃣ Production Deployment

### For Mainnet Deployment (When Ready)

1. **Update Hardhat Config** (`contracts/hardhat.config.js`):
```javascript
mainnet: {
  url: "https://rpc.story.foundation",
  chainId: 1513,
  accounts: [process.env.MAINNET_PRIVATE_KEY],
}
```

2. **Get Mainnet Tokens**
   - Purchase IP tokens from exchanges
   - Transfer to deployment wallet

3. **Deploy to Mainnet**
```bash
npm run deploy:mainnet
```

4. **Update Backend for Mainnet**
```properties
STORY_PROTOCOL_RPC_URL=https://rpc.story.foundation
STORY_PROTOCOL_CHAIN_ID=1513
```

---

## 🎯 Quick Reference

### Contract Addresses (Odyssey Testnet)
- **IP Asset Registry:** `0x1a9d0d28a0422F26D31Be72Edc6f13ea4371E11B`
- **Licensing Module:** `0x5a7D9Fa17DE09350F481A53B470D798c1c1bab89`
- **PIL Template:** `0x260B6CB6284c89dbE660c0004233f7bB99B5edE7`

### PIL License Types
| ID | Commercial | Remix | Description |
|----|-----------|-------|-------------|
| 1  | ✅ Yes    | ✅ Yes | Commercial Remix |
| 2  | ✅ Yes    | ❌ No  | Commercial Use Only |
| 3  | ❌ No     | ✅ Yes | Non-Commercial Remix |
| 4  | ❌ No     | ❌ No  | Non-Commercial Social |

### Useful Commands
```bash
# Check contract on explorer
https://odyssey-explorer.storyscan.app/address/<CONTRACT_ADDRESS>

# Check transaction
https://odyssey-explorer.storyscan.app/tx/<TX_HASH>

# Verify contract (optional)
npx hardhat verify --network odyssey <CONTRACT_ADDRESS>
```

---

## 🔧 Troubleshooting

### "Insufficient funds" error
- Get more IP tokens from faucet
- Check balance: MetaMask → Odyssey network

### "Nonce too high" error
- Reset MetaMask: Settings → Advanced → Reset Account

### "Contract deployment failed"
- Check private key is correct (no 0x prefix)
- Ensure RPC URL is correct
- Try again in a few minutes

### Backend shows "simulation mode"
- Check NFT_CONTRACT_ADDRESS is set in .env
- Check STORY_HELPER_ADDRESS is set in .env
- Restart backend server

---

## ✅ Deployment Checklist

- [ ] MetaMask wallet created/imported
- [ ] Private key exported
- [ ] Story Protocol Odyssey network added to MetaMask
- [ ] IP testnet tokens received (0.1+ IP)
- [ ] Contract dependencies installed (`npm install`)
- [ ] Contracts compiled successfully
- [ ] Contracts deployed to Odyssey testnet
- [ ] Contract addresses copied
- [ ] Backend .env updated with contract addresses
- [ ] Backend restarted
- [ ] Test upload successful
- [ ] Test IP registration successful
- [ ] Test license creation successful
- [ ] Test marketplace publish successful

---

## 🎉 Congratulations!

Your audiobook platform is now live on Story Protocol blockchain! 

Users can:
✅ Upload audiobooks as IP-protected assets
✅ Mint audiobooks as NFTs
✅ Register IP on Story Protocol
✅ Create PIL licenses with royalties
✅ Publish to marketplace
✅ Discover IP-protected audiobooks

## 📚 Next Steps

1. Add Anthropic API key for StoryMate AI
2. Configure IPFS for decentralized storage
3. Test on mainnet (when ready)
4. Share your platform!

---

**Need Help?**
- [Story Protocol Docs](https://docs.story.foundation/)
- [Discord](https://discord.gg/storyprotocol)
- [GitHub Issues](https://github.com/storyprotocol)

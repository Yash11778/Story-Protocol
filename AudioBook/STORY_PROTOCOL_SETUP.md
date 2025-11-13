# Story Protocol Integration Setup Guide

## 🎯 Overview
This project is now integrated with **Story Protocol Odyssey Testnet** for real on-chain IP registration and PIL licensing!

---

## 📋 Prerequisites

### 1. **MetaMask Wallet**
- Install [MetaMask](https://metamask.io/) browser extension
- Create a new wallet or import existing one
- **Save your private key** (needed for backend)

### 2. **Story Protocol Odyssey Testnet**
Add the network to MetaMask:
- **Network Name:** Story Protocol Odyssey Testnet
- **RPC URL:** `https://rpc.odyssey.storyrpc.io`
- **Chain ID:** `odyssey` (or 1516 in decimal)
- **Currency Symbol:** IP
- **Block Explorer:** https://odyssey.storyscan.xyz

### 3. **Get Testnet Tokens**
- Visit the [Story Protocol Faucet](https://faucet.story.foundation/)
- Connect your wallet
- Request testnet IP tokens (needed for gas fees)
- Wait for confirmation (~30 seconds)

---

## 🔧 Backend Configuration

### Step 1: Update `.env` File

Open `backend/.env` and configure:

```env
# Story Protocol Configuration (Odyssey Testnet)
STORY_PROTOCOL_RPC_URL=https://rpc.odyssey.storyrpc.io
STORY_PROTOCOL_CHAIN_ID=odyssey
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
WALLET_ADDRESS=0xYOUR_WALLET_ADDRESS_HERE

# Story Protocol Contracts (Odyssey Testnet)
# These will be filled after deploying/using existing contracts
NFT_CONTRACT_ADDRESS=0xYOUR_NFT_CONTRACT_ADDRESS
LICENSE_TEMPLATE_ADDRESS=0x0000000000000000000000000000000000000000
```

### Step 2: Get Your Private Key from MetaMask

⚠️ **IMPORTANT: NEVER share your private key or commit it to Git!**

1. Open MetaMask
2. Click on the 3 dots menu → Account details
3. Click "Export Private Key"
4. Enter your MetaMask password
5. Copy the private key (starts with 0x)
6. Paste it into `PRIVATE_KEY` in `.env`

### Step 3: Get Your Wallet Address

1. Copy your wallet address from MetaMask (starts with 0x)
2. Paste it into `WALLET_ADDRESS` in `.env`

---

## 📦 Deploy NFT Contract (Required for IP Registration)

You need an NFT contract to mint IP Assets. Options:

### Option A: Use Story Protocol's Simple NFT Contract

```javascript
// You can deploy a simple ERC721 contract on Odyssey testnet
// Use Remix IDE: https://remix.ethereum.org/
// Deploy the contract and get the contract address
```

### Option B: Use Existing Tutorial Contract

Story Protocol provides test contracts for learning:
- Check [Story Protocol Docs](https://docs.story.foundation/) for official test contracts

### Update NFT Contract Address

Once deployed, update in `.env`:
```env
NFT_CONTRACT_ADDRESS=0xYourDeployedNFTContractAddress
```

---

## 🚀 Testing the Integration

### Simulation Mode (Default)
- If `PRIVATE_KEY` is not configured, the app runs in **simulation mode**
- Generates realistic blockchain hashes without real transactions
- Perfect for development and testing UI/UX

### Real Story Protocol Mode
Once configured with valid credentials:

1. **Start Backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend:**
   ```bash
   cd Frontend
   npm run dev
   ```

3. **Test the Flow:**
   - Connect wallet (MetaMask)
   - Upload an audiobook
   - Click "Register IP" → Real transaction on Story Protocol!
   - Create PIL License → Real license attached to IP
   - Publish → Appears in marketplace

---

## 🔍 Verify Transactions

### Block Explorer
Visit [Story Odyssey Explorer](https://odyssey.storyscan.xyz)
- Search your transaction hash
- View IP Asset registration
- Check PIL license terms

### Console Logs
Backend will show detailed logs:
```
✅ Story Protocol initialized with wallet: 0x...
📝 Registering IP on Story Protocol Odyssey testnet...
✅ IP registered on Story Protocol!
   IP ID: 0x...
   Tx Hash: 0x...
```

---

## 📚 Story Protocol Features Implemented

### ✅ IP Asset Registration
- Mint IP Assets as NFTs on Story Protocol
- Store metadata on IPFS
- Immutable ownership proof

### ✅ PIL (Programmable IP License)
- Commercial Use licenses
- Non-Commercial licenses
- Remix/Derivative licenses
- Private/Restricted licenses

### ✅ License Terms
- Commercial use rights
- Remix permissions
- Royalty percentages
- Attribution requirements

### ✅ Marketplace
- Browse IP-protected audiobooks
- Filter by license type
- Search and sort features
- Direct licensing integration

---

## 🎭 Current Status

**Mode:** Simulation (until you configure private key)

**Features Working:**
- ✅ Full UI/UX with Story Protocol branding
- ✅ Upload audiobooks
- ✅ Mock IP registration
- ✅ Mock PIL licensing
- ✅ Marketplace page
- ✅ Auto-redirect after publish

**To Enable Real Blockchain:**
1. Get testnet tokens
2. Configure `.env` with private key
3. Deploy/use NFT contract
4. Restart backend

---

## 🆘 Troubleshooting

### "Transaction Failed"
- Check you have enough IP tokens for gas
- Verify RPC URL is correct
- Ensure wallet has testnet tokens

### "IP Registration Failed"
- Verify NFT contract address is correct
- Check contract is deployed on Odyssey testnet
- Ensure private key matches wallet with tokens

### "License Creation Failed"
- Make sure IP is registered first
- Check license template address
- Verify Story Protocol SDK version

---

## 📖 Resources

- [Story Protocol Docs](https://docs.story.foundation/)
- [Story Protocol SDK](https://github.com/storyprotocol/sdk)
- [Odyssey Testnet Faucet](https://faucet.story.foundation/)
- [Block Explorer](https://odyssey.storyscan.xyz)
- [Discord Support](https://discord.gg/storyprotocol)

---

## 🔐 Security Best Practices

1. **Never commit `.env` file** (already in `.gitignore`)
2. **Use testnet only** for development
3. **Keep private key secure** - don't share
4. **Use separate wallet** for development
5. **Verify contract addresses** before deploying

---

## 🎉 Next Steps

1. Configure your wallet and get testnet tokens
2. Deploy or get NFT contract address
3. Update `.env` with real credentials
4. Test IP registration on testnet
5. Create PIL licenses
6. Publish to marketplace
7. Start building your Story Protocol audiobook empire! 🚀

---

**Happy Building on Story Protocol! 📚⛓️**

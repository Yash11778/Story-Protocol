# 📊 System Architecture - Visual Guide

## 🏗️ Complete System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│              Frontend (React + Vite + TailwindCSS)             │
│                    http://localhost:5173                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/REST API
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API SERVER                         │
│              Node.js + Express (Port 8000)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Routes: /audio, /ip, /license, /storymate                │  │
│  └──────────────────┬───────────────────────────────────────┘  │
│                     │                                            │
│  ┌──────────────────┴───────────────────────────────────────┐  │
│  │ Services:                                                 │  │
│  │  - storyProtocolService.js (Smart Contract Integration)  │  │
│  │  - ipfsService.js (Decentralized Storage)                │  │
│  │  - aiService.js (StoryMate AI)                          │  │
│  └──────────────────┬───────────────────────────────────────┘  │
│                     │                                            │
│  ┌──────────────────┴───────────────────────────────────────┐  │
│  │ Database: MongoDB (Mongoose)                             │  │
│  │  - Audiobook model                                       │  │
│  │  - User data                                             │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────┬───────────────────┬──────────────────┬────────────┘
             │                   │                  │
             │ Ethers.js         │ IPFS API        │ Anthropic API
             ↓                   ↓                  ↓
┌────────────────────┐  ┌────────────────┐  ┌────────────────┐
│  SMART CONTRACTS   │  │  IPFS Network  │  │   AI Service   │
└────────────────────┘  └────────────────┘  └────────────────┘
             │
             │ Blockchain Transactions
             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    STORY PROTOCOL BLOCKCHAIN                     │
│                  Odyssey Testnet (Chain ID: 1516)               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Your Deployed Contracts:                                  │  │
│  │  - AudiobookNFT (ERC-721)      : 0xABC...                │  │
│  │  - StoryProtocolHelper         : 0xDEF...                │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Story Protocol Core Contracts:                            │  │
│  │  - IP Asset Registry           : 0x1a9d...               │  │
│  │  - Licensing Module            : 0x5a7D...               │  │
│  │  - PIL Template                : 0x260B...               │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow: Upload to Publish

```
┌─────────────────────────────────────────────────────────────────┐
│ STEP 1: User Uploads Audiobook                                  │
└─────────────────────────────────────────────────────────────────┘
  Frontend collects:
  - Audio file (MP3/WAV)
  - Title, Author, Narrator
  - Genre, Description
         │
         ↓ POST /api/audio/upload
┌─────────────────────────────────────────────────────────────────┐
│ STEP 2: Backend Saves to MongoDB                                │
└─────────────────────────────────────────────────────────────────┘
  - Stores file locally (uploads/audio/)
  - Creates database record
  - Returns audiobookId
         │
         ↓ POST /api/ip/register
┌─────────────────────────────────────────────────────────────────┐
│ STEP 3: Mint NFT (AudiobookNFT.sol)                            │
└─────────────────────────────────────────────────────────────────┘
  storyProtocolService calls:
  → nftContract.mintAudiobook(...)
         │
         ├─ Tx sent to blockchain
         ├─ Wait for confirmation
         ├─ Parse AudiobookMinted event
         └─ Extract tokenId
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 4: Register IP (StoryProtocolHelper.sol)                  │
└─────────────────────────────────────────────────────────────────┘
  storyProtocolService calls:
  → helperContract.registerIP(nftContract, tokenId, ...)
         │
         ├─ Calls IP Asset Registry
         ├─ Wait for confirmation
         ├─ Parse IPRegistered event
         └─ Extract ipId (IP Asset address)
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 5: Update Database with IP Info                            │
└─────────────────────────────────────────────────────────────────┘
  - audiobook.ipRegistered = true
  - audiobook.ipId = ipId
  - audiobook.tokenId = tokenId
  - audiobook.save()
         │
         ↓ Frontend shows success
┌─────────────────────────────────────────────────────────────────┐
│ User sees: "IP Registered Successfully!"                         │
└─────────────────────────────────────────────────────────────────┘
         │
         ↓ POST /api/license/create
┌─────────────────────────────────────────────────────────────────┐
│ STEP 6: Create PIL License                                      │
└─────────────────────────────────────────────────────────────────┘
  Frontend sends:
  - Commercial use: true/false
  - Remix allowed: true/false
  - Royalty percentage: 0-100%
         │
         ↓
  storyProtocolService:
  1. Calculates license terms ID (1-4)
  2. Calls helperContract.attachLicense(ipId, termsId, ...)
  3. Waits for confirmation
  4. Returns license details
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 7: Update Database with License                            │
└─────────────────────────────────────────────────────────────────┘
  - audiobook.licenseId = licenseId
  - audiobook.licenseType = "commercial"
  - audiobook.licenseTerms = { commercialUse, remixAllowed, ... }
  - audiobook.save()
         │
         ↓ POST /api/license/publish
┌─────────────────────────────────────────────────────────────────┐
│ STEP 8: Publish to Marketplace                                  │
└─────────────────────────────────────────────────────────────────┘
  - audiobook.isPublished = true
  - audiobook.save()
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ STEP 9: Redirect to Marketplace                                 │
└─────────────────────────────────────────────────────────────────┘
  - Frontend navigates to /marketplace
  - Audiobook appears in listings
  - Filterable by genre, license type
  - Shows PIL badge, royalty %
```

---

## 🎭 Simulation Mode vs Real Blockchain

```
┌────────────────────────────────────────────────────────────┐
│                    Configuration Check                      │
└────────────────────────────────────────────────────────────┘
                           │
         ┌─────────────────┴──────────────────┐
         │                                    │
         ↓ NO contracts                       ↓ Contracts configured
┌─────────────────────┐            ┌─────────────────────────┐
│  SIMULATION MODE    │            │  REAL BLOCKCHAIN MODE   │
└─────────────────────┘            └─────────────────────────┘
         │                                    │
         ↓                                    ↓
  Generate mock data:                  Execute real transactions:
  - Random addresses                    - Mint actual NFT
  - Fake tx hashes                      - Register on Story Protocol
  - Instant responses                   - Attach real PIL license
  - No gas costs                        - Wait for confirmations
  - Local DB only                       - Emit blockchain events
         │                                    │
         ↓                                    ↓
  Perfect for:                          Perfect for:
  - Development                         - Production
  - Testing UI                          - Real IP protection
  - No wallet needed                    - Blockchain verification
  - Fast iteration                      - Legal enforceability
```

**How to Switch:**
```properties
# Simulation mode (default)
# NFT_CONTRACT_ADDRESS not set
# OR PRIVATE_KEY not set

# Real blockchain mode
NFT_CONTRACT_ADDRESS=0xABC...  # Set after deployment
STORY_HELPER_ADDRESS=0xDEF...  # Set after deployment
PRIVATE_KEY=your_key_here      # Set your wallet key
```

---

## 📜 Smart Contract Interaction Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  storyProtocolService.js                        │
└─────────────────────────────────────────────────────────────────┘
                           │
                           │ initStoryProtocol()
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 1. Create Provider & Wallet                                     │
│    provider = new ethers.JsonRpcProvider(RPC_URL)              │
│    wallet = new ethers.Wallet(PRIVATE_KEY, provider)           │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. Load Contract ABIs                                           │
│    AudiobookNFTABI from contracts/AudiobookNFT.json            │
│    StoryHelperABI from contracts/StoryProtocolHelper.json      │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. Create Contract Instances                                    │
│    nftContract = new ethers.Contract(NFT_ADDRESS, ABI, wallet) │
│    helperContract = new ethers.Contract(HELPER_ADDR, ABI, ...)│
└─────────────────────────────────────────────────────────────────┘
                           │
         ┌─────────────────┴──────────────────┬──────────────────┐
         ↓                                    ↓                  ↓
┌──────────────────┐            ┌──────────────────┐  ┌─────────────────┐
│  registerIP()    │            │ createLicense()  │  │ mintLicenseToken│
└──────────────────┘            └──────────────────┘  └─────────────────┘
         │                                    │                  │
         ↓                                    ↓                  ↓
  1. nftContract                       1. helperContract    1. helperContract
     .mintAudiobook()                     .getLicenseTermsId()  .mintLicenseTokens()
         │                                    │                  │
         ↓                                    ↓                  ↓
  2. Wait for tx                       2. helperContract    2. Return token ID
         │                                .attachLicense()
         ↓                                    │
  3. Parse event                             ↓
     (get tokenId)                      3. Wait for tx
         │                                    │
         ↓                                    ↓
  4. helperContract                     4. Parse event
     .registerIP()                         (get licenseId)
         │                                    │
         ↓                                    ↓
  5. Wait for tx                       5. Return license info
         │
         ↓
  6. Parse event
     (get ipId)
         │
         ↓
  7. nftContract
     .markIPRegistered()
         │
         ↓
  8. Return IP info
```

---

## 🎯 PIL License Type Mapping

```
User Input on Frontend:
┌────────────────────────────────────────┐
│ [ ] Commercial Use                     │
│ [ ] Allow Remix/Derivatives            │
│ Royalty: [___] %                       │
└────────────────────────────────────────┘
                │
                ↓
Backend Processing (storyProtocolService.js):
┌────────────────────────────────────────────────────────────┐
│ helperContract.getLicenseTermsId(commercialUse, remix)     │
└────────────────────────────────────────────────────────────┘
                │
                ↓
Smart Contract Logic (StoryProtocolHelper.sol):
┌────────────────────────────────────────────────────────────┐
│ function getLicenseTermsId(bool commercial, bool remix)    │
│   returns (uint256)                                        │
│ {                                                          │
│   if (commercial && remix) return 1;  // Commercial Remix │
│   if (commercial && !remix) return 2; // Commercial Only  │
│   if (!commercial && remix) return 3; // NC Remix         │
│   return 4;                          // NC Social         │
│ }                                                          │
└────────────────────────────────────────────────────────────┘
                │
                ↓
Story Protocol Licensing Module:
┌────────────────────────────────────────────────────────────┐
│ LICENSING_MODULE.attachLicenseTerms(                       │
│   ipId,                                                    │
│   PIL_TEMPLATE,  // 0x260B...                             │
│   licenseTermsId // 1, 2, 3, or 4                         │
│ )                                                          │
└────────────────────────────────────────────────────────────┘
                │
                ↓
Result:
┌────────────────────────────────────────────────────────────┐
│ IP Asset now has enforceable PIL license!                  │
│ - License terms stored on-chain                            │
│ - Royalty rules programmed                                 │
│ - Derivative tracking enabled                              │
│ - Commercial use controlled                                │
└────────────────────────────────────────────────────────────┘
```

---

## 🗂️ Database Schema

```
MongoDB Collection: audiobooks
┌─────────────────────────────────────────────────────────────────┐
│ Document Example:                                               │
│ {                                                               │
│   _id: ObjectId("..."),                                        │
│   title: "The Great Gatsby",                                   │
│   author: "F. Scott Fitzgerald",                               │
│   narrator: "Jake Gyllenhaal",                                 │
│   genre: "Classic Literature",                                  │
│   description: "...",                                          │
│   duration: 14400,  // seconds                                 │
│   audioFilePath: "uploads/audio/file.mp3",                     │
│   ipfsHash: "QmABC...",  // if IPFS enabled                    │
│   walletAddress: "0x0550...",  // Creator                      │
│                                                                 │
│   // IP Registration Info (from blockchain)                    │
│   ipRegistered: true,                                          │
│   ipId: "0x789...",  // Story Protocol IP Asset address        │
│   tokenId: "1",      // NFT token ID                           │
│   ipTxHash: "0xabc...",  // Registration transaction           │
│   registrationTime: ISODate("2025-11-09T..."),                │
│                                                                 │
│   // License Info (from blockchain)                            │
│   licenseId: "1",  // PIL license terms ID                     │
│   licenseType: "commercial",                                   │
│   licenseTerms: {                                              │
│     commercialUse: true,                                       │
│     remixAllowed: true,                                        │
│     attribution: true,                                         │
│     royaltyPercentage: 10                                      │
│   },                                                           │
│   licenseTxHash: "0xdef...",                                   │
│                                                                 │
│   // Publication Status                                        │
│   isPublished: true,                                           │
│   isPaid: false,                                               │
│   price: 0,                                                    │
│                                                                 │
│   createdAt: ISODate("2025-11-09T..."),                       │
│   updatedAt: ISODate("2025-11-09T...")                        │
│ }                                                               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🌐 API Request Flow Example

```
User clicks "Upload Audiobook"
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ Frontend: POST http://localhost:8000/api/audio/upload           │
│ Headers: { Content-Type: multipart/form-data }                 │
│ Body: FormData {                                                │
│   title: "My Audiobook",                                       │
│   author: "John Doe",                                          │
│   narrator: "Jane Smith",                                      │
│   genre: "Fiction",                                            │
│   description: "...",                                          │
│   walletAddress: "0x0550...",                                  │
│   audioFile: [File object]                                     │
│ }                                                               │
└─────────────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ Backend: audioRoutes.js                                         │
│ 1. Multer middleware processes file upload                     │
│ 2. Saves to uploads/audio/                                     │
│ 3. Creates Audiobook document in MongoDB                       │
│ 4. Returns: { success: true, audiobook: {...} }                │
└─────────────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ Frontend: Receives response, then calls:                        │
│ POST http://localhost:8000/api/ip/register                     │
│ Body: {                                                         │
│   audiobookId: "mongo_id_here",                                │
│   walletAddress: "0x0550..."                                   │
│ }                                                               │
└─────────────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│ Backend: ipRoutes.js                                            │
│ 1. Calls storyProtocolService.registerIP()                     │
│ 2. Mints NFT → Gets tokenId                                    │
│ 3. Registers IP → Gets ipId                                    │
│ 4. Updates audiobook in MongoDB                                │
│ 5. Returns: { ipId, tokenId, txHash }                          │
└─────────────────────────────────────────────────────────────────┘
         │
         ↓
Frontend displays success with transaction details!
```

---

**This visual guide shows how all components work together! 🎉**

Use this as a reference when debugging or understanding the flow!

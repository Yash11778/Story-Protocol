# Audiobook Story Protocol Smart Contracts

Smart contracts for managing audiobooks as IP assets on Story Protocol blockchain.

## 📋 Contracts

### 1. AudiobookNFT.sol
ERC-721 NFT contract for minting audiobooks before IP registration.

**Features:**
- Mint audiobooks as NFTs with metadata (title, author, narrator, IPFS hash, genre, duration)
- Track creator's audiobooks
- Mark NFTs as IP-registered on Story Protocol
- Store comprehensive audiobook metadata on-chain

**Key Functions:**
- `mintAudiobook()` - Mint a new audiobook NFT
- `getAudiobookMetadata()` - Get audiobook details
- `getCreatorTokens()` - Get all NFTs owned by a creator
- `markIPRegistered()` - Mark NFT as registered on Story Protocol

### 2. StoryProtocolHelper.sol
Helper contract to interact with Story Protocol's IP registration and licensing modules.

**Features:**
- Register NFTs as IP Assets on Story Protocol
- Attach PIL (Programmable IP License) terms
- Support multiple license types (commercial, non-commercial, remix)
- Combined registration + licensing in one transaction

**Key Functions:**
- `registerIP()` - Register an NFT as an IP Asset
- `attachLicense()` - Attach PIL license terms to an IP
- `registerIPAndAttachLicense()` - Register and license in one call
- `getLicenseTermsId()` - Get license terms ID for configuration
- `hasLicense()` - Check if IP has a specific license

## 🚀 Setup

### Prerequisites
- Node.js v18+
- Private key with IP tokens (Story Protocol Odyssey testnet)

### Installation

1. **Navigate to contracts directory:**
```bash
cd contracts
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment:**
```bash
cp .env.example .env
```

Edit `.env` and add:
- `PRIVATE_KEY` - Your wallet private key (WITHOUT 0x prefix)
- `STORY_PROTOCOL_RPC_URL` - Odyssey testnet RPC (default: https://rpc.odyssey.storyrpc.io)

4. **Get testnet tokens:**
Visit [Story Protocol Faucet](https://faucet.odyssey.storyrpc.io/) to get IP tokens.

## 📝 Compile Contracts

```bash
npm run compile
```

This will compile both contracts and generate artifacts in `artifacts/` directory.

## 🌐 Deploy to Odyssey Testnet

```bash
npm run deploy:testnet
```

After deployment, you'll see:
```
📋 Contract Addresses:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AudiobookNFT:         0x123...
StoryProtocolHelper:  0x456...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Copy these addresses to your backend `.env` file:**
```bash
NFT_CONTRACT_ADDRESS=0x123...
STORY_HELPER_ADDRESS=0x456...
```

## 🔍 Verify Contracts (Optional)

```bash
npx hardhat verify --network odyssey <NFT_CONTRACT_ADDRESS>
npx hardhat verify --network odyssey <HELPER_CONTRACT_ADDRESS> 0x1a9d0d28a0422F26D31Be72Edc6f13ea4371E11B 0x5a7D9Fa17DE09350F481A53B470D798c1c1bab89
```

## 🎨 Mint Test NFT

```bash
npx hardhat run scripts/mint-nft.js --network odyssey <NFT_CONTRACT_ADDRESS>
```

## 📚 PIL License Types

The contracts support Story Protocol's PIL (Programmable IP License) terms:

| License ID | Commercial Use | Derivatives | Description |
|------------|---------------|-------------|-------------|
| 1 | ✅ Yes | ✅ Yes | Commercial Remix |
| 2 | ✅ Yes | ❌ No | Commercial Use Only |
| 3 | ❌ No | ✅ Yes | Non-Commercial Remix |
| 4 | ❌ No | ❌ No | Non-Commercial Social Remixing |

## 🔗 Story Protocol Addresses (Odyssey Testnet)

- **IP Asset Registry:** `0x1a9d0d28a0422F26D31Be72Edc6f13ea4371E11B`
- **Licensing Module:** `0x5a7D9Fa17DE09350F481A53B470D798c1c1bab89`
- **PIL Template:** `0x260B6CB6284c89dbE660c0004233f7bB99B5edE7`
- **Chain ID:** `1516`

## 📖 Usage Flow

### 1. Mint Audiobook NFT
```javascript
const tx = await audiobookNFT.mintAudiobook(
  to,           // Recipient address
  "Title",      // Audiobook title
  "Author",     // Author name
  "Narrator",   // Narrator name
  "ipfsHash",   // IPFS hash of audio file
  "Genre",      // Genre
  14400,        // Duration in seconds
  "metadataURI" // Metadata URI
);
```

### 2. Register as IP on Story Protocol
```javascript
const ipId = await storyHelper.registerIP(
  nftContract,  // NFT contract address
  tokenId,      // Token ID from step 1
  "IP Name",    // IP name
  contentHash,  // Content hash (bytes32)
  "externalURL" // External URL
);
```

### 3. Attach PIL License
```javascript
await storyHelper.attachLicense(
  ipId,           // IP ID from step 2
  licenseTermsId, // License terms (1-4)
  "License Type"  // Description
);
```

### Or Combine Steps 2 & 3:
```javascript
const ipId = await storyHelper.registerIPAndAttachLicense(
  nftContract,
  tokenId,
  "IP Name",
  contentHash,
  "externalURL",
  licenseTermsId,
  "License Type"
);
```

## 🧪 Testing

Run local tests:
```bash
npm test
```

## 📊 Contract Sizes

- **AudiobookNFT:** ~10 KB (within limits)
- **StoryProtocolHelper:** ~5 KB (within limits)

## 🛡️ Security Notes

- Never commit your `.env` file with private keys
- Use a dedicated wallet for testnet deployment
- Verify contract addresses before interacting
- Test thoroughly on testnet before mainnet

## 🔗 Useful Links

- [Story Protocol Docs](https://docs.story.foundation/)
- [Odyssey Explorer](https://odyssey-explorer.storyscan.app/)
- [Testnet Faucet](https://faucet.odyssey.storyrpc.io/)
- [PIL License Documentation](https://docs.story.foundation/docs/pil-flavors)

## 📄 License

MIT License - See LICENSE file for details

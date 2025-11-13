const hre = require("hardhat");

async function main() {
  // Get contract address from deployment or args
  const nftAddress = process.env.NFT_CONTRACT_ADDRESS || process.argv[2];
  
  if (!nftAddress) {
    console.error("❌ Please provide NFT contract address");
    console.log("Usage: npx hardhat run scripts/mint-nft.js --network odyssey <NFT_ADDRESS>");
    process.exit(1);
  }

  console.log("🎨 Minting Audiobook NFT...\n");

  const [minter] = await hre.ethers.getSigners();
  console.log("Minting with account:", minter.address);

  const AudiobookNFT = await hre.ethers.getContractFactory("AudiobookNFT");
  const nft = AudiobookNFT.attach(nftAddress);

  // Example audiobook data
  const audiobookData = {
    to: minter.address,
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    narrator: "Jake Gyllenhaal",
    ipfsHash: "QmExample123456789",
    genre: "Classic Literature",
    duration: 14400, // 4 hours in seconds
    metadataURI: "ipfs://QmExample123456789/metadata.json",
  };

  console.log("📚 Audiobook Details:");
  console.log("   Title:", audiobookData.title);
  console.log("   Author:", audiobookData.author);
  console.log("   Narrator:", audiobookData.narrator);
  console.log("   Genre:", audiobookData.genre);
  console.log("   Duration:", Math.floor(audiobookData.duration / 3600), "hours\n");

  console.log("⏳ Minting NFT...");
  const tx = await nft.mintAudiobook(
    audiobookData.to,
    audiobookData.title,
    audiobookData.author,
    audiobookData.narrator,
    audiobookData.ipfsHash,
    audiobookData.genre,
    audiobookData.duration,
    audiobookData.metadataURI
  );

  console.log("📤 Transaction sent:", tx.hash);
  const receipt = await tx.wait();
  
  // Get token ID from event
  const event = receipt.logs.find(log => {
    try {
      return nft.interface.parseLog(log).name === "AudiobookMinted";
    } catch {
      return false;
    }
  });

  const tokenId = event ? nft.interface.parseLog(event).args.tokenId : null;

  console.log("✅ NFT Minted Successfully!\n");
  console.log("📋 Mint Details:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Token ID:    ", tokenId?.toString());
  console.log("Owner:       ", minter.address);
  console.log("Tx Hash:     ", receipt.hash);
  console.log("Block:       ", receipt.blockNumber);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  console.log("🔗 View on Explorer:");
  console.log(`https://odyssey-explorer.storyscan.app/tx/${receipt.hash}\n`);

  console.log("📝 Next: Register this NFT as IP on Story Protocol");
  console.log(`Token ID: ${tokenId}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

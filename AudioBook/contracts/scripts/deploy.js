const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying Audiobook Story Protocol Contracts...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "IP\n");

  // Story Protocol contract addresses on Odyssey Testnet
  const IP_ASSET_REGISTRY = process.env.IP_ASSET_REGISTRY || "0x1a9d0d28a0422F26D31Be72Edc6f13ea4371E11B";
  const LICENSING_MODULE = process.env.LICENSING_MODULE || "0x5a7D9Fa17DE09350F481A53B470D798c1c1bab89";

  // Deploy AudiobookNFT
  console.log("📚 Deploying AudiobookNFT contract...");
  const AudiobookNFT = await hre.ethers.getContractFactory("AudiobookNFT");
  const audiobookNFT = await AudiobookNFT.deploy();
  await audiobookNFT.waitForDeployment();
  const nftAddress = await audiobookNFT.getAddress();
  console.log("✅ AudiobookNFT deployed to:", nftAddress);

  // Deploy StoryProtocolHelper
  console.log("\n🔧 Deploying StoryProtocolHelper contract...");
  const StoryProtocolHelper = await hre.ethers.getContractFactory("StoryProtocolHelper");
  const storyHelper = await StoryProtocolHelper.deploy(IP_ASSET_REGISTRY, LICENSING_MODULE);
  await storyHelper.waitForDeployment();
  const helperAddress = await storyHelper.getAddress();
  console.log("✅ StoryProtocolHelper deployed to:", helperAddress);

  // Wait for block confirmations
  console.log("\n⏳ Waiting for block confirmations...");
  await audiobookNFT.deploymentTransaction().wait(5);
  await storyHelper.deploymentTransaction().wait(5);

  console.log("\n🎉 Deployment Complete!\n");
  console.log("📋 Contract Addresses:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("AudiobookNFT:        ", nftAddress);
  console.log("StoryProtocolHelper: ", helperAddress);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  console.log("📝 Next Steps:");
  console.log("1. Update backend/.env with NFT_CONTRACT_ADDRESS:", nftAddress);
  console.log("2. Update backend/.env with STORY_HELPER_ADDRESS:", helperAddress);
  console.log("3. Verify contracts on explorer (optional):");
  console.log("   npx hardhat verify --network odyssey", nftAddress);
  console.log("   npx hardhat verify --network odyssey", helperAddress, IP_ASSET_REGISTRY, LICENSING_MODULE);
  console.log("\n✨ Your audiobook platform is ready for Story Protocol!\n");

  // Save deployment info
  const deploymentInfo = {
    network: "odyssey",
    chainId: 1516,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      AudiobookNFT: nftAddress,
      StoryProtocolHelper: helperAddress,
    },
    storyProtocol: {
      IPAssetRegistry: IP_ASSET_REGISTRY,
      LicensingModule: LICENSING_MODULE,
    },
  };

  const fs = require("fs");
  fs.writeFileSync(
    "./deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("💾 Deployment info saved to deployment-info.json\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

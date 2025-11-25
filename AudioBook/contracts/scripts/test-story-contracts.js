const hre = require("hardhat");

async function main() {
  console.log("🔍 Testing Story Protocol Contract Addresses on Aeneid...\n");

  const provider = new hre.ethers.JsonRpcProvider("https://aeneid.storyrpc.io");
  
  const addresses = [
    { name: "IP Asset Registry", address: "0x1a9d0d28a0422f26d31be72edc6f13ea4371e11b" },
    { name: "Licensing Module", address: "0x5a7d9fa17de09350f481a53b470d798c1c1bab89" },
    { name: "PIL Template", address: "0x260B6CB6284c89dbE660c0004233f7bB99B5edE7" }
  ];

  for (const { name, address } of addresses) {
    try {
      const code = await provider.getCode(address);
      if (code === "0x") {
        console.log(`❌ ${name}: No contract at ${address}`);
      } else {
        console.log(`✅ ${name}: Contract exists at ${address}`);
        console.log(`   Code size: ${(code.length - 2) / 2} bytes`);
      }
    } catch (error) {
      console.log(`❌ ${name}: Error checking ${address} - ${error.message}`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

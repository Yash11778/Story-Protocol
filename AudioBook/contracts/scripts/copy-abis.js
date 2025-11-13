const fs = require('fs');
const path = require('path');

// Paths
const artifactsDir = path.join(__dirname, '../artifacts/contracts');
const backendDir = path.join(__dirname, '../../backend/contracts');

// Ensure backend contracts directory exists
if (!fs.existsSync(backendDir)) {
  fs.mkdirSync(backendDir, { recursive: true });
}

console.log('📋 Copying contract ABIs to backend...\n');

// Copy AudiobookNFT ABI
try {
  const audiobookNFTPath = path.join(artifactsDir, 'AudiobookNFT.sol/AudiobookNFT.json');
  const audiobookNFT = JSON.parse(fs.readFileSync(audiobookNFTPath, 'utf8'));
  
  const audiobookNFTABI = {
    abi: audiobookNFT.abi
  };
  
  fs.writeFileSync(
    path.join(backendDir, 'AudiobookNFT.json'),
    JSON.stringify(audiobookNFTABI, null, 2)
  );
  
  console.log('✅ AudiobookNFT.json copied');
} catch (error) {
  console.error('❌ Failed to copy AudiobookNFT ABI:', error.message);
}

// Copy StoryProtocolHelper ABI
try {
  const helperPath = path.join(artifactsDir, 'StoryProtocolHelper.sol/StoryProtocolHelper.json');
  const helper = JSON.parse(fs.readFileSync(helperPath, 'utf8'));
  
  const helperABI = {
    abi: helper.abi
  };
  
  fs.writeFileSync(
    path.join(backendDir, 'StoryProtocolHelper.json'),
    JSON.stringify(helperABI, null, 2)
  );
  
  console.log('✅ StoryProtocolHelper.json copied');
} catch (error) {
  console.error('❌ Failed to copy StoryProtocolHelper ABI:', error.message);
}

console.log('\n🎉 Contract ABIs copied successfully!');
console.log('📍 Location:', backendDir);

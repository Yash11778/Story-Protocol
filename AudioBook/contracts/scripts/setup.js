#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setup() {
  console.log('\n🎉 Welcome to Story Protocol Audiobook Setup!\n');
  console.log('This wizard will help you configure your smart contracts.\n');

  // Check if .env already exists
  const envPath = path.join(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    console.log('⚠️  .env file already exists!');
    const overwrite = await question('Do you want to overwrite it? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('Setup cancelled.');
      rl.close();
      return;
    }
  }

  console.log('\n📋 Step 1: Wallet Configuration\n');
  console.log('You need a wallet private key to deploy contracts.');
  console.log('Get it from MetaMask: Account → Account Details → Export Private Key\n');
  
  const privateKey = await question('Enter your private key (without 0x): ');
  
  if (!privateKey || privateKey.length !== 64) {
    console.log('❌ Invalid private key format. Should be 64 characters without 0x prefix.');
    rl.close();
    return;
  }

  console.log('\n✅ Private key configured!\n');

  // Create .env file
  const envContent = `# Private key for contract deployment (WITHOUT 0x prefix)
PRIVATE_KEY=${privateKey}

# Story Protocol Odyssey Testnet RPC
STORY_PROTOCOL_RPC_URL=https://rpc.odyssey.storyrpc.io

# Story Protocol Contract Addresses (Odyssey Testnet)
IP_ASSET_REGISTRY=0x1a9d0d28a0422F26D31Be72Edc6f13ea4371E11B
LICENSING_MODULE=0x5a7D9Fa17DE09350F481A53B470D798c1c1bab89

# Explorer API Key (optional, for contract verification)
EXPLORER_API_KEY=not-needed
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created!\n');

  console.log('📝 Next Steps:\n');
  console.log('1. Get testnet tokens:');
  console.log('   Visit: https://faucet.odyssey.storyrpc.io/\n');
  
  console.log('2. Install dependencies:');
  console.log('   npm install\n');
  
  console.log('3. Compile contracts:');
  console.log('   npm run compile\n');
  
  console.log('4. Deploy to testnet:');
  console.log('   npm run deploy:testnet\n');
  
  console.log('5. Copy contract addresses to backend/.env\n');

  const proceedDeps = await question('Install dependencies now? (Y/n): ');
  
  if (proceedDeps.toLowerCase() !== 'n') {
    console.log('\n📦 Installing dependencies...\n');
    const { execSync } = require('child_process');
    try {
      execSync('npm install', { stdio: 'inherit' });
      console.log('\n✅ Dependencies installed!\n');
      
      const proceedCompile = await question('Compile contracts now? (Y/n): ');
      if (proceedCompile.toLowerCase() !== 'n') {
        console.log('\n🔨 Compiling contracts...\n');
        execSync('npm run compile', { stdio: 'inherit' });
        console.log('\n✅ Contracts compiled!\n');
        
        console.log('🎯 Setup complete! Next step:\n');
        console.log('1. Get testnet tokens from: https://faucet.odyssey.storyrpc.io/');
        console.log('2. Run: npm run deploy:testnet\n');
      }
    } catch (error) {
      console.error('\n❌ Error during installation:', error.message);
    }
  }

  console.log('\n🎉 Setup wizard completed!\n');
  rl.close();
}

setup().catch(console.error);

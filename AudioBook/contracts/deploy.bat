@echo off
echo ========================================
echo  Story Protocol Contract Deployment
echo ========================================
echo.

echo Step 1: Checking if .env exists...
if not exist .env (
    echo ERROR: .env file not found!
    echo Please copy .env.example to .env and add your private key
    pause
    exit /b 1
)

echo Step 2: Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Step 3: Compiling contracts...
call npx hardhat compile
if errorlevel 1 (
    echo ERROR: Failed to compile contracts
    pause
    exit /b 1
)

echo.
echo Step 4: Copying ABIs to backend...
call node scripts/copy-abis.js
if errorlevel 1 (
    echo ERROR: Failed to copy ABIs
    pause
    exit /b 1
)

echo.
echo ========================================
echo  Ready to Deploy!
echo ========================================
echo.
echo IMPORTANT: Make sure you have:
echo  1. Added your private key to .env
echo  2. Added Odyssey testnet to MetaMask
echo  3. Got testnet IP tokens from: https://faucet.odyssey.storyrpc.io/
echo.
set /p CONTINUE="Do you want to deploy now? (Y/N): "
if /i not "%CONTINUE%"=="Y" (
    echo Deployment cancelled
    pause
    exit /b 0
)

echo.
echo Deploying contracts to Story Protocol Odyssey Testnet...
echo.
call npx hardhat run scripts/deploy.js --network odyssey

echo.
echo ========================================
echo  Deployment Complete!
echo ========================================
echo.
echo NEXT STEPS:
echo  1. Copy the contract addresses shown above
echo  2. Update backend/.env with:
echo     NFT_CONTRACT_ADDRESS=0x...
echo     STORY_HELPER_ADDRESS=0x...
echo  3. Restart your backend server
echo.
pause

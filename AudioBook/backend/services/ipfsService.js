// import { create } from 'ipfs-http-client';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// IPFS client initialization commented out for now
// You can uncomment and configure when you have IPFS credentials

/*
let ipfsClient = null;

const initIPFS = () => {
  if (!ipfsClient) {
    const auth = 'Basic ' + Buffer.from(
      process.env.IPFS_PROJECT_ID + ':' + process.env.IPFS_PROJECT_SECRET
    ).toString('base64');

    ipfsClient = create({
      host: 'ipfs.infura.io',
      port: 5001,
      protocol: 'https',
      headers: {
        authorization: auth
      }
    });
  }
  return ipfsClient;
};
*/

// Upload file to IPFS
export const uploadToIPFS = async (filePath) => {
  try {
    // For development, return a mock IPFS hash
    // In production, uncomment the actual upload code below
    
    const mockHash = `Qm${Buffer.from(filePath).toString('base64').substring(0, 44)}`;
    console.log(`📦 Mock IPFS Upload: ${mockHash}`);
    return mockHash;

    /*
    // Production code:
    const client = initIPFS();
    const file = fs.readFileSync(filePath);
    
    const result = await client.add(file, {
      progress: (prog) => console.log(`IPFS Upload Progress: ${prog}`)
    });

    console.log(`✅ File uploaded to IPFS: ${result.path}`);
    return result.path;
    */

  } catch (error) {
    console.error('IPFS upload error:', error);
    throw new Error(`IPFS upload failed: ${error.message}`);
  }
};

// Get file from IPFS
export const getFromIPFS = async (hash) => {
  try {
    // Commented out until IPFS is configured
    throw new Error('IPFS not configured yet');
    
    /*
    const client = initIPFS();
    
    const chunks = [];
    for await (const chunk of client.cat(hash)) {
      chunks.push(chunk);
    }
    
    return Buffer.concat(chunks);
    */
  } catch (error) {
    throw new Error(`Failed to retrieve from IPFS: ${error.message}`);
  }
};

// Pin file to IPFS (keep it permanently)
export const pinToIPFS = async (hash) => {
  try {
    // Commented out until IPFS is configured
    console.log(`📌 IPFS Pinning skipped (not configured): ${hash}`);
    return true;
    
    /*
    const client = initIPFS();
    await client.pin.add(hash);
    console.log(`✅ Pinned to IPFS: ${hash}`);
    return true;
    */
  } catch (error) {
    throw new Error(`IPFS pinning failed: ${error.message}`);
  }
};

export default {
  uploadToIPFS,
  getFromIPFS,
  pinToIPFS
};

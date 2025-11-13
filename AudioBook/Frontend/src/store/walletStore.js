import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useWalletStore = create(
  persist(
    (set) => ({
      walletAddress: null,
      isConnected: false,
      chainId: null,
      
      connectWallet: async () => {
        try {
          if (!window.ethereum) {
            throw new Error('MetaMask not installed')
          }

          const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
          })

          const chainId = await window.ethereum.request({
            method: 'eth_chainId'
          })

          set({
            walletAddress: accounts[0],
            isConnected: true,
            chainId: parseInt(chainId, 16)
          })

          return accounts[0]
        } catch (error) {
          console.error('Wallet connection error:', error)
          throw error
        }
      },

      disconnectWallet: () => {
        set({
          walletAddress: null,
          isConnected: false,
          chainId: null
        })
      }
    }),
    {
      name: 'wallet-storage'
    }
  )
)

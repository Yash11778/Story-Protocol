import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { audioAPI } from '../services/api'
import { Music, Shield, DollarSign, Play, TrendingUp, Filter, Search, Award, ShoppingCart, Tag, ArrowUpDown, Clock, Users, Zap, Wallet } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useContentProtection } from '../hooks/useContentProtection'
import { useWalletStore } from '../store/walletStore'
import { ethers } from 'ethers'

export default function MarketplacePage() {
  const { walletAddress, isConnected, connectWallet } = useWalletStore()
  const navigate = useNavigate()
  const [audiobooks, setAudiobooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [viewMode, setViewMode] = useState('marketplace')
  const [priceFilter, setPriceFilter] = useState({ min: '', max: '' })

  useContentProtection()

  useEffect(() => {
    fetchMarketplaceAudiobooks()
  }, [])

  const fetchMarketplaceAudiobooks = async () => {
    try {
      setLoading(true)
      const response = await audioAPI.getAll()
      setAudiobooks(response.audiobooks || [])
    } catch (error) {
      console.error('❌ Failed to fetch marketplace:', error)
      toast.error('Failed to load marketplace')
    } finally {
      setLoading(false)
    }
  }

  const handleBuyNow = async (audiobook) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first')
      await connectWallet()
      return
    }

    // Validate seller wallet address
    if (!audiobook.walletAddress) {
      toast.error('Seller address not found')
      return
    }

    // Validate price
    const price = audiobook.price || '0.001'
    if (parseFloat(price) <= 0) {
      toast.error('Invalid price')
      return
    }

    try {
      // Check if MetaMask is installed
      if (!window.ethereum) {
        toast.error('Please install MetaMask')
        return
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      
      // Check network
      const network = await provider.getNetwork()
      console.log('🌐 Current network:', network)
      
      // Story Protocol Aeneid Testnet
      const AENEID_CHAIN_ID = 1315n
      
      if (network.chainId !== AENEID_CHAIN_ID) {
        toast.error('Please switch to Story Protocol Aeneid Testnet (Chain ID: 1315)')
        console.error('❌ Wrong network. Expected:', AENEID_CHAIN_ID, 'Got:', network.chainId)
        
        // Try to switch network
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x523' }], // 1315 in hex
          })
          toast.success('Switched to Aeneid Testnet')
          // Retry after network switch
          return handleBuyNow(audiobook)
        } catch (switchError) {
          // Network not added, try to add it
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                  chainId: '0x523',
                  chainName: 'Story Protocol Aeneid Testnet',
                  nativeCurrency: {
                    name: 'IP',
                    symbol: 'IP',
                    decimals: 18
                  },
                  rpcUrls: ['https://aeneid.storyrpc.io'],
                  blockExplorerUrls: ['https://aeneid.storyscan.xyz']
                }]
              })
              toast.success('Added Aeneid Testnet to MetaMask')
              // Retry after adding network
              return handleBuyNow(audiobook)
            } catch (addError) {
              console.error('Failed to add network:', addError)
              toast.error('Please manually add Aeneid Testnet to MetaMask')
            }
          }
        }
        return
      }

      const signer = await provider.getSigner()
      const buyerAddress = await signer.getAddress()

      // Convert seller address to checksummed format
      const sellerAddress = ethers.getAddress(audiobook.walletAddress.toLowerCase())

      // Check if buyer is not the seller
      if (buyerAddress.toLowerCase() === sellerAddress.toLowerCase()) {
        toast.error('You cannot buy your own audiobook')
        return
      }

      // Get buyer's balance
      const balance = await provider.getBalance(buyerAddress)
      const priceInWei = ethers.parseEther(price)
      
      console.log('💰 Buyer balance:', ethers.formatEther(balance), 'ETH')
      console.log('💵 Price:', price, 'ETH')

      // Check balance before gas estimation
      if (balance < priceInWei) {
        toast.error(`Insufficient funds. Need ${price} ETH, have ${ethers.formatEther(balance)} ETH`)
        return
      }

      // Estimate gas for the transaction
      let gasEstimate
      try {
        gasEstimate = await provider.estimateGas({
          from: buyerAddress,
          to: sellerAddress,
          value: priceInWei
        })
        console.log('⛽ Gas estimate:', gasEstimate.toString())
      } catch (gasError) {
        console.error('Gas estimation failed:', gasError)
        toast.error('Failed to estimate gas. Check network connection.')
        return
      }

      const feeData = await provider.getFeeData()
      const gasPrice = feeData.gasPrice || feeData.maxFeePerGas || ethers.parseUnits('20', 'gwei')
      const gasCost = gasEstimate * gasPrice
      const totalCost = priceInWei + gasCost

      console.log('💸 Gas cost:', ethers.formatEther(gasCost), 'ETH')
      console.log('💳 Total cost:', ethers.formatEther(totalCost), 'ETH')

      // Check if buyer has enough balance (including gas)
      if (balance < totalCost) {
        const needed = ethers.formatEther(totalCost)
        const have = ethers.formatEther(balance)
        toast.error(`Insufficient funds. Need ${needed} ETH (including gas), have ${have} ETH`)
        return
      }

      toast.loading(`Sending ${price} ETH to seller...`, { id: 'payment' })

      // Send transaction with explicit gas limit
      const tx = await signer.sendTransaction({
        to: sellerAddress,
        value: priceInWei,
        gasLimit: gasEstimate
      })

      toast.loading('Waiting for confirmation...', { id: 'payment' })
      
      const receipt = await tx.wait()

      toast.success(`🎉 Payment successful! Tx: ${receipt.hash.slice(0, 10)}...`, { 
        id: 'payment',
        duration: 5000
      })
      
      // Navigate to audiobook detail page
      setTimeout(() => {
        navigate(`/audiobook/${audiobook._id}`)
      }, 1000)
      
    } catch (error) {
      console.error('Payment failed:', error)
      
      // Better error messages
      let errorMessage = 'Payment failed'
      
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        errorMessage = 'Transaction rejected by user'
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'Insufficient funds in wallet'
      } else if (error.message?.includes('user rejected')) {
        errorMessage = 'Transaction rejected'
      } else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient funds for gas + transfer'
      } else if (error.code === 'CALL_EXCEPTION') {
        errorMessage = 'Transaction failed. Check your balance and network'
      } else if (error.message) {
        errorMessage = error.message.slice(0, 100)
      }
      
      toast.error(errorMessage, { id: 'payment' })
    }
  }

  const filteredAudiobooks = audiobooks
    .filter(ab => {
      // Filter by search term and genre
      const matchesSearch = ab.title.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesGenre = selectedGenre === '' || ab.genre === selectedGenre
      
      // In trading mode, only show items that are for sale
      const matchesTradingMode = viewMode === 'marketplace' || ab.forSale === true
      
      return matchesSearch && matchesGenre && matchesTradingMode
    })
    .sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      } else if (sortBy === 'popular') {
        return (b.plays || 0) - (a.plays || 0)
      } else if (sortBy === 'price-low') {
        return (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0)
      } else if (sortBy === 'price-high') {
        return (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0)
      }
      return 0
    })

  return (
    <div className="max-w-7xl mx-auto">
      {/* Trading Mode Selector */}
      <div className="mb-6 flex justify-center">
        <div className="inline-flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 shadow-lg">
          <button
            onClick={() => setViewMode('marketplace')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center space-x-2 ${
              viewMode === 'marketplace'
                ? 'bg-white dark:bg-gray-700 shadow-md text-violet-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800'
            }`}
          >
            <Music size={18} />
            <span>Discover</span>
          </button>
          <button
            onClick={() => setViewMode('trading')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center space-x-2 ${
              viewMode === 'trading'
                ? 'bg-white dark:bg-gray-700 shadow-md text-violet-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800'
            }`}
          >
            <ShoppingCart size={18} />
            <span>Trade</span>
          </button>
        </div>
      </div>

      {/* Content Protection Notice */}
      <div className="mb-4 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border border-violet-200 dark:border-violet-700 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Shield className="w-5 h-5 text-violet-600" />
          <span className="text-sm text-violet-700 dark:text-violet-300 font-medium">
            🔒 All audiobooks are IP-protected on Story Protocol
          </span>
        </div>
        {!isConnected && (
          <button onClick={connectWallet} className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors text-sm font-medium flex items-center space-x-2">
            <Wallet size={16} />
            <span>Connect Wallet</span>
          </button>
        )}
      </div>

      {/* Hero Section */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-5 py-2 bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-900/40 dark:to-purple-900/40 border-2 border-violet-300 dark:border-violet-600 rounded-full mb-6 shadow-md">
            {viewMode === 'marketplace' ? (
              <>
                <Music className="w-4 h-4 text-violet-600" />
                <span className="text-sm font-bold text-violet-700 dark:text-violet-300">Discover Audiobooks</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-violet-600" />
                <span className="text-sm font-bold text-violet-700 dark:text-violet-300">Live Trading Floor</span>
              </>
            )}
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            {viewMode === 'marketplace' ? (
              <span className="gradient-text">Audiobook Marketplace</span>
            ) : (
              <span className="gradient-text">Buy & Sell Audiobooks</span>
            )}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            {viewMode === 'marketplace' 
              ? 'Discover IP-protected audiobooks with PIL licenses on Story Protocol'
              : 'Real-time trading with instant payments powered by Web3'}
          </p>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-8">
            <StatCard icon={<Music />} value={audiobooks.length} label="Listed" />
            <StatCard icon={<Shield />} value={audiobooks.filter(ab => ab.ipRegistered).length} label="IP Protected" />
            <StatCard icon={<Users />} value={new Set(audiobooks.map(ab => ab.creator)).size} label="Creators" />
            <StatCard icon={<TrendingUp />} value={`${audiobooks.reduce((sum, ab) => sum + (ab.plays || 0), 0)}`} label="Total Plays" />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Search and Filters */}
      <div className="glass-card p-6 mb-8 shadow-xl">
        <div className="grid md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search audiobooks..."
              className="w-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-violet-400 transition-colors text-gray-800 dark:text-gray-200"
            />
          </div>

          {/* Genre Filter */}
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:border-violet-400 transition-colors text-gray-800 dark:text-gray-200"
          >
            <option value="">All Genres</option>
            <option value="Fiction">Fiction</option>
            <option value="Non-Fiction">Non-Fiction</option>
            <option value="Fantasy">Fantasy</option>
            <option value="Sci-Fi">Sci-Fi</option>
            <option value="Mystery">Mystery</option>
            <option value="Romance">Romance</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:border-violet-400 transition-colors text-gray-800 dark:text-gray-200"
          >
            <option value="recent">Recent</option>
            <option value="popular">Popular</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Marketplace Grid */}
      {loading ? (
        <LoadingState />
      ) : filteredAudiobooks.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAudiobooks.map((audiobook, index) => (
            <TradingCard 
              key={audiobook._id} 
              audiobook={audiobook} 
              index={index}
              viewMode={viewMode}
              onBuyNow={handleBuyNow}
              isConnected={isConnected}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, value, label }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6 text-center"
    >
      <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white">
        {icon}
      </div>
      <div className="text-3xl font-bold gradient-text mb-1">{value}</div>
      <div className="text-gray-600 dark:text-gray-400 text-sm font-medium">{label}</div>
    </motion.div>
  )
}

function TradingCard({ audiobook, index, viewMode, onBuyNow, isConnected }) {
  const navigate = useNavigate()
  const price = audiobook.price || '0.001'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
    >
      {/* Cover with Badges */}
      <div className="relative w-full h-48 bg-gradient-to-br from-indigo-400 via-violet-500 to-purple-600 flex items-center justify-center overflow-hidden">
        <Music className="w-16 h-16 text-white" />
        
        {/* Price Badge (Top Right) */}
        {viewMode === 'trading' && (
          <div className="absolute top-3 right-3 px-3 py-2 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg">
            <div className="flex items-center space-x-1">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span className="text-sm font-bold text-gray-800">{price} ETH</span>
            </div>
          </div>
        )}

        {/* Status Badges (Top Left) */}
        <div className="absolute top-3 left-3 flex flex-col space-y-2">
          {audiobook.ipRegistered && (
            <div className="px-2 py-1 bg-green-500/90 backdrop-blur-sm rounded-lg">
              <span className="text-xs font-bold text-white flex items-center space-x-1">
                <Shield size={12} />
                <span>IP✓</span>
              </span>
            </div>
          )}
          {audiobook.licenseType && (
            <div className="px-2 py-1 bg-blue-500/90 backdrop-blur-sm rounded-lg">
              <span className="text-xs font-bold text-white">PIL</span>
            </div>
          )}
        </div>

        {/* Quick Action Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={() => navigate(`/audiobook/${audiobook._id}`)}
            className="px-4 py-2 bg-white text-violet-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center space-x-2"
          >
            <Play size={16} />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-lg font-bold mb-2 truncate text-gray-800 dark:text-gray-200">{audiobook.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {audiobook.description || 'No description available'}
        </p>

        {/* Metadata */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">Genre:</span>
            <span className="px-2 py-1 bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 rounded text-xs font-medium">
              {audiobook.genre}
            </span>
          </div>
          
          {audiobook.royaltyPercentage > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Royalty:</span>
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded text-xs font-medium">
                {audiobook.royaltyPercentage}%
              </span>
            </div>
          )}

          {viewMode === 'trading' && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Creator:</span>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-mono">
                {audiobook.walletAddress?.slice(0, 6)}...{audiobook.walletAddress?.slice(-4)}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {viewMode === 'trading' ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onBuyNow(audiobook)}
              disabled={!isConnected}
              className="col-span-2 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
            >
              <ShoppingCart size={16} />
              <span>Buy Now - {price} ETH</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate(`/audiobook/${audiobook._id}`)}
            className="w-full btn-primary py-3 text-sm flex items-center justify-center space-x-2"
          >
            <Play size={16} />
            <span>Listen & License</span>
          </button>
        )}
      </div>
    </motion.div>
  )
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-violet-300 border-t-violet-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Loading marketplace...</p>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="glass-card p-12 text-center">
      <Music className="w-16 h-16 mx-auto mb-4 text-gray-400" />
      <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-200">No audiobooks found</h3>
      <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filters</p>
    </div>
  )
}

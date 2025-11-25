import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWalletStore } from '../store/walletStore'
import { audioAPI } from '../services/api'
import { DollarSign, Tag, TrendingUp, Edit, Trash2, CheckCircle, Music, Shield, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

export default function SellPage() {
  const { walletAddress, isConnected, connectWallet } = useWalletStore()
  const navigate = useNavigate()
  const [myAudiobooks, setMyAudiobooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [priceInput, setPriceInput] = useState('')

  useEffect(() => {
    if (!isConnected) {
      toast.error('Please connect your wallet')
      navigate('/marketplace')
      return
    }
    fetchMyAudiobooks()
  }, [isConnected])

  const fetchMyAudiobooks = async () => {
    try {
      const response = await audioAPI.getByWallet(walletAddress)
      setMyAudiobooks(response.audiobooks || [])
    } catch (error) {
      console.error('Failed to fetch audiobooks:', error)
      toast.error('Failed to load your audiobooks')
    } finally {
      setLoading(false)
    }
  }

  const handleSetPrice = async (audiobookId) => {
    const priceValue = parseFloat(priceInput)
    
    if (!priceInput || priceValue <= 0) {
      toast.error('Please enter a valid price greater than 0')
      return
    }

    if (priceValue < 0.0001) {
      toast.error('Price must be at least 0.0001 ETH')
      return
    }

    try {
      // Update audiobook price via API
      await audioAPI.update(audiobookId, { price: priceInput })
      toast.success(`✅ Price updated to ${priceInput} ETH!`)
      setEditingId(null)
      setPriceInput('')
      fetchMyAudiobooks()
    } catch (error) {
      console.error('Failed to update price:', error)
      toast.error('Failed to update price')
    }
  }

  const handleToggleForSale = async (audiobook) => {
    try {
      const newStatus = !audiobook.forSale
      await audioAPI.update(audiobook._id, { forSale: newStatus })
      toast.success(newStatus ? '✅ Listed for sale!' : '🔒 Removed from sale')
      fetchMyAudiobooks()
    } catch (error) {
      console.error('Failed to toggle sale status:', error)
      toast.error('Failed to update sale status')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-16 h-16 border-4 border-violet-300 border-t-violet-600 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center space-x-2 px-5 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40 border-2 border-green-300 dark:border-green-600 rounded-full mb-6"
        >
          <Tag className="w-4 h-4 text-green-600" />
          <span className="text-sm font-bold text-green-700 dark:text-green-300">Sell Your Audiobooks</span>
        </motion.div>
        
        <h1 className="text-5xl font-bold mb-4">
          <span className="gradient-text">Your Listings</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-2">
          Set prices and manage your audiobook sales
        </p>
        <p className="text-sm text-violet-600 dark:text-violet-400 font-medium">
          💡 Tip: Set your price, then toggle "List for Sale" to make it available in the marketplace
        </p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Music />}
          value={myAudiobooks.length}
          label="Total Audiobooks"
          color="violet"
        />
        <StatCard
          icon={<DollarSign />}
          value={myAudiobooks.filter(ab => ab.forSale).length}
          label="Listed for Sale"
          color="green"
        />
        <StatCard
          icon={<Tag />}
          value={`${myAudiobooks.filter(ab => ab.forSale).reduce((sum, ab) => sum + parseFloat(ab.price || 0), 0).toFixed(4)} ETH`}
          label="Total Value"
          color="blue"
        />
        <StatCard
          icon={<TrendingUp />}
          value={myAudiobooks.reduce((sum, ab) => sum + (ab.plays || 0), 0)}
          label="Total Plays"
          color="violet"
        />
      </div>

      {/* Audiobooks List */}
      {myAudiobooks.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Music className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-200">No audiobooks yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Upload your first audiobook to get started</p>
          <button
            onClick={() => navigate('/upload')}
            className="btn-primary"
          >
            Upload Audiobook
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myAudiobooks.map((audiobook, index) => (
            <motion.div
              key={audiobook._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-6 hover:shadow-xl transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                {/* Thumbnail */}
                <div className="w-24 h-24 bg-gradient-to-br from-violet-400 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Music className="w-12 h-12 text-white" />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">{audiobook.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{audiobook.genre}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {audiobook.ipRegistered && (
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full text-xs font-medium flex items-center space-x-1">
                          <Shield size={12} />
                          <span>IP Protected</span>
                        </span>
                      )}
                      {audiobook.isPublished && (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
                          Published
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 text-sm mb-4">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Plays:</span>{' '}
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{audiobook.plays || 0}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Royalty:</span>{' '}
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{audiobook.royaltyPercentage || 0}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Current Price:</span>{' '}
                      <span className="font-semibold text-green-600">{audiobook.price || '0.001'} ETH</span>
                    </div>
                  </div>

                  {/* Price Editor */}
                  {editingId === audiobook._id ? (
                    <div className="flex items-center space-x-2 mb-4">
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        placeholder="0.001"
                        className="flex-1 px-4 py-2 border-2 border-violet-300 rounded-lg focus:outline-none focus:border-violet-500 bg-white dark:bg-gray-800 dark:border-gray-600 text-gray-800 dark:text-gray-200"
                      />
                      <span className="text-gray-600 dark:text-gray-400 font-medium">ETH</span>
                      <button
                        onClick={() => handleSetPrice(audiobook._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        <CheckCircle size={16} />
                        <span>Save</span>
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null)
                          setPriceInput('')
                        }}
                        className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setEditingId(audiobook._id)
                          setPriceInput(audiobook.price || '0.001')
                        }}
                        className="px-4 py-2 bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 rounded-lg hover:bg-violet-200 dark:hover:bg-violet-900/60 transition-colors flex items-center space-x-2 text-sm font-medium"
                      >
                        <Edit size={16} />
                        <span>Set Price</span>
                      </button>

                      <button
                        onClick={() => handleToggleForSale(audiobook)}
                        className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium ${
                          audiobook.forSale
                            ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/60'
                            : 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/60'
                        }`}
                      >
                        <Tag size={16} />
                        <span>{audiobook.forSale ? 'Remove from Sale' : 'List for Sale'}</span>
                      </button>

                      <button
                        onClick={() => navigate(`/audiobook/${audiobook._id}`)}
                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center space-x-2 text-sm font-medium"
                      >
                        <Eye size={16} />
                        <span>View Details</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, value, label, color }) {
  const colorClasses = {
    violet: 'from-violet-500 to-purple-600',
    green: 'from-green-500 to-emerald-600',
    blue: 'from-blue-500 to-cyan-600'
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6 text-center"
    >
      <div className={`w-12 h-12 mx-auto mb-3 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center text-white shadow-lg`}>
        {icon}
      </div>
      <div className="text-3xl font-bold gradient-text mb-1">{value}</div>
      <div className="text-gray-600 dark:text-gray-400 text-sm font-medium">{label}</div>
    </motion.div>
  )
}

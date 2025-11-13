import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { audioAPI } from '../services/api'
import { Music, Shield, DollarSign, Play, TrendingUp, Filter, Search, Award } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useContentProtection } from '../hooks/useContentProtection'

export default function MarketplacePage() {
  const [audiobooks, setAudiobooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [sortBy, setSortBy] = useState('recent') // recent, popular, price

  // Enable content protection
  useContentProtection()

  useEffect(() => {
    fetchMarketplaceAudiobooks()
  }, [])

  const fetchMarketplaceAudiobooks = async () => {
    try {
      setLoading(true)
      console.log('🛒 Fetching marketplace audiobooks...')
      const response = await audioAPI.getAll()
      console.log('📦 Received from API:', response)
      console.log('📚 Total audiobooks:', response.audiobooks?.length || 0)
      console.log('✅ Published audiobooks:', response.audiobooks?.filter(ab => ab.isPublished).length || 0)
      
      // The backend already filters for isPublished: true
      // We show all published audiobooks regardless of who created them
      setAudiobooks(response.audiobooks || [])
    } catch (error) {
      console.error('❌ Failed to fetch marketplace:', error)
      toast.error('Failed to load marketplace')
    } finally {
      setLoading(false)
    }
  }

  const filteredAudiobooks = audiobooks
    .filter(ab => 
      ab.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedGenre === '' || ab.genre === selectedGenre)
    )
    .sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      } else if (sortBy === 'popular') {
        return (b.plays || 0) - (a.plays || 0)
      }
      return 0
    })

  return (
    <div className="max-w-7xl mx-auto">
      {/* Content Protection Notice */}
      <div className="mb-4 bg-violet-50 border border-violet-200 rounded-lg p-3 flex items-center justify-center space-x-2">
        <Shield className="w-4 h-4 text-violet-600" />
        <span className="text-sm text-violet-700 font-medium">
          🔒 Content Protection Active - All audiobooks are protected against theft
        </span>
      </div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-violet-100 border-2 border-violet-300 rounded-full mb-6">
          <Shield className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-bold text-violet-700">Story Protocol Marketplace</span>
        </div>
        
        <h1 className="text-5xl font-bold mb-4">
          <span className="gradient-text">Audiobook Marketplace</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover IP-protected audiobooks with PIL licenses on Story Protocol
        </p>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-8">
          <div className="glass-card p-6">
            <div className="text-3xl font-bold gradient-text mb-2">{audiobooks.length}</div>
            <div className="text-gray-600 text-sm">Published Audiobooks</div>
          </div>
          <div className="glass-card p-6">
            <div className="text-3xl font-bold gradient-text mb-2">
              {audiobooks.filter(ab => ab.licenseType === 'commercial').length}
            </div>
            <div className="text-gray-600 text-sm">Commercial Licenses</div>
          </div>
          <div className="glass-card p-6">
            <div className="text-3xl font-bold gradient-text mb-2">
              {new Set(audiobooks.map(ab => ab.creator)).size}
            </div>
            <div className="text-gray-600 text-sm">Creators</div>
          </div>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <div className="glass-card p-6 mb-8">
        <div className="grid md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="md:col-span-2 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search audiobooks by title..."
              className="w-full bg-white border-2 border-gray-300 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-violet-400 transition-colors text-gray-800 placeholder-gray-400"
            />
          </div>

          {/* Genre Filter */}
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="bg-white border-2 border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:border-violet-400 transition-colors text-gray-800"
          >
            <option value="">All Genres</option>
            <option value="Fiction">Fiction</option>
            <option value="Non-Fiction">Non-Fiction</option>
            <option value="Fantasy">Fantasy</option>
            <option value="Sci-Fi">Sci-Fi</option>
            <option value="Mystery">Mystery</option>
            <option value="Romance">Romance</option>
            <option value="Biography">Biography</option>
            <option value="Self-Help">Self-Help</option>
            <option value="Poetry">Poetry</option>
          </select>
        </div>

        {/* Sort Options */}
        <div className="flex items-center space-x-4 mt-4">
          <span className="text-sm text-gray-600 font-medium">Sort by:</span>
          <div className="flex space-x-2">
            <button
              onClick={() => setSortBy('recent')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'recent'
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Recent
            </button>
            <button
              onClick={() => setSortBy('popular')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'popular'
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Popular
            </button>
          </div>
        </div>
      </div>

      {/* Marketplace Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-violet-300 border-t-violet-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading marketplace...</p>
          </div>
        </div>
      ) : filteredAudiobooks.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Music className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-bold mb-2 text-gray-800">No audiobooks found</h3>
          <p className="text-gray-600">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAudiobooks.map((audiobook, index) => (
            <MarketplaceCard key={audiobook._id} audiobook={audiobook} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}

function MarketplaceCard({ audiobook, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={`/audiobook/${audiobook._id}`}>
        <div className="glass-card p-6 hover:scale-105 transition-transform cursor-pointer hover:shadow-xl">
          {/* Cover with License Badge */}
          <div className="relative w-full h-48 bg-gradient-to-br from-indigo-400 via-violet-500 to-purple-600 rounded-xl mb-4 flex items-center justify-center shadow-md overflow-hidden">
            <Music className="w-16 h-16 text-white" />
            
            {/* License Badge */}
            <div className="absolute top-2 right-2 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-lg flex items-center space-x-1">
              <Shield className="w-3 h-3 text-violet-600" />
              <span className="text-xs font-bold text-violet-700">PIL</span>
            </div>

            {/* IP Registered Badge */}
            <div className="absolute top-2 left-2 px-2 py-1 bg-green-500 rounded-lg">
              <span className="text-xs font-bold text-white">✓ IP</span>
            </div>
          </div>

          {/* Info */}
          <h3 className="text-lg font-bold mb-2 truncate text-gray-800">{audiobook.title}</h3>
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {audiobook.description || 'No description available'}
          </p>

          {/* Metadata */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Genre:</span>
              <span className="px-2 py-1 bg-violet-100 text-violet-700 rounded text-xs font-medium">
                {audiobook.genre}
              </span>
            </div>
            
            {audiobook.licenseType && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">License:</span>
                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium capitalize">
                  {audiobook.licenseType}
                </span>
              </div>
            )}

            {audiobook.royaltyPercentage > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Royalty:</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                  {audiobook.royaltyPercentage}%
                </span>
              </div>
            )}
          </div>

          {/* Action Button */}
          <button className="w-full btn-primary py-2 text-sm flex items-center justify-center space-x-2">
            <Play size={16} />
            <span>Listen & License</span>
          </button>
        </div>
      </Link>
    </motion.div>
  )
}

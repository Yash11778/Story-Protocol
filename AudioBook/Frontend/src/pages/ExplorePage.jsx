import { useState, useEffect } from 'react'
import { audioAPI } from '../services/api'
import { Music, Search, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function ExplorePage() {
  const [audiobooks, setAudiobooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')

  useEffect(() => {
    loadAudiobooks()
  }, [selectedGenre])

  const loadAudiobooks = async () => {
    try {
      const params = {}
      if (selectedGenre) params.genre = selectedGenre

      const response = await audioAPI.getAll(params)
      setAudiobooks(response.audiobooks)
    } catch (error) {
      console.error('Failed to load audiobooks:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAudiobooks = audiobooks.filter((ab) =>
    ab.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-violet-100 border-2 border-violet-300 rounded-full mb-4">
          <Shield className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-bold text-violet-700">IP-Protected Content</span>
        </div>
        <h1 className="text-4xl font-bold mb-4">
          Explore <span className="gradient-text">Audiobooks</span>
        </h1>
        <p className="text-gray-600">
          Discover audiobooks registered as IP Assets on Story Protocol 🌍
        </p>
      </div>

      {/* Search & Filter */}
      <div className="glass-card p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search audiobooks..."
              className="w-full bg-white border-2 border-gray-300 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-purple-400 transition-colors text-gray-800 placeholder-gray-400"
            />
          </div>
          
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="bg-white border-2 border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-400 transition-colors text-gray-800"
          >
            <option value="">All Genres</option>
            <option value="Fiction">Fiction</option>
            <option value="Non-Fiction">Non-Fiction</option>
            <option value="Mystery">Mystery</option>
            <option value="Fantasy">Fantasy</option>
            <option value="Science Fiction">Science Fiction</option>
            <option value="Romance">Romance</option>
            <option value="Horror">Horror</option>
          </select>
        </div>
      </div>

      {/* Audiobooks Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading audiobooks...</p>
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
            <AudiobookCard key={audiobook._id} audiobook={audiobook} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}

function AudiobookCard({ audiobook, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={`/audiobook/${audiobook._id}`}>
        <div className="glass-card p-6 hover:scale-105 transition-transform cursor-pointer hover:shadow-xl">
          {/* Cover */}
          <div className="w-full h-48 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl mb-4 flex items-center justify-center shadow-md">
            <Music className="w-16 h-16 text-white" />
          </div>

          {/* Info */}
          <h3 className="text-lg font-bold mb-2 truncate text-gray-800">{audiobook.title}</h3>
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {audiobook.description || 'No description available'}
          </p>

          <div className="flex items-center justify-between">
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
              {audiobook.genre}
            </span>
            {audiobook.ipRegistered && (
              <span className="text-green-600 text-xs font-medium">🔐 Protected</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

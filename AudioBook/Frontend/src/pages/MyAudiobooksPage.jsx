import { useState, useEffect } from 'react'
import { useWalletStore } from '../store/walletStore'
import { audioAPI } from '../services/api'
import { Music, Clock, Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function MyAudiobooksPage() {
  const { walletAddress } = useWalletStore()
  const [audiobooks, setAudiobooks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (walletAddress) {
      loadAudiobooks()
    }
  }, [walletAddress])

  const loadAudiobooks = async () => {
    try {
      const response = await audioAPI.getByWallet(walletAddress)
      setAudiobooks(response.audiobooks)
    } catch (error) {
      console.error('Failed to load audiobooks:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading your audiobooks...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">
          My <span className="gradient-text">Audiobooks</span>
        </h1>
        <p className="text-gray-400">
          Manage your audiobook collection and track your creations
        </p>
      </div>

      {audiobooks.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Music className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-bold mb-2">No audiobooks yet</h3>
          <p className="text-gray-400 mb-6">
            Start your creative journey by uploading your first audiobook
          </p>
          <Link to="/upload" className="btn-primary inline-block">
            Upload Your First Audiobook
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {audiobooks.map((audiobook, index) => (
            <AudiobookCard key={audiobook._id} audiobook={audiobook} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}

function AudiobookCard({ audiobook, index }) {
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60)
    return `${mins} min`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Link to={`/audiobook/${audiobook._id}`}>
        <div className="glass-card p-6 hover:scale-105 transition-transform cursor-pointer">
          {/* Status Badge */}
          <div className="flex items-center justify-between mb-4">
            {audiobook.ipRegistered ? (
              <span className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full text-xs font-semibold">
                ✓ IP Registered
              </span>
            ) : (
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 rounded-full text-xs font-semibold">
                Pending IP
              </span>
            )}
            
            {audiobook.isPublished && (
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-full text-xs font-semibold">
                Published
              </span>
            )}
          </div>

          {/* Cover Art Placeholder */}
          <div className="w-full h-40 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl mb-4 flex items-center justify-center">
            <Music className="w-12 h-12 text-purple-400" />
          </div>

          {/* Info */}
          <h3 className="text-lg font-bold mb-2 truncate">{audiobook.title}</h3>
          <p className="text-sm text-gray-400 mb-4 truncate">{audiobook.genre}</p>

          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Clock size={14} />
              <span>{formatDuration(audiobook.duration)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar size={14} />
              <span>{formatDate(audiobook.createdAt)}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

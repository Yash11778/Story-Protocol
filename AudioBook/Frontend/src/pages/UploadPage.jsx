import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWalletStore } from '../store/walletStore'
import { useAudiobookStore } from '../store/audiobookStore'
import { audioAPI } from '../services/api'
import { Upload, FileAudio, Loader, Sparkles, CheckCircle, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'

export default function UploadPage() {
  const navigate = useNavigate()
  const { walletAddress } = useWalletStore()
  const { addAudiobook } = useAudiobookStore()
  
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [metadata, setMetadata] = useState({
    title: '',
    description: '',
    genre: 'Fiction'
  })
  const [aiSuggestions, setAiSuggestions] = useState(null)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      // Auto-fill title from filename
      const filename = selectedFile.name.replace(/\.[^/.]+$/, '')
      setMetadata((prev) => ({ ...prev, title: filename }))
    }
  }

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select an audio file')
      return
    }

    if (!walletAddress) {
      toast.error('Please connect your wallet first')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    let progressInterval = null

    try {
      const formData = new FormData()
      formData.append('audio', file)
      formData.append('walletAddress', walletAddress)
      formData.append('title', metadata.title)
      formData.append('description', metadata.description)
      formData.append('genre', metadata.genre)

      // Simulate progress - smoother animation
      progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) return 90
          return prev + 5
        })
      }, 150)

      const response = await audioAPI.upload(formData)

      // Clear interval and complete
      if (progressInterval) {
        clearInterval(progressInterval)
        progressInterval = null
      }
      
      setUploadProgress(100)

      // Show AI suggestions
      if (response.audiobook?.aiAnalysis) {
        setAiSuggestions(response.audiobook.aiAnalysis)
      }

      addAudiobook(response.audiobook)

      toast.success('🎶 Audio uploaded successfully!')

      setTimeout(() => {
        navigate(`/audiobook/${response.audiobook.id}`)
      }, 1500)

    } catch (error) {
      console.error('Upload error:', error)
      
      // Clear interval on error
      if (progressInterval) {
        clearInterval(progressInterval)
        progressInterval = null
      }
      
      toast.error(error.response?.data?.error || 'Upload failed')
      setUploadProgress(0)
    } finally {
      // Ensure interval is always cleared
      if (progressInterval) {
        clearInterval(progressInterval)
      }
      setUploading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-violet-100 border-2 border-violet-300 rounded-full mb-4">
            <Shield className="w-4 h-4 text-violet-600" />
            <span className="text-sm font-bold text-violet-700">Story Protocol IP Registration</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Upload Your <span className="gradient-text">Audiobook</span>
          </h1>
          <p className="text-gray-600">
            Upload your audio and register it as IP on Story Protocol blockchain
          </p>
        </div>

        <div className="glass-card p-8">
          {/* File Upload */}
          <div className="mb-8">
            <label className="block text-sm font-semibold mb-3 text-gray-700">Audio File</label>
            <div className="border-2 border-dashed border-purple-300 rounded-2xl p-12 text-center hover:border-purple-400 transition-colors cursor-pointer bg-purple-50/50">
              <input
                type="file"
                accept="audio/mp3,audio/wav,audio/m4a,audio/ogg"
                onChange={handleFileChange}
                className="hidden"
                id="audio-upload"
              />
              <label htmlFor="audio-upload" className="cursor-pointer">
                {file ? (
                  <div className="flex items-center justify-center space-x-3">
                    <FileAudio className="w-8 h-8 text-green-600" />
                    <span className="text-lg text-gray-800">{file.name}</span>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 mx-auto mb-4 text-purple-500" />
                    <p className="text-lg mb-2 text-gray-700">Drop your audio file here or click to browse</p>
                    <p className="text-sm text-gray-500">Supports: MP3, WAV, M4A, OGG (Max 500MB)</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Title</label>
              <input
                type="text"
                value={metadata.title}
                onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
                className="w-full bg-white border-2 border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-0 focus:border-purple-400 transition-colors text-gray-800 placeholder-gray-400"
                placeholder="My Amazing Audiobook"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Description</label>
              <textarea
                value={metadata.description}
                onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
                rows={4}
                className="w-full bg-white border-2 border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-0 focus:border-purple-400 transition-colors text-gray-800 placeholder-gray-400"
                placeholder="Tell listeners about your story..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">Genre</label>
              <select
                value={metadata.genre}
                onChange={(e) => setMetadata({ ...metadata, genre: e.target.value })}
                className="w-full bg-white border-2 border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-0 focus:border-purple-400 transition-colors text-gray-800"
              >
                <option value="Fiction">Fiction</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Mystery">Mystery</option>
                <option value="Fantasy">Fantasy</option>
                <option value="Science Fiction">Science Fiction</option>
                <option value="Romance">Romance</option>
                <option value="Horror">Horror</option>
                <option value="Self-Help">Self-Help</option>
                <option value="Biography">Biography</option>
                <option value="Poetry">Poetry</option>
              </select>
            </div>
          </div>

          {/* AI Suggestions */}
          {aiSuggestions && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 bg-purple-50 border-2 border-purple-200 rounded-xl p-6"
            >
              <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-purple-700">StoryMate Suggestions</h3>
              </div>
              {aiSuggestions.summary && (
                <p className="text-sm mb-3 text-gray-700"><strong>Summary:</strong> {aiSuggestions.summary}</p>
              )}
              {aiSuggestions.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {aiSuggestions.tags.map((tag, i) => (
                    <span key={i} className="px-3 py-1 bg-purple-200 text-purple-700 rounded-full text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {aiSuggestions.mood && (
                <p className="text-sm text-gray-700"><strong>Mood:</strong> {aiSuggestions.mood}</p>
              )}
            </motion.div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Uploading...</span>
                <span className="text-sm font-semibold text-purple-600">{uploadProgress}%</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full mt-8 btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload size={20} />
                <span>Upload & Continue to IP Registration</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

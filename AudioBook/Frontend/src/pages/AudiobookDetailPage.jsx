import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useWalletStore } from '../store/walletStore'
import { audioAPI, ipAPI, licenseAPI } from '../services/api'
import { Music, Shield, Award, CheckCircle, Loader, Play, Pause } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { useContentProtection } from '../hooks/useContentProtection'

export default function AudiobookDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { walletAddress } = useWalletStore()
  
  const [audiobook, setAudiobook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [selectedLicense, setSelectedLicense] = useState('non-commercial')
  const [isPlaying, setIsPlaying] = useState(false)

  // Enable content protection
  useContentProtection()

  useEffect(() => {
    loadAudiobook()
  }, [id])

  const loadAudiobook = async () => {
    try {
      const response = await audioAPI.getById(id)
      setAudiobook(response.audiobook)
    } catch (error) {
      console.error('Failed to load audiobook:', error)
      toast.error('Audiobook not found')
      navigate('/my-audiobooks')
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterIP = async () => {
    if (!walletAddress) {
      toast.error('Please connect your wallet')
      return
    }

    setProcessing(true)
    try {
      const response = await ipAPI.register(id, walletAddress)
      
      toast.success(response.message)
      
      setAudiobook({ ...audiobook, ipRegistered: true, ipId: response.data.ipId })
    } catch (error) {
      console.error('IP Registration failed:', error)
      toast.error(error.response?.data?.error || 'Registration failed')
    } finally {
      setProcessing(false)
    }
  }

  const handleCreateLicense = async () => {
    if (!audiobook.ipRegistered) {
      toast.error('Please register IP first')
      return
    }

    setProcessing(true)
    try {
      const response = await licenseAPI.create({
        audiobookId: id,
        walletAddress,
        licenseType: selectedLicense,
        commercialUse: selectedLicense === 'commercial',
        remixAllowed: selectedLicense === 'remix',
        royaltyPercentage: selectedLicense === 'commercial' ? 10 : 0
      })

      toast.success(response.message)
      
      setAudiobook({
        ...audiobook,
        licenseId: response.data.licenseId,
        licenseType: selectedLicense
      })
    } catch (error) {
      console.error('License creation failed:', error)
      toast.error(error.response?.data?.error || 'License creation failed')
    } finally {
      setProcessing(false)
    }
  }

  const handlePublish = async () => {
    if (!audiobook.licenseId) {
      toast.error('Please create a license first')
      return
    }

    setProcessing(true)
    try {
      const response = await licenseAPI.publish(id, walletAddress, false, 0)
      
      toast.success('🎉 ' + response.message + ' - Redirecting to marketplace...')
      
      setAudiobook({ ...audiobook, isPublished: true })
      
      // Redirect to marketplace after 2 seconds
      setTimeout(() => {
        navigate('/marketplace')
      }, 2000)
    } catch (error) {
      console.error('Publishing failed:', error)
      toast.error(error.response?.data?.error || 'Publishing failed')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader className="w-12 h-12 animate-spin text-purple-500" />
      </div>
    )
  }

  if (!audiobook) return null

  const isOwner = audiobook.walletAddress.toLowerCase() === walletAddress?.toLowerCase()

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="glass-card p-8 mb-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Cover Art */}
            <div className="md:col-span-1">
              <div className="w-full aspect-square bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center">
                <Music className="w-24 h-24 text-purple-400" />
              </div>
            </div>

            {/* Info */}
            <div className="md:col-span-2">
              <h1 className="text-4xl font-bold mb-4">{audiobook.title}</h1>
              
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                  {audiobook.genre}
                </span>
                {audiobook.ipRegistered && (
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm flex items-center space-x-1">
                    <Shield size={14} />
                    <span>IP Protected</span>
                  </span>
                )}
                {audiobook.licenseId && (
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm flex items-center space-x-1">
                    <Award size={14} />
                    <span>Licensed</span>
                  </span>
                )}
                {audiobook.isPublished && (
                  <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-sm">
                    Published
                  </span>
                )}
              </div>

              <p className="text-gray-300 mb-6">
                {audiobook.description || 'No description available'}
              </p>

              {/* Audio Player */}
              <div className="bg-white/5 rounded-xl p-4">
                <audio
                  controls
                  controlsList="nodownload noplaybackrate"
                  disablePictureInPicture
                  className="w-full"
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ pointerEvents: 'auto' }}
                >
                  <source src={`http://localhost:8000${audiobook.audioUrl}`} type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  🔒 This content is protected by Story Protocol
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Owner Actions */}
        {isOwner && (
          <div className="space-y-6">
            {/* IP Registration */}
            {!audiobook.ipRegistered && (
              <div className="glass-card p-6">
                <div className="flex items-start space-x-4">
                  <Shield className="w-8 h-8 text-purple-400 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">Register on Story Protocol</h3>
                    <p className="text-gray-400 mb-4">
                      Permanently link your audio to your name on the blockchain. 
                      You'll be the verified owner — forever recorded on-chain. 🔐
                    </p>
                    <button
                      onClick={handleRegisterIP}
                      disabled={processing}
                      className="btn-primary flex items-center space-x-2"
                    >
                      {processing ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          <span>Registering...</span>
                        </>
                      ) : (
                        <>
                          <Shield size={18} />
                          <span>Register IP</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* License Creation */}
            {audiobook.ipRegistered && !audiobook.licenseId && (
              <div className="glass-card p-6">
                <div className="flex items-start space-x-4">
                  <Award className="w-8 h-8 text-blue-400 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">Create a License</h3>
                    <p className="text-gray-400 mb-4">
                      Choose how others can use your work — automated by smart contracts. ⚖️
                    </p>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <LicenseOption
                        selected={selectedLicense === 'commercial'}
                        onClick={() => setSelectedLicense('commercial')}
                        title="Commercial Use"
                        description="Others can use it and pay royalties"
                      />
                      <LicenseOption
                        selected={selectedLicense === 'non-commercial'}
                        onClick={() => setSelectedLicense('non-commercial')}
                        title="Non-Commercial"
                        description="Others can share but not profit"
                      />
                      <LicenseOption
                        selected={selectedLicense === 'remix'}
                        onClick={() => setSelectedLicense('remix')}
                        title="Remix Allowed"
                        description="Others can create derivatives"
                      />
                      <LicenseOption
                        selected={selectedLicense === 'private'}
                        onClick={() => setSelectedLicense('private')}
                        title="Private Only"
                        description="No external use allowed"
                      />
                    </div>

                    <button
                      onClick={handleCreateLicense}
                      disabled={processing}
                      className="btn-primary flex items-center space-x-2"
                    >
                      {processing ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          <span>Creating License...</span>
                        </>
                      ) : (
                        <>
                          <Award size={18} />
                          <span>Create License</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Publish */}
            {audiobook.licenseId && !audiobook.isPublished && (
              <div className="glass-card p-6">
                <div className="flex items-start space-x-4">
                  <CheckCircle className="w-8 h-8 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">Publish Your Audiobook</h3>
                    <p className="text-gray-400 mb-4">
                      Make your audiobook live! Listeners can stream, license, and support you directly. 🎉
                    </p>
                    <button
                      onClick={handlePublish}
                      disabled={processing}
                      className="btn-primary flex items-center space-x-2"
                    >
                      {processing ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          <span>Publishing...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle size={18} />
                          <span>Publish & Go Live</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Success Message */}
            {audiobook.isPublished && (
              <div className="glass-card p-6 bg-green-500/10 border-green-500/30">
                <div className="text-center">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
                  <h3 className="text-2xl font-bold mb-2">🎉 Congratulations!</h3>
                  <p className="text-gray-300">
                    Your audiobook <strong>"{audiobook.title}"</strong> is now live on Story Protocol!
                  </p>
                  <p className="text-sm text-gray-400 mt-4">
                    Another story protected. Another creator empowered. 🌍✨
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}

function LicenseOption({ selected, onClick, title, description }) {
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl cursor-pointer transition-all border-2 ${
        selected
          ? 'border-purple-500 bg-purple-500/20'
          : 'border-white/20 bg-white/5 hover:bg-white/10'
      }`}
    >
      <h4 className="font-bold mb-1">{title}</h4>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  )
}

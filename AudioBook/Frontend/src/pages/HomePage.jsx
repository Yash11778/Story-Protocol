import { Link, useNavigate } from 'react-router-dom'
import { useWalletStore } from '../store/walletStore'
import { Upload, Shield, Award, Globe, ArrowRight, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function HomePage() {
  const navigate = useNavigate()
  const { isConnected, connectWallet } = useWalletStore()

  const handleGetStarted = async () => {
    try {
      await connectWallet()
      toast.success('🎉 Wallet connected successfully!')
      // Navigate to upload page after successful connection
      setTimeout(() => {
        navigate('/upload')
      }, 500)
    } catch (error) {
      toast.error('Failed to connect wallet. Please install MetaMask.')
      console.error('Wallet connection error:', error)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-20"
      >
        {/* Story Protocol Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-violet-100 border-2 border-violet-300 rounded-full mb-8">
          <Shield className="w-5 h-5 text-violet-600" />
          <span className="text-sm font-bold text-violet-700">Built on Story Protocol</span>
        </div>

        <h1 className="text-6xl font-bold mb-6 text-gray-800">
          Your Voice.{' '}
          <span className="gradient-text">Your Story.</span>
          <br />
          <span className="text-indigo-600">Protected Forever.</span>
        </h1>

        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          The first audiobook platform powered by{' '}
          <span className="font-bold story-gradient bg-clip-text text-transparent">Story Protocol</span>
          {' '}— Upload, register IP, create licenses, and monetize your audio stories on-chain
        </p>

        <div className="flex items-center justify-center space-x-4">
          {isConnected ? (
            <>
              <Link to="/upload" className="btn-primary flex items-center space-x-2">
                <Upload size={20} />
                <span>Start Creating</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/marketplace" className="btn-secondary flex items-center space-x-2">
                <span>Browse Marketplace</span>
              </Link>
            </>
          ) : (
            <>
              <button
                onClick={handleGetStarted}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Get Started</span>
                <ArrowRight size={18} />
              </button>
              <Link to="/marketplace" className="btn-secondary flex items-center space-x-2">
                <span>Browse Marketplace</span>
              </Link>
            </>
          )}

          <Link to="/explore" className="btn-secondary">
            Explore Audiobooks
          </Link>
          
          <Link to="/marketplace" className="btn-primary">
            Visit Marketplace
          </Link>
        </div>
      </motion.div>

      {/* Features */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
        <FeatureCard
          icon={<Upload className="w-8 h-8" />}
          title="Upload Audio"
          description="Upload your audio and register it as an IP Asset on Story Protocol"
          color="from-indigo-500 to-violet-500"
        />
        <FeatureCard
          icon={<Shield className="w-8 h-8" />}
          title="Register IP"
          description="Protect your work with permanent blockchain ownership on Story Protocol"
          color="from-violet-500 to-purple-500"
        />
        <FeatureCard
          icon={<Award className="w-8 h-8" />}
          title="Create PIL License"
          description="Set programmable IP license terms using Story Protocol's framework"
          color="from-purple-500 to-fuchsia-500"
        />
        <FeatureCard
          icon={<Globe className="w-8 h-8" />}
          title="Go Live"
          description="Publish and monetize your IP with transparent on-chain royalties"
          color="from-fuchsia-500 to-pink-500"
        />
      </div>

      {/* How It Works */}
      <div className="mt-32">
        <h2 className="text-4xl font-bold text-center mb-16 gradient-text">
          How Story Protocol Powers Your IP
        </h2>

        <div className="space-y-12">
          <Step
            number="1"
            title="Connect Your Wallet"
            description="Connect your Web3 wallet to interact with Story Protocol's IP infrastructure."
          />
          <Step
            number="2"
            title="Upload Your Audio"
            description="Upload your audiobook — metadata is extracted and stored on IPFS for decentralized access."
          />
          <Step
            number="3"
            title="Register on Story Protocol"
            description="Mint your audio as an IP Asset NFT on Story Protocol with immutable on-chain ownership proof."
          />
          <Step
            number="4"
            title="Create PIL License"
            description="Choose from Story Protocol's Programmable IP License types: commercial, non-commercial, remix, or derivative works."
          />
          <Step
            number="5"
            title="Publish & Earn Royalties"
            description="Publish your IP and earn automated royalties through Story Protocol's smart contract revenue sharing."
          />
        </div>
      </div>

      {/* Story Protocol Info */}
      <div className="mt-20 mb-12 glass-card p-8 border-2 border-violet-200">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 story-gradient rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-2 text-gray-800">Why Story Protocol?</h3>
            <p className="text-gray-600 mb-3">
              Story Protocol is the world's IP blockchain, designed to transform how creative content is licensed, 
              remixed, and monetized. Every audiobook you upload becomes a registered IP Asset with:
            </p>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start space-x-2">
                <span className="text-violet-600 font-bold">•</span>
                <span><strong>Immutable Ownership:</strong> Blockchain-verified proof of creation</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-violet-600 font-bold">•</span>
                <span><strong>Programmable Licensing:</strong> Automated PIL terms and royalty splits</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-violet-600 font-bold">•</span>
                <span><strong>Composability:</strong> Your IP can be remixed and licensed programmatically</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-violet-600 font-bold">•</span>
                <span><strong>Revenue Sharing:</strong> Transparent, automatic royalty distribution</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="mb-20 story-gradient p-12 text-center rounded-2xl shadow-xl">
        <h2 className="text-3xl font-bold mb-4 text-white">
          Ready to Protect Your Story? 🎧
        </h2>
        <p className="text-white/90 mb-8 max-w-2xl mx-auto">
          Join creators who are taking control of their audio content with Story Protocol.
          Your voice deserves blockchain-powered protection.
        </p>
        {!isConnected ? (
          <button onClick={handleGetStarted} className="bg-white text-violet-700 hover:bg-gray-100 font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg">
            Connect Wallet & Start Creating
          </button>
        ) : (
          <Link to="/upload" className="inline-block bg-white text-violet-700 hover:bg-gray-100 font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg">
            Upload Your First Audiobook
          </Link>
        )}
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description, color }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="glass-card p-6 text-center group cursor-pointer hover:shadow-xl transition-shadow"
    >
      <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-r ${color} rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-transform text-white shadow-md`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2 text-gray-800">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </motion.div>
  )
}

function Step({ number, title, description }) {
  return (
    <div className="flex items-start space-x-6">
      <div className="flex-shrink-0 w-12 h-12 story-gradient rounded-full flex items-center justify-center text-xl font-bold text-white shadow-lg">
        {number}
      </div>
      <div>
        <h3 className="text-2xl font-bold mb-2 text-gray-800">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  )
}

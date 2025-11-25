import { Link } from 'react-router-dom'
import { useWalletStore } from '../store/walletStore'
import { Wallet, Music, Home, Upload, Library, Sparkles, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { walletAddress, isConnected, connectWallet, disconnectWallet } = useWalletStore()

  const handleConnect = async () => {
    try {
      await connectWallet()
      toast.success('🎉 Wallet connected successfully!')
    } catch (error) {
      toast.error('Failed to connect wallet. Please install MetaMask.')
    }
  }

  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`
  }

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-md mx-4 mt-4 px-6 py-4 rounded-2xl border border-gray-200">
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-12 h-12 story-gradient rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform shadow-md">
            <Music className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">AudioStory</h1>
            <p className="text-xs text-violet-600 font-medium">Powered by Story Protocol</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-6">
          <NavLink to="/" icon={<Home size={18} />} text="Home" />
          <NavLink to="/marketplace" icon={<Library size={18} />} text="Marketplace" />
          <NavLink to="/explore" icon={<Library size={18} />} text="Explore" />
          {isConnected && (
            <>
              <NavLink to="/upload" icon={<Upload size={18} />} text="Upload" />
              <NavLink to="/my-audiobooks" icon={<Music size={18} />} text="My Audiobooks" />
              <NavLink to="/sell" icon={<DollarSign size={18} />} text="Sell" />
            </>
          )}
        </div>

        {/* Wallet Connection */}
        <div className="flex items-center space-x-4">
          {isConnected ? (
            <div className="flex items-center space-x-3">
              <div className="px-4 py-2 bg-green-50 border-2 border-green-300 rounded-xl flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-mono text-green-700">{formatAddress(walletAddress)}</span>
              </div>
              <button
                onClick={disconnectWallet}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={handleConnect}
              className="btn-primary flex items-center space-x-2"
            >
              <Wallet size={18} />
              <span>Connect Wallet</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

function NavLink({ to, icon, text }) {
  return (
    <Link
      to={to}
      className="flex items-center space-x-2 text-gray-600 hover:text-violet-600 transition-colors group"
    >
      <span className="transform group-hover:scale-110 transition-transform">
        {icon}
      </span>
      <span className="font-medium">{text}</span>
    </Link>
  )
}

import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import UploadPage from './pages/UploadPage'
import MyAudiobooksPage from './pages/MyAudiobooksPage'
import ExplorePage from './pages/ExplorePage'
import MarketplacePage from './pages/MarketplacePage'
import AudiobookDetailPage from './pages/AudiobookDetailPage'
import SellPage from './pages/SellPage'
import StoryMateChat from './components/StoryMateChat'
import { useWalletStore } from './store/walletStore'

function App() {
  const [showChat, setShowChat] = useState(false)
  const { walletAddress } = useWalletStore()

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/my-audiobooks" element={<MyAudiobooksPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/audiobook/:id" element={<AudiobookDetailPage />} />
        </Routes>
      </main>

      {/* StoryMate Chat Button */}
      {walletAddress && (
        <>
          <button
            onClick={() => setShowChat(!showChat)}
            className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 flex items-center justify-center text-3xl z-50"
          >
            🌟
          </button>

          {showChat && <StoryMateChat onClose={() => setShowChat(false)} />}
        </>
      )}
    </div>
  )
}

export default App

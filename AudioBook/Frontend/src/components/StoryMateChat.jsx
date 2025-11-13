import { useState, useRef, useEffect } from 'react'
import { Send, X, Sparkles, Loader } from 'lucide-react'
import { storyMateAPI } from '../services/api'
import { motion, AnimatePresence } from 'framer-motion'

export default function StoryMateChat({ onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey there! 🌟 I'm StoryMate, your Story Protocol expert.\n\nHow can I help you with IP registration, PIL licensing, or monetizing your audiobook today?"
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = { role: 'user', content: input }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await storyMateAPI.chat(
        input,
        {},
        messages
      )

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.response
        }
      ])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "I'm having trouble connecting right now. 😔 Please try again!"
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-28 right-8 w-96 h-[600px] glass-card flex flex-col z-50 shadow-2xl"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Sparkles className="w-6 h-6" />
          <div>
            <h3 className="font-bold">StoryMate AI</h3>
            <p className="text-xs opacity-90">Story Protocol Expert</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="hover:bg-white/20 rounded-lg p-1 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'bg-violet-50 text-gray-800 border border-violet-200'
                }`}
              >
                <p className="text-sm whitespace-pre-line">{message.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-violet-50 border border-violet-200 p-3 rounded-2xl">
              <Loader className="w-5 h-5 animate-spin text-violet-600" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-violet-200 bg-white/50">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about Story Protocol, PIL, IP..."
            className="flex-1 bg-white border-2 border-violet-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-violet-500 text-gray-800 placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-gradient-to-r from-indigo-600 to-violet-600 p-2 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

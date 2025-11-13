import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Audio API
export const audioAPI = {
  upload: async (formData) => {
    const response = await api.post('/audio/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/audio/${id}`)
    return response.data
  },

  getByWallet: async (address) => {
    const response = await api.get(`/audio/wallet/${address}`)
    return response.data
  },

  getAll: async (params = {}) => {
    const response = await api.get('/audio', { params })
    return response.data
  },

  update: async (id, data) => {
    const response = await api.put(`/audio/${id}`, data)
    return response.data
  }
}

// IP Registration API
export const ipAPI = {
  register: async (audiobookId, walletAddress) => {
    const response = await api.post('/ip/register', {
      audiobookId,
      walletAddress
    })
    return response.data
  },

  getDetails: async (ipId) => {
    const response = await api.get(`/ip/${ipId}`)
    return response.data
  },

  getStatus: async (audiobookId) => {
    const response = await api.get(`/ip/status/${audiobookId}`)
    return response.data
  }
}

// License API
export const licenseAPI = {
  create: async (data) => {
    const response = await api.post('/license/create', data)
    return response.data
  },

  getDetails: async (licenseId) => {
    const response = await api.get(`/license/${licenseId}`)
    return response.data
  },

  publish: async (audiobookId, walletAddress, isPaid, price) => {
    const response = await api.post('/license/publish', {
      audiobookId,
      walletAddress,
      isPaid,
      price
    })
    return response.data
  }
}

// StoryMate API
export const storyMateAPI = {
  chat: async (message, context = {}, conversationHistory = []) => {
    const response = await api.post('/storymate/chat', {
      message,
      context,
      conversationHistory
    })
    return response.data
  },

  generateMetadata: async (data) => {
    const response = await api.post('/storymate/generate-metadata', data)
    return response.data
  },

  getOnboarding: async () => {
    const response = await api.get('/storymate/onboarding')
    return response.data
  }
}

export default api

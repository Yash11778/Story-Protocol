import { useEffect, useRef } from 'react'
import toast from 'react-hot-toast'

/**
 * Custom hook to protect content from being stolen
 * Disables right-click, developer tools, screen recording, audio recording, and other theft methods
 */
export const useContentProtection = () => {
  useEffect(() => {
    let recordingWarningShown = false
    let visibilityCheckInterval = null
    let mediaCaptureCheckInterval = null

    // Disable right-click
    const handleContextMenu = (e) => {
      e.preventDefault()
      toast.error('Right-click is disabled to protect content', {
        duration: 2000,
        icon: '🔒'
      })
      return false
    }

    // Disable common keyboard shortcuts
    const handleKeyDown = (e) => {
      // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U, Ctrl+S
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && e.keyCode === 73) || // Ctrl+Shift+I
        (e.ctrlKey && e.shiftKey && e.keyCode === 74) || // Ctrl+Shift+J
        (e.ctrlKey && e.keyCode === 85) || // Ctrl+U
        (e.ctrlKey && e.keyCode === 83) || // Ctrl+S
        (e.ctrlKey && e.shiftKey && e.keyCode === 67) || // Ctrl+Shift+C
        (e.metaKey && e.altKey && e.keyCode === 73) || // Cmd+Option+I (Mac)
        (e.metaKey && e.altKey && e.keyCode === 74) // Cmd+Option+J (Mac)
      ) {
        e.preventDefault()
        toast.error('Developer tools are disabled', {
          duration: 2000,
          icon: '🔒'
        })
        return false
      }

      // Disable Ctrl+A (select all) to prevent easy copying
      if (e.ctrlKey && e.keyCode === 65) {
        e.preventDefault()
        return false
      }
    }

    // Disable text selection
    const disableTextSelection = () => {
      document.body.style.userSelect = 'none'
      document.body.style.webkitUserSelect = 'none'
      document.body.style.mozUserSelect = 'none'
      document.body.style.msUserSelect = 'none'
    }

    // Detect screen recording attempt (limited detection)
    const detectScreenRecording = () => {
      // Check if screen is being captured
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        const checkRecording = setInterval(() => {
          // Warning overlay if window is focused during potential recording
          if (document.visibilityState === 'visible') {
            // Add watermark overlay
            addWatermarkOverlay()
          }
        }, 1000)

        return () => clearInterval(checkRecording)
      }
    }

    // Advanced Screen Recording Detection
    const detectAdvancedScreenRecording = async () => {
      try {
        // Check if getUserMedia or getDisplayMedia is being used
        if (navigator.mediaDevices) {
          // Monitor for media stream usage
          const checkMediaDevices = setInterval(async () => {
            try {
              // Detect if screen capture is active
              const devices = await navigator.mediaDevices.enumerateDevices()
              
              // Check for active screen capture (this is limited in browsers)
              if (document.pictureInPictureElement) {
                showRecordingWarning()
              }

              // Check if page is being captured via visibility API
              if (document.hidden && !recordingWarningShown) {
                // Page might be recorded in background
                addPersistentWatermark()
              }
            } catch (error) {
              // Permissions denied or not available
            }
          }, 2000)

          mediaCaptureCheckInterval = checkMediaDevices
        }
      } catch (error) {
        console.warn('Screen recording detection not fully supported')
      }
    }

    // Audio Recording Detection & Prevention
    const detectAudioRecording = () => {
      try {
        // Detect if microphone access is requested
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          // Check for audio context usage (common in recording software)
          const AudioContext = window.AudioContext || window.webkitAudioContext
          
          if (AudioContext) {
            // Monitor for audio context creation
            const originalAudioContext = AudioContext
            window.AudioContext = function(...args) {
              showRecordingWarning('Audio recording detected!')
              return new originalAudioContext(...args)
            }
            window.webkitAudioContext = window.AudioContext
          }
        }

        // Detect Web Audio API usage for recording
        const checkAudioRecording = setInterval(() => {
          // Check if audio is being processed suspiciously
          const audioElements = document.querySelectorAll('audio')
          audioElements.forEach(audio => {
            if (audio.captureStream) {
              // Prevent audio stream capture
              showRecordingWarning('Audio capture blocked!')
            }
          })
        }, 3000)

        return () => clearInterval(checkAudioRecording)
      } catch (error) {
        console.warn('Audio recording detection not fully supported')
      }
    }

    // Show recording warning
    const showRecordingWarning = (message = 'Recording detected!') => {
      if (!recordingWarningShown) {
        recordingWarningShown = true
        toast.error(message + ' Content will be watermarked and tracked.', {
          duration: 5000,
          icon: '🚨'
        })
        addAggressiveWatermark()
        
        // Reset after 10 seconds
        setTimeout(() => {
          recordingWarningShown = false
        }, 10000)
      }
    }

    // Add aggressive watermark when recording detected
    const addAggressiveWatermark = () => {
      const existingWatermark = document.getElementById('aggressive-watermark')
      if (existingWatermark) return

      const watermark = document.createElement('div')
      watermark.id = 'aggressive-watermark'
      watermark.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 99999;
        background: repeating-linear-gradient(
          45deg,
          transparent,
          transparent 80px,
          rgba(220, 38, 38, 0.08) 80px,
          rgba(220, 38, 38, 0.08) 160px
        );
      `

      const warningText = document.createElement('div')
      warningText.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        color: rgba(220, 38, 38, 0.25);
        font-size: 48px;
        font-weight: bold;
        white-space: nowrap;
        pointer-events: none;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
      `
      warningText.textContent = '⚠️ RECORDING DETECTED - PROTECTED CONTENT ⚠️'
      
      watermark.appendChild(warningText)
      document.body.appendChild(watermark)
    }

    // Add persistent watermark
    const addPersistentWatermark = () => {
      const timestamp = new Date().toISOString()
      const userId = `USER-${Math.random().toString(36).substr(2, 9)}`
      
      const persistentMark = document.createElement('div')
      persistentMark.style.cssText = `
        position: fixed;
        bottom: 10px;
        left: 10px;
        color: rgba(139, 92, 246, 0.2);
        font-size: 10px;
        font-weight: bold;
        pointer-events: none;
        z-index: 99998;
        font-family: monospace;
      `
      persistentMark.textContent = `🔒 ${timestamp} | ${userId}`
      document.body.appendChild(persistentMark)
    }

    // Add dynamic watermark overlay to deter screen recording
    const addWatermarkOverlay = () => {
      // Check if watermark already exists
      if (document.getElementById('content-protection-watermark')) return

      const watermark = document.createElement('div')
      watermark.id = 'content-protection-watermark'
      watermark.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9999;
        background: repeating-linear-gradient(
          45deg,
          transparent,
          transparent 100px,
          rgba(139, 92, 246, 0.05) 100px,
          rgba(139, 92, 246, 0.05) 200px
        );
      `

      // Add timestamp and random watermark text
      const watermarkText = document.createElement('div')
      watermarkText.style.cssText = `
        position: absolute;
        bottom: 20px;
        right: 20px;
        color: rgba(139, 92, 246, 0.25);
        font-size: 14px;
        font-weight: bold;
        transform: rotate(-45deg);
        pointer-events: none;
        text-shadow: 0 0 10px rgba(139, 92, 246, 0.3);
      `
      watermarkText.textContent = `Protected Content • ${new Date().toISOString()}`
      
      watermark.appendChild(watermarkText)

      // Add multiple rotating watermarks across the screen (MORE VISIBLE)
      for (let i = 0; i < 15; i++) {
        const randomMark = document.createElement('div')
        randomMark.style.cssText = `
          position: absolute;
          top: ${Math.random() * 90 + 5}%;
          left: ${Math.random() * 90 + 5}%;
          color: rgba(139, 92, 246, 0.12);
          font-size: 18px;
          font-weight: bold;
          transform: rotate(${Math.random() * 60 - 30}deg);
          pointer-events: none;
          text-shadow: 0 0 5px rgba(139, 92, 246, 0.2);
        `
        randomMark.textContent = '🔒 PROTECTED'
        watermark.appendChild(randomMark)
      }

      // Add central large watermark
      const centralMark = document.createElement('div')
      centralMark.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        color: rgba(139, 92, 246, 0.08);
        font-size: 48px;
        font-weight: bold;
        pointer-events: none;
        white-space: nowrap;
        text-shadow: 0 0 20px rgba(139, 92, 246, 0.3);
      `
      centralMark.textContent = '⚠️ STORY PROTOCOL PROTECTED CONTENT ⚠️'
      watermark.appendChild(centralMark)

      // Add moving watermark
      const movingMark = document.createElement('div')
      movingMark.style.cssText = `
        position: absolute;
        color: rgba(220, 38, 38, 0.15);
        font-size: 20px;
        font-weight: bold;
        pointer-events: none;
        animation: moveWatermark 10s linear infinite;
      `
      movingMark.textContent = '🚫 DO NOT RECORD 🚫'
      watermark.appendChild(movingMark)

      document.body.appendChild(watermark)

      // Constantly update watermark position to make recording harder
      setInterval(() => {
        if (watermarkText) {
          watermarkText.textContent = `Protected • ${new Date().toISOString().split('T')[1].split('.')[0]}`
        }
      }, 1000)
    }

    // Disable print screen
    const handleKeyUp = (e) => {
      if (e.key === 'PrintScreen' || e.keyCode === 44) {
        navigator.clipboard.writeText('')
        toast.error('Screenshots are disabled', {
          duration: 2000,
          icon: '🔒'
        })
        // Immediately blur and hide content
        document.body.style.filter = 'blur(50px)'
        setTimeout(() => {
          document.body.style.filter = 'none'
        }, 500)
      }
    }

    // Detect Print Screen even more aggressively
    const detectPrintScreen = () => {
      let printScreenPressed = false
      
      window.addEventListener('keyup', function (e) {
        if (e.key === 'PrintScreen' || e.keyCode === 44) {
          printScreenPressed = true
          // Blur content immediately
          document.body.style.filter = 'blur(50px) grayscale(100%)'
          document.body.style.opacity = '0.1'
          
          setTimeout(() => {
            document.body.style.filter = 'none'
            document.body.style.opacity = '1'
          }, 1000)
        }
      })

      // Check clipboard for screenshot detection
      setInterval(() => {
        if (printScreenPressed) {
          navigator.clipboard.writeText('🔒 Screenshot blocked - Content is protected by Story Protocol')
          printScreenPressed = false
        }
      }, 100)
    }

    // Detect if DevTools is open
    const detectDevTools = () => {
      const threshold = 160
      const widthThreshold = window.outerWidth - window.innerWidth > threshold
      const heightThreshold = window.outerHeight - window.innerHeight > threshold
      
      if (widthThreshold || heightThreshold) {
        // DevTools is open - completely hide content
        document.body.style.filter = 'blur(20px)'
        document.body.style.opacity = '0.1'
        addDevToolsBlocker()
        toast.error('Please close developer tools to view content', {
          duration: 3000,
          icon: '⚠️'
        })
      } else {
        document.body.style.filter = 'none'
        document.body.style.opacity = '1'
        removeDevToolsBlocker()
      }
    }

    // Add blocker overlay when DevTools detected
    const addDevToolsBlocker = () => {
      if (document.getElementById('devtools-blocker')) return
      
      const blocker = document.createElement('div')
      blocker.id = 'devtools-blocker'
      blocker.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 24px;
        font-weight: bold;
        text-align: center;
        padding: 20px;
      `
      blocker.innerHTML = `
        <div>
          <div style="font-size: 64px; margin-bottom: 20px;">🔒</div>
          <div>Developer Tools Detected</div>
          <div style="font-size: 16px; margin-top: 20px; opacity: 0.8;">
            Please close developer tools to access content
          </div>
        </div>
      `
      document.body.appendChild(blocker)
    }

    const removeDevToolsBlocker = () => {
      const blocker = document.getElementById('devtools-blocker')
      if (blocker) blocker.remove()
    }

    // Prevent drag and drop of audio/content
    const handleDragStart = (e) => {
      e.preventDefault()
      return false
    }

    // Disable copy
    const handleCopy = (e) => {
      e.preventDefault()
      toast.error('Copying is disabled', {
        duration: 2000,
        icon: '🔒'
      })
      return false
    }

    // Disable cut
    const handleCut = (e) => {
      e.preventDefault()
      return false
    }

    // Add all event listeners
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    document.addEventListener('dragstart', handleDragStart)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('cut', handleCut)
    
    disableTextSelection()
    addWatermarkOverlay()
    detectPrintScreen()
    
    // Check for DevTools periodically
    const devToolsCheck = setInterval(detectDevTools, 500) // Check more frequently
    const screenRecordingCheck = detectScreenRecording()
    
    // Initialize advanced recording detection
    detectAdvancedScreenRecording()
    const audioRecordingCheck = detectAudioRecording()

    // Monitor visibility changes (potential recording)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        addPersistentWatermark()
        showRecordingWarning('Page hidden - potential recording detected!')
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Detect window blur (user might be using recording software)
    const handleWindowBlur = () => {
      addAggressiveWatermark()
      showRecordingWarning('Window focus lost - recording software detected?')
    }
    
    let blurCount = 0
    window.addEventListener('blur', () => {
      blurCount++
      if (blurCount > 3) {
        handleWindowBlur()
      }
    })

    // Monitor for suspicious activity
    let mouseMoveCount = 0
    const monitorSuspiciousActivity = () => {
      document.addEventListener('mousemove', () => {
        mouseMoveCount++
      })

      setInterval(() => {
        // If no mouse movement for a while, might be recording
        if (mouseMoveCount < 5 && document.hasFocus()) {
          addPersistentWatermark()
        }
        mouseMoveCount = 0
      }, 5000)
    }
    monitorSuspiciousActivity()

    // Random watermark position changes to prevent clean recording
    const randomWatermarkUpdater = setInterval(() => {
      const watermark = document.getElementById('content-protection-watermark')
      if (watermark) {
        // Add random new watermarks
        const randomMark = document.createElement('div')
        randomMark.style.cssText = `
          position: absolute;
          top: ${Math.random() * 90}%;
          left: ${Math.random() * 90}%;
          color: rgba(139, 92, 246, ${Math.random() * 0.15 + 0.05});
          font-size: ${Math.random() * 10 + 12}px;
          font-weight: bold;
          transform: rotate(${Math.random() * 60 - 30}deg);
          pointer-events: none;
        `
        randomMark.textContent = ['🔒 PROTECTED', '⚠️ NO RECORDING', '🚫 DO NOT COPY'][Math.floor(Math.random() * 3)]
        watermark.appendChild(randomMark)
        
        // Remove after 5 seconds to avoid overcrowding
        setTimeout(() => randomMark.remove(), 5000)
      }
    }, 2000) // Add new watermark every 2 seconds

    // Prevent audio element capture
    const preventAudioCapture = () => {
      const audioElements = document.querySelectorAll('audio')
      audioElements.forEach(audio => {
        // Disable audio capture
        audio.crossOrigin = 'anonymous'
        
        // Override captureStream if available
        if (audio.captureStream) {
          const originalCaptureStream = audio.captureStream
          audio.captureStream = function() {
            showRecordingWarning('Audio stream capture blocked!')
            return null
          }
        }
        
        if (audio.mozCaptureStream) {
          audio.mozCaptureStream = function() {
            showRecordingWarning('Audio stream capture blocked!')
            return null
          }
        }

        // Prevent audio from being accessed via Web Audio API
        audio.addEventListener('play', () => {
          addAggressiveWatermark()
        })
      })
    }
    
    // Run initial audio capture prevention
    preventAudioCapture()
    
    // Re-run when new audio elements are added
    const audioObserver = new MutationObserver(preventAudioCapture)
    audioObserver.observe(document.body, { childList: true, subtree: true })

    // Cleanup function
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
      document.removeEventListener('dragstart', handleDragStart)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('cut', handleCut)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      
      document.body.style.userSelect = ''
      document.body.style.webkitUserSelect = ''
      document.body.style.mozUserSelect = ''
      document.body.style.msUserSelect = ''
      document.body.style.filter = 'none'
      document.body.style.opacity = '1'
      
      clearInterval(devToolsCheck)
      clearInterval(randomWatermarkUpdater)
      if (screenRecordingCheck) screenRecordingCheck()
      if (audioRecordingCheck) audioRecordingCheck()
      if (mediaCaptureCheckInterval) clearInterval(mediaCaptureCheckInterval)
      
      audioObserver.disconnect()
      
      // Remove watermark
      const watermark = document.getElementById('content-protection-watermark')
      if (watermark) watermark.remove()
      
      const aggressiveWatermark = document.getElementById('aggressive-watermark')
      if (aggressiveWatermark) aggressiveWatermark.remove()
      
      const devToolsBlocker = document.getElementById('devtools-blocker')
      if (devToolsBlocker) devToolsBlocker.remove()
    }
  }, [])
}

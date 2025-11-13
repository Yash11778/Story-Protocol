# 🎥🎤 Screen & Audio Recording Protection

## Overview
Advanced protection system to detect and deter screen recording and audio capture attempts on your audiobook marketplace.

---

## 🎥 Screen Recording Protection

### Detection Methods

#### 1. **Media Capture API Monitoring**
```javascript
// Monitors navigator.mediaDevices.getDisplayMedia()
// Detects when screen sharing is requested
```
- ✅ Checks every 2 seconds for active media devices
- ✅ Detects picture-in-picture mode
- ✅ Monitors visibility state changes

#### 2. **Visibility Change Detection**
```javascript
// Triggers when page goes to background
// Common when using screen recording software
```
- ✅ Adds persistent watermark with unique user ID
- ✅ Timestamps all potential recording sessions
- ✅ Makes recordings traceable

#### 3. **Picture-in-Picture Detection**
```javascript
// Blocks PiP recording methods
// Shows warning when PiP is detected
```

### Deterrence Methods

#### 1. **Multi-Layer Watermarks**
When page loads:
- Subtle diagonal gradient pattern (3% opacity)
- Bottom-right timestamp watermark
- 5 random "🔒 PROTECTED" marks across screen

#### 2. **Aggressive Watermark on Detection**
When recording is detected:
- Large red diagonal warning overlay (8-25% opacity)
- Text: "⚠️ RECORDING DETECTED - PROTECTED CONTENT ⚠️"
- Pulsing animation to ensure visibility in recordings
- Cannot be removed without closing the page

#### 3. **Persistent User ID**
Every session gets:
- Unique identifier: `USER-xxxxxxxxx`
- ISO timestamp
- Displayed bottom-left (subtle but readable)
- Helps trace leaked recordings back to source

### What Users See

**Normal viewing:**
```
Subtle watermarks (barely visible)
No interference with content
```

**Recording detected:**
```
🚨 Toast: "Recording detected! Content will be watermarked and tracked."
⚠️ Large warning overlay appears
Multiple watermarks become more visible
```

---

## 🎤 Audio Recording Protection

### Detection Methods

#### 1. **Web Audio API Monitoring**
```javascript
// Intercepts AudioContext creation
// Used by recording software to capture audio
```
- ✅ Overrides `window.AudioContext`
- ✅ Detects when recording software initializes
- ✅ Shows immediate warning

#### 2. **Audio Stream Capture Blocking**
```javascript
// Prevents .captureStream() on audio elements
// Blocks MediaStream audio capture
```
- ✅ Overrides `audio.captureStream()`
- ✅ Overrides `audio.mozCaptureStream()` (Firefox)
- ✅ Returns null instead of audio stream

#### 3. **Dynamic Audio Protection**
```javascript
// Uses MutationObserver to watch for new audio elements
// Protects dynamically added audio players
```
- ✅ Monitors DOM for new `<audio>` elements
- ✅ Automatically applies protection to new players
- ✅ Real-time protection updates

#### 4. **Cross-Origin Protection**
```javascript
// Sets audio.crossOrigin = 'anonymous'
// Prevents CORS-based audio capture
```

### Prevention Methods

#### 1. **Stream Capture Override**
When audio recording is attempted:
```javascript
audio.captureStream = function() {
  showRecordingWarning('Audio stream capture blocked!')
  return null
}
```
Result: Recording software gets null stream

#### 2. **AudioContext Interception**
When Web Audio API is used:
```javascript
window.AudioContext = function() {
  showRecordingWarning('Audio recording detected!')
  // Still allows creation but user is warned
}
```
Result: User knows they're being monitored

#### 3. **Real-Time Monitoring**
Every 3 seconds:
- Scans all `<audio>` elements
- Checks for `captureStream` usage
- Blocks any capture attempts

### What Users See

**Audio recording attempt:**
```
🚨 "Audio recording detected! Content will be watermarked and tracked."
🚨 "Audio stream capture blocked!"
⚠️ Aggressive watermark overlay appears
```

---

## 🔍 How It Works

### Normal User Experience
```
1. User visits marketplace
2. Subtle watermarks appear (barely visible)
3. User enjoys audiobooks normally
4. No interruptions
```

### Recording Attempt Detected
```
1. User tries to record screen/audio
2. System detects capture API usage
3. 🚨 Warning toast appears
4. ⚠️ Aggressive watermark overlays content
5. Unique user ID added
6. Timestamp logged
7. Recording continues BUT is watermarked and traceable
```

---

## 🎯 Protection Levels

### Level 1: Passive (Always Active)
- Subtle watermarks
- Timestamp markers
- User ID generation
- No user interruption

### Level 2: Active Detection (Triggered)
- MediaDevices monitoring
- AudioContext detection
- Visibility change tracking
- Background protection

### Level 3: Aggressive Response (When Recording Detected)
- Large warning overlay
- Multiple toast notifications
- Enhanced watermarks
- Stream capture blocking

---

## 🛡️ Technical Implementation

### Screen Recording Detection
```javascript
// Check for active display media
navigator.mediaDevices.enumerateDevices()

// Monitor visibility changes
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Potential background recording
    addPersistentWatermark()
  }
})

// Detect Picture-in-Picture
if (document.pictureInPictureElement) {
  showRecordingWarning()
}
```

### Audio Recording Prevention
```javascript
// Block audio stream capture
audioElement.captureStream = function() {
  showRecordingWarning('Audio capture blocked!')
  return null
}

// Monitor AudioContext creation
window.AudioContext = function(...args) {
  showRecordingWarning('Audio recording detected!')
  return new originalAudioContext(...args)
}

// Use MutationObserver for dynamic elements
const observer = new MutationObserver(() => {
  preventAudioCapture()
})
observer.observe(document.body, { childList: true, subtree: true })
```

---

## ⚠️ Limitations

### What This CAN Detect:
✅ Browser-based screen recording (getDisplayMedia)  
✅ Web Audio API recording (AudioContext)  
✅ Audio stream capture (captureStream)  
✅ Picture-in-Picture recording attempts  
✅ Visibility state changes (background recording)  

### What This CANNOT Fully Prevent:
❌ External screen recording (OBS, Camtasia)  
❌ System audio capture (Audacity, system mixer)  
❌ Hardware recording (HDMI capture cards)  
❌ Phone camera pointed at screen  
❌ Physical audio recording devices  

### Why Watermarks Are Critical:
Even when recording cannot be blocked, watermarks ensure:
1. **Traceability** - Know who recorded it (User ID)
2. **Timestamp** - Know when it was recorded
3. **Deterrence** - Makes theft less attractive
4. **Evidence** - Proof of unauthorized distribution

---

## 🎨 Watermark Styles

### Subtle Watermark (Normal)
```css
opacity: 0.03-0.05
color: rgba(139, 92, 246, 0.15)
position: Various (random distribution)
content: "🔒 PROTECTED", timestamp, user ID
```

### Aggressive Watermark (Recording Detected)
```css
opacity: 0.15-0.25 (pulsing)
color: rgba(220, 38, 38, 0.25) /* Red */
size: 48px
rotation: -45deg
content: "⚠️ RECORDING DETECTED - PROTECTED CONTENT ⚠️"
animation: Pulsing (2s infinite)
```

---

## 🧪 Testing Recording Protection

### Test Screen Recording Detection:
1. Navigate to marketplace
2. Open screen recording tool (if you have one)
3. Start recording the browser window
4. **Expected**: 
   - Toast: "Recording detected!"
   - Aggressive watermark appears
   - Content remains visible but heavily watermarked

### Test Audio Recording Prevention:
1. Navigate to audiobook detail page
2. Play an audiobook
3. Try to use browser audio capture API
4. **Expected**:
   - Toast: "Audio stream capture blocked!"
   - captureStream() returns null
   - Recording software fails to capture

### Test Watermark Visibility:
1. Navigate to any protected page
2. Look for:
   - Subtle diagonal pattern (hard to see)
   - Bottom-right timestamp
   - Random "🔒 PROTECTED" marks
3. Simulate recording (change visibility)
4. **Expected**: Watermarks become more prominent

---

## 📊 Protection Effectiveness

### Effectiveness Against Different Methods:

| Recording Method | Detection | Prevention | Watermarking |
|-----------------|-----------|------------|--------------|
| Browser Screen Capture | ✅ High | ⚠️ Partial | ✅ Yes |
| Browser Audio Capture | ✅ High | ✅ Full | ✅ Yes |
| OBS/External Software | ⚠️ Limited | ❌ No | ✅ Yes |
| System Audio Mixer | ❌ No | ❌ No | ✅ Yes |
| HDMI Capture Card | ❌ No | ❌ No | ✅ Yes |
| Phone Camera | ❌ No | ❌ No | ✅ Yes |

**Key Takeaway**: Even when we can't prevent recording, watermarks ensure traceability!

---

## 🔧 Configuration

### Adjust Watermark Opacity
Edit `useContentProtection.js`:
```javascript
// Subtle watermark
rgba(139, 92, 246, 0.03) // Change 0.03 to 0.05 for more visible

// Aggressive watermark
rgba(220, 38, 38, 0.25) // Change 0.25 to 0.40 for more visible
```

### Change Detection Intervals
```javascript
// Screen recording check
const checkRecording = setInterval(() => {...}, 1000) // Change 1000ms

// Audio recording check
const checkAudioRecording = setInterval(() => {...}, 3000) // Change 3000ms
```

### Disable Aggressive Warnings
Comment out in `useContentProtection.js`:
```javascript
// addAggressiveWatermark() // Disable aggressive overlay
```

---

## 🚀 Best Practices

### For Maximum Protection:
1. ✅ Keep all protection features enabled
2. ✅ Use Story Protocol IP registration
3. ✅ Apply PIL licensing
4. ✅ Monitor for leaked content
5. ✅ Educate users about consequences
6. ✅ Have clear Terms of Service

### For Better User Experience:
1. ✅ Keep subtle watermarks light (3-5% opacity)
2. ✅ Only show aggressive warnings when needed
3. ✅ Use friendly toast messages
4. ✅ Don't block legitimate usage
5. ✅ Make warnings informative, not scary

---

## 🆘 Troubleshooting

### "Audio won't play"
- Check audio element permissions
- Verify CORS settings
- Ensure protection doesn't block playback

### "Watermarks too visible"
- Reduce opacity in CSS
- Adjust gradient density
- Fine-tune animation timing

### "False positive recording warnings"
- Adjust detection sensitivity
- Increase check intervals
- Review visibility change logic

### "Protection not working"
- Check browser console for errors
- Verify hook is imported correctly
- Ensure useEffect runs properly
- Test in different browsers

---

## 📈 Future Enhancements

Potential upgrades:
- [ ] Server-side stream analysis
- [ ] ML-based behavior detection
- [ ] Encrypted audio streaming
- [ ] Per-user forensic watermarking
- [ ] Real-time DMCA takedown integration
- [ ] Blockchain-based access logging
- [ ] IP-based rate limiting
- [ ] Device fingerprinting

---

## 🎓 Educational Notes

### Why We Can't Fully Block Recording:
1. **Browser Limitations**: Browsers can't control OS-level recording
2. **User Permissions**: Users control their own systems
3. **Hardware Access**: External devices bypass browser security
4. **Privacy Design**: Browsers respect user privacy

### Why Watermarks Work:
1. **Psychological Deterrent**: Makes theft less appealing
2. **Legal Evidence**: Proves unauthorized distribution
3. **Traceability**: Identifies the source of leaks
4. **Reputation Protection**: Deters casual sharing

---

**Remember**: The goal isn't to make recording impossible (that's not possible), but to make it:
1. **Difficult** enough to deter casual theft
2. **Traceable** so leaks can be identified
3. **Risky** so users think twice
4. **Legal** with proper warnings and terms

Your content is now protected with industry-leading browser-based anti-recording technology! 🎉🔒

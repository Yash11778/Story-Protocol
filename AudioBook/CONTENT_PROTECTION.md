# Content Protection Features

## Overview
This audiobook marketplace implements comprehensive content protection measures to prevent theft and unauthorized distribution of protected audiobooks.

## Security Features Implemented

### 1. **Right-Click Protection**
- ✅ Right-click is completely disabled on marketplace and detail pages
- ✅ Shows user-friendly warning message when attempted
- ✅ Prevents easy access to browser's "Save As" and "Inspect" options

### 2. **Keyboard Shortcut Blocking**
The following keyboard shortcuts are disabled:
- **F12** - Developer Tools
- **Ctrl+Shift+I** - Inspect Element
- **Ctrl+Shift+J** - Console
- **Ctrl+Shift+C** - Element Picker
- **Ctrl+U** - View Source
- **Ctrl+S** - Save Page
- **Ctrl+A** - Select All (to prevent easy copying)
- **Cmd+Option+I** - Developer Tools (Mac)
- **Cmd+Option+J** - Console (Mac)

### 3. **Text Selection Prevention**
- ✅ Text selection is disabled via CSS
- ✅ Prevents copy-paste of content descriptions and metadata
- ✅ Works across all major browsers

### 4. **Developer Tools Detection**
- ✅ Periodically checks if DevTools is open
- ✅ Applies blur effect to content when DevTools detected
- ✅ Shows warning message to close developer tools

### 5. **Audio Player Protection**
- ✅ Download option disabled (`controlsList="nodownload"`)
- ✅ Playback rate control disabled to prevent speed manipulation
- ✅ Picture-in-Picture disabled
- ✅ Right-click on audio player prevented
- ✅ Protected content watermark displayed

### 6. **Screen Recording Deterrence**
- ✅ Dynamic watermark overlay (subtle, doesn't interfere with UX)
- ✅ Timestamp-based identification
- ✅ Diagonal watermark text at 15% opacity
- ✅ Repeating gradient pattern overlay
- ✅ Multiple rotating watermarks across screen
- ✅ **Advanced recording detection** - Monitors for media capture APIs
- ✅ **Visibility change monitoring** - Detects background recording attempts
- ✅ **Picture-in-Picture detection** - Blocks PiP recording methods
- ✅ **Aggressive watermark on detection** - Large warning overlay when recording detected

### 7. **Audio Recording Prevention**
- ✅ **Web Audio API monitoring** - Detects AudioContext usage
- ✅ **Audio stream capture blocking** - Prevents captureStream() on audio elements
- ✅ **MediaDevices monitoring** - Checks for getUserMedia calls
- ✅ **Dynamic audio protection** - Monitors new audio elements with MutationObserver
- ✅ **Cross-origin audio** - Prevents CORS-based recording
- ✅ **Real-time alerts** - Shows warning when audio recording detected
- ✅ **Persistent watermarking** - Adds traceable ID to recordings

### 8. **Copy/Paste Prevention**
- ✅ Copy event blocked
- ✅ Cut event blocked
- ✅ Clipboard operations prevented
- ✅ User-friendly warning messages

### 9. **Drag & Drop Prevention**
- ✅ Prevents dragging content out of browser
- ✅ Blocks drag-and-drop file extraction

### 10. **Print Screen Protection**
- ✅ Detects PrintScreen key press
- ✅ Clears clipboard when screenshot attempted
- ✅ Shows warning message

## Implementation

### Usage
The `useContentProtection()` hook is automatically applied to:
- **MarketplacePage.jsx** - Where all audiobooks are listed
- **AudiobookDetailPage.jsx** - Where users listen to audiobooks

### Hook Location
```
src/hooks/useContentProtection.js
```

### Automatic Features
All protection features are automatically enabled when the pages load. No user interaction required.

## User Experience

### User-Friendly Warnings
Instead of silent blocking, users receive helpful toast notifications:
- 🔒 "Right-click is disabled to protect content"
- 🔒 "Developer tools are disabled"
- 🔒 "Screenshots are disabled"
- 🔒 "Copying is disabled"
- ⚠️ "Please close developer tools to view content"

### Visual Indicators
- Subtle watermark overlay (doesn't interfere with viewing)
- Protection badge shown under audio player
- Transparent gradient pattern

## Limitations & Notes

### What This Protects Against:
✅ Casual users trying to download or save content
✅ Right-click "Save As" attempts
✅ Browser developer tools inspection
✅ Simple screen recording software
✅ Copy-paste theft
✅ Drag-and-drop extraction

### What This Cannot Fully Prevent:
❌ Advanced screen recording with external hardware
❌ Audio recording through system audio capture
❌ Sophisticated browser automation tools
❌ Physical recording devices (camera/microphone pointed at screen)

### Browser Compatibility
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari
- ✅ Opera
- ✅ Brave

## Legal Protection

Remember, technical measures are just one layer. Your audiobooks are also protected by:
1. **Story Protocol IP Registration** - Blockchain proof of ownership
2. **PIL Licensing** - Programmable IP licenses
3. **Copyright Law** - Traditional legal protection
4. **Community Reporting** - Users can report violations

## Future Enhancements

Potential additional protections:
- [ ] Server-side audio streaming with encrypted segments
- [ ] Digital fingerprinting for leak tracking
- [ ] Time-limited streaming tokens
- [ ] Forensic watermarking (unique per user)
- [ ] ML-based anomaly detection for suspicious behavior

## Testing

To test the protection features:
1. Navigate to the Marketplace page
2. Try right-clicking anywhere → Should show warning
3. Try pressing F12 → Should be blocked
4. Try Ctrl+U to view source → Should be blocked
5. Try selecting text → Should not be possible
6. Try downloading audio → Option should be disabled

## Support

If you encounter any issues with the content protection:
1. Ensure you're using a modern browser
2. Clear browser cache and reload
3. Check browser console for any errors (if you can access it 😉)
4. Report issues to the development team

---

**Note**: While these protections significantly increase the difficulty of content theft, no client-side protection is 100% foolproof. The primary goal is to deter casual theft while maintaining a good user experience for legitimate users.

# 🚀 AccessiVerse - QUICK START GUIDE

## ⚡ 1-Minute Setup (For Demo/Hackathon)

### Option 1: Super Quick Launch
```bash
# 1. Double-click this file:
run_accessiverse.bat

# 2. Wait for browser to open automatically
# 3. Allow microphone access when prompted
# 4. Start using voice commands!
```

### Option 2: Manual Launch
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Start the platform
python main_launcher.py

# 3. Open browser to http://localhost:8000
```

### Option 3: Test Everything First
```bash
# Run comprehensive health check
python quick_demo.py
```

## 🎯 Demo Features (Ready to Show)

### 🎤 Voice Control
- Say **"help"** to see all commands
- **"go to ai"** - Opens AI assistant
- **"go to tracking"** - Opens face tracking
- **"enable high contrast"** - Accessibility mode
- **"speak content"** - Reads page aloud

### 🤖 AI Assistant (Sewa Sathi)
- Navigate to `/ai` or click "AI Assistant"
- Chat with intelligent accessibility assistant
- Voice and text communication
- Emotional support and guidance

### 👁️ Face Tracking
- Navigate to `/face-tracking`
- Allow camera access
- Control cursor with eye movements
- Hands-free navigation

### ♿ Accessibility Features
- High contrast mode
- Large text mode
- Screen reader support
- Keyboard navigation
- Reduced motion options

## 🌐 Available URLs

| Feature | URL | Description |
|---------|-----|-------------|
| Main Platform | `http://localhost:8000/` | Homepage with all features |
| AI Assistant | `http://localhost:8000/ai` | Sewa Sathi chatbot |
| Face Tracking | `http://localhost:8000/face-tracking` | Eye tracking interface |
| Sewa Sathi | `http://localhost:8000/sewa-sathi` | Alternative chatbot |
| API Health | `http://localhost:8000/api/health` | System status |

## 🎮 Voice Commands Cheat Sheet

### Navigation
- `"go home"`, `"go to features"`, `"go to ai"`
- `"go to voice"`, `"go to tracking"`, `"go to about"`

### Accessibility
- `"enable high contrast"` / `"disable high contrast"`
- `"enable large text"` / `"disable large text"`
- `"reduce motion"`, `"enable screen reader"`

### Voice Control
- `"start listening"` / `"stop listening"`
- `"speak content"`, `"repeat that"`, `"help"`

### General
- `"scroll up"` / `"scroll down"`
- `"scroll to top"` / `"scroll to bottom"`

## 🛠️ Troubleshooting

### Server Won't Start
```bash
# Check if port is in use
netstat -an | findstr :8000

# Try different port
python main_launcher.py --port 8001
```

### Missing Dependencies
```bash
# Install all at once
pip install flask flask-cors flask-socketio google-generativeai mediapipe opencv-python numpy

# Or use requirements file
pip install -r requirements.txt
```

### Voice Not Working
1. Allow microphone access in browser
2. Use Chrome/Edge (recommended browsers)
3. Ensure HTTPS or localhost (required for voice API)

### Camera Not Working
1. Allow camera access in browser
2. Close other applications using camera
3. Try refreshing the page

## 📱 Browser Compatibility

| Browser | Voice Control | Face Tracking | AI Assistant |
|---------|---------------|---------------|--------------|
| Chrome ✅ | Full Support | Full Support | Full Support |
| Edge ✅ | Full Support | Full Support | Full Support |
| Safari ⚠️ | Limited | Full Support | Full Support |
| Firefox ⚠️ | Text-to-Speech Only | Full Support | Full Support |

## 🎉 Demo Script

1. **Start with homepage** - Show modern design and animations
2. **Voice commands** - Say "help" then try navigation commands
3. **AI Assistant** - Navigate to `/ai` and chat with Sewa Sathi
4. **Face tracking** - Go to `/face-tracking` and show eye control
5. **Accessibility** - Enable high contrast, large text modes
6. **Cross-platform** - Show mobile responsiveness

## 🏆 Hackathon Highlights

- ✅ **Complete accessibility platform** with multiple input methods
- ✅ **AI-powered voice control** with 50+ commands
- ✅ **Real-time face tracking** for hands-free navigation
- ✅ **Modern, animated interface** with 60fps performance
- ✅ **Cross-platform compatibility** (desktop, tablet, mobile)
- ✅ **WCAG 2.1 AA compliance** for accessibility standards
- ✅ **Easy deployment** with one-click launcher

## 🚨 Emergency Fixes

### If Nothing Works
```bash
# Nuclear option - reinstall everything
pip uninstall -y flask flask-cors flask-socketio mediapipe opencv-python
pip install -r requirements.txt
python quick_demo.py
```

### If Server Crashes
```bash
# Check logs and restart
python main_launcher.py
# Server auto-recovers and tries different ports
```

---

**🎯 Built for National Hackathon by UNI-Elite Team**  
**⚡ Ready to demo in under 2 minutes!**

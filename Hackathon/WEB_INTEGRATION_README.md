# Enhanced Face Tracker Web Integration

A complete web-based interface for the Enhanced Face Tracker with real-time emotion detection and facial tracking capabilities.

## 🌟 Features

### **Real-time Face Tracking**
- Live camera feed with nose cursor tracking
- Smooth cursor movement with jitter reduction
- Visual cursor indicator with pulsing animation

### **Emotion Detection**
- Real-time emotion recognition (7 basic emotions)
- Confidence scoring for each detected emotion
- Visual emotion display with progress bars
- Toggle emotion display on/off

### **Facial Feature Analysis**
- Eye Aspect Ratio (EAR) monitoring
- Mouth Aspect Ratio (MAR) tracking
- Head pose estimation (pitch, yaw, roll)
- Blink detection and counting
- Toggle features display on/off

### **Accessibility Features**
- High contrast mode
- Large text options
- Screen reader support
- Keyboard navigation
- Dyslexia-friendly fonts
- Motion reduction options

## 🚀 Quick Start

### **Option 1: Simple Start (Recommended)**
```bash
# Install basic dependencies
pip install opencv-python mediapipe numpy flask flask-socketio

# Run the application
python run_app.py
```

### **Option 2: Full Installation**
```bash
# Install all dependencies
pip install -r requirements.txt

# Run the Flask application
python app.py
```

### **Option 3: Manual Start**
```bash
# Install dependencies
pip install -r requirements.txt

# Start the Flask app
python app.py
```

## 📁 Project Structure

```
Hackathon/
├── app.py                          # Flask web application
├── run_app.py                      # Simple startup script
├── nose_cursor_tracker.py          # Enhanced face tracker (standalone)
├── simple_face_tracker.py          # Simple face tracker (standalone)
├── requirements.txt                # Python dependencies
├── templates/
│   └── index.html                  # Main HTML template
├── static/
│   ├── styles.css                  # Enhanced CSS styles
│   ├── script.js                   # Main JavaScript functionality
│   └── face-tracker.js             # Face tracking JavaScript
└── README files
```

## 🌐 Web Interface

### **Main Page Sections**

1. **Hero Section**
   - Introduction to face tracking features
   - Quick start buttons
   - Visual preview of capabilities

2. **Live Face Tracking Section**
   - Real-time camera feed
   - Tracking controls (Start/Stop)
   - Toggle options for emotions and features
   - Live data display panel

3. **Features Section**
   - Detailed feature descriptions
   - Accessibility information
   - Technical capabilities

4. **Contact Section**
   - Support information
   - Contact methods

### **Interactive Controls**

- **Start/Stop Tracking**: Begin or end face tracking
- **Toggle Emotions**: Show/hide emotion detection
- **Toggle Features**: Show/hide facial feature data
- **Accessibility Toolbar**: Various accessibility options

## 🔧 Technical Details

### **Backend (Flask)**
- **Real-time Communication**: WebSocket for live data streaming
- **Face Processing**: MediaPipe for facial landmark detection
- **Emotion Detection**: Rule-based algorithm using facial features
- **Data Streaming**: Base64 encoded video frames

### **Frontend (JavaScript)**
- **WebSocket Client**: Real-time communication with backend
- **UI Updates**: Dynamic updates of tracking data
- **Accessibility**: Screen reader support and keyboard navigation
- **Responsive Design**: Mobile-friendly interface

### **Real-time Data Flow**
```
Camera → MediaPipe → Emotion Detection → WebSocket → Web UI
```

## 🎮 Usage Instructions

### **Starting the Application**
1. Run `python run_app.py` or `python app.py`
2. Open your browser to `http://localhost:5000`
3. Allow camera access when prompted
4. Click "Start Tracking" to begin

### **Using Face Tracking**
1. Position your face in front of the camera
2. Ensure good lighting for better detection
3. Move your head to control the cursor
4. Facial expressions will be detected in real-time

### **Accessibility Features**
- Use the accessibility toolbar at the top
- Toggle high contrast, large text, etc.
- Use keyboard navigation (Tab, Enter, Escape)
- Screen reader announcements for status changes

## 🛠️ Customization

### **Adding New Emotions**
Edit the `detect_emotion()` method in `app.py`:
```python
def detect_emotion(self, landmarks):
    # Add your custom emotion detection logic
    # Return emotion name and confidence score
    return 'CustomEmotion', 0.8
```

### **Modifying UI**
- Edit `templates/index.html` for HTML structure
- Modify `static/styles.css` for styling
- Update `static/face-tracker.js` for JavaScript functionality

### **Adding New Features**
1. Add backend processing in `app.py`
2. Update WebSocket data structure
3. Modify frontend JavaScript to handle new data
4. Update UI to display new information

## 🔍 Troubleshooting

### **Common Issues**

1. **Camera not working**
   - Check camera permissions in browser
   - Ensure no other applications are using the camera
   - Try refreshing the page

2. **WebSocket connection failed**
   - Check if Flask app is running
   - Verify port 5000 is not blocked
   - Check browser console for errors

3. **Poor tracking performance**
   - Ensure good lighting
   - Keep face centered in frame
   - Close other applications to free up resources

4. **Installation issues**
   - Update pip: `pip install --upgrade pip`
   - Install packages individually if batch install fails
   - Check Python version (3.7+ required)

### **Performance Tips**
- Use Chrome or Firefox for best performance
- Ensure stable internet connection
- Close unnecessary browser tabs
- Use good lighting for face detection

## 📊 API Endpoints

### **REST API**
- `GET /` - Main page
- `POST /api/start_tracking` - Start face tracking
- `POST /api/stop_tracking` - Stop face tracking
- `GET /api/tracking_status` - Get current status

### **WebSocket Events**
- `connect` - Client connected
- `disconnect` - Client disconnected
- `start_tracking` - Start tracking request
- `stop_tracking` - Stop tracking request
- `tracking_data` - Real-time tracking data

## 🔒 Security Notes

- This is a development application
- Camera access is required
- Data is processed locally (not sent to external servers)
- Consider adding authentication for production use

## 🚀 Deployment

### **Local Development**
```bash
python run_app.py
```

### **Production Deployment**
1. Use a production WSGI server (Gunicorn)
2. Set up reverse proxy (Nginx)
3. Configure SSL certificates
4. Set up proper logging and monitoring

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📞 Support

For support and questions:
- Email: support@accessibleweb.com
- Phone: +1 (555) 123-4567
- Live Chat: Available on the website

# CSS Linking Fix Guide

The CSS wasn't properly linked because Flask uses a different file structure. Here are the solutions:

## 🔧 **Solution 1: Use Flask App (Recommended)**

### **Run the Flask application:**
```bash
python run_app.py
```

### **Then open your browser to:**
```
http://localhost:5000
```

This will use the Flask templating system with proper static file linking.

---

## 🔧 **Solution 2: Use Standalone HTML (Quick Test)**

### **Run the simple HTTP server:**
```bash
python serve_standalone.py
```

### **Then open your browser to:**
```
http://localhost:8000/standalone.html
```

This serves the standalone HTML file with direct static file references.

---

## 🔧 **Solution 3: Direct File Opening**

### **Simply open the standalone HTML file:**
```
standalone.html
```

Double-click the `standalone.html` file to open it directly in your browser.

---

## 📁 **File Structure Explanation**

### **Flask Structure (Solution 1):**
```
Hackathon/
├── app.py                    # Flask application
├── templates/
│   └── index.html           # Flask template (uses {{ url_for() }})
├── static/
│   ├── styles.css           # CSS file
│   ├── script.js            # JavaScript file
│   └── face-tracker.js      # Face tracking JavaScript
└── run_app.py               # Startup script
```

### **Standalone Structure (Solution 2 & 3):**
```
Hackathon/
├── standalone.html          # Standalone HTML file
├── static/
│   ├── styles.css           # CSS file
│   ├── script.js            # JavaScript file
│   └── face-tracker.js      # Face tracking JavaScript
└── serve_standalone.py      # Simple HTTP server
```

## 🎯 **Which Solution to Use?**

### **Use Flask App (Solution 1) if:**
- ✅ You want the full web application with face tracking
- ✅ You need real-time WebSocket communication
- ✅ You want to use the complete feature set
- ✅ You're planning to deploy the application

### **Use Standalone HTML (Solution 2 & 3) if:**
- ✅ You just want to see the UI design
- ✅ You're testing the CSS and layout
- ✅ You don't need the face tracking functionality
- ✅ You want a quick preview

## 🚀 **Quick Start Commands**

### **For Full Face Tracking App:**
```bash
# Install dependencies
pip install opencv-python mediapipe numpy flask flask-socketio

# Run the Flask app
python run_app.py

# Open browser to: http://localhost:5000
```

### **For UI Preview Only:**
```bash
# Run simple server
python serve_standalone.py

# Open browser to: http://localhost:8000/standalone.html
```

## 🔍 **Troubleshooting**

### **If CSS still doesn't load:**
1. Check that `static/styles.css` exists
2. Verify the file paths are correct
3. Check browser console for 404 errors
4. Try refreshing the page (Ctrl+F5)

### **If Flask app doesn't start:**
1. Install missing dependencies: `pip install -r requirements.txt`
2. Check if port 5000 is already in use
3. Try running `python app.py` directly

### **If standalone doesn't work:**
1. Make sure you're in the correct directory
2. Check that all files exist in the right locations
3. Try opening `standalone.html` directly in browser

## 📝 **File Differences**

### **Flask Template (templates/index.html):**
```html
<link rel="stylesheet" href="{{ url_for('static', filename='styles.css') }}">
<script src="{{ url_for('static', filename='script.js') }}"></script>
```

### **Standalone HTML (standalone.html):**
```html
<link rel="stylesheet" href="static/styles.css">
<script src="static/script.js"></script>
```

The Flask version uses Jinja2 templating to generate the correct URLs, while the standalone version uses direct file paths.

## ✅ **Verification**

After running either solution, you should see:
- ✅ Properly styled website with blue color scheme
- ✅ Responsive layout that works on mobile
- ✅ Accessibility toolbar at the top
- ✅ Face tracking section with controls
- ✅ No console errors in browser developer tools

If you see unstyled content or missing CSS, the file paths are incorrect and need to be fixed.

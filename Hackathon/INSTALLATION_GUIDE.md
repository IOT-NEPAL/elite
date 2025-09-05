# Installation Guide for Enhanced Face Tracker

## Quick Start (Recommended)

For the simplest setup, use the `simple_face_tracker.py` which has minimal dependencies:

```bash
# Install basic dependencies
pip install opencv-python mediapipe numpy

# Run the simple tracker
python simple_face_tracker.py
```

## Full Installation

For the complete enhanced version with all features:

```bash
# Install all dependencies
pip install -r requirements.txt

# Run the enhanced tracker
python nose_cursor_tracker.py
```

## Troubleshooting

### If MediaPipe installation fails:

1. **Update pip first:**
   ```bash
   pip install --upgrade pip
   ```

2. **Try installing MediaPipe separately:**
   ```bash
   pip install mediapipe
   ```

3. **If still failing, try with specific Python version:**
   ```bash
   python -m pip install mediapipe
   ```

### If OpenCV installation fails:

1. **Try the headless version:**
   ```bash
   pip install opencv-python-headless
   ```

2. **Or install from conda:**
   ```bash
   conda install opencv
   ```

### System Requirements

- **Python**: 3.7 or higher
- **Operating System**: Windows 10+, macOS 10.14+, or Linux
- **Camera**: Built-in webcam or USB camera
- **RAM**: Minimum 4GB (8GB recommended)

### Performance Tips

- Ensure good lighting for better face detection
- Close other applications using the camera
- Use a stable internet connection for initial package downloads

## Testing Installation

Run this test to verify everything is working:

```python
# Test script
import cv2
import mediapipe as mp
import numpy as np

print("Testing dependencies...")
print("OpenCV version:", cv2.__version__)
print("MediaPipe version:", mp.__version__)
print("NumPy version:", np.__version__)
print("All dependencies loaded successfully!")
```

If this runs without errors, you're ready to use the face tracker!

#!/usr/bin/env python3
"""
Flask Web Application for Enhanced Face Tracker (Without MediaPipe)
This version works without MediaPipe for testing the web interface
"""

from flask import Flask, render_template, jsonify, request
from flask_socketio import SocketIO, emit
import cv2
import numpy as np
import base64
import threading
import time
import json
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
socketio = SocketIO(app, cors_allowed_origins="*")

class WebFaceTracker:
    def __init__(self):
        # Initialize OpenCV for basic camera access
        self.cap = None
        self.is_tracking = False
        self.smoothed_x = None
        self.smoothed_y = None
        self.alpha = 0.3  # Smoothing factor
        
        # Mock tracking data for demonstration
        self.current_emotion = 'Neutral'
        self.emotion_confidence = 0.0
        self.eye_aspect_ratio = 0.0
        self.mouth_aspect_ratio = 0.0
        self.blink_count = 0
        self.head_pose = {'pitch': 0, 'yaw': 0, 'roll': 0}
        
        # Tracking thread
        self.tracking_thread = None
    
    def mock_emotion_detection(self):
        """Mock emotion detection for demonstration"""
        emotions = ['Happy', 'Sad', 'Angry', 'Surprised', 'Neutral']
        import random
        emotion = random.choice(emotions)
        confidence = random.uniform(0.5, 0.9)
        return emotion, confidence
    
    def mock_facial_features(self):
        """Mock facial feature data for demonstration"""
        import random
        return {
            'eye_aspect_ratio': random.uniform(0.2, 0.4),
            'mouth_aspect_ratio': random.uniform(0.1, 0.3),
            'blink_count': self.blink_count + random.randint(0, 1),
            'head_pose': {
                'pitch': random.uniform(-10, 10),
                'yaw': random.uniform(-15, 15),
                'roll': random.uniform(-5, 5)
            }
        }
    
    def smooth_position(self, x, y):
        """Apply exponential moving average smoothing"""
        if self.smoothed_x is None or self.smoothed_y is None:
            self.smoothed_x = x
            self.smoothed_y = y
        else:
            self.smoothed_x = self.alpha * x + (1 - self.alpha) * self.smoothed_x
            self.smoothed_y = self.alpha * y + (1 - self.alpha) * self.smoothed_y
        
        return int(self.smoothed_x), int(self.smoothed_y)
    
    def start_tracking(self):
        """Start face tracking in a separate thread"""
        if self.is_tracking:
            return
        
        self.is_tracking = True
        
        # Try different camera indices
        camera_indices = [0, 1, 2, -1]  # Try default, secondary, tertiary, and any available
        self.cap = None
        
        for camera_index in camera_indices:
            try:
                self.cap = cv2.VideoCapture(camera_index)
                if self.cap.isOpened():
                    # Test if we can actually read from the camera
                    ret, test_frame = self.cap.read()
                    if ret and test_frame is not None:
                        print(f"Camera initialized successfully with index {camera_index}")
                        break
                    else:
                        self.cap.release()
                        self.cap = None
                else:
                    if self.cap:
                        self.cap.release()
                        self.cap = None
            except Exception as e:
                print(f"Failed to open camera {camera_index}: {e}")
                if self.cap:
                    self.cap.release()
                    self.cap = None
        
        if not self.cap or not self.cap.isOpened():
            print("⚠️  No camera available, running in demo mode with mock data")
            socketio.emit('status', {'message': 'No camera detected. Running in demo mode with mock data.'})
            # Continue with mock data instead of stopping
        
        # Set camera properties for better performance
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        self.cap.set(cv2.CAP_PROP_FPS, 30)
        
        self.tracking_thread = threading.Thread(target=self._tracking_loop)
        self.tracking_thread.daemon = True
        self.tracking_thread.start()
    
    def stop_tracking(self):
        """Stop face tracking"""
        self.is_tracking = False
        if self.cap:
            self.cap.release()
        if self.tracking_thread:
            self.tracking_thread.join()
    
    def _tracking_loop(self):
        """Main tracking loop running in separate thread"""
        frame_count = 0
        consecutive_failures = 0
        max_failures = 10
        
        while self.is_tracking:
            if self.cap and self.cap.isOpened():
                ret, frame = self.cap.read()
                if not ret:
                    consecutive_failures += 1
                    print(f"Failed to read frame (attempt {consecutive_failures})")
                    
                    if consecutive_failures >= max_failures:
                        print("Too many consecutive failures, switching to mock mode")
                        socketio.emit('status', {'message': 'Camera connection lost. Switching to demo mode.'})
                        self.cap.release()
                        self.cap = None
                        continue
                    
                    time.sleep(0.1)  # Wait a bit before trying again
                    continue
                
                # Reset failure counter on successful frame read
                consecutive_failures = 0
                
                # Flip frame horizontally for mirror effect
                frame = cv2.flip(frame, 1)
                height, width = frame.shape[:2]
            else:
                # No camera available, create mock frame
                height, width = 480, 640
                frame = np.zeros((height, width, 3), dtype=np.uint8)
                
                # Add some visual elements to the mock frame
                cv2.rectangle(frame, (50, 50), (width-50, height-50), (50, 50, 50), 2)
                cv2.putText(frame, "DEMO MODE - No Camera", (width//2 - 150, height//2 - 50), 
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
                cv2.putText(frame, "Mock face tracking data", (width//2 - 120, height//2), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (200, 200, 200), 2)
            
            # Mock cursor position (center of frame with some movement)
            import random
            import math
            center_x = width // 2
            center_y = height // 2
            radius = 50
            angle = frame_count * 0.1
            x = int(center_x + radius * math.cos(angle))
            y = int(center_y + radius * math.sin(angle))
            
            # Apply smoothing
            smooth_x, smooth_y = self.smooth_position(x, y)
            
            # Mock emotion detection
            emotion, confidence = self.mock_emotion_detection()
            self.current_emotion = emotion
            self.emotion_confidence = confidence
            
            # Mock facial features
            features = self.mock_facial_features()
            self.eye_aspect_ratio = features['eye_aspect_ratio']
            self.mouth_aspect_ratio = features['mouth_aspect_ratio']
            self.blink_count = features['blink_count']
            self.head_pose = features['head_pose']
            
            # Create tracking data
            tracking_data = {
                'timestamp': datetime.now().isoformat(),
                'face_detected': True,
                'cursor_position': {'x': smooth_x, 'y': smooth_y},
                'emotion': emotion,
                'emotion_confidence': confidence,
                'eye_aspect_ratio': self.eye_aspect_ratio,
                'mouth_aspect_ratio': self.mouth_aspect_ratio,
                'blink_count': self.blink_count,
                'head_pose': self.head_pose
            }
            
            # Draw cursor on frame
            cv2.circle(frame, (smooth_x, smooth_y), 10, (0, 255, 0), -1)
            cv2.circle(frame, (smooth_x, smooth_y), 12, (0, 200, 0), 2)
            
            # Draw emotion text
            emotion_text = f"{emotion} ({confidence:.2f})"
            cv2.putText(frame, emotion_text, (smooth_x, smooth_y - 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            
            # Draw facial feature info
            info_text = f"EAR: {self.eye_aspect_ratio:.3f} | MAR: {self.mouth_aspect_ratio:.3f}"
            cv2.putText(frame, info_text, (10, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Encode frame as base64 for web display
            _, buffer = cv2.imencode('.jpg', frame)
            frame_base64 = base64.b64encode(buffer).decode('utf-8')
            tracking_data['frame'] = frame_base64
            
            # Send data to web client
            socketio.emit('tracking_data', tracking_data)
            
            frame_count += 1
            time.sleep(0.033)  # ~30 FPS

# Global tracker instance
tracker = WebFaceTracker()

@app.route('/')
def index():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/standalone')
def standalone():
    """Serve the standalone version without Flask templating"""
    with open('standalone.html', 'r', encoding='utf-8') as f:
        content = f.read()
    return content

@app.route('/api/start_tracking', methods=['POST'])
def start_tracking():
    """Start face tracking"""
    try:
        tracker.start_tracking()
        return jsonify({'status': 'success', 'message': 'Tracking started'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)})

@app.route('/api/stop_tracking', methods=['POST'])
def stop_tracking():
    """Stop face tracking"""
    try:
        tracker.stop_tracking()
        return jsonify({'status': 'success', 'message': 'Tracking stopped'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)})

@app.route('/api/tracking_status', methods=['GET'])
def tracking_status():
    """Get current tracking status"""
    return jsonify({
        'is_tracking': tracker.is_tracking,
        'emotion': tracker.current_emotion,
        'emotion_confidence': tracker.emotion_confidence,
        'blink_count': tracker.blink_count
    })

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')
    emit('status', {'message': 'Connected to face tracker (Demo Mode)'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

@socketio.on('start_tracking')
def handle_start_tracking():
    """Handle start tracking request"""
    tracker.start_tracking()
    emit('status', {'message': 'Tracking started (Demo Mode)'})

@socketio.on('stop_tracking')
def handle_stop_tracking():
    """Handle stop tracking request"""
    tracker.stop_tracking()
    emit('status', {'message': 'Tracking stopped'})

if __name__ == '__main__':
    print("Starting Enhanced Face Tracker Web Application (Demo Mode)...")
    print("Note: This version uses mock data instead of MediaPipe")
    print("Open your browser and go to: http://localhost:5000")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)

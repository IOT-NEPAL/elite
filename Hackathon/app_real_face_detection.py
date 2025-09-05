#!/usr/bin/env python3
"""
Flask Web Application with Real Face Detection
Uses OpenCV's built-in face detection instead of MediaPipe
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

class RealFaceTracker:
    def __init__(self):
        # Initialize OpenCV face detection
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        self.eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')
        self.smile_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_smile.xml')
        
        # Camera and tracking
        self.cap = None
        self.is_tracking = False
        self.smoothed_x = None
        self.smoothed_y = None
        self.alpha = 0.3  # Smoothing factor
        
        # Face detection parameters
        self.scale_factor = 1.1
        self.min_neighbors = 5
        self.min_size = (30, 30)
        
        # Tracking data
        self.current_emotion = 'Neutral'
        self.emotion_confidence = 0.0
        self.eye_aspect_ratio = 0.0
        self.mouth_aspect_ratio = 0.0
        self.blink_count = 0
        self.head_pose = {'pitch': 0, 'yaw': 0, 'roll': 0}
        self.face_detected = False
        
        # Emotion detection history for stability
        self.emotion_history = []
        self.max_history = 15
        self.required_consensus = 5  # require majority over last N frames
        
        # Tracking thread
        self.tracking_thread = None
    
    def detect_face_landmarks(self, face_roi):
        """Detect basic facial landmarks using OpenCV"""
        landmarks = {}
        
        # Detect eyes
        eyes = self.eye_cascade.detectMultiScale(face_roi, scaleFactor=1.1, minNeighbors=5)
        if len(eyes) >= 2:
            # Sort eyes by x-coordinate (left and right)
            eyes = sorted(eyes, key=lambda x: x[0])
            landmarks['left_eye'] = eyes[0]
            landmarks['right_eye'] = eyes[1]
        
        # Detect smile
        smiles = self.smile_cascade.detectMultiScale(face_roi, scaleFactor=1.8, minNeighbors=20)
        if len(smiles) > 0:
            landmarks['mouth'] = smiles[0]
        
        return landmarks
    
    def calculate_eye_aspect_ratio(self, eye_region):
        """Calculate Eye Aspect Ratio from eye region"""
        if eye_region is None or len(eye_region) == 0:
            return 0.0
        
        x, y, w, h = eye_region
        # Simple EAR calculation based on eye region dimensions
        ear = h / w if w > 0 else 0.0
        return ear
    
    def calculate_mouth_aspect_ratio(self, mouth_region):
        """Calculate Mouth Aspect Ratio from mouth region"""
        if mouth_region is None or len(mouth_region) == 0:
            return 0.0
        
        x, y, w, h = mouth_region
        # Simple MAR calculation based on mouth region dimensions
        mar = h / w if w > 0 else 0.0
        return mar
    
    def detect_emotion_from_landmarks(self, landmarks, face_roi):
        """Detect emotion based on facial landmarks and features"""
        emotion_scores = {
            'Happy': 0.0,
            'Sad': 0.0,
            'Angry': 0.0,
            'Surprised': 0.0,
            'Neutral': 0.5  # Default neutral score
        }
        
        # Analyze eyes
        if 'left_eye' in landmarks and 'right_eye' in landmarks:
            left_ear = self.calculate_eye_aspect_ratio(landmarks['left_eye'])
            right_ear = self.calculate_eye_aspect_ratio(landmarks['right_eye'])
            avg_ear = (left_ear + right_ear) / 2
            
            # Wide eyes = surprised
            if avg_ear > 0.6:
                emotion_scores['Surprised'] += 0.3
            # Squinted eyes = angry
            elif avg_ear < 0.3:
                emotion_scores['Angry'] += 0.3
        
        # Analyze mouth
        if 'mouth' in landmarks:
            mar = self.calculate_mouth_aspect_ratio(landmarks['mouth'])
            
            # Wide mouth = happy
            if mar > 0.4:
                emotion_scores['Happy'] += 0.4
            # Narrow mouth = sad
            elif mar < 0.2:
                emotion_scores['Sad'] += 0.3
        
        # Analyze face shape and features
        if face_roi is not None:
            h, w = face_roi.shape[:2]
            aspect_ratio = h / w if w > 0 else 1.0
            
            # Round face = happy
            if 0.8 <= aspect_ratio <= 1.2:
                emotion_scores['Happy'] += 0.2
            # Elongated face = sad
            elif aspect_ratio > 1.3:
                emotion_scores['Sad'] += 0.2
        
        # Find the emotion with highest score
        best_emotion = max(emotion_scores, key=emotion_scores.get)
        confidence = emotion_scores[best_emotion]
        
        # Add to history for stability
        self.emotion_history.append((best_emotion, confidence))
        if len(self.emotion_history) > self.max_history:
            self.emotion_history.pop(0)
        
        # Use most common emotion from recent history to avoid flicker
        if len(self.emotion_history) >= self.required_consensus:
            recent_emotions = [e[0] for e in self.emotion_history[-self.required_consensus:]]
            emotion_counts = {e: recent_emotions.count(e) for e in set(recent_emotions)}
            stable_emotion = max(emotion_counts, key=emotion_counts.get)
            stable_confidence = sum(e[1] for e in self.emotion_history if e[0] == stable_emotion) / emotion_counts[stable_emotion]
            return stable_emotion, stable_confidence
        
        return best_emotion, confidence
    
    def calculate_head_pose(self, face_rect, landmarks):
        """Calculate basic head pose from face rectangle and landmarks"""
        x, y, w, h = face_rect
        
        # Basic head pose estimation
        center_x = x + w // 2
        center_y = y + h // 2
        
        # Calculate angles based on face position and landmarks
        pitch = 0  # Up/down rotation
        yaw = 0    # Left/right rotation
        roll = 0   # Tilt
        
        if 'left_eye' in landmarks and 'right_eye' in landmarks:
            left_eye = landmarks['left_eye']
            right_eye = landmarks['right_eye']
            
            # Calculate roll from eye positions
            eye_center_x = (left_eye[0] + right_eye[0] + left_eye[2] + right_eye[2]) // 2
            eye_center_y = (left_eye[1] + right_eye[1] + left_eye[3] + right_eye[3]) // 2
            
            # Simple roll calculation
            if right_eye[1] != left_eye[1]:
                roll = np.arctan2(right_eye[1] - left_eye[1], right_eye[0] - left_eye[0]) * 180 / np.pi
        
        return {'pitch': pitch, 'yaw': yaw, 'roll': roll}
    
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
        camera_indices = [0, 1, 2, -1]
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
        else:
            # Set camera properties for better quality
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.cap.set(cv2.CAP_PROP_FPS, 30)
            self.cap.set(cv2.CAP_PROP_BRIGHTNESS, 0.5)
            self.cap.set(cv2.CAP_PROP_CONTRAST, 0.5)
            self.cap.set(cv2.CAP_PROP_SATURATION, 0.5)
        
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
                    
                    time.sleep(0.1)
                    continue
                
                consecutive_failures = 0
                
                # Flip frame horizontally for mirror effect
                frame = cv2.flip(frame, 1)
                height, width = frame.shape[:2]
                
                # Convert to grayscale for face detection (no extra filtering)
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                
                # Detect faces
                faces = self.face_cascade.detectMultiScale(
                    gray,
                    scaleFactor=1.1,
                    minNeighbors=7,
                    minSize=(80, 80)
                )
                
                tracking_data = {
                    'timestamp': datetime.now().isoformat(),
                    'face_detected': False,
                    'cursor_position': None,
                    'emotion': self.current_emotion,
                    'emotion_confidence': self.emotion_confidence,
                    'eye_aspect_ratio': self.eye_aspect_ratio,
                    'mouth_aspect_ratio': self.mouth_aspect_ratio,
                    'blink_count': self.blink_count,
                    'head_pose': self.head_pose
                }
                
                if len(faces) > 0:
                    # Use the largest face
                    face = max(faces, key=lambda x: x[2] * x[3])
                    x, y, w, h = face
                    
                    # Draw face rectangle
                    cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
                    
                    # Get face region
                    face_roi = gray[y:y+h, x:x+w]
                    face_roi_color = frame[y:y+h, x:x+w]
                    
                    # Detect facial landmarks (eyes, mouth)
                    landmarks = self.detect_face_landmarks(face_roi)
                    
                    # Calculate nose position (center of face)
                    nose_x = x + w // 2
                    nose_y = y + h // 2
                    
                    # Apply smoothing
                    smooth_x, smooth_y = self.smooth_position(nose_x, nose_y)
                    
                    # Detect emotion (rule-based, conservative thresholds)
                    emotion, confidence = self.detect_emotion_from_landmarks(landmarks, face_roi)
                    self.current_emotion = emotion
                    self.emotion_confidence = confidence
                    
                    # Calculate facial features
                    if 'left_eye' in landmarks and 'right_eye' in landmarks:
                        left_ear = self.calculate_eye_aspect_ratio(landmarks['left_eye'])
                        right_ear = self.calculate_eye_aspect_ratio(landmarks['right_eye'])
                        self.eye_aspect_ratio = (left_ear + right_ear) / 2
                        
                        # Detect blinks
                        if self.eye_aspect_ratio < 0.22:
                            self.blink_count += 1
                    
                    if 'mouth' in landmarks:
                        self.mouth_aspect_ratio = self.calculate_mouth_aspect_ratio(landmarks['mouth'])
                    
                    # Calculate head pose
                    self.head_pose = self.calculate_head_pose(face, landmarks)
                    
                    # Update tracking data
                    tracking_data['face_detected'] = True
                    tracking_data['cursor_position'] = {'x': smooth_x, 'y': smooth_y}
                    tracking_data['emotion'] = emotion
                    tracking_data['emotion_confidence'] = confidence
                    tracking_data['eye_aspect_ratio'] = self.eye_aspect_ratio
                    tracking_data['mouth_aspect_ratio'] = self.mouth_aspect_ratio
                    tracking_data['blink_count'] = self.blink_count
                    tracking_data['head_pose'] = self.head_pose
                    
                    # Draw cursor
                    cv2.circle(frame, (smooth_x, smooth_y), 10, (0, 255, 0), -1)
                    cv2.circle(frame, (smooth_x, smooth_y), 12, (0, 200, 0), 2)
                    
                    # Draw emotion text
                    emotion_text = f"{emotion} ({confidence:.2f})"
                    cv2.putText(frame, emotion_text, (smooth_x, smooth_y - 30), 
                               cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                    
                    # Draw landmarks (minimal for clarity)
                    if 'left_eye' in landmarks:
                        lx, ly, lw, lh = landmarks['left_eye']
                        cv2.rectangle(frame, (x+lx, y+ly), (x+lx+lw, y+ly+lh), (0, 255, 255), 1)
                    if 'right_eye' in landmarks:
                        rx, ry, rw, rh = landmarks['right_eye']
                        cv2.rectangle(frame, (x+rx, y+ry), (x+rx+rw, y+ry+rh), (0, 255, 255), 1)
                    if 'mouth' in landmarks:
                        mx, my, mw, mh = landmarks['mouth']
                        cv2.rectangle(frame, (x+mx, y+my), (x+mx+mw, y+my+mh), (255, 255, 0), 1)
                
                else:
                    # No face detected
                    tracking_data['face_detected'] = False
                    self.face_detected = False
                
                # Encode frame as base64 for web display
                _, buffer = cv2.imencode('.jpg', frame)
                frame_base64 = base64.b64encode(buffer).decode('utf-8')
                tracking_data['frame'] = frame_base64
                
                # Send data to web client
                socketio.emit('tracking_data', tracking_data)
                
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
                
                # Mock data
                tracking_data = {
                    'timestamp': datetime.now().isoformat(),
                    'face_detected': False,
                    'cursor_position': None,
                    'emotion': 'Neutral',
                    'emotion_confidence': 0.5,
                    'eye_aspect_ratio': 0.0,
                    'mouth_aspect_ratio': 0.0,
                    'blink_count': 0,
                    'head_pose': {'pitch': 0, 'yaw': 0, 'roll': 0}
                }
                
                _, buffer = cv2.imencode('.jpg', frame)
                frame_base64 = base64.b64encode(buffer).decode('utf-8')
                tracking_data['frame'] = frame_base64
                
                socketio.emit('tracking_data', tracking_data)
            
            frame_count += 1
            time.sleep(0.033)  # ~30 FPS

# Global tracker instance
tracker = RealFaceTracker()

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
    emit('status', {'message': 'Connected to real face tracker'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

@socketio.on('start_tracking')
def handle_start_tracking():
    """Handle start tracking request"""
    tracker.start_tracking()
    emit('status', {'message': 'Real face tracking started'})

@socketio.on('stop_tracking')
def handle_stop_tracking():
    """Handle stop tracking request"""
    tracker.stop_tracking()
    emit('status', {'message': 'Tracking stopped'})

if __name__ == '__main__':
    print("Starting Real Face Tracker Web Application...")
    print("Using OpenCV face detection for accurate tracking")
    print("Open your browser and go to: http://localhost:5000")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)

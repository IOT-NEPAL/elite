#!/usr/bin/env python3
"""
Flask Web Application for Enhanced Face Tracker
Provides web interface and API for face tracking with emotion detection
"""

from flask import Flask, render_template, jsonify, request
from flask_socketio import SocketIO, emit
import cv2
import mediapipe as mp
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
        # Initialize MediaPipe Face Mesh
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # Initialize drawing utilities
        self.mp_drawing = mp.solutions.drawing_utils
        
        # Tracking state
        self.is_tracking = False
        self.cap = None
        self.smoothed_x = None
        self.smoothed_y = None
        self.alpha = 0.3  # Smoothing factor
        
        # Facial landmark indices
        self.NOSE_TIP_INDEX = 1
        self.LEFT_EYE_INDICES = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        self.RIGHT_EYE_INDICES = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        self.MOUTH_INDICES = [61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318]
        
        # Emotion and feature tracking
        self.current_emotion = 'Neutral'
        self.emotion_confidence = 0.0
        self.eye_aspect_ratio = 0.0
        self.mouth_aspect_ratio = 0.0
        self.blink_count = 0
        self.blink_threshold = 0.3
        self.head_pose = {'pitch': 0, 'yaw': 0, 'roll': 0}
        
        # Tracking thread
        self.tracking_thread = None
    
    def calculate_eye_aspect_ratio(self, landmarks, eye_indices):
        """Calculate Eye Aspect Ratio (EAR) to detect blinks"""
        eye_points = np.array([(landmarks[i].x, landmarks[i].y) for i in eye_indices])
        
        A = np.linalg.norm(eye_points[1] - eye_points[5])
        B = np.linalg.norm(eye_points[2] - eye_points[4])
        C = np.linalg.norm(eye_points[0] - eye_points[3])
        
        ear = (A + B) / (2.0 * C)
        return ear
    
    def calculate_mouth_aspect_ratio(self, landmarks, mouth_indices):
        """Calculate Mouth Aspect Ratio (MAR) to detect mouth opening"""
        mouth_points = np.array([(landmarks[i].x, landmarks[i].y) for i in mouth_indices])
        
        A = np.linalg.norm(mouth_points[2] - mouth_points[10])
        B = np.linalg.norm(mouth_points[4] - mouth_points[8])
        C = np.linalg.norm(mouth_points[0] - mouth_points[6])
        
        mar = (A + B) / (2.0 * C)
        return mar
    
    def detect_emotion(self, landmarks):
        """Simple rule-based emotion detection using facial landmarks"""
        left_eye_ear = self.calculate_eye_aspect_ratio(landmarks, self.LEFT_EYE_INDICES)
        right_eye_ear = self.calculate_eye_aspect_ratio(landmarks, self.RIGHT_EYE_INDICES)
        mouth_mar = self.calculate_mouth_aspect_ratio(landmarks, self.MOUTH_INDICES)
        
        left_eyebrow = landmarks[70]
        right_eyebrow = landmarks[300]
        left_mouth_corner = landmarks[61]
        right_mouth_corner = landmarks[291]
        
        eyebrow_height = (left_eyebrow.y + right_eyebrow.y) / 2
        mouth_height = (left_mouth_corner.y + right_mouth_corner.y) / 2
        
        if mouth_mar > 0.05:
            if eyebrow_height < 0.3:
                return 'Surprised', 0.8
            else:
                return 'Happy', 0.7
        elif eyebrow_height < 0.25:
            return 'Surprised', 0.6
        elif mouth_height > 0.5:
            return 'Sad', 0.7
        elif left_eye_ear < 0.2 and right_eye_ear < 0.2:
            return 'Angry', 0.6
        else:
            return 'Neutral', 0.5
    
    def calculate_head_pose(self, landmarks):
        """Calculate head pose angles"""
        nose_tip = landmarks[1]
        left_eye = landmarks[33]
        right_eye = landmarks[362]
        
        eye_center_x = (left_eye.x + right_eye.x) / 2
        eye_center_y = (left_eye.y + right_eye.y) / 2
        
        yaw = (nose_tip.x - eye_center_x) * 100
        pitch = (nose_tip.y - eye_center_y) * 100
        roll = np.arctan2(right_eye.y - left_eye.y, right_eye.x - left_eye.x) * 180 / np.pi
        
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
        self.cap = cv2.VideoCapture(0)
        
        if not self.cap.isOpened():
            socketio.emit('error', {'message': 'Could not open webcam'})
            return
        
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
        while self.is_tracking and self.cap:
            ret, frame = self.cap.read()
            if not ret:
                break
            
            # Flip frame horizontally for mirror effect
            frame = cv2.flip(frame, 1)
            height, width = frame.shape[:2]
            
            # Convert BGR to RGB for MediaPipe
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Process frame with MediaPipe Face Mesh
            results = self.face_mesh.process(rgb_frame)
            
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
            
            if results.multi_face_landmarks:
                for face_landmarks in results.multi_face_landmarks:
                    tracking_data['face_detected'] = True
                    
                    # Get nose tip coordinates
                    nose_tip = face_landmarks.landmark[self.NOSE_TIP_INDEX]
                    x = int(nose_tip.x * width)
                    y = int(nose_tip.y * height)
                    
                    # Apply smoothing
                    smooth_x, smooth_y = self.smooth_position(x, y)
                    tracking_data['cursor_position'] = {'x': smooth_x, 'y': smooth_y}
                    
                    # Detect emotion
                    emotion, confidence = self.detect_emotion(face_landmarks.landmark)
                    tracking_data['emotion'] = emotion
                    tracking_data['emotion_confidence'] = confidence
                    self.current_emotion = emotion
                    self.emotion_confidence = confidence
                    
                    # Calculate facial features
                    left_ear = self.calculate_eye_aspect_ratio(face_landmarks.landmark, self.LEFT_EYE_INDICES)
                    right_ear = self.calculate_eye_aspect_ratio(face_landmarks.landmark, self.RIGHT_EYE_INDICES)
                    avg_ear = (left_ear + right_ear) / 2
                    
                    # Detect blinks
                    if avg_ear < self.blink_threshold:
                        self.blink_count += 1
                    
                    tracking_data['eye_aspect_ratio'] = avg_ear
                    tracking_data['mouth_aspect_ratio'] = self.calculate_mouth_aspect_ratio(face_landmarks.landmark, self.MOUTH_INDICES)
                    tracking_data['head_pose'] = self.calculate_head_pose(face_landmarks.landmark)
                    
                    # Draw cursor on frame
                    cv2.circle(frame, (smooth_x, smooth_y), 10, (0, 255, 0), -1)
                    cv2.circle(frame, (smooth_x, smooth_y), 12, (0, 200, 0), 2)
                    
                    # Draw emotion text
                    emotion_text = f"{emotion} ({confidence:.2f})"
                    cv2.putText(frame, emotion_text, (smooth_x, smooth_y - 30), 
                               cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            
            # Encode frame as base64 for web display
            _, buffer = cv2.imencode('.jpg', frame)
            frame_base64 = base64.b64encode(buffer).decode('utf-8')
            tracking_data['frame'] = frame_base64
            
            # Send data to web client
            socketio.emit('tracking_data', tracking_data)
            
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
    with open('index.html', 'r', encoding='utf-8') as f:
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
    emit('status', {'message': 'Connected to face tracker'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

@socketio.on('start_tracking')
def handle_start_tracking():
    """Handle start tracking request"""
    tracker.start_tracking()
    emit('status', {'message': 'Tracking started'})

@socketio.on('stop_tracking')
def handle_stop_tracking():
    """Handle stop tracking request"""
    tracker.stop_tracking()
    emit('status', {'message': 'Tracking stopped'})

if __name__ == '__main__':
    print("Starting Enhanced Face Tracker Web Application...")
    print("Open your browser and go to: http://localhost:5000")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)

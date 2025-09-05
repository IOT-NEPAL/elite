#!/usr/bin/env python3
"""
Simplified Face Tracker with Basic Emotion Detection
A lightweight version that works with just OpenCV and MediaPipe
"""

import cv2
import mediapipe as mp
import numpy as np

class SimpleFaceTracker:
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
        
        # Smoothing parameters for cursor movement
        self.alpha = 0.3  # Smoothing factor (0-1, lower = more smoothing)
        self.smoothed_x = None
        self.smoothed_y = None
        
        # Facial landmark indices
        self.NOSE_TIP_INDEX = 1
        self.LEFT_EYE_INDICES = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        self.RIGHT_EYE_INDICES = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        self.MOUTH_INDICES = [61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318]
        
        # Emotion detection
        self.current_emotion = 'Neutral'
        self.emotion_confidence = 0.0
        
        # Facial feature tracking
        self.eye_aspect_ratio = 0.0
        self.mouth_aspect_ratio = 0.0
        self.blink_count = 0
        self.blink_threshold = 0.3
    
    def calculate_eye_aspect_ratio(self, landmarks, eye_indices):
        """Calculate Eye Aspect Ratio (EAR) to detect blinks"""
        eye_points = np.array([(landmarks[i].x, landmarks[i].y) for i in eye_indices])
        
        # Calculate distances
        A = np.linalg.norm(eye_points[1] - eye_points[5])
        B = np.linalg.norm(eye_points[2] - eye_points[4])
        C = np.linalg.norm(eye_points[0] - eye_points[3])
        
        # Calculate EAR
        ear = (A + B) / (2.0 * C)
        return ear
    
    def calculate_mouth_aspect_ratio(self, landmarks, mouth_indices):
        """Calculate Mouth Aspect Ratio (MAR) to detect mouth opening"""
        mouth_points = np.array([(landmarks[i].x, landmarks[i].y) for i in mouth_indices])
        
        # Calculate distances for mouth opening
        A = np.linalg.norm(mouth_points[2] - mouth_points[10])
        B = np.linalg.norm(mouth_points[4] - mouth_points[8])
        C = np.linalg.norm(mouth_points[0] - mouth_points[6])
        
        mar = (A + B) / (2.0 * C)
        return mar
    
    def detect_emotion(self, landmarks):
        """Simple rule-based emotion detection using facial landmarks"""
        # Get key facial points
        left_eye_ear = self.calculate_eye_aspect_ratio(landmarks, self.LEFT_EYE_INDICES)
        right_eye_ear = self.calculate_eye_aspect_ratio(landmarks, self.RIGHT_EYE_INDICES)
        mouth_mar = self.calculate_mouth_aspect_ratio(landmarks, self.MOUTH_INDICES)
        
        # Get eyebrow and mouth corner positions
        left_eyebrow = landmarks[70]
        right_eyebrow = landmarks[300]
        left_mouth_corner = landmarks[61]
        right_mouth_corner = landmarks[291]
        
        # Simple emotion detection rules
        eyebrow_height = (left_eyebrow.y + right_eyebrow.y) / 2
        mouth_height = (left_mouth_corner.y + right_mouth_corner.y) / 2
        
        # Determine emotion based on facial features
        if mouth_mar > 0.05:  # Mouth open
            if eyebrow_height < 0.3:  # Eyebrows raised
                return 'Surprised', 0.8
            else:
                return 'Happy', 0.7
        elif eyebrow_height < 0.25:  # Eyebrows raised
            return 'Surprised', 0.6
        elif mouth_height > 0.5:  # Mouth corners down
            return 'Sad', 0.7
        elif left_eye_ear < 0.2 and right_eye_ear < 0.2:  # Eyes squinted
            return 'Angry', 0.6
        else:
            return 'Neutral', 0.5
    
    def smooth_position(self, x, y):
        """Apply exponential moving average smoothing to reduce jitter"""
        if self.smoothed_x is None or self.smoothed_y is None:
            self.smoothed_x = x
            self.smoothed_y = y
        else:
            self.smoothed_x = self.alpha * x + (1 - self.alpha) * self.smoothed_x
            self.smoothed_y = self.alpha * y + (1 - self.alpha) * self.smoothed_y
        
        return int(self.smoothed_x), int(self.smoothed_y)
    
    def draw_cursor(self, frame, x, y, radius=10):
        """Draw a green circle as the virtual cursor"""
        cv2.circle(frame, (x, y), radius, (0, 255, 0), -1)  # Green filled circle
        cv2.circle(frame, (x, y), radius + 2, (0, 200, 0), 2)  # Green border
    
    def draw_emotion_info(self, frame, emotion, confidence, x, y):
        """Draw emotion information on the frame"""
        text = f"Emotion: {emotion} ({confidence:.2f})"
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.7
        thickness = 2
        
        # Get text size for background rectangle
        (text_width, text_height), baseline = cv2.getTextSize(text, font, font_scale, thickness)
        
        # Draw background rectangle
        cv2.rectangle(frame, (x - 5, y - text_height - 10), 
                     (x + text_width + 5, y + 5), (0, 0, 0), -1)
        
        # Draw text
        cv2.putText(frame, text, (x, y), font, font_scale, (255, 255, 255), thickness)
    
    def draw_facial_features(self, frame, landmarks, width, height):
        """Draw facial features and information"""
        # Calculate ratios
        left_ear = self.calculate_eye_aspect_ratio(landmarks, self.LEFT_EYE_INDICES)
        right_ear = self.calculate_eye_aspect_ratio(landmarks, self.RIGHT_EYE_INDICES)
        avg_ear = (left_ear + right_ear) / 2
        mar = self.calculate_mouth_aspect_ratio(landmarks, self.MOUTH_INDICES)
        
        # Display information
        info_y = 30
        cv2.putText(frame, f"Eye Aspect Ratio: {avg_ear:.3f}", (10, info_y), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        info_y += 25
        cv2.putText(frame, f"Mouth Aspect Ratio: {mar:.3f}", (10, info_y), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        info_y += 25
        cv2.putText(frame, f"Blinks: {self.blink_count}", (10, info_y), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
        # Draw face mesh
        self.mp_drawing.draw_landmarks(
            frame, landmarks, self.mp_face_mesh.FACEMESH_CONTOURS,
            None, self.mp_drawing.DrawingSpec(color=(0, 255, 0), thickness=1, circle_radius=1)
        )
        
        # Highlight specific features
        # Eyes (red circles)
        for idx in self.LEFT_EYE_INDICES[:6]:
            point = landmarks.landmark[idx]
            x = int(point.x * width)
            y = int(point.y * height)
            cv2.circle(frame, (x, y), 2, (0, 0, 255), -1)
        
        for idx in self.RIGHT_EYE_INDICES[:6]:
            point = landmarks.landmark[idx]
            x = int(point.x * width)
            y = int(point.y * height)
            cv2.circle(frame, (x, y), 2, (0, 0, 255), -1)
        
        # Mouth (blue circles)
        for idx in self.MOUTH_INDICES[:6]:
            point = landmarks.landmark[idx]
            x = int(point.x * width)
            y = int(point.y * height)
            cv2.circle(frame, (x, y), 2, (255, 0, 0), -1)
    
    def run(self):
        """Main function to run the face tracker"""
        # Initialize webcam
        cap = cv2.VideoCapture(0)
        
        if not cap.isOpened():
            print("Error: Could not open webcam")
            return
        
        # Get frame dimensions
        ret, frame = cap.read()
        if not ret:
            print("Error: Could not read from webcam")
            cap.release()
            return
        
        height, width = frame.shape[:2]
        print(f"Webcam resolution: {width}x{height}")
        print("Press 'q' to quit, 'e' to toggle emotion display, 'f' to toggle facial features")
        
        # Display options
        show_emotion = True
        show_facial_features = True
        
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Error: Could not read frame")
                break
            
            # Flip frame horizontally for mirror effect
            frame = cv2.flip(frame, 1)
            
            # Convert BGR to RGB for MediaPipe
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Process frame with MediaPipe Face Mesh
            results = self.face_mesh.process(rgb_frame)
            
            # Check if face landmarks are detected
            if results.multi_face_landmarks:
                for face_landmarks in results.multi_face_landmarks:
                    # Get nose tip coordinates
                    nose_tip = face_landmarks.landmark[self.NOSE_TIP_INDEX]
                    
                    # Convert normalized coordinates to pixel coordinates
                    x = int(nose_tip.x * width)
                    y = int(nose_tip.y * height)
                    
                    # Apply smoothing to reduce jitter
                    smooth_x, smooth_y = self.smooth_position(x, y)
                    
                    # Draw the virtual cursor
                    self.draw_cursor(frame, smooth_x, smooth_y)
                    
                    # Detect emotion
                    if show_emotion:
                        emotion, confidence = self.detect_emotion(face_landmarks.landmark)
                        self.current_emotion = emotion
                        self.emotion_confidence = confidence
                        self.draw_emotion_info(frame, emotion, confidence, smooth_x, smooth_y - 30)
                    
                    # Calculate and track facial features
                    if show_facial_features:
                        # Calculate eye aspect ratio for blink detection
                        left_ear = self.calculate_eye_aspect_ratio(face_landmarks.landmark, self.LEFT_EYE_INDICES)
                        right_ear = self.calculate_eye_aspect_ratio(face_landmarks.landmark, self.RIGHT_EYE_INDICES)
                        avg_ear = (left_ear + right_ear) / 2
                        
                        # Detect blinks
                        if avg_ear < self.blink_threshold:
                            self.blink_count += 1
                        
                        # Update facial feature ratios
                        self.eye_aspect_ratio = avg_ear
                        self.mouth_aspect_ratio = self.calculate_mouth_aspect_ratio(face_landmarks.landmark, self.MOUTH_INDICES)
                        
                        # Draw facial features
                        self.draw_facial_features(frame, face_landmarks, width, height)
            
            # Display the frame
            cv2.imshow('Simple Face Tracker with Emotions', frame)
            
            # Check for key presses
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                break
            elif key == ord('e'):
                show_emotion = not show_emotion
                print(f"Emotion display: {'ON' if show_emotion else 'OFF'}")
            elif key == ord('f'):
                show_facial_features = not show_facial_features
                print(f"Facial features display: {'ON' if show_facial_features else 'OFF'}")
        
        # Clean up
        cap.release()
        cv2.destroyAllWindows()
        print("Face tracker stopped")

def main():
    """Main entry point"""
    print("Starting Simple Face Tracker with Emotion Detection...")
    print("Make sure your face is visible in the webcam")
    print("\nFeatures:")
    print("- Nose cursor tracking")
    print("- Real-time emotion detection")
    print("- Facial feature analysis (eyes, mouth)")
    print("- Blink detection and counting")
    print("\nControls:")
    print("- Press 'q' to quit")
    print("- Press 'e' to toggle emotion display")
    print("- Press 'f' to toggle facial features display")
    
    # Create and run the tracker
    tracker = SimpleFaceTracker()
    tracker.run()

if __name__ == "__main__":
    main()

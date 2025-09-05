#!/usr/bin/env python3
"""
Demo script for the Enhanced Face Tracker
Shows how to use the emotion detection and facial tracking features
"""

from nose_cursor_tracker import EnhancedFaceTracker
import cv2

def demo_emotion_tracking():
    """
    Demo function showing emotion tracking capabilities
    """
    print("=== Enhanced Face Tracker Demo ===")
    print("This demo will show:")
    print("1. Nose cursor tracking (green circle)")
    print("2. Real-time emotion detection")
    print("3. Facial feature analysis")
    print("4. Blink detection and counting")
    print("5. Head pose estimation")
    print("\nPress 'q' to quit, 'e' to toggle emotions, 'f' to toggle features")
    
    # Create the enhanced tracker
    tracker = EnhancedFaceTracker()
    
    # Run the tracker
    tracker.run()

if __name__ == "__main__":
    demo_emotion_tracking()

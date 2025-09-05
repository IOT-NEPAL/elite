#!/usr/bin/env python3
"""
Camera Quality Improvement Script
Tests different camera settings to improve image quality
"""

import cv2
import numpy as np
import time

def test_camera_settings():
    """Test different camera settings to find the best quality"""
    print("🔧 Testing camera settings for better quality...")
    print("=" * 50)
    
    # Camera settings to test
    settings = [
        {'name': 'Default', 'brightness': -1, 'contrast': -1, 'saturation': -1},
        {'name': 'Bright', 'brightness': 0.7, 'contrast': 0.5, 'saturation': 0.5},
        {'name': 'High Contrast', 'brightness': 0.3, 'contrast': 0.8, 'saturation': 0.5},
        {'name': 'Balanced', 'brightness': 0.5, 'contrast': 0.5, 'saturation': 0.5},
        {'name': 'Vivid', 'brightness': 0.4, 'contrast': 0.6, 'saturation': 0.8},
    ]
    
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Could not open camera")
        return None
    
    # Set basic properties
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    cap.set(cv2.CAP_PROP_FPS, 30)
    
    best_setting = None
    best_score = 0
    
    for setting in settings:
        print(f"\n📹 Testing: {setting['name']}")
        
        # Apply settings
        if setting['brightness'] != -1:
            cap.set(cv2.CAP_PROP_BRIGHTNESS, setting['brightness'])
        if setting['contrast'] != -1:
            cap.set(cv2.CAP_PROP_CONTRAST, setting['contrast'])
        if setting['saturation'] != -1:
            cap.set(cv2.CAP_PROP_SATURATION, setting['saturation'])
        
        # Capture and analyze frame
        ret, frame = cap.read()
        if ret:
            # Calculate quality metrics
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # Laplacian variance (sharpness)
            laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
            
            # Contrast (standard deviation)
            contrast = gray.std()
            
            # Brightness (mean)
            brightness = gray.mean()
            
            # Combined quality score
            quality_score = laplacian_var * 0.4 + contrast * 0.4 + (255 - abs(brightness - 127)) * 0.2
            
            print(f"  Sharpness: {laplacian_var:.2f}")
            print(f"  Contrast: {contrast:.2f}")
            print(f"  Brightness: {brightness:.2f}")
            print(f"  Quality Score: {quality_score:.2f}")
            
            if quality_score > best_score:
                best_score = quality_score
                best_setting = setting
            
            # Show frame for 2 seconds
            cv2.putText(frame, f"{setting['name']} - Score: {quality_score:.1f}", 
                       (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            cv2.imshow('Camera Quality Test', frame)
            cv2.waitKey(2000)
    
    cv2.destroyAllWindows()
    cap.release()
    
    print(f"\n🏆 Best setting: {best_setting['name']} (Score: {best_score:.2f})")
    return best_setting

def apply_image_enhancement(frame):
    """Apply image enhancement techniques"""
    # Convert to different color spaces
    lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    
    # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l = clahe.apply(l)
    
    # Merge channels back
    lab = cv2.merge([l, a, b])
    enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    
    # Apply bilateral filter for noise reduction
    enhanced = cv2.bilateralFilter(enhanced, 9, 75, 75)
    
    # Apply unsharp masking for sharpening
    gaussian = cv2.GaussianBlur(enhanced, (0, 0), 2.0)
    enhanced = cv2.addWeighted(enhanced, 1.5, gaussian, -0.5, 0)
    
    return enhanced

def test_face_detection_quality():
    """Test face detection with different image enhancements"""
    print("\n🔍 Testing face detection quality...")
    
    # Load face cascade
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Could not open camera")
        return
    
    # Apply best settings
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    cap.set(cv2.CAP_PROP_FPS, 30)
    cap.set(cv2.CAP_PROP_BRIGHTNESS, 0.5)
    cap.set(cv2.CAP_PROP_CONTRAST, 0.5)
    cap.set(cv2.CAP_PROP_SATURATION, 0.5)
    
    print("Press 'q' to quit, 's' to save current frame")
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        
        # Flip frame
        frame = cv2.flip(frame, 1)
        
        # Test original frame
        gray_orig = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces_orig = face_cascade.detectMultiScale(gray_orig, 1.1, 5)
        
        # Test enhanced frame
        enhanced = apply_image_enhancement(frame)
        gray_enh = cv2.cvtColor(enhanced, cv2.COLOR_BGR2GRAY)
        faces_enh = face_cascade.detectMultiScale(gray_enh, 1.1, 5)
        
        # Draw results
        for (x, y, w, h) in faces_orig:
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
        
        for (x, y, w, h) in faces_enh:
            cv2.rectangle(enhanced, (x, y), (x+w, y+h), (255, 0, 0), 2)
        
        # Show both frames
        combined = np.hstack((frame, enhanced))
        cv2.putText(combined, f"Original: {len(faces_orig)} faces", (10, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        cv2.putText(combined, f"Enhanced: {len(faces_enh)} faces", (650, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 0, 0), 2)
        
        cv2.imshow('Face Detection Quality Test', combined)
        
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('s'):
            cv2.imwrite('enhanced_frame.jpg', enhanced)
            print("Enhanced frame saved as 'enhanced_frame.jpg'")
    
    cap.release()
    cv2.destroyAllWindows()

def main():
    """Main function"""
    print("🚀 Camera Quality Improvement Tool")
    print("=" * 50)
    
    # Test camera settings
    best_setting = test_camera_settings()
    
    if best_setting:
        print(f"\n✅ Recommended settings:")
        print(f"   Brightness: {best_setting['brightness']}")
        print(f"   Contrast: {best_setting['contrast']}")
        print(f"   Saturation: {best_setting['saturation']}")
    
    # Test face detection quality
    test_face_detection_quality()
    
    print("\n🎉 Camera quality test completed!")
    print("Use these settings in your face tracking application for better results.")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Camera Test Script
Tests camera availability and functionality
"""

import cv2
import sys

def test_camera():
    """Test camera functionality"""
    print("🔍 Testing camera availability...")
    print("=" * 50)
    
    # Test different camera indices
    camera_indices = [0, 1, 2, -1]
    working_cameras = []
    
    for camera_index in camera_indices:
        print(f"\n📹 Testing camera index {camera_index}...")
        
        try:
            cap = cv2.VideoCapture(camera_index)
            
            if cap.isOpened():
                print(f"  ✅ Camera {camera_index} opened successfully")
                
                # Try to read a frame
                ret, frame = cap.read()
                if ret and frame is not None:
                    height, width = frame.shape[:2]
                    print(f"  ✅ Frame read successful: {width}x{height}")
                    working_cameras.append(camera_index)
                    
                    # Test camera properties
                    fps = cap.get(cv2.CAP_PROP_FPS)
                    print(f"  📊 FPS: {fps}")
                    
                    # Show frame for 2 seconds
                    print(f"  👁️  Showing camera {camera_index} feed for 2 seconds...")
                    print("  Press any key to continue or 'q' to quit")
                    
                    cv2.imshow(f'Camera {camera_index}', frame)
                    key = cv2.waitKey(2000) & 0xFF
                    cv2.destroyAllWindows()
                    
                    if key == ord('q'):
                        break
                else:
                    print(f"  ❌ Failed to read frame from camera {camera_index}")
            else:
                print(f"  ❌ Could not open camera {camera_index}")
            
            cap.release()
            
        except Exception as e:
            print(f"  ❌ Error with camera {camera_index}: {e}")
    
    print("\n" + "=" * 50)
    print("📋 Camera Test Results:")
    
    if working_cameras:
        print(f"✅ Working cameras: {working_cameras}")
        print(f"🎯 Recommended camera index: {working_cameras[0]}")
    else:
        print("❌ No working cameras found!")
        print("\n🔧 Troubleshooting steps:")
        print("1. Check if camera is connected")
        print("2. Check camera permissions")
        print("3. Close other applications using the camera")
        print("4. Try running as administrator")
        print("5. Check camera drivers")
    
    return working_cameras

def test_opencv():
    """Test OpenCV installation"""
    print("🔍 Testing OpenCV installation...")
    print(f"OpenCV version: {cv2.__version__}")
    
    # Test basic OpenCV functionality
    try:
        # Create a simple test image
        import numpy as np
        test_image = np.zeros((100, 100, 3), dtype=np.uint8)
        cv2.circle(test_image, (50, 50), 30, (0, 255, 0), -1)
        
        # Test image operations
        gray = cv2.cvtColor(test_image, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(test_image, (15, 15), 0)
        
        print("✅ OpenCV basic functionality working")
        return True
        
    except Exception as e:
        print(f"❌ OpenCV test failed: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Camera and OpenCV Test")
    print("=" * 50)
    
    # Test OpenCV first
    if not test_opencv():
        print("❌ OpenCV test failed. Please reinstall opencv-python")
        sys.exit(1)
    
    # Test cameras
    working_cameras = test_camera()
    
    if working_cameras:
        print(f"\n🎉 Camera test completed! Use camera index {working_cameras[0]} in your application.")
    else:
        print("\n⚠️  No working cameras found. The face tracker will use mock data.")
    
    print("\nPress Enter to exit...")
    input()

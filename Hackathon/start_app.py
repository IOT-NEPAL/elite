#!/usr/bin/env python3
"""
Enhanced Face Tracker Startup Script
Handles virtual environment and dependencies
"""

import sys
import os
import subprocess
import webbrowser
import time

def check_dependencies():
    """Check if required dependencies are installed"""
    required_packages = [
        'opencv-python',
        'numpy',
        'flask',
        'flask-socketio'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
        except ImportError:
            missing_packages.append(package)
    
    return missing_packages

def install_dependencies(packages):
    """Install missing dependencies"""
    print(f"📦 Installing missing packages: {', '.join(packages)}")
    try:
        subprocess.check_call([sys.executable, '-m', 'pip', 'install'] + packages)
        print("✅ Dependencies installed successfully!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False

def test_camera():
    """Quick camera test"""
    try:
        import cv2
        cap = cv2.VideoCapture(0)
        if cap.isOpened():
            ret, frame = cap.read()
            cap.release()
            if ret:
                print("✅ Camera test passed")
                return True
        print("⚠️  Camera not available, will use demo mode")
        return False
    except Exception as e:
        print(f"⚠️  Camera test failed: {e}")
        return False

def main():
    """Main startup function"""
    print("🚀 Enhanced Face Tracker - Starting Application")
    print("=" * 60)
    
    # Check dependencies
    missing = check_dependencies()
    if missing:
        print(f"❌ Missing dependencies: {', '.join(missing)}")
        if not install_dependencies(missing):
            print("❌ Failed to install dependencies. Please install manually:")
            print(f"   pip install {' '.join(missing)}")
            return False
    else:
        print("✅ All dependencies available")
    
    # Test camera
    camera_available = test_camera()
    
    # Choose which app to run
    if camera_available:
        print("🎥 Camera detected - Starting full application")
        app_file = "app_without_mediapipe.py"
    else:
        print("📱 No camera - Starting demo application")
        app_file = "app_without_mediapipe.py"  # Same app, handles no camera gracefully
    
    print(f"🌐 Starting web server...")
    print(f"📱 Open your browser to: http://localhost:5000")
    print("🛑 Press Ctrl+C to stop the server")
    print("=" * 60)
    
    # Try to open browser automatically
    try:
        time.sleep(2)  # Wait for server to start
        webbrowser.open('http://localhost:5000')
        print("✅ Browser opened automatically")
    except:
        print("⚠️  Could not open browser automatically")
        print("   Please open http://localhost:5000 manually")
    
    # Start the application
    try:
        import subprocess
        subprocess.run([sys.executable, app_file])
    except KeyboardInterrupt:
        print("\n🛑 Application stopped by user")
    except Exception as e:
        print(f"❌ Error starting application: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        print("\n❌ Application failed to start")
        print("🔧 Troubleshooting:")
        print("1. Make sure you're in the correct directory")
        print("2. Check that all files are present")
        print("3. Try running: python test_camera.py")
        print("4. Check camera permissions")
        input("\nPress Enter to exit...")
    else:
        print("\n✅ Application completed successfully")

#!/usr/bin/env python3
"""
AccessiVerse - Quick Demo Script
Tests all major features to ensure everything works
"""

import os
import sys
import time
import requests
import subprocess
import webbrowser
from pathlib import Path

def check_file_exists(filename):
    """Check if required files exist"""
    file_path = Path(filename)
    if file_path.exists():
        print(f"✅ {filename} - Found")
        return True
    else:
        print(f"❌ {filename} - Missing")
        return False

def check_dependencies():
    """Check if required Python packages are installed"""
    required_packages = [
        'flask', 'flask_cors', 'flask_socketio', 
        'numpy', 'opencv-python', 'mediapipe'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"✅ {package} - Installed")
        except ImportError:
            print(f"❌ {package} - Missing")
            missing_packages.append(package)
    
    return missing_packages

def install_missing_packages(packages):
    """Install missing packages"""
    if packages:
        print(f"\n🔧 Installing missing packages: {', '.join(packages)}")
        try:
            subprocess.check_call([sys.executable, '-m', 'pip', 'install'] + packages)
            print("✅ All packages installed successfully!")
            return True
        except subprocess.CalledProcessError:
            print("❌ Failed to install packages")
            return False
    return True

def test_server_startup():
    """Test if the server starts properly"""
    print("\n🚀 Testing server startup...")
    
    # Start server in background
    try:
        process = subprocess.Popen([sys.executable, 'main_launcher.py'], 
                                 stdout=subprocess.PIPE, 
                                 stderr=subprocess.PIPE)
        
        # Wait a bit for server to start
        time.sleep(5)
        
        # Test if server is responding
        try:
            response = requests.get('http://localhost:8000/api/health', timeout=5)
            if response.status_code == 200:
                print("✅ Server started successfully!")
                print("✅ API endpoints responding!")
                
                # Test main pages
                pages_to_test = ['/', '/ai', '/face-tracking']
                for page in pages_to_test:
                    try:
                        resp = requests.get(f'http://localhost:8000{page}', timeout=3)
                        if resp.status_code == 200:
                            print(f"✅ Page {page} - Working")
                        else:
                            print(f"⚠️  Page {page} - Status {resp.status_code}")
                    except:
                        print(f"❌ Page {page} - Failed to load")
                
                process.terminate()
                return True
            else:
                print(f"❌ Server responded with status {response.status_code}")
                process.terminate()
                return False
                
        except requests.exceptions.RequestException:
            print("❌ Server not responding")
            process.terminate()
            return False
            
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
        return False

def main():
    """Main demo function"""
    print("🌟 AccessiVerse - Quick Demo & Health Check")
    print("="*50)
    
    # Check required files
    print("\n📁 Checking required files...")
    required_files = [
        'index.html',
        'ai-assistant.html', 
        'face-tracking.html',
        'main_launcher.py',
        'requirements.txt',
        'static/css/main.css',
        'static/js/main.js'
    ]
    
    missing_files = []
    for file in required_files:
        if not check_file_exists(file):
            missing_files.append(file)
    
    if missing_files:
        print(f"\n❌ Missing files: {missing_files}")
        print("Please ensure all files are in the correct location.")
        return False
    
    # Check dependencies
    print("\n📦 Checking Python dependencies...")
    missing_packages = check_dependencies()
    
    if missing_packages:
        install_choice = input(f"\n🤔 Install missing packages? (y/n): ").lower()
        if install_choice == 'y':
            if not install_missing_packages(missing_packages):
                return False
        else:
            print("❌ Cannot proceed without required packages")
            return False
    
    # Test server
    if test_server_startup():
        print("\n🎉 All tests passed! AccessiVerse is ready!")
        print("\n🚀 To start AccessiVerse:")
        print("   Option 1: Double-click 'run_accessiverse.bat'")
        print("   Option 2: Run 'python main_launcher.py'")
        print("\n📱 Features available:")
        print("   🎤 Voice Control - Say 'help' for commands")
        print("   🤖 AI Assistant - Click 'AI Assistant' button")
        print("   👁️  Face Tracking - Click 'Face Tracking' button")
        print("   ♿ Accessibility - Built-in screen reader support")
        
        # Ask if user wants to start now
        start_now = input(f"\n🤔 Start AccessiVerse now? (y/n): ").lower()
        if start_now == 'y':
            print("\n🚀 Starting AccessiVerse...")
            subprocess.run([sys.executable, 'main_launcher.py'])
        
        return True
    else:
        print("\n❌ Server test failed. Please check the error messages above.")
        return False

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n🛑 Demo interrupted by user")
    except Exception as e:
        print(f"\n❌ Demo failed with error: {e}")
    
    input("\nPress Enter to exit...")

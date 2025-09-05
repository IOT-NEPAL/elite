#!/usr/bin/env python3
"""
Sewa Sathi Chatbot Launcher
Simple launcher script for the Sewa Sathi AI assistant
"""

import subprocess
import sys
import os
from pathlib import Path

def check_dependencies():
    """Check if required dependencies are installed"""
    try:
        import flask
        import flask_cors
        import google.generativeai
        print("✅ All dependencies are installed")
        return True
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        print("Installing dependencies...")
        return install_dependencies()

def install_dependencies():
    """Install required dependencies"""
    try:
        subprocess.check_call([
            sys.executable, "-m", "pip", "install", "-r", "requirements_sewa_sathi.txt"
        ])
        print("✅ Dependencies installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False

def main():
    """Main launcher function"""
    print("🤖 Sewa Sathi Chatbot Launcher")
    print("=" * 40)
    
    # Check if we're in the right directory
    if not os.path.exists("sewa_sathi_server.py"):
        print("❌ sewa_sathi_server.py not found in current directory")
        print("Please run this script from the project directory")
        sys.exit(1)
    
    # Check dependencies
    if not check_dependencies():
        print("❌ Failed to install dependencies. Please install manually:")
        print("pip install -r requirements_sewa_sathi.txt")
        sys.exit(1)
    
    print("🚀 Starting Sewa Sathi Chatbot Server...")
    print("🌐 The chatbot will be available at: http://localhost:5000")
    print("📱 Click the chatbot icon to start chatting!")
    print("🛑 Press Ctrl+C to stop the server")
    print("=" * 40)
    
    try:
        # Run the Flask server
        subprocess.run([sys.executable, "sewa_sathi_server.py"])
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Error running server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

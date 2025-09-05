#!/usr/bin/env python3
"""
Voice-Enabled Accessibility Platform Launcher
Quick launcher for the voice recognition and text-to-speech demo
"""

import webbrowser
import time
import os
import sys
from pathlib import Path

def main():
    """Launch the voice-enabled accessibility platform"""
    print("🎤 Voice-Enabled Accessibility Platform")
    print("=" * 50)
    print("🚀 Starting voice recognition and text-to-speech demo...")
    
    # Change to script directory
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    # Check if we're in the right directory
    if not os.path.exists("standalone.html"):
        print("❌ Error: standalone.html not found!")
        print("Please run this script from the hackathon project directory.")
        sys.exit(1)
    
    print("✅ Found voice-enabled files")
    
    # Import and run the server
    try:
        from serve_standalone import main as run_server
        print("🌐 Starting HTTP server...")
        
        # Run server in a separate thread
        import threading
        server_thread = threading.Thread(target=run_server, daemon=True)
        server_thread.start()
        
        # Wait for server to start
        time.sleep(2)
        
        print("✅ Server started successfully!")
        print("📱 Opening voice demo in browser...")
        
        # Open the demo page
        webbrowser.open("http://localhost:8000/standalone.html")
        
        print("\n🎯 Voice Demo Instructions:")
        print("-" * 30)
        print("1. Allow microphone access when prompted")
        print("2. Click 'Try Voice Control' to enable voice features")
        print("3. Click 'Start Listening' in the voice panel")
        print("4. Try saying: 'go home', 'enable high contrast', 'help'")
        print("5. Test text-to-speech by selecting text")
        print("6. Explore the voice control panel settings")
        
        print("\n✨ What you can do:")
        print("• Navigate the website with voice commands")
        print("• Control accessibility features with your voice")
        print("• Hear any text read aloud")
        print("• Experience beautiful voice feedback animations")
        print("• Test on mobile devices")
        
        print("\n🎉 Voice demo is now running!")
        print("Press Ctrl+C to stop the server when done.")
        
        # Keep running
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n🛑 Voice demo stopped by user")
            print("Thank you for trying the voice-enabled accessibility platform!")
            
    except ImportError:
        print("❌ Error: Could not import serve_standalone.py")
        print("Please make sure all files are in the same directory.")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Error starting voice demo: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

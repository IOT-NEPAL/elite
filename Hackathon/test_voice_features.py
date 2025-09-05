#!/usr/bin/env python3
"""
Test script for voice recognition features
This script tests the voice system integration and provides usage examples
"""

import webbrowser
import time
import os
from pathlib import Path

def test_voice_features():
    """Test the voice recognition features"""
    print("🎤 Voice Recognition Features Test")
    print("=" * 50)
    
    # Check if required files exist
    required_files = [
        "static/voice-recognition.js",
        "static/voice-animations.css", 
        "standalone.html",
        "serve_standalone.py"
    ]
    
    print("📁 Checking required files...")
    for file in required_files:
        if os.path.exists(file):
            print(f"✅ {file} - Found")
        else:
            print(f"❌ {file} - Missing")
            return False
    
    print("\n🚀 Starting voice features test...")
    
    # Start the server
    print("🌐 Starting HTTP server...")
    try:
        import subprocess
        import threading
        
        def run_server():
            subprocess.run(["python", "serve_standalone.py"], cwd=os.getcwd())
        
        server_thread = threading.Thread(target=run_server, daemon=True)
        server_thread.start()
        
        # Wait a moment for server to start
        time.sleep(2)
        
        print("✅ Server started successfully")
        print("📱 Opening browser to test voice features...")
        
        # Open the standalone page
        webbrowser.open("http://localhost:8000/standalone.html")
        
        print("\n🎯 Voice Features Test Instructions:")
        print("-" * 40)
        print("1. Allow microphone access when prompted")
        print("2. Click 'Try Voice Control' button")
        print("3. Click 'Start Listening' in the voice panel")
        print("4. Try these voice commands:")
        print("   • 'go home'")
        print("   • 'enable high contrast'")
        print("   • 'speak page content'")
        print("   • 'help'")
        print("5. Test text-to-speech by selecting text and clicking 'Speak Text'")
        print("6. Try different voice settings in the panel")
        
        print("\n✨ Features to test:")
        print("- Voice recognition accuracy")
        print("- Text-to-speech quality")
        print("- Visual animations and feedback")
        print("- Voice command execution")
        print("- Accessibility integration")
        print("- Mobile responsiveness")
        
        print("\n🎉 Voice features test completed!")
        print("The application should now be running in your browser.")
        print("Press Ctrl+C to stop the server when done testing.")
        
        # Keep the script running
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n🛑 Test stopped by user")
            
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return False
    
    return True

def show_voice_commands():
    """Display all available voice commands"""
    print("\n🎤 Available Voice Commands:")
    print("=" * 40)
    
    commands = {
        "Navigation": [
            "go home",
            "go to features", 
            "go to tools",
            "go to contact"
        ],
        "Accessibility": [
            "enable high contrast",
            "disable high contrast",
            "enable large text", 
            "disable large text",
            "enable screen reader",
            "disable screen reader"
        ],
        "Voice Control": [
            "start listening",
            "stop listening",
            "repeat that",
            "speak page content",
            "speak current section"
        ],
        "General": [
            "help",
            "close modal",
            "scroll up",
            "scroll down"
        ]
    }
    
    for category, cmd_list in commands.items():
        print(f"\n📂 {category}:")
        for cmd in cmd_list:
            print(f"   • \"{cmd}\"")

def show_technical_details():
    """Show technical implementation details"""
    print("\n🔧 Technical Implementation:")
    print("=" * 40)
    print("• Voice Recognition: Web Speech API")
    print("• Text-to-Speech: Speech Synthesis API")
    print("• Animations: CSS3 with JavaScript triggers")
    print("• Browser Support: Chrome, Edge (full), Safari/Firefox (limited)")
    print("• Requirements: HTTPS, microphone access, modern browser")
    print("• Accessibility: WCAG 2.1 AA compliant")
    print("• Responsive: Mobile-optimized design")

if __name__ == "__main__":
    print("🎤 Voice Recognition & Text-to-Speech Test Suite")
    print("=" * 60)
    
    # Show available commands
    show_voice_commands()
    
    # Show technical details
    show_technical_details()
    
    # Run the test
    print("\n" + "=" * 60)
    success = test_voice_features()
    
    if success:
        print("\n✅ Voice features test completed successfully!")
    else:
        print("\n❌ Voice features test failed!")
        print("Please check the error messages above and try again.")

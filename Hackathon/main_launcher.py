#!/usr/bin/env python3
"""
AccessiVerse - Unified Main Launcher
Handles all components: Web Server, Face Tracking, AI Assistant
"""

import os
import sys
import time
import threading
import webbrowser
import subprocess
from pathlib import Path
from flask import Flask, render_template, send_from_directory, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO
import http.server
import socketserver

class AccessiVerseLauncher:
    def __init__(self):
        self.script_dir = Path(__file__).parent
        os.chdir(self.script_dir)
        
        # Initialize Flask app
        self.app = Flask(__name__, 
                        static_folder='static',
                        template_folder='templates')
        self.app.config['SECRET_KEY'] = 'accessiverse-hackathon-2024'
        
        # Enable CORS for all routes
        CORS(self.app, origins="*")
        
        # Initialize SocketIO
        self.socketio = SocketIO(self.app, cors_allowed_origins="*")
        
        self.setup_routes()
        
    def setup_routes(self):
        """Setup all routes for the application"""
        
        @self.app.route('/')
        def home():
            """Main homepage"""
            return self.serve_file('index.html')
        
        @self.app.route('/ai')
        @self.app.route('/ai-assistant')
        def ai_assistant():
            """AI Assistant page"""
            return self.serve_file('ai-assistant.html')
        
        @self.app.route('/face-tracking')
        @self.app.route('/tracking')
        def face_tracking():
            """Face tracking page"""
            return self.serve_file('face-tracking.html')
        
        @self.app.route('/sewa-sathi')
        def sewa_sathi():
            """Sewa Sathi chatbot"""
            return self.serve_file('sewa_sathi_chatbot.html')
        
        @self.app.route('/standalone')
        def standalone():
            """Standalone version"""
            return self.serve_file('standalone.html')
        
        # Static file serving
        @self.app.route('/static/<path:filename>')
        def static_files(filename):
            """Serve static files"""
            return send_from_directory('static', filename)
        
        # API Routes
        @self.app.route('/api/health')
        def health_check():
            """Health check endpoint"""
            return jsonify({
                'status': 'healthy',
                'platform': 'AccessiVerse',
                'version': '1.0.0',
                'features': ['voice_control', 'face_tracking', 'ai_assistant']
            })
        
        @self.app.route('/api/features')
        def get_features():
            """Get available features"""
            return jsonify({
                'voice_control': True,
                'face_tracking': True,
                'ai_assistant': True,
                'sewa_sathi': True,
                'accessibility': True
            })
    
    def serve_file(self, filename):
        """Serve HTML files with proper error handling"""
        try:
            file_path = self.script_dir / filename
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    return f.read()
            else:
                return f"<h1>File not found: {filename}</h1><p>Available files: index.html, ai-assistant.html, face-tracking.html</p>", 404
        except Exception as e:
            return f"<h1>Error loading {filename}</h1><p>{str(e)}</p>", 500
    
    def print_banner(self):
        """Print startup banner"""
        print("\n" + "="*60)
        print("🌟 AccessiVerse - Revolutionary Accessibility Platform")
        print("="*60)
        print("🏆 Developed by UNI-Elite Team")
        print("🎯 National Hackathon - ARC Club")
        print("🏫 Budanilkantha School")
        print("="*60)
        print("\n🚀 Starting AccessiVerse Platform...")
        
    def print_urls(self, port):
        """Print available URLs"""
        base_url = f"http://localhost:{port}"
        print(f"\n📱 AccessiVerse is running at:")
        print(f"🏠 Main Platform:    {base_url}/")
        print(f"🤖 AI Assistant:     {base_url}/ai")
        print(f"👁️  Face Tracking:    {base_url}/face-tracking")
        print(f"💬 Sewa Sathi:       {base_url}/sewa-sathi")
        print(f"📊 API Health:       {base_url}/api/health")
        print("\n✨ Features Available:")
        print("🎤 Voice Recognition & Control")
        print("🤖 AI-Powered Assistant")
        print("👁️  Face & Eye Tracking")
        print("🔊 Text-to-Speech Engine")
        print("♿ Universal Accessibility")
        print("📱 Cross-Platform Support")
        print("\n🛑 Press Ctrl+C to stop the server")
        print("="*60)
    
    def open_browser(self, port):
        """Open browser automatically"""
        def delayed_open():
            time.sleep(2)
            try:
                webbrowser.open(f'http://localhost:{port}/')
                print("✅ Browser opened automatically")
            except:
                print("⚠️  Could not open browser automatically")
                print(f"   Please open http://localhost:{port}/ manually")
        
        threading.Thread(target=delayed_open, daemon=True).start()
    
    def run(self, port=8000, debug=False):
        """Run the AccessiVerse platform"""
        self.print_banner()
        
        try:
            self.print_urls(port)
            self.open_browser(port)
            
            print(f"\n🌐 Starting server on port {port}...")
            self.socketio.run(self.app, 
                            debug=debug, 
                            host='0.0.0.0', 
                            port=port,
                            allow_unsafe_werkzeug=True)
                            
        except OSError as e:
            if "Address already in use" in str(e):
                print(f"❌ Port {port} is already in use. Trying port {port + 1}...")
                self.run(port + 1, debug)
            else:
                print(f"❌ Error starting server: {e}")
                sys.exit(1)
        except KeyboardInterrupt:
            print("\n🛑 AccessiVerse server stopped by user")
            print("Thank you for using AccessiVerse! 🎉")

def main():
    """Main entry point"""
    launcher = AccessiVerseLauncher()
    launcher.run(port=8000, debug=False)

if __name__ == "__main__":
    main()

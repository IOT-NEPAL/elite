#!/usr/bin/env python3
"""
AccessiVerse - Revolutionary Accessibility Platform Server
Serves the main application with all features integrated
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import threading
import time
from pathlib import Path

def main():
    # Change to the directory containing this script
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    # Set up the server
    PORT = 8000
    
    class AccessiVerseHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
        def end_headers(self):
            # Add CORS headers for development
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Expires', '0')
            super().end_headers()
        
        def do_GET(self):
            # Route requests to appropriate files
            if self.path == '/' or self.path == '/index.html':
                self.path = '/index.html'
            elif self.path == '/ai':
                self.path = '/ai-assistant.html'
            elif self.path == '/face-tracking':
                self.path = '/face-tracking.html'
            elif self.path == '/voice':
                self.path = '/index.html#voice-control'
            
            super().do_GET()
    
    def start_server():
        try:
            with socketserver.TCPServer(("", PORT), AccessiVerseHTTPRequestHandler) as httpd:
                print("🌐 Starting AccessiVerse Server...")
                print(f"📱 Server running at: http://localhost:{PORT}")
                print(f"🏠 Main Platform: http://localhost:{PORT}/")
                print(f"🤖 AI Assistant: http://localhost:{PORT}/ai")
                print(f"👁️  Face Tracking: http://localhost:{PORT}/face-tracking")
                print("🛑 Press Ctrl+C to stop the server")
                print("=" * 60)
                
                # Try to open the browser automatically
                try:
                    webbrowser.open(f'http://localhost:{PORT}/')
                    print("✅ Browser opened automatically")
                except:
                    print("⚠️  Could not open browser automatically")
                    print("   Please open http://localhost:8000/ manually")
                
                httpd.serve_forever()
                
        except OSError as e:
            if e.errno == 48:  # Address already in use
                print(f"❌ Port {PORT} is already in use. Trying port {PORT + 1}...")
                try:
                    with socketserver.TCPServer(("", PORT + 1), AccessiVerseHTTPRequestHandler) as httpd:
                        print(f"📱 Server running at: http://localhost:{PORT + 1}")
                        print(f"🏠 Main Platform: http://localhost:{PORT + 1}/")
                        print(f"🤖 AI Assistant: http://localhost:{PORT + 1}/ai")
                        print(f"👁️  Face Tracking: http://localhost:{PORT + 1}/face-tracking")
                        webbrowser.open(f'http://localhost:{PORT + 1}/')
                        httpd.serve_forever()
                except KeyboardInterrupt:
                    print("\n🛑 Server stopped by user")
            else:
                print(f"❌ Error starting server: {e}")
                sys.exit(1)
    
    try:
        start_server()
    except KeyboardInterrupt:
        print("\n🛑 AccessiVerse server stopped by user")
        print("Thank you for using AccessiVerse!")

if __name__ == "__main__":
    main()
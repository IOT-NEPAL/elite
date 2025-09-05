#!/usr/bin/env python3
"""
Integration script to add Sewa Sathi chatbot to the existing project
"""

import os
import shutil
from pathlib import Path

def integrate_chatbot():
    """Integrate Sewa Sathi chatbot into the existing project"""
    
    print("🤖 Integrating Sewa Sathi Chatbot into existing project...")
    print("=" * 50)
    
    # Check if we're in the right directory
    if not os.path.exists("app.py"):
        print("❌ app.py not found. Please run this script from the project root directory.")
        return False
    
    # Create necessary directories
    os.makedirs("templates", exist_ok=True)
    os.makedirs("static", exist_ok=True)
    
    # Copy chatbot files to appropriate locations
    files_to_copy = [
        ("sewa_sathi_server.py", "sewa_sathi_server.py"),
        ("templates/sewa_sathi_chatbot.html", "templates/sewa_sathi_chatbot.html"),
        ("requirements_sewa_sathi.txt", "requirements_sewa_sathi.txt"),
        ("run_sewa_sathi.py", "run_sewa_sathi.py"),
        ("SEWA_SATHI_README.md", "SEWA_SATHI_README.md")
    ]
    
    for src, dst in files_to_copy:
        if os.path.exists(src):
            try:
                shutil.copy2(src, dst)
                print(f"✅ Copied {src} to {dst}")
            except Exception as e:
                print(f"❌ Failed to copy {src}: {e}")
        else:
            print(f"⚠️  Source file {src} not found, skipping...")
    
    # Update requirements.txt to include chatbot dependencies
    update_requirements()
    
    # Create a simple launcher script
    create_launcher()
    
    print("\n🎉 Integration complete!")
    print("\nTo run Sewa Sathi chatbot:")
    print("1. Install dependencies: pip install -r requirements_sewa_sathi.txt")
    print("2. Run: python run_sewa_sathi.py")
    print("3. Open: http://localhost:5000")
    print("\nTo run the original project:")
    print("1. Run: python app.py")
    print("2. Open: http://localhost:5000")
    
    return True

def update_requirements():
    """Update requirements.txt to include chatbot dependencies"""
    chatbot_deps = [
        "Flask==2.3.3",
        "Flask-CORS==4.0.0", 
        "google-generativeai==0.3.2",
        "python-dotenv==1.0.0"
    ]
    
    # Read existing requirements
    existing_deps = set()
    if os.path.exists("requirements.txt"):
        with open("requirements.txt", "r") as f:
            existing_deps = set(line.strip() for line in f if line.strip())
    
    # Add chatbot dependencies
    all_deps = existing_deps.union(chatbot_deps)
    
    # Write updated requirements
    with open("requirements.txt", "w") as f:
        for dep in sorted(all_deps):
            f.write(f"{dep}\n")
    
    print("✅ Updated requirements.txt with chatbot dependencies")

def create_launcher():
    """Create a launcher script for both projects"""
    launcher_content = '''#!/usr/bin/env python3
"""
Project Launcher - Choose between original app or Sewa Sathi chatbot
"""

import subprocess
import sys
import os

def show_menu():
    """Show the main menu"""
    print("Project Launcher")
    print("=" * 30)
    print("1. Run Original Accessibility App")
    print("2. Run Sewa Sathi Chatbot")
    print("3. Install/Update Dependencies")
    print("4. Exit")
    print("=" * 30)

def run_original_app():
    """Run the original accessibility app"""
    print("Starting Original Accessibility App...")
    try:
        subprocess.run([sys.executable, "app.py"])
    except KeyboardInterrupt:
        print("\\nApp stopped by user")
    except Exception as e:
        print(f"Error running app: {e}")

def run_chatbot():
    """Run the Sewa Sathi chatbot"""
    print("Starting Sewa Sathi Chatbot...")
    try:
        subprocess.run([sys.executable, "run_sewa_sathi.py"])
    except KeyboardInterrupt:
        print("\\nChatbot stopped by user")
    except Exception as e:
        print(f"Error running chatbot: {e}")

def install_dependencies():
    """Install all dependencies"""
    print("Installing dependencies...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("Dependencies installed successfully")
    except subprocess.CalledProcessError as e:
        print(f"Failed to install dependencies: {e}")

def main():
    """Main launcher function"""
    while True:
        show_menu()
        choice = input("Enter your choice (1-4): ").strip()
        
        if choice == "1":
            run_original_app()
        elif choice == "2":
            run_chatbot()
        elif choice == "3":
            install_dependencies()
        elif choice == "4":
            print("Goodbye!")
            break
        else:
            print("Invalid choice. Please try again.")
        
        if choice in ["1", "2"]:
            input("\\nPress Enter to return to menu...")

if __name__ == "__main__":
    main()
'''
    
    with open("launcher.py", "w") as f:
        f.write(launcher_content)
    
    print("✅ Created launcher.py for easy project management")

if __name__ == "__main__":
    integrate_chatbot()

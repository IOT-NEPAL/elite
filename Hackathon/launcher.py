#!/usr/bin/env python3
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
        print("\nApp stopped by user")
    except Exception as e:
        print(f"Error running app: {e}")

def run_chatbot():
    """Run the Sewa Sathi chatbot"""
    print("Starting Sewa Sathi Chatbot...")
    try:
        subprocess.run([sys.executable, "run_sewa_sathi.py"])
    except KeyboardInterrupt:
        print("\nChatbot stopped by user")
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
            input("\nPress Enter to return to menu...")

if __name__ == "__main__":
    main()

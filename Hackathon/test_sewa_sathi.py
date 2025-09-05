#!/usr/bin/env python3
"""
Test script for Sewa Sathi chatbot
"""

import requests
import json
import time

def test_chatbot():
    """Test the Sewa Sathi chatbot API"""
    base_url = "http://localhost:5000"
    
    print("Testing Sewa Sathi Chatbot API...")
    print("=" * 40)
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/api/health")
        if response.status_code == 200:
            print("✅ Health check passed")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Make sure it's running on port 5000")
        return False
    
    # Test chat endpoint
    try:
        test_message = "Hello, I need help with accessibility"
        response = requests.post(
            f"{base_url}/api/chat",
            json={"message": test_message},
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Chat endpoint working")
            print(f"   User: {test_message}")
            print(f"   Sewa Sathi: {data['response']}")
        else:
            print(f"❌ Chat endpoint failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing chat endpoint: {e}")
        return False
    
    # Test voice config endpoint
    try:
        response = requests.get(f"{base_url}/api/voice-config")
        if response.status_code == 200:
            print("✅ Voice config endpoint working")
            print(f"   Config: {response.json()}")
        else:
            print(f"❌ Voice config endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Error testing voice config: {e}")
    
    # Test accessibility features endpoint
    try:
        response = requests.get(f"{base_url}/api/accessibility-features")
        if response.status_code == 200:
            print("✅ Accessibility features endpoint working")
            features = response.json()['features']
            print(f"   Available features: {len(features)}")
            for feature in features:
                print(f"   - {feature['name']}: {feature['description']}")
        else:
            print(f"❌ Accessibility features endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Error testing accessibility features: {e}")
    
    print("\n🎉 All tests completed!")
    return True

if __name__ == "__main__":
    test_chatbot()

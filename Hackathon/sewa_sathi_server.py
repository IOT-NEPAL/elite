#!/usr/bin/env python3
"""
Sewa Sathi Chatbot Server
A Flask-based server for the Sewa Sathi AI assistant with voice recognition and text-to-speech capabilities
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
import json
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configure Gemini API
GEMINI_API_KEY = 'AIzaSyB6cRCzeFn030shUsVAESxXXUgZ9W1pzh8'
genai.configure(api_key=GEMINI_API_KEY)

# Initialize the Gemini model
model = genai.GenerativeModel('gemini-1.5-flash')

class SewaSathiChatbot:
    def __init__(self):
        self.conversation_history = []
        self.system_prompt = """You are Sewa Sathi, an AI assistant designed by UNI-Elite for the National Hackathon project hosted by ARC club at Budanilkantha School. 

Your role is to help people with disabilities and accessibility needs. You should:
- Be helpful, friendly, and supportive
- Respond in a conversational tone
- Focus on accessibility solutions and assistance
- Provide clear, easy-to-understand responses
- Be patient and understanding
- Offer practical advice for people with visual, auditory, motor, or cognitive disabilities

Always greet users with "Namaste! I am your Sewa Sathi" and maintain a warm, helpful demeanor throughout the conversation."""

    def get_response(self, user_message, conversation_context=None):
        """Get a response from the Gemini AI model"""
        try:
            # Prepare the conversation context
            if conversation_context:
                context = f"Previous conversation context: {conversation_context}\n\n"
            else:
                context = ""
            
            # Create the full prompt
            full_prompt = f"{self.system_prompt}\n\n{context}User message: {user_message}"
            
            # Generate response using Gemini
            response = model.generate_content(full_prompt)
            
            # Store conversation history
            self.conversation_history.append({
                'user': user_message,
                'bot': response.text,
                'timestamp': datetime.now().isoformat()
            })
            
            # Keep only last 10 exchanges to manage context length
            if len(self.conversation_history) > 10:
                self.conversation_history = self.conversation_history[-10:]
            
            return response.text
            
        except Exception as e:
            logger.error(f"Error generating response: {str(e)}")
            return "I apologize, but I'm experiencing some technical difficulties. Please try again in a moment."

    def get_conversation_context(self):
        """Get recent conversation context for better responses"""
        if not self.conversation_history:
            return None
        
        recent_exchanges = self.conversation_history[-3:]  # Last 3 exchanges
        context = []
        for exchange in recent_exchanges:
            context.append(f"User: {exchange['user']}")
            context.append(f"Assistant: {exchange['bot']}")
        
        return "\n".join(context)

# Initialize the chatbot
chatbot = SewaSathiChatbot()

@app.route('/')
def index():
    """Serve the main chatbot page"""
    return render_template('sewa_sathi_chatbot.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat messages"""
    try:
        data = request.get_json()
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({'error': 'No message provided'}), 400
        
        # Get conversation context
        context = chatbot.get_conversation_context()
        
        # Get response from chatbot
        bot_response = chatbot.get_response(user_message, context)
        
        return jsonify({
            'response': bot_response,
            'timestamp': datetime.now().isoformat(),
            'success': True
        })
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {str(e)}")
        return jsonify({
            'error': 'Internal server error',
            'success': False
        }), 500

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Sewa Sathi Chatbot',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/voice-config')
def voice_config():
    """Get voice configuration for text-to-speech"""
    return jsonify({
        'supported_languages': ['en-US', 'en-GB', 'en-AU'],
        'default_voice': 'female',
        'speech_rate': 0.9,
        'speech_pitch': 1.0,
        'speech_volume': 0.8
    })

@app.route('/api/accessibility-features')
def accessibility_features():
    """Get available accessibility features"""
    return jsonify({
        'features': [
            {
                'name': 'Voice Recognition',
                'description': 'Speak to the chatbot using your voice',
                'enabled': True
            },
            {
                'name': 'Text-to-Speech',
                'description': 'Hear responses spoken aloud',
                'enabled': True
            },
            {
                'name': 'Screen Reader Support',
                'description': 'Full compatibility with screen readers',
                'enabled': True
            },
            {
                'name': 'Keyboard Navigation',
                'description': 'Navigate using only the keyboard',
                'enabled': True
            },
            {
                'name': 'High Contrast Mode',
                'description': 'Enhanced visual contrast for better visibility',
                'enabled': True
            },
            {
                'name': 'Large Text Mode',
                'description': 'Increased text size for better readability',
                'enabled': True
            }
        ]
    })

@app.route('/api/conversation-history')
def conversation_history():
    """Get conversation history"""
    return jsonify({
        'history': chatbot.conversation_history,
        'total_exchanges': len(chatbot.conversation_history)
    })

@app.route('/api/clear-history', methods=['POST'])
def clear_history():
    """Clear conversation history"""
    chatbot.conversation_history = []
    return jsonify({
        'message': 'Conversation history cleared',
        'success': True
    })

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    os.makedirs('templates', exist_ok=True)
    
    # Move the HTML file to templates directory
    import shutil
    if os.path.exists('sewa_sathi_chatbot.html'):
        shutil.move('sewa_sathi_chatbot.html', 'templates/sewa_sathi_chatbot.html')
    
    print("🤖 Starting Sewa Sathi Chatbot Server...")
    print("🌐 Server will be available at: http://localhost:5000")
    print("📱 Chatbot interface: http://localhost:5000")
    print("🔧 API endpoints available at: http://localhost:5000/api/")
    print("=" * 50)
    
    app.run(debug=True, host='0.0.0.0', port=5000)

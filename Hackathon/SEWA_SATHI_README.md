# Sewa Sathi - AI Assistant for Accessibility

## Overview

Sewa Sathi is an AI-powered chatbot designed specifically for people with disabilities and accessibility needs. It was created by UNI-Elite as part of the National Hackathon project hosted by ARC club at Budanilkantha School.

## Features

### 🎤 Voice Recognition
- Speak naturally to interact with Sewa Sathi
- Advanced speech recognition technology
- Real-time voice-to-text conversion
- Visual feedback during voice recording

### 🔊 Text-to-Speech
- Hear responses spoken aloud
- Clear, natural-sounding voice synthesis
- Configurable speech rate, pitch, and volume
- Female voice preference for better accessibility

### ♿ Accessibility First
- Full screen reader compatibility
- Keyboard navigation support
- High contrast mode
- Large text options
- ARIA labels and semantic HTML
- Focus management for assistive technologies

### 🤖 AI Powered
- Powered by Google Gemini AI
- Intelligent, contextual responses
- Conversation memory
- Specialized for accessibility assistance

## Installation

### Prerequisites
- Python 3.7 or higher
- Modern web browser with JavaScript enabled
- Microphone access for voice features
- Internet connection for AI responses

### Quick Start

1. **Clone or download the project files**

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements_sewa_sathi.txt
   ```

3. **Run the chatbot:**
   ```bash
   python run_sewa_sathi.py
   ```
   
   Or run directly:
   ```bash
   python sewa_sathi_server.py
   ```

4. **Open your browser and go to:**
   ```
   http://localhost:5000
   ```

5. **Click the chatbot icon to start chatting!**

## Usage

### Basic Interaction
1. Click the floating chatbot icon (bottom-right corner)
2. Type your message in the input field, or
3. Click the microphone button to speak
4. Press Enter or click Send to send your message
5. Sewa Sathi will respond with both text and speech

### Voice Commands
- Click the green microphone button to start voice recording
- Speak clearly into your microphone
- The button will turn red while listening
- Your speech will be converted to text automatically
- The message will be sent automatically after recognition

### Accessibility Features
- **Screen Reader Support**: All elements have proper ARIA labels
- **Keyboard Navigation**: Use Tab to navigate, Enter to activate
- **Voice Output**: All responses are spoken aloud
- **High Contrast**: Enhanced visual contrast available
- **Large Text**: Increased text size for better readability

## API Endpoints

The chatbot server provides several API endpoints:

- `GET /` - Main chatbot interface
- `POST /api/chat` - Send message and get response
- `GET /api/health` - Health check
- `GET /api/voice-config` - Voice configuration settings
- `GET /api/accessibility-features` - Available accessibility features
- `GET /api/conversation-history` - Get chat history
- `POST /api/clear-history` - Clear conversation history

## Configuration

### Voice Settings
Voice settings can be configured through the API or by modifying the `voice_config` in the server code:

```python
voice_config = {
    'speech_rate': 0.9,    # Speed of speech (0.1 to 10)
    'speech_pitch': 1.0,   # Pitch of voice (0 to 2)
    'speech_volume': 0.8   # Volume level (0 to 1)
}
```

### AI Model Configuration
The chatbot uses Google Gemini Pro model. The API key is configured in `sewa_sathi_server.py`:

```python
GEMINI_API_KEY = 'your-api-key-here'
```

## Browser Compatibility

### Supported Browsers
- Chrome 25+ (recommended for voice features)
- Firefox 44+
- Safari 14.1+
- Edge 79+

### Voice Recognition Support
- Chrome: Full support
- Firefox: Limited support
- Safari: Limited support
- Edge: Full support

## Troubleshooting

### Common Issues

1. **Voice recognition not working:**
   - Ensure microphone permissions are granted
   - Use Chrome browser for best compatibility
   - Check microphone is working in other applications

2. **Text-to-speech not working:**
   - Check browser audio settings
   - Ensure speakers/headphones are connected
   - Try refreshing the page

3. **API errors:**
   - Check internet connection
   - Verify Google Gemini API key is valid
   - Check server logs for detailed error messages

4. **Chat not opening:**
   - Check browser console for JavaScript errors
   - Ensure all files are in correct locations
   - Try refreshing the page

### Debug Mode
Run the server in debug mode for detailed logging:

```bash
python sewa_sathi_server.py
```

The server will run in debug mode by default and show detailed error messages.

## Development

### Project Structure
```
├── sewa_sathi_server.py          # Flask server
├── templates/
│   └── sewa_sathi_chatbot.html   # Main chatbot interface
├── requirements_sewa_sathi.txt   # Python dependencies
├── run_sewa_sathi.py            # Launcher script
└── SEWA_SATHI_README.md         # This file
```

### Adding Features
1. Modify `sewa_sathi_server.py` for backend changes
2. Update `templates/sewa_sathi_chatbot.html` for frontend changes
3. Test with different accessibility tools
4. Update this README with new features

## Contributing

This project was created for the National Hackathon. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly with accessibility tools
5. Submit a pull request

## License

This project is created for educational and accessibility purposes as part of the National Hackathon project hosted by ARC club at Budanilkantha School.

## Credits

- **Team**: UNI-Elite
- **Event**: National Hackathon
- **Host**: ARC club at Budanilkantha School
- **AI Model**: Google Gemini Pro
- **Voice Technology**: Web Speech API
- **Accessibility**: WCAG 2.1 AA compliant

## Support

For support or questions about Sewa Sathi:

1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Ensure all dependencies are properly installed
4. Test with different browsers and devices

## Future Enhancements

- Multi-language support
- Custom voice training
- Integration with more accessibility tools
- Mobile app version
- Offline mode capabilities
- Advanced conversation analytics

---

**Namaste! I am your Sewa Sathi, here to help make technology more accessible for everyone.**

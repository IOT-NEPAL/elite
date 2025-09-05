/**
 * Enhanced Face Tracker JavaScript
 * Handles WebSocket communication and UI updates for face tracking
 */

class FaceTracker {
    constructor() {
        this.socket = null;
        this.isTracking = false;
        this.showEmotions = true;
        this.showFeatures = true;
        this.trackingData = {};
        
        this.initializeSocket();
        this.initializeUI();
    }

    initializeSocket() {
        // Initialize Socket.IO connection
        this.socket = io();
        
        this.socket.on('connect', () => {
            console.log('Connected to face tracker server');
            this.updateStatus('Connected to server', 'success');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from face tracker server');
            this.updateStatus('Disconnected from server', 'error');
        });
        
        this.socket.on('tracking_data', (data) => {
            this.updateTrackingData(data);
        });
        
        this.socket.on('error', (data) => {
            console.error('Server error:', data.message);
            this.updateStatus(`Error: ${data.message}`, 'error');
        });
        
        this.socket.on('status', (data) => {
            this.updateStatus(data.message, 'info');
        });
    }

    initializeUI() {
        // Initialize UI elements
        this.startBtn = document.getElementById('start-tracking-btn');
        this.stopBtn = document.getElementById('stop-tracking-btn');
        this.emotionToggleBtn = document.getElementById('toggle-emotion-btn');
        this.featuresToggleBtn = document.getElementById('toggle-features-btn');
        
        this.cameraFeed = document.getElementById('camera-feed');
        this.cursorIndicator = document.getElementById('cursor-indicator');
        this.statusMessage = document.getElementById('tracking-status');
        
        // Data display elements
        this.currentEmotion = document.getElementById('current-emotion');
        this.emotionConfidence = document.getElementById('emotion-confidence');
        this.emotionProgress = document.getElementById('emotion-progress');
        this.eyeRatio = document.getElementById('eye-ratio');
        this.blinkCount = document.getElementById('blink-count');
        this.mouthRatio = document.getElementById('mouth-ratio');
        this.pitchValue = document.getElementById('pitch-value');
        this.yawValue = document.getElementById('yaw-value');
        this.rollValue = document.getElementById('roll-value');
        
        // Add event listeners
        this.startBtn.addEventListener('click', () => this.startTracking());
        this.stopBtn.addEventListener('click', () => this.stopTracking());
        this.emotionToggleBtn.addEventListener('click', () => this.toggleEmotionDisplay());
        this.featuresToggleBtn.addEventListener('click', () => this.toggleFeaturesDisplay());
    }

    startTracking() {
        if (this.isTracking) return;
        
        this.socket.emit('start_tracking');
        this.isTracking = true;
        this.updateButtonStates();
        this.updateStatus('Starting face tracking...', 'info');
    }

    stopTracking() {
        if (!this.isTracking) return;
        
        this.socket.emit('stop_tracking');
        this.isTracking = false;
        this.updateButtonStates();
        this.updateStatus('Stopping face tracking...', 'info');
        
        // Clear camera feed
        this.cameraFeed.innerHTML = `
            <div class="camera-placeholder">
                <i class="fas fa-video"></i>
                <p>Camera feed stopped</p>
                <p class="camera-instructions">Click "Start Tracking" to begin again</p>
            </div>
        `;
        
        // Hide cursor indicator
        this.cursorIndicator.style.display = 'none';
    }

    toggleEmotionDisplay() {
        this.showEmotions = !this.showEmotions;
        const text = this.showEmotions ? 'Hide Emotions' : 'Show Emotions';
        document.getElementById('emotion-toggle-text').textContent = text;
        
        // Toggle emotion display in UI
        const emotionSection = document.querySelector('.data-section:first-child');
        emotionSection.style.display = this.showEmotions ? 'block' : 'none';
    }

    toggleFeaturesDisplay() {
        this.showFeatures = !this.showFeatures;
        const text = this.showFeatures ? 'Hide Features' : 'Show Features';
        document.getElementById('features-toggle-text').textContent = text;
        
        // Toggle features display in UI
        const featuresSections = document.querySelectorAll('.data-section:not(:first-child)');
        featuresSections.forEach(section => {
            section.style.display = this.showFeatures ? 'block' : 'none';
        });
    }

    updateTrackingData(data) {
        this.trackingData = data;
        
        // Update camera feed
        if (data.frame) {
            this.cameraFeed.innerHTML = `<img src="data:image/jpeg;base64,${data.frame}" alt="Camera feed" class="camera-image">`;
        }
        
        // Update cursor position
        if (data.cursor_position) {
            this.updateCursorPosition(data.cursor_position.x, data.cursor_position.y);
        }
        
        // Update emotion data
        if (this.showEmotions) {
            this.updateEmotionData(data.emotion, data.emotion_confidence);
        }
        
        // Update facial features
        if (this.showFeatures) {
            this.updateFacialFeatures(data);
        }
        
        // Update status
        if (data.face_detected) {
            this.updateStatus('Face detected and tracking', 'success');
        } else {
            this.updateStatus('No face detected', 'warning');
        }
    }

    updateCursorPosition(x, y) {
        const cameraContainer = document.querySelector('.camera-container');
        const containerRect = cameraContainer.getBoundingClientRect();
        
        // Convert to percentage for positioning
        const xPercent = (x / 640) * 100; // Assuming 640px width
        const yPercent = (y / 480) * 100; // Assuming 480px height
        
        this.cursorIndicator.style.left = `${xPercent}%`;
        this.cursorIndicator.style.top = `${yPercent}%`;
        this.cursorIndicator.style.display = 'block';
    }

    updateEmotionData(emotion, confidence) {
        this.currentEmotion.textContent = emotion;
        this.emotionConfidence.textContent = confidence.toFixed(2);
        
        // Update progress bar
        this.emotionProgress.style.width = `${confidence * 100}%`;
        
        // Update emotion color
        const emotionColors = {
            'Happy': '#4CAF50',
            'Sad': '#2196F3',
            'Angry': '#F44336',
            'Surprised': '#FF9800',
            'Fearful': '#9C27B0',
            'Disgusted': '#795548',
            'Neutral': '#607D8B'
        };
        
        const color = emotionColors[emotion] || '#607D8B';
        this.emotionProgress.style.backgroundColor = color;
        this.currentEmotion.style.color = color;
    }

    updateFacialFeatures(data) {
        // Update eye tracking
        this.eyeRatio.textContent = data.eye_aspect_ratio ? data.eye_aspect_ratio.toFixed(3) : '0.000';
        this.blinkCount.textContent = data.blink_count || 0;
        
        // Update mouth tracking
        this.mouthRatio.textContent = data.mouth_aspect_ratio ? data.mouth_aspect_ratio.toFixed(3) : '0.000';
        
        // Update head pose
        if (data.head_pose) {
            this.pitchValue.textContent = `${data.head_pose.pitch.toFixed(1)}°`;
            this.yawValue.textContent = `${data.head_pose.yaw.toFixed(1)}°`;
            this.rollValue.textContent = `${data.head_pose.roll.toFixed(1)}°`;
        }
    }

    updateButtonStates() {
        this.startBtn.disabled = this.isTracking;
        this.stopBtn.disabled = !this.isTracking;
        
        if (this.isTracking) {
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Tracking...';
            this.stopBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Tracking';
        } else {
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Start Tracking';
            this.stopBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Tracking';
        }
    }

    updateStatus(message, type = 'info') {
        this.statusMessage.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;
        this.statusMessage.className = `status-message ${type}`;
        
        // Announce to screen readers
        const announcements = document.getElementById('announcements');
        announcements.textContent = message;
    }
}

// Global functions for HTML onclick handlers
let faceTracker;

function startTracking() {
    if (faceTracker) {
        faceTracker.startTracking();
    }
}

function stopTracking() {
    if (faceTracker) {
        faceTracker.stopTracking();
    }
}

function toggleEmotionDisplay() {
    if (faceTracker) {
        faceTracker.toggleEmotionDisplay();
    }
}

function toggleFeaturesDisplay() {
    if (faceTracker) {
        faceTracker.toggleFeaturesDisplay();
    }
}

function scrollToFaceTracker() {
    document.getElementById('face-tracker').scrollIntoView({ behavior: 'smooth' });
}

function scrollToFeatures() {
    document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    faceTracker = new FaceTracker();
    
    // Show loading indicator initially
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'block';
        
        // Hide loading after a short delay
        setTimeout(() => {
            loading.style.display = 'none';
        }, 2000);
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden && faceTracker && faceTracker.isTracking) {
        // Optionally pause tracking when page is hidden
        console.log('Page hidden - tracking continues in background');
    }
});

// Handle window beforeunload
window.addEventListener('beforeunload', () => {
    if (faceTracker && faceTracker.isTracking) {
        faceTracker.stopTracking();
    }
});

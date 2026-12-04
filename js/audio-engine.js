/**
 * SINGH STUDIO RECORDS - Audio Engine
 * File: js/audio-engine.js
 * Purpose: Web Audio API setup, playlist management, and real-time frequency analysis.
 * NOTE: Audio files must be served from the same origin or have proper CORS headers.
 */

class AudioEngine {
    constructor() {
        // DOM Elements
        this.audioElement = document.getElementById('main-audio');
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.playIcon = document.getElementById('play-icon');
        this.pauseIcon = document.getElementById('pause-icon');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.progressBar = document.getElementById('progress-bar');
        this.currentTimeEl = document.getElementById('current-time');
        this.durationEl = document.getElementById('duration');
        this.volumeSlider = document.getElementById('volume-slider');
        this.trackTitleEl = document.getElementById('current-track-title');
        this.trackArtistEl = document.getElementById('current-track-artist');
        this.trackArtEl = document.getElementById('current-track-art');
        this.trackItems = document.querySelectorAll('.track-item');

        // State
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.audioContext = null;
        this.analyser = null;
        this.source = null;
        this.gainNode = null;
        this.isAudioContextInitialized = false;

        // Playlist data (pulled from HTML data attributes)
        this.playlist = [];

        this.init();
    }

    init() {
        this.loadPlaylist();
        this.bindEvents();
        this.loadTrack(this.currentTrackIndex, false);
    }

    loadPlaylist() {
        this.trackItems.forEach((item, index) => {
            this.playlist.push({
                src: item.dataset.src,
                title: item.dataset.title,
                artist: item.dataset.artist,
                duration: item.querySelector('.track-duration')?.textContent || '0:00',
                index: index
            });
        });
    }

    bindEvents() {
        // Play/Pause
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        
        // Next/Prev
        this.nextBtn.addEventListener('click', () => this.nextTrack());
        this.prevBtn.addEventListener('click', () => this.prevTrack());

        // Progress bar seeking
        this.progressBar.addEventListener('input', (e) => this.seek(e));

        // Volume control
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));

        // Track selection from playlist
        this.trackItems.forEach((item, index) => {
            item.addEventListener('click', (e) => {
                // Don't trigger if clicking the play button inside the track item
                if (e.target.closest('.play-track-btn')) return;
                this.loadTrack(index, true);
            });

            const playBtn = item.querySelector('.play-track-btn');
            if (playBtn) {
                playBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this.currentTrackIndex === index && this.isPlaying) {
                        this.pause();
                    } else {
                        this.loadTrack(index, true);
                    }
                });
            }
        });

        // Audio element events
        this.audioElement.addEventListener('timeupdate', () => this.updateProgress());
        this.audioElement.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audioElement.addEventListener('ended', () => this.nextTrack());
        this.audioElement.addEventListener('error', (e) => this.handleAudioError(e));
    }

    // Initialize AudioContext on first user interaction (browser requirement)
    initAudioContext() {
        if (this.isAudioContextInitialized) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256; // 128 frequency bins
            this.analyser.smoothingTimeConstant = 0.8;

            this.gainNode = this.audioContext.createGain();
            this.gainNode.gain.value = this.volumeSlider.value;

            // Connect: audio element → source → analyser → gain → destination
            this.source = this.audioContext.createMediaElementSource(this.audioElement);
            this.source.connect(this.analyser);
            this.analyser.connect(this.gainNode);
            this.gainNode.connect(this.audioContext.destination);

            this.isAudioContextInitialized = true;
            
            // Dispatch custom event so visualizer knows context is ready
            window.dispatchEvent(new CustomEvent('audioContextReady', { 
                detail: { analyser: this.analyser } 
            }));
        } catch (err) {
            console.error('Web Audio API initialization failed:', err);
        }
    }

    loadTrack(index, autoplay = false) {
        if (index < 0 || index >= this.playlist.length) return;

        this.currentTrackIndex = index;
        const track = this.playlist[index];

        // Update UI
        this.trackTitleEl.textContent = track.title;
        this.trackArtistEl.textContent = track.artist;
        
        // Update active state in playlist
        this.trackItems.forEach(item => item.classList.remove('active'));
        this.trackItems[index].classList.add('active');

        // Load audio
        this.audioElement.src = track.src;
        this.audioElement.load();

        if (autoplay) {
            this.play();
        }
    }

    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        // Initialize AudioContext on first play (browser autoplay policy)
        this.initAudioContext();

        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        this.audioElement.play().then(() => {
            this.isPlaying = true;
            this.playIcon.classList.add('hidden');
            this.pauseIcon.classList.remove('hidden');
            
            // Dispatch event for visualizer
            window.dispatchEvent(new CustomEvent('audioPlaybackState', { 
                detail: { isPlaying: true } 
            }));
        }).catch(err => {
            console.error('Playback failed:', err);
        });
    }

    pause() {
        this.audioElement.pause();
        this.isPlaying = false;
        this.playIcon.classList.remove('hidden');
        this.pauseIcon.classList.add('hidden');
        
        window.dispatchEvent(new CustomEvent('audioPlaybackState', { 
            detail: { isPlaying: false } 
        }));
    }

    nextTrack() {
        const nextIndex = (this.currentTrackIndex + 1) % this.playlist.length;
        this.loadTrack(nextIndex, this.isPlaying);
    }

    prevTrack() {
        // If more than 3 seconds in, restart current track
        if (this.audioElement.currentTime > 3) {
            this.audioElement.currentTime = 0;
            return;
        }
        const prevIndex = (this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadTrack(prevIndex, this.isPlaying);
    }

    seek(e) {
        const seekTime = (e.target.value / 100) * this.audioElement.duration;
        this.audioElement.currentTime = seekTime;
    }

    setVolume(value) {
        this.audioElement.volume = value;
        if (this.gainNode) {
            this.gainNode.gain.value = value;
        }
    }

    updateProgress() {
        if (this.audioElement.duration) {
            const progress = (this.audioElement.currentTime / this.audioElement.duration) * 100;
            this.progressBar.value = progress;
            this.currentTimeEl.textContent = this.formatTime(this.audioElement.currentTime);
        }
    }

    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.audioElement.duration);
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    handleAudioError(e) {
        console.error('Audio loading error:', e);
        this.trackTitleEl.textContent = 'Error loading track';
    }

    // Public getter for visualizer
    getAnalyser() {
        return this.analyser;
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.audioEngine = new AudioEngine();
});

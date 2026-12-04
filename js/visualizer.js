/**
 * SINGH STUDIO RECORDS - Audio Visualizer
 * File: js/visualizer.js
 * Purpose: Real-time frequency visualization using Web Audio API AnalyserNode.
 * Features: Frequency bars, waveform, and aurora sync.
 */

class AudioVisualizer {
    constructor() {
        this.canvas = document.getElementById('audio-visualizer');
        this.ctx = this.canvas.getContext('2d');
        this.fallback = document.getElementById('visualizer-fallback');
        this.analyser = null;
        this.animationId = null;
        this.isPlaying = false;
        this.bufferLength = 0;
        this.dataArray = null;
        this.timeArray = null;

        // Aurora elements for sync
        this.auroraBlobs = document.querySelectorAll('.aurora-blob');
        
        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Listen for AudioContext ready event
        window.addEventListener('audioContextReady', (e) => {
            this.analyser = e.detail.analyser;
            this.bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(this.bufferLength);
            this.timeArray = new Uint8Array(this.bufferLength);
            this.fallback.style.display = 'none';
            this.startVisualization();
        });

        // Listen for playback state
        window.addEventListener('audioPlaybackState', (e) => {
            this.isPlaying = e.detail.isPlaying;
            if (!this.isPlaying) {
                this.stopVisualization();
            } else if (this.analyser && !this.animationId) {
                this.startVisualization();
            }
        });

        // Draw initial idle state
        this.drawIdleState();
    }

    resizeCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        this.ctx.scale(dpr, dpr);
        this.displayWidth = rect.width;
        this.displayHeight = rect.height;
    }

    drawIdleState() {
        this.ctx.clearRect(0, 0, this.displayWidth, this.displayHeight);
        
        // Draw subtle idle wave
        const barCount = 64;
        const barWidth = this.displayWidth / barCount;
        const centerY = this.displayHeight / 2;
        
        this.ctx.fillStyle = 'rgba(124, 58, 237, 0.15)';
        
        for (let i = 0; i < barCount; i++) {
            const height = Math.sin(i * 0.2) * 10 + 15;
            const x = i * barWidth;
            this.ctx.fillRect(x, centerY - height / 2, barWidth - 2, height);
        }
    }

    startVisualization() {
        if (this.animationId) return;
        this.draw();
    }

    stopVisualization() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        // Draw a fade-out frame
        setTimeout(() => this.drawIdleState(), 100);
    }

    draw() {
        this.animationId = requestAnimationFrame(() => this.draw());

        if (!this.analyser) return;

        // Get frequency data
        this.analyser.getByteFrequencyData(this.dataArray);
        this.analyser.getByteTimeDomainData(this.timeArray);

        this.ctx.clearRect(0, 0, this.displayWidth, this.displayHeight);

        // Calculate average volume for aurora sync
        let sum = 0;
        for (let i = 0; i < this.bufferLength; i++) {
            sum += this.dataArray[i];
        }
        const average = sum / this.bufferLength;
        const volumeScale = average / 255; // 0 to 1

        // Sync aurora blobs with volume
        this.syncAurora(volumeScale);

        // Draw frequency bars
        this.drawFrequencyBars();
        
        // Draw waveform overlay
        this.drawWaveform();
    }

    drawFrequencyBars() {
        // Use only first 64 bins for cleaner look
        const barCount = 64;
        const step = Math.floor(this.bufferLength / barCount);
        const barWidth = this.displayWidth / barCount;
        const centerY = this.displayHeight / 2;

        for (let i = 0; i < barCount; i++) {
            const dataIndex = i * step;
            const value = this.dataArray[dataIndex];
            const percent = value / 255;
            const barHeight = percent * (this.displayHeight * 0.8);

            // Gradient color based on frequency
            const hue = 260 + (i / barCount) * 60; // Violet to blue
            const saturation = 70 + percent * 30;
            const lightness = 40 + percent * 30;

            this.ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${lightness}%, ${0.6 + percent * 0.4})`;

            const x = i * barWidth;
            const y = centerY - barHeight / 2;

            // Rounded bars
            this.ctx.beginPath();
            this.ctx.roundRect(x + 1, y, barWidth - 2, barHeight, 3);
            this.ctx.fill();

            // Add glow effect for high values
            if (percent > 0.7) {
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = `hsla(${hue}, 100%, 60%, ${percent})`;
                this.ctx.fill();
                this.ctx.shadowBlur = 0;
            }
        }
    }

    drawWaveform() {
        this.ctx.lineWidth = 2;
        this.ctx.strokeStyle = 'rgba(124, 58, 237, 0.5)';
        this.ctx.beginPath();

        const sliceWidth = this.displayWidth / this.bufferLength;
        let x = 0;

        for (let i = 0; i < this.bufferLength; i++) {
            const v = this.timeArray[i] / 128.0; // 0 to 2
            const y = (v * this.displayHeight) / 2;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
            x += sliceWidth;
        }

        this.ctx.lineTo(this.displayWidth, this.displayHeight / 2);
        this.ctx.stroke();
    }

    syncAurora(volumeScale) {
        // Scale aurora blobs based on volume (subtle effect)
        this.auroraBlobs.forEach((blob, index) => {
            const baseScale = 1 + volumeScale * 0.15;
            const offset = index * 0.05;
            blob.style.transform = `scale(${baseScale + offset})`;
            blob.style.opacity = 0.4 + volumeScale * 0.3;
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.audioVisualizer = new AudioVisualizer();
});

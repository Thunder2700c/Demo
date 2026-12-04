/**
 * SINGH STUDIO RECORDS - Now Playing Widget
 * File: js/now-playing.js
 * Purpose: Floating widget that shows current track info and controls.
 */

document.addEventListener('DOMContentLoaded', () => {
    const nowPlaying = document.getElementById('now-playing');
    const npTitle = document.getElementById('np-title');
    const npArt = document.getElementById('np-art');
    const npProgressFill = document.getElementById('np-progress-fill');
    const npToggle = document.getElementById('np-toggle');
    const npPlayIcon = document.getElementById('np-play-icon');
    const npPauseIcon = document.getElementById('np-pause-icon');

    if (!nowPlaying || !window.audioEngine) return;

    const audio = window.audioEngine;

    // Show widget when a track starts playing
    window.addEventListener('audioPlaybackState', (e) => {
        if (e.detail.isPlaying) {
            nowPlaying.classList.remove('hidden');
            npPlayIcon.classList.add('hidden');
            npPauseIcon.classList.remove('hidden');
        } else {
            npPlayIcon.classList.remove('hidden');
            npPauseIcon.classList.add('hidden');
        }
    });

    // Update track info when track changes
    const originalLoadTrack = audio.loadTrack.bind(audio);
    audio.loadTrack = function(index, autoplay = false) {
        originalLoadTrack(index, autoplay);
        const track = audio.playlist[index];
        if (track) {
            npTitle.textContent = track.title;
            // Use a music note placeholder since we don't have per-track art
            npArt.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="%237c3aed"/><text x="50%25" y="55%25" font-size="32" text-anchor="middle" fill="white" font-family="Arial">♪</text></svg>';
        }
    };

    // Update progress bar
    audio.audioElement.addEventListener('timeupdate', () => {
        if (audio.audioElement.duration) {
            const percent = (audio.audioElement.currentTime / audio.audioElement.duration) * 100;
            npProgressFill.style.width = `${percent}%`;
        }
    });

    // Toggle play/pause from widget
    npToggle.addEventListener('click', () => {
        audio.togglePlay();
    });

    // Reset progress when track ends
    audio.audioElement.addEventListener('ended', () => {
        npProgressFill.style.width = '0%';
    });
});

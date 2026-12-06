// Elements
const audio = document.querySelector('#audio');
const seekSlider = document.querySelector('.seek-slider');
const trackTitle = document.querySelector('.track-title');
const trackArtist = document.querySelector('.track-artist');
const trackArt = document.querySelector('.track-art');
const currentTime = document.querySelector('.current-time');
const totalDuration = document.querySelector('.total-duration');
const playBtn = document.querySelector('.playpause');
const shuffleBtn = document.querySelector('.shuffle');
const nextBtn = document.querySelector('.next');
const prevBtn = document.querySelector('.prev');
const listBtn = document.querySelector('.list');
const heartBtn = document.querySelector('.heart');
const shareBtn = document.querySelector('.share');
const playlist = document.querySelector('#playlist');
const statusText = document.querySelector('.status');

// State
let currentIndex = 0;
let isShuffle = false;
let isSeeking = false;

// Helpers
function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function setStatus(message) {
    statusText.textContent = message;
}
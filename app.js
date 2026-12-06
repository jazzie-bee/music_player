// Elements
const audio = document.getElementById('audio');
const seekSlider = document.querySelector('.seek-slider');
const trackTitle = document.querySelector('.track-title');
const trackArtist = document.querySelector('.track-artist');
const trackArt = document.querySelector('.track-art');
const currentTime = document.querySelector('.current-time');
const totalDuration = document.querySelector('.total-duration');
const playPauseBtn = document.querySelector('.play-pause');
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

// Loading a track

function loadTrack(index) {
    currentIndex = index;
    const song = songs[index];

    audio.src = encodeURI(song.path);
    trackTitle.textContent = song.name;
    trackArtist.textContent = song.artist;
    trackArt.style.backgroundImage = `url("${encodeURI(song.cover)}")`;
    trackArt.setAttribute('aria-label', `Album art for ${song.name}`);

    seekSlider.value = 0;
    currentTime.textContent = '00:00';
    totalDuration.textContent = '00:00';
    heartBtn.setAttribute('aria-pressed', 'false');
    setStatus('');
    highlightPlaylist();
    audio.load();
}

async function playTrack() {
    try {
        await audio.play();
    } catch (error) {
        setStatus('Could not play this track. Check the file path.');
    }
}

function changeTrack(index) {
    loadTrack(index);
    playTrack();
}

function nextIndex() {
    if (isShuffle && songs.length > 1) {
        let random;
        do {
            random = Math.floor(Math.random() * songs.length);
        } while (random === currentIndex);
        return random;
    }
    return (currentIndex + 1) % songs.length;
}

function prevIndex() {
    return (currentIndex - 1 + songs.length) % songs.length;
}

// Play / pause

playPauseBtn.addEventListener('click', () => {
    if (audio.paused) {
        playTrack();
    } else {
        audio.pause();
    }
});

audio.addEventListener('play', () => {
    playPauseBtn.querySelector('i').className = 'fa-solid fa-pause fa-2x';
    playPauseBtn.classList.add('is-playing');
    playPauseBtn.setAttribute('aria-label', 'Pause');
});

audio.addEventListener('pause', () => {
    playPauseBtn.querySelector('i').className = 'fa-solid fa-play fa-2x';
    playPauseBtn.classList.remove('is-playing');
    playPauseBtn.setAttribute('aria-label', 'Play');
});

// Next, prev, shuffle buttons

nextBtn.addEventListener('click', () => changeTrack(nextIndex()));

prevBtn.addEventListener('click', () => {
    // Restart the track if it's more than 3 seconds in, otherwise go back
    if (audio.currentTime > 3) {
        audio.currentTime = 0;
    } else {
        changeTrack(prevIndex());
    }
});

shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.setAttribute('aria-pressed', String(isShuffle));
    shuffleBtn.classList.toggle('active', isShuffle);
});

audio.addEventListener('ended', () => changeTrack(nextIndex()));

// Progress bar
audio.addEventListener('loadedmetadata', () => {
    totalDuration.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
    currentTime.textContent = formatTime(audio.currentTime);
    if (!isSeeking && audio.duration) {
        seekSlider.value = (audio.currentTime / audio.duration) * 100;
        seekSlider.setAttribute(
            'aria-valuetext',
            `${formatTime(audio.currentTime)} of ${formatTime(audio.duration)}`
        );
    }
});

seekSlider.addEventListener('pointerdown', () => { isSeeking = true; });
seekSlider.addEventListener('pointerup', () => { isSeeking = false; });

seekSlider.addEventListener('input', () => {
    if (!audio.duration) return;
    audio.currentTime = (seekSlider.value / 100) * audio.duration;
    currentTime.textContent = formatTime(audio.currentTime);
});

// Favorite + share
heartBtn.addEventListener('click', () => {
    const liked = heartBtn.getAttribute('aria-pressed') !== 'true';
    heartBtn.setAttribute('aria-pressed', String(liked));
    heartBtn.classList.toggle('active', liked);
});

shareBtn.addEventListener('click', async () => {
    const song = songs[currentIndex];
    try {
        if (navigator.share) {
            await navigator.share({
                title: song.name,
                text: `Listening to ${song.name} by ${song.artist}`,
                url: window.location.href
            });
        } else {
            await navigator.clipboard.writeText(window.location.href);
            setStatus('Link copied to clipboard.');
        }
    } catch (error) {
        // The share sheet was closed; nothing to do
    }
});

// Playlist
function buildPlaylist() {
    songs.forEach((song, index) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${song.name} - ${song.artist}`;
        button.addEventListener('click', () => changeTrack(index));
        item.appendChild(button);
        playlist.appendChild(item);
    });
}

function highlightPlaylist() {
    playlist.querySelectorAll('button').forEach((button, index) => {
        if (index === currentIndex) {
            button.setAttribute('aria-current', 'true');
        } else {
            button.removeAttribute('aria-current');
        }
    });
}

listBtn.addEventListener('click', () => {
    const isOpen = !playlist.hidden;
    playlist.hidden = isOpen;
    listBtn.setAttribute('aria-expanded', String(!isOpen));
    listBtn.setAttribute('aria-label', isOpen ? 'Show playlist' : 'Hide playlist');
});

// Show error message
audio.addEventListener('error', () => {
    setStatus('Could not load this track. Check that the file exists in /music.');
});

// Start
buildPlaylist();
loadTrack(0);
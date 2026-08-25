document.addEventListener('DOMContentLoaded', function () {
    const videoPlayer = document.getElementById('video-player');
    const audioPlaceholder = document.getElementById('audio-placeholder');
    const nowPlaying = document.getElementById('now-playing');
    const playPauseBtn = document.getElementById('play-pause');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const seekBar = document.getElementById('seek-bar');
    const currentTimeDisplay = document.getElementById('current-time');
    const durationDisplay = document.getElementById('duration');
    const volumeSlider = document.getElementById('volume-slider');
    const playlistElement = document.getElementById('playlist');

    let currentFileIndex = 0;
    let currentMedia = null;
    let isPlaying = false;
    let files = [];

    
    files = [
        { name: 'Tone 1', path: 'playlist/(Put On Your) Dancing Pants - Reed Mathis.mp3', type: 'audio' },
        { name: 'Tone 2', path: 'playlist/Boom Bap Flick - Quincas Moreira.mp3', type: 'audio' },
        { name: 'Tone  3', path: 'playlist/Ice & Fire - King Canyon.mp3', type: 'audio' },
        { name: 'Tone 4', path: 'playlist/Lawrence - TrackTribe.mp3', type: 'audio' }
    ];

    function populatePlaylist() {
        playlistElement.innerHTML = '';
        if (files.length === 0) {
            playlistElement.innerHTML = '<li>No media files found</li>';
            return;
        }

        files.forEach((file, index) => {
            const li = document.createElement('li');
            const icon = file.type === 'video' ? '🎬 ' : '🎵 ';
            li.textContent = icon + file.name;
            li.dataset.index = index;
            li.addEventListener('click', () => playFile(index));
            playlistElement.appendChild(li);
        });
    }

    function playFile(index) {
        if (!files[index]) {
            alert('File not found!');
            return;
        }

        if (currentMedia) {
            currentMedia.pause();
            currentMedia.currentTime = 0;
        }

        const file = files[index];
        currentFileIndex = index;

        playPauseBtn.innerHTML = '<img src="assets/play.png" alt="Play" class="icon">';
        isPlaying = false;
        seekBar.value = 0;
        seekBar.disabled = true;
        currentTimeDisplay.textContent = '0:00';
        durationDisplay.textContent = '0:00';

        document.querySelectorAll('#playlist li').forEach(li => li.classList.remove('active'));
        const activeLi = document.querySelector(`#playlist li[data-index='${index}']`);
        if (activeLi) activeLi.classList.add('active');

        nowPlaying.textContent = 'Now Playing: ' + file.name;

        if (file.type === 'video') {
            audioPlaceholder.style.display = 'none';
            videoPlayer.style.display = 'block';
            videoPlayer.style.backgroundColor = '#000';

            videoPlayer.src = file.path;
            videoPlayer.volume = volumeSlider.value;
            videoPlayer.load();
            currentMedia = videoPlayer;
            console.log('Loading video:', file.path);
        } else {
            videoPlayer.style.display = 'none';
            audioPlaceholder.style.display = 'block';
            currentMedia = new Audio(file.path);
            currentMedia.volume = volumeSlider.value;
            console.log('Loading audio:', file.path);
        }

        setupMediaControls();

        currentMedia.play()
            .then(() => {
                isPlaying = true;
                playPauseBtn.innerHTML = '<img src="assets/pause.png" alt="Pause" class="icon">';
            })
            .catch(err => {
                console.log('Autoplay prevented:', err);
                alert('File could not be played. Please check the exact file name and that it exists.\nPath: ' + file.path);
            });
    }

    function setupMediaControls() {
        if (!currentMedia) return;

        currentMedia.onloadedmetadata = function () {
            if (currentMedia.duration && !isNaN(currentMedia.duration)) {
                durationDisplay.textContent = formatTime(currentMedia.duration);
                seekBar.disabled = false;
            }
        };

        currentMedia.ontimeupdate = function () {
            if (currentMedia.duration && !isNaN(currentMedia.duration) && currentMedia.duration > 0) {
                const progress = (currentMedia.currentTime / currentMedia.duration) * 100;
                seekBar.value = progress;
                currentTimeDisplay.textContent = formatTime(currentMedia.currentTime);
            }
        };

        currentMedia.onended = function () {
            isPlaying = false;
            playPauseBtn.innerHTML = '<img src="assets/play.png" alt="Play" class="icon">';
            if (currentFileIndex < files.length - 1) {
                playFile(currentFileIndex + 1);
            }
        };

        currentMedia.onerror = function (e) {
            console.error('Media error:', e);
            alert('Error loading media! Check:\n1. File exists in playlist folder\n2. File name is correct\n3. File is not corrupted');
        };

        currentMedia.oncanplay = function () {
            seekBar.disabled = false;
            if (currentMedia.duration && !isNaN(currentMedia.duration)) {
                durationDisplay.textContent = formatTime(currentMedia.duration);
            }
        };
    }

    function formatTime(seconds) {
        if (!seconds || isNaN(seconds) || seconds === Infinity) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return minutes + ':' + remainingSeconds.toString().padStart(2, '0');
    }

    playPauseBtn.addEventListener('click', function () {
        if (!currentMedia) {
            alert('Select the file plese !');
            return;
        }

        if (isPlaying) {
            currentMedia.pause();
            this.innerHTML = '<img src="assets/play.png" alt="Play" class="icon">';
            isPlaying = false;
        } else {
            currentMedia.play()
                .then(() => {
                    this.innerHTML = '<img src="assets/pause.png" alt="Pause" class="icon">';
                    isPlaying = true;
                })
                .catch(err => {
                    console.error('Play error:', err);
                    alert('Dont play check the path !');
                });
        }
    });

    prevBtn.addEventListener('click', function () {
        if (currentFileIndex > 0 && files.length > 0) {
            playFile(currentFileIndex - 1);
        }
    });

    nextBtn.addEventListener('click', function () {
        if (currentFileIndex < files.length - 1 && files.length > 0) {
            playFile(currentFileIndex + 1);
        }
    });

    seekBar.addEventListener('input', function () {
        if (currentMedia && currentMedia.duration && !isNaN(currentMedia.duration)) {
            const seekTime = (this.value / 100) * currentMedia.duration;
            currentMedia.currentTime = seekTime;
        }
    });

    volumeSlider.addEventListener('input', function () {
        if (currentMedia) {
            currentMedia.volume = this.value;
        }
    });

    populatePlaylist();
    if (files.length > 0) {
        playFile(0);
    }
});
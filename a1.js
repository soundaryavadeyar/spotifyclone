console.log("Spotify Clone Ready");

// --- Elements & State ---
let songIndex = 0;
let audioElement = new Audio('naneninate.mp3');
const masterPlay = document.getElementById('masterplay');
const myProgressBar = document.getElementById('myProgressBar');
const gif = document.getElementById('gif');
const masterSongName = document.getElementById('masterSongName');
const songItemPlayButtons = Array.from(document.getElementsByClassName('songItemplay'));
const songItems = Array.from(document.getElementsByClassName('songItem'));

// --- Songs List ---
const songs = [
  { songName: "nane ninante", filePath: "naneninate.mp3", coverPath: "a3.jpg" },
  { songName: "Jagave Neenu Gelathiye", filePath: "jagaveninugalatiye.mp3", coverPath: "a3.jpg" },
  { songName: "Sariyaagi nenapide nanage", filePath: "sariyagi.mp3", coverPath: "a3.jpg" },
  { songName: "Ayyo shivane", filePath: "ayyo.mp3", coverPath: "a3.jpg" },
  { songName: "nintalle nintukolle", filePath: "nintalle.mp3", coverPath: "a3.jpg" },
  { songName: "marete hoyite", filePath: "marete.mp3", coverPath: "a3.jpg" },
  { songName: "kanmaniye", filePath: "kannamaniye.mp3", coverPath: "a3.jpg" },
  { songName: "No problem", filePath: "s8.mp3", coverPath: "a3.jpg" }
];

// --- UI Setup ---
songItems.forEach((element, i) => {
  element.getElementsByTagName('img')[0].src = songs[i].coverPath;
  element.getElementsByClassName('songName')[0].innerText = songs[i].songName;

  const ts = element.querySelector('.timestamp');
  if (ts) {
    const icon = ts.querySelector('.songItemplay');
    ts.textContent = "00:00 ";
    if (icon) ts.appendChild(icon);
  }
});

// --- Utilities ---
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "00:00";
  let mins = Math.floor(seconds / 60);
  let secs = Math.floor(seconds % 60);
  if (secs < 10) secs = "0" + secs;
  return `${mins}:${secs}`;
}

function resetAllSongsToIdle() {
  songItemPlayButtons.forEach((btn) => {
    btn.classList.remove('fa-pause-circle');
    btn.classList.add('fa-play-circle');

    const parent = btn.closest('.songItem');
    const ts = parent.querySelector('.timestamp');
    if (ts) {
      const icon = ts.querySelector('.songItemplay');
      ts.textContent = "00:00 ";
      ts.appendChild(icon);
    }
  });
}

function getPlayIconByIndex(idx) {
  return document.getElementById(String(idx));
}

// --- Master Play/Pause ---
masterPlay.addEventListener('click', () => {
  if (audioElement.paused || audioElement.currentTime <= 0) {
    audioElement.play();
    masterPlay.classList.remove('fa-play-circle');
    masterPlay.classList.add('fa-pause-circle');
    gif.style.opacity = 1;

    const icon = getPlayIconByIndex(songIndex);
    if (icon) {
      icon.classList.remove('fa-play-circle');
      icon.classList.add('fa-pause-circle');
    }
  } else {
    audioElement.pause();
    masterPlay.classList.remove('fa-pause-circle');
    masterPlay.classList.add('fa-play-circle');
    gif.style.opacity = 0;
    resetAllSongsToIdle();
  }
});

// --- Update Progress + Timestamp ---
audioElement.addEventListener('timeupdate', () => {
  if (!audioElement.duration) return;

  const progress = parseInt((audioElement.currentTime / audioElement.duration) * 100);
  myProgressBar.value = progress;

  const icon = getPlayIconByIndex(songIndex);
  if (icon) {
    const parent = icon.closest('.songItem');
    const ts = parent.querySelector('.timestamp');
    const node = ts.querySelector('.songItemplay');
    ts.textContent = formatTime(audioElement.currentTime) + " ";
    ts.appendChild(node);
  }
});

// --- Seek ---
myProgressBar.addEventListener('input', () => {
  if (!audioElement.duration) return;
  audioElement.currentTime = (myProgressBar.value * audioElement.duration) / 100;
});

// --- Play Song ---
function playSongByIndex(idx) {
  resetAllSongsToIdle();

  songIndex = idx;
  audioElement.src = songs[idx].filePath;
  audioElement.currentTime = 0;
  audioElement.play();

  masterSongName.innerText = songs[idx].songName;
  masterPlay.classList.remove('fa-play-circle');
  masterPlay.classList.add('fa-pause-circle');
  gif.style.opacity = 1;

  const icon = getPlayIconByIndex(idx);
  icon.classList.remove('fa-play-circle');
  icon.classList.add('fa-pause-circle');
}

// --- Song Item Buttons ---
songItemPlayButtons.forEach(btn => {
  if (!btn.id) btn.id = String(songItemPlayButtons.indexOf(btn));

  btn.addEventListener('click', (e) => {
    const clickedBtn = e.currentTarget;
    const idx = parseInt(clickedBtn.id);

    // --- STOP SONG COMPLETELY (new feature) ---
    if (idx === songIndex && !audioElement.paused) {
      audioElement.pause();
      audioElement.currentTime = 0;
      myProgressBar.value = 0;

      clickedBtn.classList.remove('fa-pause-circle');
      clickedBtn.classList.add('fa-play-circle');

      masterPlay.classList.remove('fa-pause-circle');
      masterPlay.classList.add('fa-play-circle');

      const parent = clickedBtn.closest('.songItem');
      const ts = parent.querySelector('.timestamp');
      const iconNode = ts.querySelector('.songItemplay');
      ts.textContent = "00:00 ";
      ts.appendChild(iconNode);

      gif.style.opacity = 0;
      return;
    }

    // Play the new song
    playSongByIndex(idx);
  });
});

// --- Next/Prev ---
document.getElementById('next').addEventListener('click', () => {
  let nextIndex = (songIndex >= songs.length - 1) ? 0 : songIndex + 1;
  playSongByIndex(nextIndex);
});

document.getElementById('previous').addEventListener('click', () => {
  let prevIndex = (songIndex <= 0) ? 0 : songIndex - 1;
  playSongByIndex(prevIndex);
});

function scrollToHome() {
  document.getElementById("sd").scrollIntoView({
    behavior: "smooth"
  });
}

function searchSong() {
  let input = document.getElementById("searchInput").value.toLowerCase();
  let cards = document.querySelectorAll(".card");

  cards.forEach((card) => {
    let title = card.querySelector(".card-title").innerText.toLowerCase();
    card.style.display = title.includes(input) ? "block" : "none";
  });
}
function playFromCard(index) {
  songIndex = index;
  audioElement.src = songs[songIndex].filePath;
  audioElement.currentTime = 0;
  audioElement.play();

  masterPlay.classList.remove("fa-play-circle");
  masterPlay.classList.add("fa-pause-circle");
  
}
// ===== VOLUME CONTROL =====
let volumeBar = document.getElementById("volumeBar");

// Default volume (50%)
audioElement.volume = 0.5;

volumeBar.addEventListener("input", () => {
  audioElement.volume = volumeBar.value / 100;
});
let muteBtn = document.getElementById("muteBtn");
let lastVolume = audioElement.volume;

muteBtn.addEventListener("click", () => {
  if (audioElement.muted) {
    audioElement.muted = false;
    volumeBar.value = lastVolume * 100;
    muteBtn.classList.replace("fa-volume-xmark", "fa-volume-high");
  } else {
    audioElement.muted = true;
    lastVolume = audioElement.volume;
    volumeBar.value = 0;
    muteBtn.classList.replace("fa-volume-high", "fa-volume-xmark");
  }
});
document.querySelector(".container").style.backgroundImage =
  "url('a1.jpg')";
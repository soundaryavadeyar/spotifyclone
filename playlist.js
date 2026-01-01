console.log("Spotify Clone Ready");

// ================= ELEMENTS =================
let songIndex = 0;
let audioElement = new Audio();
let currentPlaylist = null;
let playlistPointer = 0;

const masterPlay = document.getElementById("masterplay");
const myProgressBar = document.getElementById("myProgressBar");
const gif = document.getElementById("gif");
const masterSongName = document.getElementById("masterSongName");
const songItemPlayButtons = Array.from(document.getElementsByClassName("songItemplay"));
const songItems = Array.from(document.getElementsByClassName("songItem"));
const volumeBar = document.getElementById("volumeBar");
const muteBtn = document.getElementById("muteBtn");

// ================= SONG LIST =================
const songs = [
  { songName: "good for the ghost", filePath: "s1.mp3", coverPath: "cover1.jpg" },
  { songName: "special-gray room", filePath: "s2.mp3", coverPath: "cover2.jpg" },
  { songName: "in the morning", filePath: "s3.mp3", coverPath: "cover3.jpg" },
  { songName: "test demo bass", filePath: "s4.mp3", coverPath: "cover4.jpg" },
  { songName: "test demo", filePath: "s5.mp3", coverPath: "cover5.jpg" },
  { songName: "on the flip", filePath: "s6.mp3", coverPath: "cover6.jpg" },
  { songName: "Ruff Money", filePath: "s7.mp3", coverPath: "cover7.jpg" },
  { songName: "Resolution Or Reflection - Clark", filePath: "s8.mp3", coverPath: "cover8.jpg" }
];

// ================= PLAYLIST =================
let playlists = {}; // { playlistName : [songIndexes] }

// ================= UI SETUP =================
songItems.forEach((el, i) => {
  el.getElementsByTagName("img")[0].src = songs[i].coverPath;
  el.getElementsByClassName("songName")[0].innerText = songs[i].songName;
  songItemPlayButtons[i].id = i;
});

// ================= UTILITIES =================
function resetSongIcons() {
  songItemPlayButtons.forEach(btn => {
    btn.classList.remove("fa-pause-circle");
    btn.classList.add("fa-play-circle");
  });
}

function resetPlaylistIcons() {
  const playlistBtns = document.querySelectorAll("#playlistList button.playBtn");
  playlistBtns.forEach(btn => btn.innerText = "▶");
}

function playSongByIndex(index) {
  resetSongIcons();
  resetPlaylistIcons();

  songIndex = index;
  audioElement.src = songs[index].filePath;
  audioElement.currentTime = 0;
  audioElement.play();

  masterSongName.innerText = songs[index].songName;
  masterPlay.classList.replace("fa-play-circle", "fa-pause-circle");
  gif.style.opacity = 1;

  document.getElementById(index)?.classList.replace("fa-play-circle", "fa-pause-circle");

  // Update playlist button if playing from a playlist
  if (currentPlaylist) {
    const list = playlists[currentPlaylist];
    const playlistBtn = document.querySelector(
      `#playlistList li:nth-child(${Object.keys(playlists).indexOf(currentPlaylist) + 1}) button.playBtn`
    );
    if (playlistBtn) playlistBtn.innerText = "⏸";
  }
}

// ================= MASTER PLAY =================
masterPlay.addEventListener("click", () => {
  if (audioElement.paused) {
    audioElement.play();
    masterPlay.classList.replace("fa-play-circle", "fa-pause-circle");
    gif.style.opacity = 1;
    document.getElementById(songIndex)?.classList.replace("fa-play-circle", "fa-pause-circle");
  } else {
    pauseSong();
  }
});

// ================= SONG ITEM PLAY =================
songItemPlayButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    let idx = parseInt(btn.id);

    if (idx === songIndex && !audioElement.paused) {
      pauseSong();
      return;
    }

    currentPlaylist = null; // stop playlist mode
    playSongByIndex(idx);
  });
});

// ================= NEXT / PREVIOUS =================
document.getElementById("next").addEventListener("click", () => {
  songIndex = (songIndex + 1) % songs.length;
  playSongByIndex(songIndex);
});

document.getElementById("previous").addEventListener("click", () => {
  songIndex = songIndex <= 0 ? 0 : songIndex - 1;
  playSongByIndex(songIndex);
});

// ================= PROGRESS BAR =================
audioElement.addEventListener("timeupdate", () => {
  if (!audioElement.duration) return;
  myProgressBar.value = (audioElement.currentTime / audioElement.duration) * 100;
});

myProgressBar.addEventListener("input", () => {
  audioElement.currentTime = (myProgressBar.value * audioElement.duration) / 100;
});

// ================= AUTO NEXT =================
audioElement.addEventListener("ended", () => {
  if (currentPlaylist) {
    playlistPointer++;
    let list = playlists[currentPlaylist];
    if (playlistPointer < list.length) {
      playSongByIndex(list[playlistPointer]);
    } else {
      currentPlaylist = null;
      resetPlaylistIcons();
    }
  } else {
    resetSongIcons();
    masterPlay.classList.replace("fa-pause-circle", "fa-play-circle");
    gif.style.opacity = 0;
  }
});

// ================= VOLUME =================
audioElement.volume = 0.5;
volumeBar.value = 50;
let lastVolume = audioElement.volume;

volumeBar.addEventListener("input", () => {
  audioElement.volume = volumeBar.value / 100;
});

muteBtn.addEventListener("click", () => {
  if (audioElement.muted) {
    audioElement.muted = false;
    volumeBar.value = lastVolume * 100;
    muteBtn.classList.replace("fa-volume-xmark", "fa-volume-high");
  } else {
    lastVolume = audioElement.volume;
    audioElement.muted = true;
    volumeBar.value = 0;
    muteBtn.classList.replace("fa-volume-high", "fa-volume-xmark");
  }
});

// ================= PLAYLIST FUNCTIONS =================
function createPlaylist() {
  let name = document.getElementById("playlistName").value.trim();
  if (!name) return alert("Enter playlist name");
  if (playlists[name]) return alert("Playlist exists");

  playlists[name] = [];
  document.getElementById("playlistName").value = "";
  renderPlaylists();
}

function renderPlaylists() {
  let list = document.getElementById("playlistList");
  list.innerHTML = "";

  for (let p in playlists) {
    let li = document.createElement("li");

    li.innerHTML = `
      <b>${p}</b>
      <button onclick="addCurrentSong('${p}')">➕</button>
      <button class="playBtn" onclick="togglePlaylist('${p}', this)">▶</button>
      <button onclick="removePlaylist('${p}')">❌</button>
    `;
    list.appendChild(li);
  }
}

function addCurrentSong(p) {
  if (!playlists[p]) return alert("Playlist not found");
  if (!playlists[p].includes(songIndex)) {
    playlists[p].push(songIndex);
    alert(`"${songs[songIndex].songName}" added to "${p}"`);
  } else {
    alert("Song already in playlist");
  }
}

function playPlaylist(p) {
  if (!playlists[p] || playlists[p].length === 0) return alert("Playlist empty");

  currentPlaylist = p;
  playlistPointer = 0;
  playSongByIndex(playlists[p][playlistPointer]);
}

function removePlaylist(p) {
  delete playlists[p];
  renderPlaylists();
}

// ================= PAUSE =================
function pauseSong() {
  audioElement.pause();
  masterPlay.classList.replace("fa-pause-circle", "fa-play-circle");
  gif.style.opacity = 0;

  // Reset current song icon
  document.getElementById(songIndex)?.classList.replace("fa-pause-circle", "fa-play-circle");

  // Reset playlist button if playing from playlist
  if (currentPlaylist) {
    const playlistBtn = document.querySelector(
      `#playlistList li:nth-child(${Object.keys(playlists).indexOf(currentPlaylist) + 1}) button.playBtn`
    );
    if (playlistBtn) playlistBtn.innerText = "▶";
  }
}

// ================= PLAYLIST TOGGLE FUNCTION =================
function togglePlaylist(playlistName, btn) {
  const playlist = playlists[playlistName];
  if (!playlist || playlist.length === 0) return alert("Playlist empty");

  if (currentPlaylist === playlistName && !audioElement.paused) {
    // Pause current song
    pauseSong();
  } else {
    // Start playlist from first song or resume current
    currentPlaylist = playlistName;
    if (songIndex !== playlist[playlistPointer]) {
      playlistPointer = 0;
      playSongByIndex(playlist[playlistPointer]);
    } else {
      audioElement.play();
      btn.innerText = "⏸";
      masterPlay.classList.replace("fa-play-circle", "fa-pause-circle");
      gif.style.opacity = 1;
      document.getElementById(songIndex)?.classList.replace("fa-play-circle", "fa-pause-circle");
    }
  }

  // Reset other playlist buttons
  const allBtns = document.querySelectorAll("#playlistList button.playBtn");
  allBtns.forEach(b => { if (b !== btn) b.innerText = "▶"; });
}

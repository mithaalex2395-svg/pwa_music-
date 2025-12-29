import './style.css'
import { registerSW } from 'virtual:pwa-register'
import { AudioManager } from './audio/AudioManager.js'

// Register Service Worker
const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm('New content available. Reload?')) {
      updateSW(true)
    }
  },
  onOfflineReady() {
    console.log('App ready to work offline')
  },
})

// Initialize App Structure
document.querySelector('#app').innerHTML = `
  <!-- Home Screen -->
  <div id="screen-home" class="screen screen-active">
    <header>
      <h1 class="text-gold">Malayali BG Music</h1>
      <p style="text-align: center; color: var(--color-text-sub); font-size: 0.95rem;">Select an ambiance</p>
    </header>
    
    <main>
      <div class="grid-container">
        <!-- Wedding: Rings -->
        <button class="context-btn" data-context="wedding">
          <div class="icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="8" cy="12" r="6" stroke="url(#goldGradient)"/>
              <circle cx="16" cy="12" r="6" stroke="url(#goldGradient)"/>
              <path d="M12 8a4 4 0 0 1 0 8" stroke="url(#goldGradient)"/>
              <defs>
                <linearGradient id="goldGradient" x1="0" y1="0" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#bf953f" />
                  <stop offset="50%" stop-color="#fcf6ba" />
                  <stop offset="100%" stop-color="#aa771c" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span class="label">Wedding</span>
        </button>

        <!-- Housewarming: Home -->
        <button class="context-btn" data-context="housewarming">
          <div class="icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 10L12 3l9 7v11h-18z" stroke="url(#goldGradient)"/>
              <path d="M9 21V13h6v8" stroke="url(#goldGradient)"/>
            </svg>
          </div>
          <span class="label">Housewarming</span>
        </button>

        <!-- Devotional: Lamp (Nilavilakku Abstract) -->
        <button class="context-btn" data-context="devotional">
          <div class="icon">
             <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2v6" stroke="url(#goldGradient)"/> <!-- Wick -->
              <path d="M8 8h8" stroke="url(#goldGradient)"/> <!-- Flame base -->
              <path d="M6 14c0-2 2-4 6-4s6 2 6 4" stroke="url(#goldGradient)"/> <!-- Top bowl -->
              <path d="M12 14v8" stroke="url(#goldGradient)"/> <!-- Stick -->
              <path d="M5 22h14" stroke="url(#goldGradient)"/> <!-- Base -->
            </svg>
          </div>
          <span class="label">Devotional</span>
        </button>

        <!-- Festive: Drum (Chenda Abstract) -->
        <button class="context-btn" data-context="festive">
          <div class="icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 4h10v16h-10z" stroke="url(#goldGradient)"/>
              <path d="M7 8h10" stroke="url(#goldGradient)"/>
              <path d="M7 16h10" stroke="url(#goldGradient)"/>
              <path d="M5 6l2-2" stroke="url(#goldGradient)"/>
              <path d="M17 4l2 2" stroke="url(#goldGradient)"/>
            </svg>
          </div>
          <span class="label">Festive</span>
        </button>
      </div>
    </main>
  </div>

  <!-- Player Screen -->
  <div id="screen-player" class="screen screen-hidden">
    <div class="player-header">
      <button id="back-btn" class="back-btn">←</button>
      <span class="player-title text-gold">Now Playing</span>
      <div style="width: 24px;"></div> <!-- Spacer -->
    </div>

    <div class="visualization">
      <!-- Multi-Layered Waves -->
      <div class="wave wave-1"></div>
      <div class="wave wave-2"></div>
      <div class="wave wave-3"></div>
    </div>

    <div class="player-controls-container">
      <button id="play-pause-btn" class="play-pause-large" aria-label="Play">
        <span class="icon">▶️</span>
      </button>

      <div class="energy-switcher">
        <button class="energy-option" data-energy="low">Low</button>
        <button class="energy-option active" data-energy="medium">Medium</button>
        <button class="energy-option" data-energy="high">High</button>
      </div>
    </div>
  </div>
`

// Setup Audio
const audioManager = new AudioManager();

// State
let currentContext = null;
let currentEnergy = 'medium';
let isPlaying = false;

// UI Elements
const screenHome = document.getElementById('screen-home');
const screenPlayer = document.getElementById('screen-player');
const contextBtns = document.querySelectorAll('.context-btn');
const energyBtns = document.querySelectorAll('.energy-option');
const playBtn = document.getElementById('play-pause-btn');
const backBtn = document.getElementById('back-btn');
const playIcon = playBtn.querySelector('.icon');
const playerTitle = document.querySelector('.player-title');

// Helper: Toggle Screens
function showScreen(screenName) {
  if (screenName === 'player') {
    screenHome.classList.remove('screen-active');
    screenHome.classList.add('screen-hidden');
    screenPlayer.classList.remove('screen-hidden');
    screenPlayer.classList.add('screen-active');
  } else {
    screenPlayer.classList.remove('screen-active');
    screenPlayer.classList.add('screen-hidden');
    screenHome.classList.remove('screen-hidden');
    screenHome.classList.add('screen-active');
  }
}

// Helper: Update UI State
function updateUI() {
  // Update Energy Buttons
  energyBtns.forEach(btn => {
    if (btn.dataset.energy === currentEnergy) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Play Button Icon
  if (playIcon) {
    playIcon.textContent = isPlaying ? '⏸️' : '▶️';
  }

  // Update Title
  if (currentContext) {
    playerTitle.textContent = currentContext.charAt(0).toUpperCase() + currentContext.slice(1);
  }
}

// Event Listeners: Context Selection
contextBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const newContext = btn.dataset.context;
    // Set Context
    currentContext = newContext;
    audioManager.setContext(newContext); // Notify Audio Manager
    console.log(`Context selected: ${currentContext}`);

    // Auto-navigate to player
    showScreen('player');
    updateUI();
  });
});

// Event Listeners: Energy Selection
energyBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const newEnergy = btn.dataset.energy;
    if (currentEnergy !== newEnergy) {
      currentEnergy = newEnergy;
      audioManager.setEnergy(newEnergy); // Notify Audio Manager
      console.log(`Energy changed to: ${currentEnergy}`);
      updateUI();
    }
  });
});

// Event Listener: Play/Pause
playBtn.addEventListener('click', async () => {
  if (!currentContext) return;

  if (!isPlaying) {
    try {
      await audioManager.resume();
      await audioManager.play();
      isPlaying = true;
      console.log('Playback started');
    } catch (err) {
      console.error('Audio start failed:', err);
    }
  } else {
    audioManager.pause();
    isPlaying = false;
    console.log('Playback paused');
  }
  updateUI();
});

// Event Listener: Back Button
backBtn.addEventListener('click', () => {
  showScreen('home');
});

// Initial UI Update
updateUI();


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

// Initialize App Structure (Concept A: Neo-Kerala Minimalist)
document.querySelector('#app').innerHTML = `
  <!-- Home Screen -->
  <div id="screen-home" class="screen">
    <header>
      <h1>Ambiance</h1>
    </header>
    
    <main>
      <div class="list-container">
        <!-- Wedding -->
        <button class="context-row" data-context="wedding">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="8" cy="12" r="6" stroke="#E6B800" stroke-width="1.5" />
              <circle cx="16" cy="12" r="6" stroke="#E6B800" stroke-width="1.5" />
              <path d="M12 9a3 3 0 0 1 0 6" stroke="#E6B800" stroke-width="1.5"/>
            </svg>
          </div>
          <span class="label">Wedding</span>
        </button>

        <!-- Housewarming -->
        <button class="context-row" data-context="housewarming">
          <div class="icon-wrapper">
             <svg viewBox="0 0 24 24" fill="none">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="#E6B800" stroke-width="1.5"/>
            </svg>
          </div>
          <span class="label">Housewarming</span>
        </button>

        <!-- Devotional -->
        <button class="context-row" data-context="devotional">
          <div class="icon-wrapper">
             <svg viewBox="0 0 24 24" fill="none">
               <path d="M12 2V6" stroke="#E6B800" stroke-width="1.5" stroke-linecap="round"/>
               <path d="M12 14V22" stroke="#E6B800" stroke-width="1.5" stroke-linecap="round"/>
               <path d="M5 22H19" stroke="#E6B800" stroke-width="1.5" stroke-linecap="round"/>
               <path d="M12 6C9.5 6 7 8 7 11C7 13 9.5 14 12 14C14.5 14 17 13 17 11C17 8 14.5 6 12 6Z" stroke="#E6B800" stroke-width="1.5"/>
             </svg>
          </div>
          <span class="label">Devotional</span>
        </button>

        <!-- Festive -->
        <button class="context-row" data-context="festive">
          <div class="icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#E6B800" stroke-width="1.5"/>
              <path d="M12 3V21" stroke="#E6B800" stroke-width="1.5"/>
              <path d="M6 6L18 18" stroke="#E6B800" stroke-width="1.5"/>
              <path d="M18 6L6 18" stroke="#E6B800" stroke-width="1.5"/>
            </svg>
          </div>
          <span class="label">Festive</span>
        </button>
      </div>
    </main>

    <!-- Floating Mini Player (Hidden Initially) -->
    <div id="mini-player" class="mini-player-bar hidden">
      <button id="bar-play-btn">▶️</button>
      <div class="bar-info" style="margin-left: 12px;">
        <span class="bar-title">Not Playing</span>
      </div>
    </div>
  </div>

  <!-- Player Screen -->
  <div id="screen-player" class="screen hidden">
    <div class="player-header">
      <button id="back-btn" class="back-btn">
       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
      </button>
    </div>

    <div class="visualization-area">
      <!-- Multi-Layered Waves (User Customization) -->
      <div class="wave wave-1"></div>
      <div class="wave wave-2"></div>
      <div class="wave wave-3"></div>
      
      <div style="position: absolute; z-index: 2;">
         <!-- Large Center Icon Dynamic based on context -->
         <span id="player-large-icon" style="font-size: 64px;">🎵</span>
      </div>
    </div>

    <div class="main-controls">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 id="player-track-name" style="font-size: 24px; font-weight: 700; color: black; margin-bottom: 4px;">Track Name</h2>
        <p id="player-energy-label" style="font-size: 16px; color: #8E8E93;">Medium Energy</p>
      </div>

      <div class="energy-segmented">
        <button class="energy-opt" data-energy="low">Low</button>
        <button class="energy-opt active" data-energy="medium">Medium</button>
        <button class="energy-opt" data-energy="high">High</button>
      </div>
      
      <div style="height: 32px;"></div>

      <button id="play-pause-btn" class="control-btn-large" aria-label="Play">
        <span>▶</span>
      </button>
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
const miniPlayer = document.getElementById('mini-player');
const contextBtns = document.querySelectorAll('.context-row');
const energyBtns = document.querySelectorAll('.energy-opt');
const playBtn = document.getElementById('play-pause-btn');
const barPlayBtn = document.getElementById('bar-play-btn');
const backBtn = document.getElementById('back-btn');

// Text Elements
const playerTrackName = document.getElementById('player-track-name');
const playerEnergyLabel = document.getElementById('player-energy-label');
const barTitle = document.querySelector('.bar-title');
const largeIcon = document.getElementById('player-large-icon');

// Icons Map
const ICONS = {
  wedding: '💍',
  housewarming: '🏠',
  devotional: '🙏',
  festive: '🎉'
};

// Helper: Toggle Screens
function showScreen(screenName) {
  if (screenName === 'player') {
    screenHome.classList.add('hidden');
    screenPlayer.classList.remove('hidden');
    miniPlayer.classList.add('hidden'); // Hide mini player when in full player
  } else {
    screenPlayer.classList.add('hidden');
    screenHome.classList.remove('hidden');
    if (currentContext) miniPlayer.classList.remove('hidden'); // Show mini player if playing
  }
}

// Helper: Update UI State
function updateUI() {
  // Update Context Buttons (Active State)
  contextBtns.forEach(btn => {
    if (btn.dataset.context === currentContext) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Energy Buttons
  energyBtns.forEach(btn => {
    if (btn.dataset.energy === currentEnergy) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Play Buttons
  const buttonText = isPlaying ? '⏸' : '▶';
  if (playBtn) playBtn.querySelector('span').textContent = buttonText;
  if (barPlayBtn) barPlayBtn.textContent = buttonText;

  // Update Texts
  if (currentContext) {
    const title = currentContext.charAt(0).toUpperCase() + currentContext.slice(1);
    if (playerTrackName) playerTrackName.textContent = title;
    if (barTitle) barTitle.textContent = title;
    if (playerEnergyLabel) playerEnergyLabel.textContent = `${currentEnergy.charAt(0).toUpperCase() + currentEnergy.slice(1)} Energy`;
    if (largeIcon) largeIcon.textContent = ICONS[currentContext];
  }
}

// Event Listeners: Context Selection (Row Click)
contextBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const newContext = btn.dataset.context;
    // Context Switch logic
    if (currentContext !== newContext) {
      currentContext = newContext;
      audioManager.setContext(newContext);
      console.log(`Context selected: ${currentContext}`);
    }

    // Navigate to player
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
      audioManager.setEnergy(newEnergy);
      updateUI();
    }
  });
});

// Play/Pause Logic
async function togglePlay() {
  if (!currentContext) return;

  if (!isPlaying) {
    try {
      await audioManager.resume();
      await audioManager.play();
      isPlaying = true;
    } catch (err) {
      console.error('Audio start failed:', err);
    }
  } else {
    audioManager.pause();
    isPlaying = false;
  }
  updateUI();
}

if (playBtn) playBtn.addEventListener('click', togglePlay);
if (barPlayBtn) barPlayBtn.addEventListener('click', (e) => {
  e.stopPropagation(); // Don't maximize player
  togglePlay();
});

// Mini Player Click -> Maximize
if (miniPlayer) miniPlayer.addEventListener('click', () => {
  showScreen('player');
});

// Back Button -> Minimize
if (backBtn) backBtn.addEventListener('click', () => {
  showScreen('home');
});

// Initial UI Update
updateUI();

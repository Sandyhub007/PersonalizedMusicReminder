/**
 * popup.js - Main JavaScript logic for the Music Break Reminder popup
 * 
 * This file handles all user interactions within the popup interface,
 * including test notifications, settings management, and status updates.
 * It communicates with the background service worker to manage extension state.
 */

// Timer state management
let timerState = {
  isRunning: false,
  isPaused: false,
  remainingSeconds: 0,
  totalSeconds: 0,
  intervalId: null
};

// Music recommendation state
let musicState = {
  currentMood: 'chill',
  currentRecommendation: null,
  isBreakTime: false,
  userPreferences: {}
};

// Wait for the DOM to be fully loaded before initializing
document.addEventListener('DOMContentLoaded', initializePopup);

/**
 * Initialize the popup interface and set up event listeners
 */
function initializePopup() {
  console.log('Music Break Reminder popup initialized');
  
  // Get references to important DOM elements
  const testNotificationBtn = document.getElementById('test-notification-btn');
  const statusText = document.getElementById('status-text');
  const breakIntervalInput = document.getElementById('break-interval');
  
  // Timer elements
  const startPauseBtn = document.getElementById('start-pause-btn');
  const resetBtn = document.getElementById('reset-btn');
  const skipBtn = document.getElementById('skip-btn');
  
  // Music elements
  const refreshSongBtn = document.getElementById('refresh-song');
  const savePreferenceBtn = document.getElementById('save-preference');
  const surpriseMeBtn = document.getElementById('surprise-me');
  
  // Spotify elements
  const setupSpotifyBtn = document.getElementById('setup-spotify-btn');
  const configureSpotifyBtn = document.getElementById('configure-spotify-btn');
  const connectSpotifyBtn = document.getElementById('connect-spotify-btn');
  const demoModeBtn = document.getElementById('demo-mode-btn');
  const disconnectSpotifyBtn = document.getElementById('disconnect-spotify-btn');
  const saveSpotifyConfigBtn = document.getElementById('save-spotify-config-btn');
  const cancelConfigBtn = document.getElementById('cancel-config-btn');
  const reconfigureSpotifyBtn = document.getElementById('reconfigure-spotify-btn');
  
  // Set up event listeners
  setupEventListeners(testNotificationBtn, breakIntervalInput, startPauseBtn, resetBtn, skipBtn, refreshSongBtn, savePreferenceBtn, surpriseMeBtn, setupSpotifyBtn, configureSpotifyBtn, connectSpotifyBtn, demoModeBtn, disconnectSpotifyBtn, saveSpotifyConfigBtn, cancelConfigBtn, reconfigureSpotifyBtn);
  
  // Load and display current settings
  loadCurrentSettings(breakIntervalInput);
  
  // Initialize timer display
  initializeTimer();
  
  // Initialize music recommendations
  initializeMusicRecommendations();
  
  // Initialize Spotify integration
  initializeSpotifyIntegration();
  
  // Update status display
  updateStatus(statusText);
}

/**
 * Set up all event listeners for popup interactions
 */
function setupEventListeners(testBtn, intervalInput, startPauseBtn, resetBtn, skipBtn, refreshSongBtn, savePreferenceBtn, surpriseMeBtn, setupSpotifyBtn, configureSpotifyBtn, connectSpotifyBtn, demoModeBtn, disconnectSpotifyBtn, saveSpotifyConfigBtn, cancelConfigBtn, reconfigureSpotifyBtn) {
  // Test notification button click handler
  testBtn.addEventListener('click', handleTestNotification);
  
  // Break interval input change handler - save settings when changed
  intervalInput.addEventListener('change', (event) => {
    const value = event.target.value.trim();
    if (value !== '') {
      saveBreakInterval(value);
      // Reset timer when interval changes
      resetTimer();
    }
  });
  
  // Timer control event listeners
  startPauseBtn.addEventListener('click', handleStartPause);
  resetBtn.addEventListener('click', resetTimer);
  skipBtn.addEventListener('click', skipToBreak);
  
  // Music control event listeners
  if (refreshSongBtn) refreshSongBtn.addEventListener('click', refreshCurrentSong);
  if (savePreferenceBtn) savePreferenceBtn.addEventListener('click', saveCurrentPreference);
  if (surpriseMeBtn) surpriseMeBtn.addEventListener('click', surpriseMe);
  
  // Spotify integration event listeners
  if (setupSpotifyBtn) setupSpotifyBtn.addEventListener('click', handleSetupSpotify);
  if (configureSpotifyBtn) configureSpotifyBtn.addEventListener('click', handleConfigureSpotify);
  if (connectSpotifyBtn) connectSpotifyBtn.addEventListener('click', handleConnectSpotify);
  if (demoModeBtn) demoModeBtn.addEventListener('click', handleDemoMode);
  if (disconnectSpotifyBtn) disconnectSpotifyBtn.addEventListener('click', handleDisconnectSpotify);
  if (saveSpotifyConfigBtn) saveSpotifyConfigBtn.addEventListener('click', handleSaveSpotifyConfig);
  if (cancelConfigBtn) cancelConfigBtn.addEventListener('click', handleCancelConfig);
  if (reconfigureSpotifyBtn) reconfigureSpotifyBtn.addEventListener('click', handleReconfigureSpotify);
  
  // Add visual feedback for button interactions
  testBtn.addEventListener('mousedown', () => {
    testBtn.style.transform = 'translateY(0)';
  });
}

/**
 * Handle test notification button click
 * Sends a test notification to verify the extension is working properly
 */
async function handleTestNotification() {
  const button = document.getElementById('test-notification-btn');
  const originalText = button.textContent;
  
  try {
    // Update button state to show processing
    button.textContent = 'Sending...';
    button.disabled = true;
    
    // Request notification permission if not already granted
    const permission = await requestNotificationPermission();
    
    if (permission === 'granted') {
      // Send the test notification via the background script
      await sendTestNotificationToBackground();
      
      // Show success feedback
      button.textContent = '✓ Sent!';
      button.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
      
      // Update status to show successful test
      updateStatusText('Test notification sent successfully');
      
    } else {
      // Handle permission denied case
      button.textContent = 'Permission Denied';
      button.style.background = 'linear-gradient(135deg, #dc3545 0%, #fd7e14 100%)';
      updateStatusText('Notification permission required');
    }
    
  } catch (error) {
    console.error('Error sending test notification:', error);
    button.textContent = 'Error';
    button.style.background = 'linear-gradient(135deg, #dc3545 0%, #fd7e14 100%)';
    updateStatusText('Error: Could not send notification');
  }
  
  // Reset button after 2 seconds
  setTimeout(() => {
    button.textContent = originalText;
    button.disabled = false;
    button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  }, 2000);
}

/**
 * Request notification permission from the user
 * @returns {Promise<string>} The permission status
 */
async function requestNotificationPermission() {
  console.log('Requesting notification permission...');
  
  if ('Notification' in window) {
    // Check current permission status
    const currentPermission = Notification.permission;
    console.log('Current permission status:', currentPermission);
    
    if (currentPermission === 'default') {
      // Only request if not yet determined
      const permission = await Notification.requestPermission();
      console.log('Permission request result:', permission);
      return permission;
    } else {
      console.log('Permission already determined:', currentPermission);
      return currentPermission;
    }
  } else {
    throw new Error('Notifications not supported in this browser');
  }
}

/**
 * Send test notification request to the background service worker
 * Uses Chrome extension messaging API to communicate with background script
 */
async function sendTestNotificationToBackground() {
  return new Promise((resolve, reject) => {
    // Send message to background script to create notification
    chrome.runtime.sendMessage({
      action: 'showTestNotification',
      title: 'Music Break Reminder Test',
      message: 'Your extension is working correctly! 🎵',
      timestamp: Date.now()
    }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else if (response && response.success) {
        resolve(response);
      } else {
        reject(new Error('Failed to send notification'));
      }
    });
  });
}

/**
 * Load current settings from Chrome storage and update UI
 */
async function loadCurrentSettings(intervalInput) {
  try {
    // Get stored settings using Chrome storage API
    const result = await chrome.storage.sync.get(['breakInterval']);
    const savedInterval = result.breakInterval || 25; // Default to 25 minutes
    
    // Update the input field with saved value
    intervalInput.value = savedInterval;
    
    console.log('Loaded settings:', { breakInterval: savedInterval });
  } catch (error) {
    console.error('Error loading settings:', error);
    // Use default value if loading fails
    intervalInput.value = 25;
  }
}

/**
 * Save break interval setting to Chrome storage
 * @param {number} interval - The break interval in minutes
 */
async function saveBreakInterval(interval) {
  try {
    // Convert to number and validate
    const numInterval = parseInt(interval);
    
    // Check if parsing was successful and value is valid
    if (isNaN(numInterval) || numInterval < 5 || numInterval > 120) {
      console.warn('Invalid break interval:', interval, 'parsed as:', numInterval);
      updateStatusText('Break interval must be between 5 and 120 minutes');
      return; // Don't save invalid values
    }
    
    // Save to Chrome storage
    await chrome.storage.sync.set({ breakInterval: numInterval });
    
    console.log('Break interval saved:', numInterval);
    updateStatusText(`Break interval updated to ${numInterval} minutes`);
    
    // Notify background script of setting change
    chrome.runtime.sendMessage({
      action: 'settingsUpdated',
      breakInterval: numInterval
    });
    
  } catch (error) {
    console.error('Error saving break interval:', error);
    updateStatusText('Error saving settings');
  }
}

/**
 * Update the status text in the popup
 * @param {string} message - The status message to display
 */
function updateStatusText(message) {
  const statusText = document.getElementById('status-text');
  if (statusText) {
    statusText.textContent = message;
    
    // Auto-reset status after 3 seconds
    setTimeout(() => {
      statusText.textContent = 'Ready to remind';
    }, 3000);
  }
}

/**
 * Update the overall status display
 * @param {HTMLElement} statusElement - The status text element
 */
function updateStatus(statusElement) {
  // Check if extension is properly loaded
  if (chrome.runtime && chrome.runtime.id) {
    statusElement.textContent = 'Ready to remind';
    
    // Get additional status from background script
    chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
      if (response && response.status) {
        statusElement.textContent = response.status;
      }
    });
  } else {
    statusElement.textContent = 'Extension not loaded properly';
  }
}

// ==================== TIMER FUNCTIONALITY ====================

/**
 * Initialize the timer with saved settings
 */
async function initializeTimer() {
  try {
    // Load saved timer state and break interval
    const result = await chrome.storage.sync.get(['breakInterval', 'timerState', 'timerStartTime']);
    const breakInterval = result.breakInterval || 25;
    const savedState = result.timerState;
    const timerStartTime = result.timerStartTime;
    
    // Initialize timer with break interval
    timerState.totalSeconds = breakInterval * 60;
    
    if (savedState && savedState.isRunning && !savedState.isPaused && timerStartTime) {
      // Calculate elapsed time since popup was closed
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - timerStartTime) / 1000);
      const remainingTime = Math.max(0, (savedState.totalSeconds || timerState.totalSeconds) - elapsedSeconds);
      
      timerState.remainingSeconds = remainingTime;
      timerState.totalSeconds = savedState.totalSeconds || timerState.totalSeconds;
      timerState.isRunning = remainingTime > 0;
      timerState.isPaused = false;
      
      console.log(`Timer restored: ${elapsedSeconds}s elapsed, ${remainingTime}s remaining`);
      
      // Check if timer should have completed while popup was closed
      if (remainingTime <= 0) {
        handleTimerComplete();
        return;
      }
    } else {
      // Use saved state or defaults
      timerState.remainingSeconds = savedState?.remainingSeconds || timerState.totalSeconds;
      timerState.isRunning = savedState?.isRunning || false;
      timerState.isPaused = savedState?.isPaused || false;
    }
    
    // Update display
    updateTimerDisplay();
    updateTimerControls();
    updateTimerSectionClass();
    
    // Resume timer if it was running
    if (timerState.isRunning && !timerState.isPaused && timerState.remainingSeconds > 0) {
      startTimerInterval();
    }
    
    console.log('Timer initialized:', timerState);
  } catch (error) {
    console.error('Error initializing timer:', error);
    // Fallback to default state
    timerState.totalSeconds = 25 * 60;
    timerState.remainingSeconds = timerState.totalSeconds;
    updateTimerDisplay();
  }
}

/**
 * Handle start/pause button click
 */
function handleStartPause() {
  if (!timerState.isRunning) {
    // Start timer
    startTimer();
  } else if (timerState.isPaused) {
    // Resume timer
    resumeTimer();
  } else {
    // Pause timer
    pauseTimer();
  }
}

/**
 * Start the break timer
 */
function startTimer() {
  timerState.isRunning = true;
  timerState.isPaused = false;
  
  // Record start time for persistence calculations
  const startTime = Date.now();
  chrome.storage.sync.set({ timerStartTime: startTime });
  
  // Start the countdown interval
  startTimerInterval();
  
  // Update UI
  updateTimerControls();
  updateTimerSectionClass();
  updateStatusText('Break timer started');
  
  // Save state
  saveTimerState();
  
  console.log('Timer started at:', new Date(startTime));
}

/**
 * Pause the running timer
 */
function pauseTimer() {
  timerState.isPaused = true;
  
  // Clear the interval
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
  }
  
  // Update UI
  updateTimerControls();
  updateTimerSectionClass();
  updateStatusText('Timer paused');
  
  // Save state
  saveTimerState();
  
  console.log('Timer paused');
}

/**
 * Resume the paused timer
 */
function resumeTimer() {
  timerState.isPaused = false;
  
  // Update start time for persistence (subtract time already elapsed)
  const now = Date.now();
  const adjustedStartTime = now - ((timerState.totalSeconds - timerState.remainingSeconds) * 1000);
  chrome.storage.sync.set({ timerStartTime: adjustedStartTime });
  
  // Restart the interval
  startTimerInterval();
  
  // Update UI
  updateTimerControls();
  updateTimerSectionClass();
  updateStatusText('Timer resumed');
  
  // Save state
  saveTimerState();
  
  console.log('Timer resumed');
}

/**
 * Reset the timer to initial state
 */
async function resetTimer() {
  // Stop any running timer
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
  }
  
  // Reset state
  timerState.isRunning = false;
  timerState.isPaused = false;
  
  // Get current break interval and reset time
  try {
    const result = await chrome.storage.sync.get(['breakInterval']);
    const breakInterval = result.breakInterval || 25;
    timerState.totalSeconds = breakInterval * 60;
    timerState.remainingSeconds = timerState.totalSeconds;
  } catch (error) {
    console.error('Error getting break interval:', error);
    timerState.totalSeconds = 25 * 60;
    timerState.remainingSeconds = timerState.totalSeconds;
  }
  
  // Update UI
  updateTimerDisplay();
  updateTimerControls();
  updateTimerSectionClass();
  updateStatusText('Timer reset');
  
  // Save state
  saveTimerState();
  
  console.log('Timer reset');
}

/**
 * Skip to break time immediately
 */
function skipToBreak() {
  // Stop timer if running
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
  }
  
  // Set timer to break state
  timerState.remainingSeconds = 0;
  timerState.isRunning = false;
  timerState.isPaused = false;
  
  // Trigger break notification
  chrome.runtime.sendMessage({
    action: 'showBreakNotification',
    title: 'Break Time! 🎵',
    message: 'Time for your music break. Relax and recharge!'
  });
  
  // Show music recommendations
  showMusicRecommendations();
  
  // Update UI to show break time
  updateTimerDisplay();
  updateTimerControls();
  updateTimerSectionClass();
  updateStatusText('Break started manually - enjoy your music! 🎵');
  
  // Save state
  saveTimerState();
  
  // Auto-reset for next cycle after a longer delay (30 seconds)
  setTimeout(() => {
    hideMusicRecommendations();
    resetTimer();
    updateStatusText('Ready for next work session');
  }, 30000);
  
  console.log('Skipped to break - will reset in 30 seconds');
}

/**
 * Start the timer countdown interval
 */
function startTimerInterval() {
  // Clear any existing interval
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
  }
  
  // Start new interval that runs every second
  timerState.intervalId = setInterval(() => {
    timerState.remainingSeconds--;
    
    // Update display
    updateTimerDisplay();
    updateProgressBar();
    
    // Check if timer finished
    if (timerState.remainingSeconds <= 0) {
      handleTimerComplete();
    }
    
    // Save state periodically (every 10 seconds to avoid too many writes)
    if (timerState.remainingSeconds % 10 === 0) {
      saveTimerState();
    }
  }, 1000);
}

/**
 * Handle timer completion
 */
function handleTimerComplete() {
  // Stop the timer
  clearInterval(timerState.intervalId);
  timerState.intervalId = null;
  timerState.isRunning = false;
  timerState.isPaused = false;
  timerState.remainingSeconds = 0;
  
  // Show break notification
  chrome.runtime.sendMessage({
    action: 'showBreakNotification',
    title: '🎵 Break Time!',
    message: 'Time for your music break. Relax and recharge!'
  });
  
  // Show music recommendations
  showMusicRecommendations();
  
  // Update UI
  updateTimerDisplay();
  updateTimerControls();
  updateTimerSectionClass();
  updateStatusText('Break time! Enjoy your music 🎵');
  
  // Save completed state
  saveTimerState();
  
  // Reset for next cycle after 30 seconds (longer than before)
  setTimeout(() => {
    hideMusicRecommendations();
    resetTimer();
    updateStatusText('Ready for next work session');
  }, 30000);
  
  console.log('Timer completed - break time for 30 seconds!');
}

/**
 * Update the timer display (minutes:seconds)
 */
function updateTimerDisplay() {
  const minutes = Math.floor(timerState.remainingSeconds / 60);
  const seconds = timerState.remainingSeconds % 60;
  
  const minutesElement = document.getElementById('timer-minutes');
  const secondsElement = document.getElementById('timer-seconds');
  
  if (minutesElement && secondsElement) {
    minutesElement.textContent = minutes.toString().padStart(2, '0');
    secondsElement.textContent = seconds.toString().padStart(2, '0');
  }
  
  // Update progress bar
  updateProgressBar();
}

/**
 * Update the progress bar based on remaining time
 */
function updateProgressBar() {
  const progressBar = document.getElementById('progress-bar');
  if (progressBar && timerState.totalSeconds > 0) {
    const progress = (timerState.remainingSeconds / timerState.totalSeconds) * 100;
    progressBar.style.width = `${Math.max(0, progress)}%`;
  }
}

/**
 * Update timer control buttons based on current state
 */
function updateTimerControls() {
  const startPauseBtn = document.getElementById('start-pause-btn');
  const btnText = document.getElementById('timer-btn-text');
  
  if (!startPauseBtn || !btnText) return;
  
  if (!timerState.isRunning) {
    btnText.textContent = 'Start Timer';
    startPauseBtn.className = 'timer-btn primary';
  } else if (timerState.isPaused) {
    btnText.textContent = 'Resume';
    startPauseBtn.className = 'timer-btn primary';
  } else {
    btnText.textContent = 'Pause';
    startPauseBtn.className = 'timer-btn primary';
  }
}

/**
 * Update timer section CSS class based on state
 */
function updateTimerSectionClass() {
  const timerSection = document.querySelector('.timer-section');
  if (!timerSection) return;
  
  // Remove all state classes
  timerSection.classList.remove('running', 'paused', 'break-time');
  
  // Add appropriate class
  if (timerState.remainingSeconds <= 0) {
    timerSection.classList.add('break-time');
  } else if (timerState.isRunning && !timerState.isPaused) {
    timerSection.classList.add('running');
  } else if (timerState.isPaused) {
    timerSection.classList.add('paused');
  }
}

/**
 * Save timer state to Chrome storage
 */
async function saveTimerState() {
  try {
    await chrome.storage.sync.set({ 
      timerState: {
        isRunning: timerState.isRunning,
        isPaused: timerState.isPaused,
        remainingSeconds: timerState.remainingSeconds,
        totalSeconds: timerState.totalSeconds
      }
    });
  } catch (error) {
    console.error('Error saving timer state:', error);
  }
}

// ==================== MUSIC RECOMMENDATIONS ====================

/**
 * Initialize music recommendations system
 */
async function initializeMusicRecommendations() {
  try {
    // Load user preferences
    const result = await chrome.storage.sync.get(['musicPreferences']);
    musicState.userPreferences = result.musicPreferences || { favoriteGenre: 'chill' };
    musicState.currentMood = musicState.userPreferences.favoriteGenre || 'chill';
    
    // Create mood tabs
    createMoodTabs();
    
    console.log('Music recommendations initialized:', musicState);
  } catch (error) {
    console.error('Error initializing music recommendations:', error);
  }
}

/**
 * Create mood selection tabs
 */
function createMoodTabs() {
  const moodTabsContainer = document.getElementById('mood-tabs');
  if (!moodTabsContainer) return;
  
  const moods = getAllMoods();
  moodTabsContainer.innerHTML = '';
  
  moods.forEach(mood => {
    const tab = document.createElement('div');
    tab.className = `mood-tab ${mood.key === musicState.currentMood ? 'active' : ''}`;
    tab.dataset.mood = mood.key;
    tab.innerHTML = `${mood.icon} ${mood.name}`;
    tab.title = mood.description;
    
    tab.addEventListener('click', () => selectMood(mood.key));
    moodTabsContainer.appendChild(tab);
  });
}

/**
 * Select a specific mood and update recommendations
 */
function selectMood(moodKey) {
  musicState.currentMood = moodKey;
  
  // Update active tab
  document.querySelectorAll('.mood-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.mood === moodKey);
  });
  
  // Load new recommendations
  loadMusicRecommendations();
  
  console.log('Selected mood:', moodKey);
}

/**
 * Show music recommendations during break time
 */
function showMusicRecommendations() {
  const musicSection = document.getElementById('music-section');
  if (!musicSection) return;
  
  musicState.isBreakTime = true;
  
  // Show the music section with animation
  musicSection.classList.remove('hidden');
  musicSection.classList.add('show');
  
  // Load recommendations for current mood
  loadMusicRecommendations();
  
  console.log('Music recommendations shown');
}

/**
 * Hide music recommendations
 */
function hideMusicRecommendations() {
  const musicSection = document.getElementById('music-section');
  if (!musicSection) return;
  
  musicState.isBreakTime = false;
  
  // Hide the music section
  musicSection.classList.add('hidden');
  musicSection.classList.remove('show');
  
  console.log('Music recommendations hidden');
}

/**
 * Load music recommendations for current mood
 */
function loadMusicRecommendations() {
  const breakDuration = Math.floor(timerState.totalSeconds / 60);
  const recommendation = getMusicRecommendation(musicState.currentMood, breakDuration);
  
  if (!recommendation) {
    console.error('No recommendation found for mood:', musicState.currentMood);
    return;
  }
  
  musicState.currentRecommendation = recommendation;
  
  // Display current recommendation
  displayCurrentRecommendation(recommendation);
  
  // Display additional recommendations
  displayAdditionalRecommendations(recommendation);
  
  console.log('Loaded recommendations for:', musicState.currentMood, recommendation);
}

/**
 * Display the main current recommendation
 */
function displayCurrentRecommendation(recommendation) {
  const randomSong = getRandomSong(musicState.currentMood);
  if (!randomSong) return;
  
  // Update song information
  const songTitle = document.getElementById('song-title');
  const songArtist = document.getElementById('song-artist');
  const songDescription = document.getElementById('song-description');
  const spotifyLink = document.getElementById('spotify-link');
  const appleLink = document.getElementById('apple-link');
  const spotifyName = document.getElementById('spotify-name');
  const appleName = document.getElementById('apple-name');
  
  if (songTitle) songTitle.textContent = randomSong.title;
  if (songArtist) songArtist.textContent = `by ${randomSong.artist}`;
  if (songDescription) songDescription.textContent = randomSong.description;
  
  // Update platform links
  if (randomSong.platforms) {
    if (spotifyLink && randomSong.platforms.spotify) {
      spotifyLink.href = randomSong.platforms.spotify.url;
      if (spotifyName) spotifyName.textContent = `🎵 ${randomSong.platforms.spotify.name}`;
    }
    
    if (appleLink && randomSong.platforms.apple) {
      appleLink.href = randomSong.platforms.apple.url;
      if (appleName) appleName.textContent = `🍎 ${randomSong.platforms.apple.name}`;
    }
  }
}

/**
 * Display additional recommendations from the same mood
 */
function displayAdditionalRecommendations(recommendation) {
  const recommendationList = document.getElementById('recommendation-list');
  if (!recommendationList) return;
  
  recommendationList.innerHTML = '';
  
  // Show up to 3 additional recommendations
  const additionalRecs = recommendation.recommendations.slice(0, 3);
  
  additionalRecs.forEach(song => {
    const item = document.createElement('div');
    item.className = 'recommendation-item';
    
    // Create platform buttons for additional recommendations
    const platformButtons = song.platforms ? `
      <div class="recommendation-platforms">
        <button class="rec-platform-btn spotify" onclick="window.open('${song.platforms.spotify.url}', '_blank')">
          🎵 Spotify
        </button>
        <button class="rec-platform-btn apple" onclick="window.open('${song.platforms.apple.url}', '_blank')">
          🍎 Apple
        </button>
      </div>
    ` : '';
    
    item.innerHTML = `
      <div class="recommendation-info">
        <h5>${song.title}</h5>
        <p>${song.artist} • ${song.duration}</p>
        <p class="rec-description">${song.description}</p>
      </div>
      ${platformButtons}
    `;
    
    recommendationList.appendChild(item);
  });
}

/**
 * Refresh current song recommendation
 */
function refreshCurrentSong() {
  const recommendation = getMusicRecommendation(musicState.currentMood);
  if (recommendation) {
    displayCurrentRecommendation(recommendation);
    updateStatusText('New song recommendation loaded! 🎵');
  }
}

/**
 * Save current music preference
 */
async function saveCurrentPreference() {
  try {
    musicState.userPreferences.favoriteGenre = musicState.currentMood;
    musicState.userPreferences.lastSaved = Date.now();
    
    await chrome.storage.sync.set({ musicPreferences: musicState.userPreferences });
    
    updateStatusText(`Saved ${musicState.currentMood} as your favorite! 💾`);
    console.log('Music preference saved:', musicState.userPreferences);
  } catch (error) {
    console.error('Error saving music preference:', error);
    updateStatusText('Error saving preference');
  }
}

/**
 * Surprise me with random mood and song
 */
function surpriseMe() {
  const moods = getAllMoods();
  const randomMood = moods[Math.floor(Math.random() * moods.length)];
  
  selectMood(randomMood.key);
  updateStatusText(`Surprise! Trying ${randomMood.name} music 🎲`);
}

// ==================== SPOTIFY INTEGRATION ====================

/**
 * Initialize Spotify integration
 */
async function initializeSpotifyIntegration() {
  try {
    // Check if Spotify is already connected
    const result = await chrome.storage.sync.get([
      'spotifyAccessToken', 
      'spotifyUserProfile', 
      'spotifyUserPlaylists',
      'spotifyClientId'
    ]);
    
    if (result.spotifyAccessToken && result.spotifyUserProfile) {
      // Show connected state
      showSpotifyConnectedState(result.spotifyUserProfile, result.spotifyUserPlaylists || []);
    } else if (result.spotifyClientId) {
      // Show ready to connect state
      showSpotifyReadyState();
    } else {
      // Show not configured state
      showSpotifyNotConfiguredState();
    }
    
    console.log('Spotify integration initialized');
  } catch (error) {
    console.error('Error initializing Spotify integration:', error);
    showSpotifyNotConfiguredState();
  }
}

/**
 * Handle setup Spotify button click
 */
function handleSetupSpotify() {
  // Open the setup guide
  chrome.tabs.create({ 
    url: chrome.runtime.getURL('SPOTIFY_SETUP.md'),
    active: true 
  });
}

/**
 * Handle configure Spotify button click
 */
function handleConfigureSpotify() {
  showSpotifyConfigForm();
}

/**
 * Handle save Spotify config button click
 */
async function handleSaveSpotifyConfig() {
  const clientIdInput = document.getElementById('spotify-client-id');
  const clientSecretInput = document.getElementById('spotify-client-secret');
  const button = document.getElementById('save-spotify-config-btn');
  
  const clientId = clientIdInput.value.trim();
  const clientSecret = clientSecretInput.value.trim();
  
  if (!clientId || !clientSecret) {
    updateStatusText('Please enter both Client ID and Client Secret');
    return;
  }
  
  const originalText = button.textContent;
  
  try {
    button.textContent = 'Saving...';
    button.disabled = true;
    
    // Save credentials
    await chrome.storage.sync.set({
      spotifyClientId: clientId,
      spotifyClientSecret: clientSecret
    });
    
    // Clear form
    clientIdInput.value = '';
    clientSecretInput.value = '';
    
    // Show ready state
    showSpotifyReadyState();
    updateStatusText('Spotify credentials saved! Ready to connect 🎵');
    
  } catch (error) {
    console.error('Error saving Spotify config:', error);
    updateStatusText('Error saving credentials');
    
    button.textContent = originalText;
    button.disabled = false;
  }
}

/**
 * Handle cancel config button click
 */
function handleCancelConfig() {
  // Clear form
  document.getElementById('spotify-client-id').value = '';
  document.getElementById('spotify-client-secret').value = '';
  
  // Show not configured state
  showSpotifyNotConfiguredState();
}

/**
 * Handle reconfigure Spotify button click
 */
function handleReconfigureSpotify() {
  showSpotifyConfigForm();
}

/**
 * Handle Spotify connection button click (real authentication)
 */
async function handleConnectSpotify() {
  const button = document.getElementById('connect-spotify-btn');
  const originalText = button.textContent;
  
  try {
    // Show connecting state
    button.textContent = 'Connecting...';
    button.disabled = true;
    button.style.background = '#6c757d';
    
    // Use real Spotify authentication
    const success = await authenticateSpotify();
    
    if (success) {
      // Show success state
      button.textContent = '✅ Connected!';
      button.style.background = '#28a745';
      
      // Get the updated user data
      const result = await chrome.storage.sync.get(['spotifyUserProfile', 'spotifyUserPlaylists']);
      
      // Update UI to show connected state
      setTimeout(() => {
        showSpotifyConnectedState(result.spotifyUserProfile, result.spotifyUserPlaylists || []);
        updateStatusText('Successfully connected to your Spotify account! 🎵');
      }, 1000);
      
    } else {
      throw new Error('Authentication failed');
    }
    
  } catch (error) {
    console.error('Error connecting to Spotify:', error);
    button.textContent = 'Connection Failed';
    button.style.background = '#dc3545';
    
    setTimeout(() => {
      button.textContent = originalText;
      button.disabled = false;
      button.style.background = '#1DB954';
    }, 2000);
    
    updateStatusText(`Failed to connect: ${error.message}`);
  }
}

/**
 * Handle demo mode button click
 */
async function handleDemoMode() {
  const button = document.getElementById('demo-mode-btn');
  const originalText = button.textContent;
  
  try {
    button.textContent = 'Setting up demo...';
    button.disabled = true;
    
    // Set up demo mode
    const demoProfile = {
      id: 'demo_user',
      display_name: 'Demo User',
      email: 'demo@example.com'
    };
    
    const demoPlaylists = [
      {
        id: 'demo_chill',
        name: 'My Chill Vibes',
        description: 'Perfect for relaxing breaks',
        tracks: { total: 25 },
        mood: 'chill'
      },
      {
        id: 'demo_focus',
        name: 'Focus Flow',
        description: 'Instrumental music for concentration',
        tracks: { total: 30 },
        mood: 'focus'
      },
      {
        id: 'demo_energetic',
        name: 'Energy Boost',
        description: 'Upbeat tracks to energize',
        tracks: { total: 20 },
        mood: 'energetic'
      }
    ];
    
    // Save demo data
    await chrome.storage.sync.set({
      spotifyAccessToken: 'demo_token',
      spotifyUserProfile: demoProfile,
      spotifyUserPlaylists: demoPlaylists,
      spotifyIsDemo: true
    });
    
    // Show connected state
    setTimeout(() => {
      showSpotifyConnectedState(demoProfile, demoPlaylists);
      updateStatusText('Demo mode activated! Try the enhanced break notifications 🎵');
    }, 1000);
    
  } catch (error) {
    console.error('Error setting up demo mode:', error);
    button.textContent = 'Demo Failed';
    
    setTimeout(() => {
      button.textContent = originalText;
      button.disabled = false;
    }, 2000);
  }
}

/**
 * Handle disconnect Spotify button click
 */
async function handleDisconnectSpotify() {
  const button = document.getElementById('disconnect-spotify-btn');
  const originalText = button.textContent;
  
  try {
    button.textContent = 'Disconnecting...';
    button.disabled = true;
    
    // Clear stored data
    await chrome.storage.sync.remove([
      'spotifyAccessToken',
      'spotifyRefreshToken',
      'spotifyTokenExpiry',
      'spotifyUserProfile',
      'spotifyUserPlaylists',
      'spotifyIsDemo'
    ]);
    
    // Show disconnected state
    setTimeout(() => {
      showSpotifyDisconnectedState();
      updateStatusText('Disconnected from Spotify');
    }, 500);
    
  } catch (error) {
    console.error('Error disconnecting from Spotify:', error);
    button.textContent = 'Error';
    
    setTimeout(() => {
      button.textContent = originalText;
      button.disabled = false;
    }, 2000);
  }
}

/**
 * Show Spotify not configured state
 */
function showSpotifyNotConfiguredState() {
  hideAllSpotifyStates();
  const notConfiguredDiv = document.getElementById('spotify-not-configured');
  if (notConfiguredDiv) {
    notConfiguredDiv.classList.remove('hidden');
  }
}

/**
 * Show Spotify configuration form
 */
function showSpotifyConfigForm() {
  hideAllSpotifyStates();
  const configFormDiv = document.getElementById('spotify-config-form');
  if (configFormDiv) {
    configFormDiv.classList.remove('hidden');
  }
}

/**
 * Show Spotify ready to connect state
 */
function showSpotifyReadyState() {
  hideAllSpotifyStates();
  const readyDiv = document.getElementById('spotify-ready');
  if (readyDiv) {
    readyDiv.classList.remove('hidden');
  }
}

/**
 * Show Spotify connected state
 */
function showSpotifyConnectedState(userProfile, playlists) {
  hideAllSpotifyStates();
  const connectedDiv = document.getElementById('spotify-connected');
  const userNameSpan = document.getElementById('spotify-user-name');
  const playlistsCountSpan = document.getElementById('playlists-count');
  
  if (connectedDiv) {
    connectedDiv.classList.remove('hidden');
    
    if (userNameSpan && userProfile) {
      userNameSpan.textContent = userProfile.display_name || 'Spotify User';
    }
    
    if (playlistsCountSpan && playlists) {
      playlistsCountSpan.textContent = playlists.length;
    }
  }
}

/**
 * Hide all Spotify state divs
 */
function hideAllSpotifyStates() {
  const stateIds = [
    'spotify-not-configured',
    'spotify-config-form', 
    'spotify-ready',
    'spotify-connected'
  ];
  
  stateIds.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.classList.add('hidden');
    }
  });
}

/**
 * Demo authentication function
 */
async function authenticateSpotifyDemo() {
  // Simulate authentication delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  return true;
}

/**
 * Get demo user profile
 */
async function getUserProfileDemo() {
  const profile = {
    id: 'demo_user_' + Date.now(),
    display_name: 'Music Lover',
    email: 'demo@musiclover.com',
    followers: { total: 42 }
  };
  
  await chrome.storage.sync.set({ spotifyUserProfile: profile });
  return profile;
}

/**
 * Get demo user playlists
 */
async function getUserPlaylistsDemo() {
  const playlists = [
    {
      id: 'playlist_chill',
      name: 'Chill Vibes',
      description: 'Perfect for relaxing breaks',
      tracks: { total: 28 },
      mood: 'chill'
    },
    {
      id: 'playlist_focus',
      name: 'Deep Focus',
      description: 'Instrumental tracks for productivity',
      tracks: { total: 35 },
      mood: 'focus'
    },
    {
      id: 'playlist_energy',
      name: 'Energy Boost',
      description: 'Upbeat music to energize your breaks',
      tracks: { total: 22 },
      mood: 'energetic'
    },
    {
      id: 'playlist_mixed',
      name: 'Daily Mix',
      description: 'Your personalized mix',
      tracks: { total: 50 },
      mood: 'mixed'
    }
  ];
  
  await chrome.storage.sync.set({ spotifyUserPlaylists: playlists });
  return playlists;
}
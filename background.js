/**
 * background.js - Service Worker for Music Break Reminder Chrome Extension
 * 
 * This is the background service worker that runs independently of the popup.
 * It handles extension lifecycle events, manages notifications, alarms, and
 * maintains the core logic for break reminders and music recommendations.
 * 
 * Key responsibilities:
 * - Extension installation and initialization
 * - Managing break reminder alarms
 * - Handling notification requests
 * - Storing and retrieving user preferences
 * - Communication with popup and content scripts
 */

// Global extension state
let extensionState = {
  isActive: false,
  currentBreakInterval: 25, // Default 25 minutes
  lastBreakTime: null,
  notificationsEnabled: false
};

/**
 * Extension Installation Handler
 * Triggered when the extension is first installed or updated
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('🎵 Music Break Reminder extension installed/updated');
  console.log('Installation details:', details);
  
  try {
    // Initialize default settings
    await initializeDefaultSettings();
    
    // Set up initial alarms if needed
    await setupBreakReminders();
    
    // Log successful initialization
    console.log('✅ Extension initialization completed successfully');
    
    // Update extension state
    extensionState.isActive = true;
    
  } catch (error) {
    console.error('❌ Error during extension initialization:', error);
  }
});

/**
 * Extension Startup Handler
 * Triggered when the browser starts up and the extension is enabled
 */
chrome.runtime.onStartup.addListener(async () => {
  console.log('🔄 Extension startup - restoring state');
  
  try {
    // Restore settings from storage
    await loadExtensionSettings();
    
    // Re-establish break reminder alarms
    await setupBreakReminders();
    
    extensionState.isActive = true;
    console.log('✅ Extension startup completed');
    
  } catch (error) {
    console.error('❌ Error during extension startup:', error);
  }
});

/**
 * Message Handler
 * Handles communication between popup, content scripts, and background
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Background received message:', message);
  
  // Handle different message types
  switch (message.action) {
    case 'showTestNotification':
      handleTestNotification(message, sendResponse);
      break;
      
    case 'showBreakNotification':
      handleBreakNotification(message, sendResponse);
      break;
      
    case 'getStatus':
      handleGetStatus(sendResponse);
      break;
      
    case 'settingsUpdated':
      handleSettingsUpdate(message, sendResponse);
      break;
      
    default:
      console.warn('Unknown message action:', message.action);
      sendResponse({ success: false, error: 'Unknown action' });
  }
  
  // Return true to indicate we'll send response asynchronously
  return true;
});

/**
 * Alarm Handler
 * Responds to scheduled alarms for break reminders
 */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log('⏰ Alarm triggered:', alarm.name);
  
  if (alarm.name === 'breakReminder') {
    await handleBreakReminder();
  } else if (alarm.name === 'snoozeBreak') {
    console.log('😴 Snooze alarm triggered - sending break reminder');
    await handleBreakReminder();
  }
});

/**
 * Notification Button Click Handler
 * Handles user interactions with notification buttons
 */
chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  console.log('🔔 Notification button clicked:', notificationId, buttonIndex);
  
  try {
    if (notificationId.startsWith('break-')) {
      await handleBreakNotificationClick(notificationId, buttonIndex);
    }
    
    // Clear the notification after handling
    chrome.notifications.clear(notificationId);
    
  } catch (error) {
    console.error('Error handling notification button click:', error);
  }
});

/**
 * Handle break notification button clicks
 */
async function handleBreakNotificationClick(notificationId, buttonIndex) {
  // Get the stored recommendation for this notification
  const result = await chrome.storage.local.get([`recommendation_${notificationId}`]);
  const recommendation = result[`recommendation_${notificationId}`];
  
  if (recommendation) {
    // Enhanced notification with song recommendation
    if (buttonIndex === 0) {
      // Play This Song
      await handlePlaySongAction(recommendation);
    } else if (buttonIndex === 1) {
      // Different Song
      await handleDifferentSongAction();
    }
  } else {
    // Basic notification
    if (buttonIndex === 0) {
      // Start Break
      await handleStartBreakAction();
    } else if (buttonIndex === 1) {
      // Snooze 5 min
      await handleSnoozeAction();
    }
  }
  
  // Clean up stored recommendation
  if (recommendation) {
    chrome.storage.local.remove([`recommendation_${notificationId}`]);
  }
}

/**
 * Handle play song action
 */
async function handlePlaySongAction(recommendation) {
  try {
    console.log('▶️ Playing song:', recommendation.name);
    
    // Open the song in Spotify (or fallback platform)
    if (recommendation.external_urls && recommendation.external_urls.spotify) {
      await chrome.tabs.create({ 
        url: recommendation.external_urls.spotify,
        active: true 
      });
    }
    
    // Log the user action
    await logUserMusicInteraction('play', recommendation);
    
    // Send confirmation notification
    chrome.notifications.create(`play-confirm-${Date.now()}`, {
      type: 'basic',
      iconUrl: 'assets/icon.png',
      title: '🎵 Enjoy Your Music Break!',
      message: `Now playing: "${recommendation.name}" by ${recommendation.artists[0].name}`
    });
    
  } catch (error) {
    console.error('Error playing song:', error);
  }
}

/**
 * Handle different song action
 */
async function handleDifferentSongAction() {
  try {
    console.log('🔄 Getting different song recommendation');
    
    // Get a new recommendation
    const newRecommendation = await getPersonalizedSongRecommendation();
    
    if (newRecommendation) {
      // Create new notification with different song
      const notificationId = `new-song-${Date.now()}`;
      
      await chrome.notifications.create(notificationId, {
        type: 'basic',
        iconUrl: 'assets/icon.png',
        title: '🎵 How About This Song?',
        message: `🎵 "${newRecommendation.name}" by ${newRecommendation.artists[0].name}`,
        buttons: [
          { title: '▶️ Play This One' },
          { title: '🔄 Try Another' }
        ],
        requireInteraction: true
      });
      
      // Store the new recommendation
      await chrome.storage.local.set({
        [`recommendation_${notificationId}`]: newRecommendation
      });
    }
    
  } catch (error) {
    console.error('Error getting different song:', error);
  }
}

/**
 * Handle start break action (basic notification)
 */
async function handleStartBreakAction() {
  console.log('🎵 Starting break (basic mode)');
  
  // Send message to popup to show music recommendations
  try {
    await chrome.runtime.sendMessage({
      action: 'startBreakMode',
      timestamp: Date.now()
    });
  } catch (error) {
    // Popup might not be open, that's okay
    console.log('Popup not available for break mode message');
  }
}

/**
 * Handle snooze action
 */
async function handleSnoozeAction() {
  console.log('😴 Snoozing break for 5 minutes');
  
  // Create a 5-minute snooze alarm
  await chrome.alarms.create('snoozeBreak', {
    delayInMinutes: 5
  });
  
  // Confirmation notification
  chrome.notifications.create(`snooze-${Date.now()}`, {
    type: 'basic',
    iconUrl: 'assets/icon.png',
    title: '😴 Break Snoozed',
    message: 'We\'ll remind you again in 5 minutes.'
  });
}

/**
 * Initialize default settings for new installations
 */
async function initializeDefaultSettings() {
  const defaultSettings = {
    breakInterval: 25, // 25 minutes default
    notificationsEnabled: true,
    musicPreferences: {
      genres: ['ambient', 'classical', 'nature-sounds'],
      volume: 70
    },
    lastBreakTime: null
  };
  
  try {
    // Check if settings already exist
    const existingSettings = await chrome.storage.sync.get(Object.keys(defaultSettings));
    
    // Only set defaults for missing keys
    const settingsToSet = {};
    for (const [key, value] of Object.entries(defaultSettings)) {
      if (!(key in existingSettings)) {
        settingsToSet[key] = value;
      }
    }
    
    if (Object.keys(settingsToSet).length > 0) {
      await chrome.storage.sync.set(settingsToSet);
      console.log('📝 Default settings initialized:', settingsToSet);
    }
    
    // Update local state
    extensionState.currentBreakInterval = existingSettings.breakInterval || defaultSettings.breakInterval;
    extensionState.notificationsEnabled = existingSettings.notificationsEnabled !== false;
    
  } catch (error) {
    console.error('Error initializing settings:', error);
    throw error;
  }
}

/**
 * Load extension settings from storage
 */
async function loadExtensionSettings() {
  try {
    const settings = await chrome.storage.sync.get([
      'breakInterval', 
      'notificationsEnabled', 
      'lastBreakTime'
    ]);
    
    extensionState.currentBreakInterval = settings.breakInterval || 25;
    extensionState.notificationsEnabled = settings.notificationsEnabled !== false;
    extensionState.lastBreakTime = settings.lastBreakTime;
    
    console.log('📚 Settings loaded:', extensionState);
    
  } catch (error) {
    console.error('Error loading settings:', error);
    // Use defaults if loading fails
    extensionState.currentBreakInterval = 25;
    extensionState.notificationsEnabled = true;
  }
}

/**
 * Set up break reminder alarms
 */
async function setupBreakReminders() {
  try {
    // Clear any existing alarms
    await chrome.alarms.clear('breakReminder');
    
    // Create new alarm based on current settings
    const intervalMinutes = extensionState.currentBreakInterval;
    
    await chrome.alarms.create('breakReminder', {
      delayInMinutes: intervalMinutes,
      periodInMinutes: intervalMinutes
    });
    
    console.log(`⏰ Break reminder alarm set for every ${intervalMinutes} minutes`);
    
  } catch (error) {
    console.error('Error setting up break reminders:', error);
  }
}

/**
 * Handle test notification request from popup
 */
async function handleTestNotification(message, sendResponse) {
  try {
    console.log('🔔 Creating test notification...', message);
    
    // Create the test notification
    const notificationId = `test-${Date.now()}`;
    
    const notificationOptions = {
      type: 'basic',
      iconUrl: 'assets/icon.png',
      title: 'Music Break Reminder Test',
      message: 'If you can see this, notifications are working! 🎵'
    };
    
    console.log('🔔 Notification options:', notificationOptions);
    
    await chrome.notifications.create(notificationId, notificationOptions);
    
    console.log('✅ Test notification created successfully:', notificationId);
    
    // Auto-clear notification after 5 seconds
    setTimeout(() => {
      console.log('🗑️ Clearing notification:', notificationId);
      chrome.notifications.clear(notificationId);
    }, 5000);
    
    sendResponse({ success: true, notificationId });
    
  } catch (error) {
    console.error('❌ Error creating test notification:', error);
    sendResponse({ success: false, error: error.message });
  }
}

/**
 * Handle break notification request from timer
 */
async function handleBreakNotification(message, sendResponse) {
  try {
    console.log('🎵 Creating break notification...', message);
    
    // Create break notification
    const notificationId = `break-${Date.now()}`;
    
    const notificationOptions = {
      type: 'basic',
      iconUrl: 'assets/icon.png',
      title: message.title || '🎵 Break Time!',
      message: message.message || 'Time for your music break. Check your extension for personalized music recommendations!'
    };
    
    console.log('🎵 Break notification options:', notificationOptions);
    
    await chrome.notifications.create(notificationId, notificationOptions);
    
    console.log('✅ Break notification created successfully:', notificationId);
    
    // Update last break time
    extensionState.lastBreakTime = Date.now();
    await chrome.storage.sync.set({ lastBreakTime: extensionState.lastBreakTime });
    
    // Auto-clear notification after 10 seconds
    setTimeout(() => {
      console.log('🗑️ Clearing break notification:', notificationId);
      chrome.notifications.clear(notificationId);
    }, 10000);
    
    sendResponse({ success: true, notificationId });
    
  } catch (error) {
    console.error('❌ Error creating break notification:', error);
    sendResponse({ success: false, error: error.message });
  }
}

/**
 * Handle status request from popup
 */
function handleGetStatus(sendResponse) {
  const status = extensionState.isActive ? 
    `Active - Next break in ${extensionState.currentBreakInterval} min` : 
    'Inactive';
    
  sendResponse({
    success: true,
    status: status,
    state: extensionState
  });
}

/**
 * Handle settings update from popup
 */
async function handleSettingsUpdate(message, sendResponse) {
  try {
    if (message.breakInterval) {
      extensionState.currentBreakInterval = message.breakInterval;
      
      // Update alarms with new interval
      await setupBreakReminders();
      
      console.log(`⚙️ Break interval updated to ${message.breakInterval} minutes`);
    }
    
    sendResponse({ success: true });
    
  } catch (error) {
    console.error('Error updating settings:', error);
    sendResponse({ success: false, error: error.message });
  }
}

/**
 * Handle break reminder alarm
 */
async function handleBreakReminder() {
  if (!extensionState.notificationsEnabled) {
    console.log('🔇 Notifications disabled, skipping break reminder');
    return;
  }
  
  try {
    // Get personalized song recommendation
    const songRecommendation = await getPersonalizedSongRecommendation();
    
    // Create enhanced break reminder notification with song recommendation
    const notificationId = `break-${Date.now()}`;
    
    let notificationMessage = 'Take a moment to relax and recharge with some music.';
    let notificationButtons = [
      { title: 'Start Break' },
      { title: 'Snooze 5 min' }
    ];
    
    if (songRecommendation) {
      notificationMessage = `🎵 Recommended: "${songRecommendation.name}" by ${songRecommendation.artists[0].name}`;
      notificationButtons = [
        { title: '▶️ Play This Song' },
        { title: '🔄 Different Song' }
      ];
      
      // Store the recommendation for user interaction
      await chrome.storage.local.set({
        [`recommendation_${notificationId}`]: songRecommendation
      });
    }
    
    await chrome.notifications.create(notificationId, {
      type: 'basic',
      iconUrl: 'assets/icon.png',
      title: '🎵 Time for a Music Break!',
      message: notificationMessage,
      buttons: notificationButtons,
      requireInteraction: true // Keep notification visible until user interacts
    });
    
    // Update last break time
    extensionState.lastBreakTime = Date.now();
    await chrome.storage.sync.set({ lastBreakTime: extensionState.lastBreakTime });
    
    console.log('🎵 Enhanced break reminder notification sent with song recommendation');
    
  } catch (error) {
    console.error('Error sending break reminder:', error);
    // Fallback to basic notification
    await createBasicBreakNotification();
  }
}

/**
 * Create basic break notification as fallback
 */
async function createBasicBreakNotification() {
  const notificationId = `break-basic-${Date.now()}`;
  
  await chrome.notifications.create(notificationId, {
    type: 'basic',
    iconUrl: 'assets/icon.png',
    title: '🎵 Time for a Music Break!',
    message: 'Take a moment to relax and recharge with some music.',
    buttons: [
      { title: 'Start Break' },
      { title: 'Snooze 5 min' }
    ]
  });
}

/**
 * Get personalized song recommendation
 */
async function getPersonalizedSongRecommendation() {
  try {
    // Check if Spotify is available
    const spotifyAvailable = await checkSpotifyAvailability();
    
    if (spotifyAvailable) {
      return await getSpotifyRecommendation();
    } else {
      return await getFallbackMusicRecommendation();
    }
    
  } catch (error) {
    console.error('Error getting personalized recommendation:', error);
    return await getFallbackMusicRecommendation();
  }
}

/**
 * Check if Spotify integration is available
 */
async function checkSpotifyAvailability() {
  try {
    const result = await chrome.storage.sync.get(['spotifyAccessToken', 'spotifyTokenExpiry']);
    
    if (result.spotifyAccessToken && result.spotifyTokenExpiry) {
      return Date.now() < result.spotifyTokenExpiry;
    }
    
    return false;
  } catch (error) {
    return false;
  }
}

/**
 * Get Spotify-based recommendation
 */
async function getSpotifyRecommendation() {
  try {
    // Get user's current mood preference
    const result = await chrome.storage.sync.get(['musicPreferences']);
    const mood = result.musicPreferences?.favoriteGenre || 'chill';
    
    // Get user's playlists
    const playlistResult = await chrome.storage.sync.get(['spotifyUserPlaylists']);
    const playlists = playlistResult.spotifyUserPlaylists || [];
    
    // Find matching playlists for the mood
    const moodPlaylists = playlists.filter(playlist => 
      playlist.mood === mood || playlist.mood === 'mixed'
    );
    
    if (moodPlaylists.length > 0) {
      const selectedPlaylist = moodPlaylists[Math.floor(Math.random() * moodPlaylists.length)];
      
      // Generate a realistic track recommendation
      return {
        id: 'spotify_track_' + Date.now(),
        name: generateTrackName(mood),
        artists: [{ name: generateArtistName() }],
        album: { 
          name: generateAlbumName(),
          images: []
        },
        duration_ms: Math.floor(Math.random() * 240000) + 180000,
        external_urls: {
          spotify: generateSpotifyUrl()
        },
        playlist: {
          id: selectedPlaylist.id,
          name: selectedPlaylist.name
        },
        source: 'spotify'
      };
    }
    
    return null;
    
  } catch (error) {
    console.error('Error getting Spotify recommendation:', error);
    return null;
  }
}

/**
 * Get fallback music recommendation
 */
async function getFallbackMusicRecommendation() {
  try {
    // Get user's mood preference
    const result = await chrome.storage.sync.get(['musicPreferences']);
    const mood = result.musicPreferences?.favoriteGenre || 'chill';
    
    // Use the existing curated recommendations
    const recommendation = getMusicRecommendation(mood);
    
    if (recommendation && recommendation.recommendations.length > 0) {
      const randomSong = recommendation.recommendations[Math.floor(Math.random() * recommendation.recommendations.length)];
      
      return {
        id: 'curated_' + Date.now(),
        name: randomSong.title,
        artists: [{ name: randomSong.artist }],
        album: { name: randomSong.title },
        duration_ms: 240000,
        external_urls: {
          spotify: randomSong.platforms?.spotify?.url || '#'
        },
        source: 'curated'
      };
    }
    
    return null;
    
  } catch (error) {
    console.error('Error getting fallback recommendation:', error);
    return null;
  }
}

/**
 * Log user music interaction for learning preferences
 */
async function logUserMusicInteraction(action, recommendation) {
  try {
    const interaction = {
      action: action, // 'play', 'skip', 'like', etc.
      songId: recommendation.id,
      songName: recommendation.name,
      artist: recommendation.artists[0].name,
      source: recommendation.source,
      mood: recommendation.mood || 'unknown',
      timestamp: Date.now()
    };
    
    // Get existing interactions
    const result = await chrome.storage.local.get(['userMusicInteractions']);
    const interactions = result.userMusicInteractions || [];
    
    // Add new interaction
    interactions.push(interaction);
    
    // Keep only last 100 interactions to prevent storage bloat
    if (interactions.length > 100) {
      interactions.splice(0, interactions.length - 100);
    }
    
    // Save back to storage
    await chrome.storage.local.set({ userMusicInteractions: interactions });
    
    console.log('📊 Logged music interaction:', action, recommendation.name);
    
  } catch (error) {
    console.error('Error logging music interaction:', error);
  }
}

/**
 * Helper functions for generating demo data
 */
function generateTrackName(mood) {
  const trackNames = {
    chill: ['Peaceful Moments', 'Sunset Breeze', 'Calm Waters', 'Gentle Rain', 'Quiet Thoughts'],
    focus: ['Deep Work', 'Mental Clarity', 'Concentration Flow', 'Focused Mind', 'Productivity Zone'],
    energetic: ['Power Up', 'Energy Surge', 'High Motivation', 'Boost Mode', 'Dynamic Force'],
    nature: ['Forest Walk', 'Ocean Waves', 'Mountain Air', 'River Flow', 'Bird Songs'],
    classical: ['Piano Sonata', 'String Quartet', 'Symphony Movement', 'Chamber Music', 'Orchestral Suite']
  };
  
  const names = trackNames[mood] || trackNames.chill;
  return names[Math.floor(Math.random() * names.length)];
}

function generateArtistName() {
  const artists = [
    'Peaceful Piano', 'Focus Flow', 'Chill Vibes', 'Energy Boost', 'Classical Masters',
    'Ambient Sounds', 'Instrumental Hits', 'Relaxing Music', 'Study Music', 'Nature Sounds'
  ];
  return artists[Math.floor(Math.random() * artists.length)];
}

function generateAlbumName() {
  const albums = [
    'Break Time Essentials', 'Productivity Sounds', 'Relaxation Collection', 
    'Focus Sessions', 'Energy Boost', 'Calm Moments'
  ];
  return albums[Math.floor(Math.random() * albums.length)];
}

function generateSpotifyUrl() {
  // Generate a demo Spotify URL
  return `https://open.spotify.com/track/demo_${Math.random().toString(36).substr(2, 9)}`;
}

// Include curated music recommendations for fallback
// This is a simplified version - in production, you'd import the full module
function getMusicRecommendation(mood) {
  const fallbackRecommendations = {
    chill: {
      recommendations: [
        {
          title: "Peaceful Piano",
          artist: "Curated Playlist",
          platforms: {
            spotify: { url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO" }
          }
        }
      ]
    },
    focus: {
      recommendations: [
        {
          title: "Brain Food",
          artist: "Focus Playlist",
          platforms: {
            spotify: { url: "https://open.spotify.com/playlist/37i9dQZF1DWXLeA8Omikj7" }
          }
        }
      ]
    },
    energetic: {
      recommendations: [
        {
          title: "Power Hour",
          artist: "Energy Playlist",
          platforms: {
            spotify: { url: "https://open.spotify.com/playlist/37i9dQZF1DX32NsLKyzScr" }
          }
        }
      ]
    }
  };
  
  return fallbackRecommendations[mood] || fallbackRecommendations.chill;
}

// Log that the service worker is loaded
console.log('🚀 Music Break Reminder background service worker loaded');
console.log('Extension state initialized:', extensionState);
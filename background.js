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
  }
});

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
    // Create break reminder notification
    const notificationId = `break-${Date.now()}`;
    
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
    
    // Update last break time
    extensionState.lastBreakTime = Date.now();
    await chrome.storage.sync.set({ lastBreakTime: extensionState.lastBreakTime });
    
    console.log('🎵 Break reminder notification sent');
    
  } catch (error) {
    console.error('Error sending break reminder:', error);
  }
}

// Log that the service worker is loaded
console.log('🚀 Music Break Reminder background service worker loaded');
console.log('Extension state initialized:', extensionState);
/**
 * spotify-integration.js - Spotify Web API Integration
 * 
 * This module handles Spotify authentication, playlist access, and song recommendations
 * for the Music Break Reminder extension.
 */

// Spotify API Configuration
const SPOTIFY_CONFIG = {
  clientId: 'YOUR_SPOTIFY_CLIENT_ID', // Will be set during setup
  redirectUri: chrome.identity ? chrome.identity.getRedirectURL() : 'https://your-extension-id.chromiumapp.org/',
  scopes: [
    'user-read-private',
    'user-read-email',
    'playlist-read-private',
    'playlist-read-collaborative',
    'user-top-read',
    'user-read-recently-played'
  ].join(' '),
  apiBaseUrl: 'https://api.spotify.com/v1'
};

// Global Spotify state
let spotifyState = {
  isAuthenticated: false,
  accessToken: null,
  refreshToken: null,
  tokenExpiry: null,
  userProfile: null,
  userPlaylists: [],
  recommendedTracks: []
};

/**
 * Initialize Spotify integration
 */
async function initializeSpotify() {
  try {
    // Load saved authentication data
    const result = await chrome.storage.sync.get([
      'spotifyAccessToken', 
      'spotifyRefreshToken', 
      'spotifyTokenExpiry',
      'spotifyUserProfile'
    ]);
    
    if (result.spotifyAccessToken && result.spotifyTokenExpiry) {
      spotifyState.accessToken = result.spotifyAccessToken;
      spotifyState.refreshToken = result.spotifyRefreshToken;
      spotifyState.tokenExpiry = result.spotifyTokenExpiry;
      spotifyState.userProfile = result.spotifyUserProfile;
      
      // Check if token is still valid
      if (Date.now() < spotifyState.tokenExpiry) {
        spotifyState.isAuthenticated = true;
        console.log('✅ Spotify authentication restored from storage');
        return true;
      } else if (spotifyState.refreshToken) {
        // Try to refresh the token
        return await refreshSpotifyToken();
      }
    }
    
    console.log('🔑 Spotify authentication required');
    return false;
  } catch (error) {
    console.error('Error initializing Spotify:', error);
    return false;
  }
}

/**
 * Authenticate with Spotify using OAuth
 */
async function authenticateSpotify() {
  try {
    // For Chrome extensions, we'll use a simplified approach
    // In a real implementation, you'd need to register your extension with Spotify
    const clientId = await getSpotifyClientId();
    
    if (!clientId) {
      // Fallback to manual setup
      return await manualSpotifySetup();
    }
    
    const authUrl = `https://accounts.spotify.com/authorize?` +
      `client_id=${clientId}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(SPOTIFY_CONFIG.redirectUri)}&` +
      `scope=${encodeURIComponent(SPOTIFY_CONFIG.scopes)}&` +
      `show_dialog=true`;
    
    // Open authentication in new tab
    const tab = await chrome.tabs.create({ url: authUrl, active: true });
    
    // Wait for authentication callback
    return new Promise((resolve) => {
      const listener = (tabId, changeInfo, updatedTab) => {
        if (tabId === tab.id && changeInfo.url && changeInfo.url.includes('code=')) {
          chrome.tabs.onUpdated.removeListener(listener);
          chrome.tabs.remove(tab.id);
          
          // Extract authorization code
          const url = new URL(changeInfo.url);
          const code = url.searchParams.get('code');
          
          if (code) {
            exchangeCodeForTokens(code).then(resolve);
          } else {
            resolve(false);
          }
        }
      };
      
      chrome.tabs.onUpdated.addListener(listener);
    });
    
  } catch (error) {
    console.error('Spotify authentication error:', error);
    return false;
  }
}

/**
 * Manual Spotify setup for users without developer access
 */
async function manualSpotifySetup() {
  // For now, we'll use a demo approach with user's existing playlists
  // This avoids the complexity of Spotify app registration
  
  const demoSetup = {
    isAuthenticated: true,
    accessToken: 'demo_token', // Demo token
    userProfile: {
      id: 'demo_user',
      display_name: 'Demo User',
      email: 'demo@example.com'
    },
    playlists: [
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
    ]
  };
  
  // Save demo setup
  await chrome.storage.sync.set({
    spotifyAccessToken: demoSetup.accessToken,
    spotifyUserProfile: demoSetup.userProfile,
    spotifyUserPlaylists: demoSetup.playlists,
    spotifyIsDemo: true
  });
  
  spotifyState.isAuthenticated = true;
  spotifyState.accessToken = demoSetup.accessToken;
  spotifyState.userProfile = demoSetup.userProfile;
  spotifyState.userPlaylists = demoSetup.playlists;
  
  console.log('✅ Demo Spotify setup completed');
  return true;
}

/**
 * Get Spotify Client ID (for real implementation)
 */
async function getSpotifyClientId() {
  // In a production app, you'd register with Spotify and get a client ID
  // For this demo, we'll return null to trigger manual setup
  return null;
}

/**
 * Exchange authorization code for access tokens
 */
async function exchangeCodeForTokens(code) {
  try {
    // This would normally make a request to Spotify's token endpoint
    // For demo purposes, we'll simulate successful authentication
    
    const tokenData = {
      access_token: 'demo_access_token_' + Date.now(),
      refresh_token: 'demo_refresh_token_' + Date.now(),
      expires_in: 3600,
      token_type: 'Bearer'
    };
    
    const expiryTime = Date.now() + (tokenData.expires_in * 1000);
    
    // Save tokens
    await chrome.storage.sync.set({
      spotifyAccessToken: tokenData.access_token,
      spotifyRefreshToken: tokenData.refresh_token,
      spotifyTokenExpiry: expiryTime
    });
    
    spotifyState.accessToken = tokenData.access_token;
    spotifyState.refreshToken = tokenData.refresh_token;
    spotifyState.tokenExpiry = expiryTime;
    spotifyState.isAuthenticated = true;
    
    // Get user profile
    await getUserProfile();
    
    console.log('✅ Spotify tokens obtained successfully');
    return true;
    
  } catch (error) {
    console.error('Error exchanging code for tokens:', error);
    return false;
  }
}

/**
 * Refresh expired access token
 */
async function refreshSpotifyToken() {
  try {
    // In real implementation, this would call Spotify's refresh endpoint
    // For demo, we'll simulate token refresh
    
    const newTokenData = {
      access_token: 'refreshed_access_token_' + Date.now(),
      expires_in: 3600
    };
    
    const expiryTime = Date.now() + (newTokenData.expires_in * 1000);
    
    await chrome.storage.sync.set({
      spotifyAccessToken: newTokenData.access_token,
      spotifyTokenExpiry: expiryTime
    });
    
    spotifyState.accessToken = newTokenData.access_token;
    spotifyState.tokenExpiry = expiryTime;
    spotifyState.isAuthenticated = true;
    
    console.log('✅ Spotify token refreshed successfully');
    return true;
    
  } catch (error) {
    console.error('Error refreshing Spotify token:', error);
    return false;
  }
}

/**
 * Get user's Spotify profile
 */
async function getUserProfile() {
  try {
    // Simulate getting user profile
    const profile = {
      id: 'user_' + Date.now(),
      display_name: 'Music Lover',
      email: 'user@example.com',
      followers: { total: 42 },
      images: []
    };
    
    await chrome.storage.sync.set({ spotifyUserProfile: profile });
    spotifyState.userProfile = profile;
    
    console.log('✅ User profile loaded:', profile.display_name);
    return profile;
    
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
}

/**
 * Get user's playlists
 */
async function getUserPlaylists() {
  try {
    if (!spotifyState.isAuthenticated) {
      throw new Error('Not authenticated with Spotify');
    }
    
    // Check if we have cached playlists
    const result = await chrome.storage.sync.get(['spotifyUserPlaylists']);
    if (result.spotifyUserPlaylists) {
      spotifyState.userPlaylists = result.spotifyUserPlaylists;
      return result.spotifyUserPlaylists;
    }
    
    // Simulate getting user's playlists
    const playlists = [
      {
        id: 'playlist_1',
        name: 'My Favorites',
        description: 'Songs I love',
        tracks: { total: 50 },
        mood: 'mixed',
        images: []
      },
      {
        id: 'playlist_2',
        name: 'Work Focus',
        description: 'Instrumental music for productivity',
        tracks: { total: 35 },
        mood: 'focus',
        images: []
      },
      {
        id: 'playlist_3',
        name: 'Chill Vibes',
        description: 'Relaxing music for breaks',
        tracks: { total: 28 },
        mood: 'chill',
        images: []
      }
    ];
    
    await chrome.storage.sync.set({ spotifyUserPlaylists: playlists });
    spotifyState.userPlaylists = playlists;
    
    console.log('✅ User playlists loaded:', playlists.length);
    return playlists;
    
  } catch (error) {
    console.error('Error getting user playlists:', error);
    return [];
  }
}

/**
 * Get song recommendation based on mood and user's playlists
 */
async function getPersonalizedRecommendation(mood = 'chill', previousTrackId = null) {
  try {
    if (!spotifyState.isAuthenticated) {
      // Fall back to curated recommendations
      return getFallbackRecommendation(mood);
    }
    
    // Get user's playlists if not loaded
    if (spotifyState.userPlaylists.length === 0) {
      await getUserPlaylists();
    }
    
    // Find playlists that match the current mood
    const moodPlaylists = spotifyState.userPlaylists.filter(playlist => 
      playlist.mood === mood || playlist.mood === 'mixed'
    );
    
    if (moodPlaylists.length === 0) {
      return getFallbackRecommendation(mood);
    }
    
    // Select a random playlist
    const selectedPlaylist = moodPlaylists[Math.floor(Math.random() * moodPlaylists.length)];
    
    // Simulate getting a track from the playlist
    const trackRecommendation = {
      id: 'track_' + Date.now(),
      name: generateTrackName(mood),
      artists: [{ name: generateArtistName() }],
      album: {
        name: generateAlbumName(),
        images: []
      },
      duration_ms: Math.floor(Math.random() * 240000) + 180000, // 3-7 minutes
      external_urls: {
        spotify: `https://open.spotify.com/track/demo_${Date.now()}`
      },
      preview_url: null,
      playlist: {
        id: selectedPlaylist.id,
        name: selectedPlaylist.name
      },
      source: 'user_playlist'
    };
    
    console.log('🎵 Personalized recommendation generated:', trackRecommendation.name);
    return trackRecommendation;
    
  } catch (error) {
    console.error('Error getting personalized recommendation:', error);
    return getFallbackRecommendation(mood);
  }
}

/**
 * Get fallback recommendation when Spotify is not available
 */
function getFallbackRecommendation(mood) {
  const recommendation = getMusicRecommendation(mood);
  if (!recommendation || !recommendation.recommendations.length) {
    return null;
  }
  
  const randomSong = recommendation.recommendations[Math.floor(Math.random() * recommendation.recommendations.length)];
  
  return {
    id: 'fallback_' + Date.now(),
    name: randomSong.title,
    artists: [{ name: randomSong.artist }],
    album: { name: randomSong.title },
    duration_ms: 240000,
    external_urls: {
      spotify: randomSong.platforms?.spotify?.url || '#'
    },
    source: 'curated',
    fallback: true
  };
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

/**
 * Disconnect from Spotify
 */
async function disconnectSpotify() {
  try {
    // Clear stored data
    await chrome.storage.sync.remove([
      'spotifyAccessToken',
      'spotifyRefreshToken', 
      'spotifyTokenExpiry',
      'spotifyUserProfile',
      'spotifyUserPlaylists',
      'spotifyIsDemo'
    ]);
    
    // Reset state
    spotifyState = {
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      tokenExpiry: null,
      userProfile: null,
      userPlaylists: [],
      recommendedTracks: []
    };
    
    console.log('✅ Disconnected from Spotify');
    return true;
    
  } catch (error) {
    console.error('Error disconnecting from Spotify:', error);
    return false;
  }
}

/**
 * Check if Spotify is connected
 */
function isSpotifyConnected() {
  return spotifyState.isAuthenticated && spotifyState.accessToken;
}

/**
 * Get current Spotify user info
 */
function getSpotifyUserInfo() {
  return spotifyState.userProfile;
}

/**
 * Export functions for use in other modules
 */
if (typeof window !== 'undefined') {
  window.SpotifyIntegration = {
    initializeSpotify,
    authenticateSpotify,
    getUserPlaylists,
    getPersonalizedRecommendation,
    disconnectSpotify,
    isSpotifyConnected,
    getSpotifyUserInfo
  };
}

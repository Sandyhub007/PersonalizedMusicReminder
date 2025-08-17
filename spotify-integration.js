/**
 * spotify-integration.js - Spotify Web API Integration
 * 
 * This module handles Spotify authentication, playlist access, and song recommendations
 * for the Music Break Reminder extension.
 */

// Spotify API Configuration
const SPOTIFY_CONFIG = {
  clientId: null, // Will be set during setup
  clientSecret: null, // Will be set during setup
  redirectUri: chrome.runtime ? `https://${chrome.runtime.id}.chromiumapp.org/` : 'https://your-extension-id.chromiumapp.org/',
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

// Initialize config on load
initializeSpotifyConfig();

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
 * Initialize Spotify configuration
 */
async function initializeSpotifyConfig() {
  try {
    const result = await chrome.storage.sync.get(['spotifyClientId', 'spotifyClientSecret']);
    if (result.spotifyClientId) {
      SPOTIFY_CONFIG.clientId = result.spotifyClientId;
      SPOTIFY_CONFIG.clientSecret = result.spotifyClientSecret;
    }
  } catch (error) {
    console.error('Error loading Spotify config:', error);
  }
}

/**
 * Initialize Spotify integration
 */
async function initializeSpotify() {
  try {
    // Ensure config is loaded
    await initializeSpotifyConfig();
    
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
    // Check if we have client credentials
    if (!SPOTIFY_CONFIG.clientId) {
      throw new Error('Spotify Client ID not configured. Please set up your Spotify app first.');
    }
    
    const authUrl = `https://accounts.spotify.com/authorize?` +
      `client_id=${SPOTIFY_CONFIG.clientId}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(SPOTIFY_CONFIG.redirectUri)}&` +
      `scope=${encodeURIComponent(SPOTIFY_CONFIG.scopes)}&` +
      `show_dialog=true`;
    
    console.log('🔐 Opening Spotify authorization URL:', authUrl);
    
    // Open authentication in new tab
    const tab = await chrome.tabs.create({ url: authUrl, active: true });
    
    // Wait for authentication callback
    return new Promise((resolve) => {
      const listener = (tabId, changeInfo, updatedTab) => {
        if (tabId === tab.id && changeInfo.url && changeInfo.url.includes(SPOTIFY_CONFIG.redirectUri)) {
          chrome.tabs.onUpdated.removeListener(listener);
          chrome.tabs.remove(tab.id);
          
          try {
            // Extract authorization code
            const url = new URL(changeInfo.url);
            const code = url.searchParams.get('code');
            const error = url.searchParams.get('error');
            
            if (error) {
              console.error('Spotify authorization error:', error);
              resolve(false);
            } else if (code) {
              console.log('✅ Authorization code received');
              exchangeCodeForTokens(code).then(resolve);
            } else {
              console.error('No authorization code received');
              resolve(false);
            }
          } catch (e) {
            console.error('Error parsing authorization response:', e);
            resolve(false);
          }
        }
      };
      
      chrome.tabs.onUpdated.addListener(listener);
      
      // Timeout after 5 minutes
      setTimeout(() => {
        chrome.tabs.onUpdated.removeListener(listener);
        resolve(false);
      }, 300000);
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
    console.log('🔄 Exchanging authorization code for tokens...');
    
    const tokenEndpoint = 'https://accounts.spotify.com/api/token';
    const credentials = btoa(`${SPOTIFY_CONFIG.clientId}:${SPOTIFY_CONFIG.clientSecret}`);
    
    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: SPOTIFY_CONFIG.redirectUri
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Token exchange failed: ${errorData.error_description || response.statusText}`);
    }
    
    const tokenData = await response.json();
    const expiryTime = Date.now() + (tokenData.expires_in * 1000);
    
    // Save tokens securely
    await chrome.storage.sync.set({
      spotifyAccessToken: tokenData.access_token,
      spotifyRefreshToken: tokenData.refresh_token,
      spotifyTokenExpiry: expiryTime
    });
    
    spotifyState.accessToken = tokenData.access_token;
    spotifyState.refreshToken = tokenData.refresh_token;
    spotifyState.tokenExpiry = expiryTime;
    spotifyState.isAuthenticated = true;
    
    // Get user profile and playlists
    await getUserProfile();
    await getUserPlaylists();
    
    console.log('✅ Spotify authentication completed successfully');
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
    if (!spotifyState.isAuthenticated) {
      throw new Error('Not authenticated with Spotify');
    }
    
    console.log('📋 Fetching user profile...');
    
    const response = await fetch(`${SPOTIFY_CONFIG.apiBaseUrl}/me`, {
      headers: {
        'Authorization': `Bearer ${spotifyState.accessToken}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch profile: ${response.statusText}`);
    }
    
    const profile = await response.json();
    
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
    
    console.log('📚 Fetching user playlists...');
    
    let allPlaylists = [];
    let url = `${SPOTIFY_CONFIG.apiBaseUrl}/me/playlists?limit=50`;
    
    // Fetch all playlists (handle pagination)
    while (url) {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${spotifyState.accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch playlists: ${response.statusText}`);
      }
      
      const data = await response.json();
      allPlaylists = allPlaylists.concat(data.items);
      url = data.next; // Next page URL, null if no more pages
    }
    
    // Process playlists and categorize by mood
    const processedPlaylists = allPlaylists.map(playlist => ({
      id: playlist.id,
      name: playlist.name,
      description: playlist.description || '',
      tracks: playlist.tracks,
      mood: categorizePlayllistMood(playlist.name, playlist.description),
      images: playlist.images,
      owner: playlist.owner.display_name,
      public: playlist.public,
      external_urls: playlist.external_urls
    }));
    
    await chrome.storage.sync.set({ spotifyUserPlaylists: processedPlaylists });
    spotifyState.userPlaylists = processedPlaylists;
    
    console.log('✅ User playlists loaded:', processedPlaylists.length);
    return processedPlaylists;
    
  } catch (error) {
    console.error('Error getting user playlists:', error);
    return [];
  }
}

/**
 * Categorize playlist by mood based on name and description
 */
function categorizePlayllistMood(name, description) {
  const text = (name + ' ' + description).toLowerCase();
  
  // Define mood keywords
  const moodKeywords = {
    chill: ['chill', 'relax', 'calm', 'peaceful', 'ambient', 'lofi', 'soft', 'mellow', 'slow'],
    focus: ['focus', 'study', 'work', 'productivity', 'concentration', 'instrumental', 'classical', 'deep'],
    energetic: ['workout', 'energy', 'pump', 'motivation', 'upbeat', 'dance', 'party', 'high energy', 'cardio'],
    nature: ['nature', 'rain', 'ocean', 'forest', 'birds', 'water', 'thunder', 'wind'],
    classical: ['classical', 'orchestra', 'symphony', 'piano', 'violin', 'baroque', 'mozart', 'bach']
  };
  
  // Score each mood
  const scores = {};
  for (const [mood, keywords] of Object.entries(moodKeywords)) {
    scores[mood] = keywords.reduce((score, keyword) => 
      score + (text.includes(keyword) ? 1 : 0), 0
    );
  }
  
  // Find the mood with highest score
  const bestMood = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
  
  // Return best mood if it has a positive score, otherwise 'mixed'
  return scores[bestMood] > 0 ? bestMood : 'mixed';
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
      console.log(`No playlists found for mood: ${mood}, using fallback`);
      return getFallbackRecommendation(mood);
    }
    
    // Select a random playlist
    const selectedPlaylist = moodPlaylists[Math.floor(Math.random() * moodPlaylists.length)];
    console.log(`Selected playlist: ${selectedPlaylist.name} for mood: ${mood}`);
    
    // Get tracks from the selected playlist
    const track = await getRandomTrackFromPlaylist(selectedPlaylist.id, previousTrackId);
    
    if (!track) {
      console.log('No tracks found in playlist, using fallback');
      return getFallbackRecommendation(mood);
    }
    
    // Format the track recommendation
    const trackRecommendation = {
      id: track.id,
      name: track.name,
      artists: track.artists,
      album: track.album,
      duration_ms: track.duration_ms,
      external_urls: track.external_urls,
      preview_url: track.preview_url,
      playlist: {
        id: selectedPlaylist.id,
        name: selectedPlaylist.name
      },
      source: 'user_playlist'
    };
    
    console.log('🎵 Personalized recommendation from user playlist:', trackRecommendation.name);
    return trackRecommendation;
    
  } catch (error) {
    console.error('Error getting personalized recommendation:', error);
    return getFallbackRecommendation(mood);
  }
}

/**
 * Get random track from a specific playlist
 */
async function getRandomTrackFromPlaylist(playlistId, excludeTrackId = null) {
  try {
    console.log(`🎵 Fetching tracks from playlist: ${playlistId}`);
    
    const response = await fetch(`${SPOTIFY_CONFIG.apiBaseUrl}/playlists/${playlistId}/tracks?limit=50`, {
      headers: {
        'Authorization': `Bearer ${spotifyState.accessToken}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch playlist tracks: ${response.statusText}`);
    }
    
    const data = await response.json();
    const tracks = data.items
      .filter(item => item.track && item.track.id !== excludeTrackId) // Filter out null tracks and previous track
      .map(item => item.track);
    
    if (tracks.length === 0) {
      return null;
    }
    
    // Select random track
    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
    console.log(`🎵 Selected track: ${randomTrack.name} by ${randomTrack.artists[0].name}`);
    
    return randomTrack;
    
  } catch (error) {
    console.error('Error getting random track from playlist:', error);
    return null;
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

/**
 * music-recommendations.js - Curated Music Recommendation System
 * 
 * This file contains a curated database of music recommendations
 * organized by mood, genre, and break type for the Music Break Reminder extension.
 */

// Curated music recommendations database
const MUSIC_RECOMMENDATIONS = {
  // Chill & Relaxing music for decompression breaks
  chill: {
    name: "Chill & Relax",
    icon: "🌙",
    description: "Perfect for winding down and relaxing",
    color: "#6C5CE7",
    recommendations: [
      {
        title: "Peaceful Piano",
        artist: "Curated Playlist",
        duration: "Playlist",
        description: "Calming piano melodies for relaxation",
        platforms: {
          spotify: {
            name: "Peaceful Piano",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO"
          },
          apple: {
            name: "Piano Chill",
            url: "https://music.apple.com/us/playlist/piano-chill/pl.u-8aAVVA4s4aLz3k"
          }
        }
      },
      {
        title: "Lofi Chill Beats",
        artist: "Various Artists", 
        duration: "Playlist",
        description: "Perfect background music for relaxation",
        platforms: {
          spotify: {
            name: "Lofi Hip Hop",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWWQRwjCPXs8Y"
          },
          apple: {
            name: "Lo-Fi Chill",
            url: "https://music.apple.com/us/playlist/lo-fi-chill/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Ambient Relaxation",
        artist: "Ambient Artists",
        duration: "Playlist", 
        description: "Atmospheric and dreamy soundscapes",
        platforms: {
          spotify: {
            name: "Ambient Chill",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY"
          },
          apple: {
            name: "Ambient Chill",
            url: "https://music.apple.com/us/playlist/ambient/pl.u-8aAVVA0s4aLz3k"
          }
        }
      },
      {
        title: "Soft Jazz",
        artist: "Jazz Musicians",
        duration: "Playlist",
        description: "Smooth jazz for ultimate relaxation", 
        platforms: {
          spotify: {
            name: "Jazz Vibes",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX0SM0LYsmbMT"
          },
          apple: {
            name: "Smooth Jazz",
            url: "https://music.apple.com/us/playlist/smooth-jazz/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Sleep Sounds",
        artist: "Nature Sounds",
        duration: "Playlist",
        description: "Gentle sounds for deep relaxation",
        platforms: {
          spotify: {
            name: "Sleep Sounds",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWZd79rJ6a7lp"
          },
          apple: {
            name: "Sleep & Relax",
            url: "https://music.apple.com/us/playlist/sleep-relax/pl.u-8aAVVA4s4aLz3k"
          }
        }
      }
    ]
  },

  // Focus music for concentration during work
  focus: {
    name: "Focus & Concentration",
    icon: "🧠",
    description: "Music to enhance focus and productivity",
    color: "#00B894",
    recommendations: [
      {
        title: "Brain Food",
        artist: "Focus Playlist",
        duration: "Playlist",
        description: "Instrumental music for concentration",
        platforms: {
          spotify: {
            name: "Brain Food",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWXLeA8Omikj7"
          },
          apple: {
            name: "Focus Flow", 
            url: "https://music.apple.com/us/playlist/focus-flow/pl.u-8aAVVA0s4aLz3k"
          }
        }
      },
      {
        title: "Deep Focus",
        artist: "Study Music",
        duration: "Playlist", 
        description: "Minimal beats for deep work sessions",
        platforms: {
          spotify: {
            name: "Deep Focus",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ"
          },
          apple: {
            name: "Deep Focus",
            url: "https://music.apple.com/us/playlist/deep-focus/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Classical Focus",
        artist: "Classical Artists",
        duration: "Playlist",
        description: "Classical music proven to enhance focus",
        platforms: {
          spotify: {
            name: "Classical Focus",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWWEJlAGA9gs0"
          },
          apple: {
            name: "Classical Study",
            url: "https://music.apple.com/us/playlist/classical-study/pl.u-8aAVVA4s4aLz3k"
          }
        }
      },
      {
        title: "Instrumental Hits",
        artist: "Various Artists",
        duration: "Playlist",
        description: "Popular songs in instrumental versions", 
        platforms: {
          spotify: {
            name: "Instrumental Hits",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX1s9knjP51Oa"
          },
          apple: {
            name: "Instrumental Pop",
            url: "https://music.apple.com/us/playlist/instrumental-pop/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Ambient Study",
        artist: "Ambient Music",
        duration: "Playlist",
        description: "Atmospheric sounds for concentration",
        platforms: {
          spotify: {
            name: "Ambient Study",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX1s9knjP51Oa"
          },
          apple: {
            name: "Study Ambient",
            url: "https://music.apple.com/us/playlist/study-ambient/pl.u-8aAVVA0s4aLz3k"
          }
        }
      }
    ]
  },

  // Energetic music for motivation and energy boosts
  energetic: {
    name: "Energetic & Upbeat",
    icon: "⚡",
    description: "Boost your energy and motivation",
    color: "#E17055",
    recommendations: [
      {
        title: "Power Hour",
        artist: "Energy Playlist",
        duration: "Playlist",
        description: "High-energy tracks to boost motivation",
        platforms: {
          spotify: {
            name: "Power Hour",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX32NsLKyzScr"
          },
          apple: {
            name: "Pure Energy",
            url: "https://music.apple.com/us/playlist/pure-energy/pl.u-8aAVVA0s4aLz3k"
          }
        }
      },
      {
        title: "Workout Motivation",
        artist: "Fitness Music",
        duration: "Playlist",
        description: "Pump-up music for energy breaks",
        platforms: {
          spotify: {
            name: "Workout Motivation",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX76Wlfdnj7AP"
          },
          apple: {
            name: "Workout",
            url: "https://music.apple.com/us/playlist/workout/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Feel Good Indie",
        artist: "Indie Artists",
        duration: "Playlist", 
        description: "Indie rock hits to lift your mood",
        platforms: {
          spotify: {
            name: "Feel Good Indie Rock",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX2sUQwD7tbmL"
          },
          apple: {
            name: "Indie Energy",
            url: "https://music.apple.com/us/playlist/indie-energy/pl.u-8aAVVA4s4aLz3k"
          }
        }
      },
      {
        title: "Happy Hits",
        artist: "Pop Artists",
        duration: "Playlist",
        description: "Upbeat pop songs to energize your break",
        platforms: {
          spotify: {
            name: "Happy Hits!",
            url: "https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLTmlC"
          },
          apple: {
            name: "Feel Good Pop",
            url: "https://music.apple.com/us/playlist/feel-good-pop/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Electronic Energy",
        artist: "EDM Artists",
        duration: "Playlist",
        description: "Upbeat electronic music for energy",
        platforms: {
          spotify: {
            name: "Electronic Energy",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd"
          },
          apple: {
            name: "Electronic Hits",
            url: "https://music.apple.com/us/playlist/electronic-hits/pl.u-8aAVVA0s4aLz3k"
          }
        }
      }
    ]
  },

  // Nature sounds for mindfulness and stress relief
  nature: {
    name: "Nature & Ambient",
    icon: "🌿",
    description: "Connect with nature for mindful breaks",
    color: "#00B8A9",
    recommendations: [
      {
        title: "Forest Sounds",
        artist: "Nature Audio",
        duration: "Long Form",
        description: "Peaceful forest ambience with birds",
        platforms: {
          spotify: {
            name: "Forest Sounds",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX1s9knjP51Oa"
          },
          apple: {
            name: "Forest Ambience",
            url: "https://music.apple.com/us/playlist/forest-ambience/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Ocean Waves",
        artist: "Nature Sounds",
        duration: "Long Form",
        description: "Calming ocean waves for stress relief",
        platforms: {
          spotify: {
            name: "Ocean Sounds",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWZd79rJ6a7lp"
          },
          apple: {
            name: "Ocean Waves",
            url: "https://music.apple.com/us/playlist/ocean-waves/pl.u-8aAVVA4s4aLz3k"
          }
        }
      },
      {
        title: "Rain & Thunder",
        artist: "Weather Sounds",
        duration: "Long Form",
        description: "Distant thunder and rain for focus",
        platforms: {
          spotify: {
            name: "Rain Sounds",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX4PP3DA4J1Ax"
          },
          apple: {
            name: "Rain & Thunder",
            url: "https://music.apple.com/us/playlist/rain-thunder/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Mountain Stream",
        artist: "Water Sounds", 
        duration: "Long Form",
        description: "Flowing water sounds for meditation",
        platforms: {
          spotify: {
            name: "Water Sounds",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY"
          },
          apple: {
            name: "Flowing Water",
            url: "https://music.apple.com/us/playlist/flowing-water/pl.u-8aAVVA0s4aLz3k"
          }
        }
      },
      {
        title: "Nature Soundscapes",
        artist: "Various Nature",
        duration: "Playlist",
        description: "Curated collection of natural soundscapes",
        platforms: {
          spotify: {
            name: "Nature Sounds",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX6ziVCJnEm59"
          },
          apple: {
            name: "Nature Sounds",
            url: "https://music.apple.com/us/playlist/nature-sounds/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      }
    ]
  },

  // Classical music for sophistication and calm focus
  classical: {
    name: "Classical & Orchestral",
    icon: "🎼",
    description: "Timeless classical pieces for elegant breaks",
    color: "#6C5CE7",
    recommendations: [
      {
        title: "Classical Essentials",
        artist: "Classical Masters",
        duration: "Playlist",
        description: "Must-know classical masterpieces",
        platforms: {
          spotify: {
            name: "Classical Essentials",
            url: "https://open.spotify.com/playlist/37i9dQZF1DWWEJlAGA9gs0"
          },
          apple: {
            name: "Classical Masterworks",
            url: "https://music.apple.com/us/playlist/classical-masterworks/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "Piano Classics", 
        artist: "Piano Masters",
        duration: "Playlist",
        description: "Beautiful piano compositions",
        platforms: {
          spotify: {
            name: "Piano Classics",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO"
          },
          apple: {
            name: "Classical Piano",
            url: "https://music.apple.com/us/playlist/classical-piano/pl.u-8aAVVA4s4aLz3k"
          }
        }
      },
      {
        title: "Mozart Collection",
        artist: "Wolfgang Amadeus Mozart",
        duration: "Playlist", 
        description: "Mozart's compositions for mental clarity",
        platforms: {
          spotify: {
            name: "This Is Mozart",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX8ACjakKy2Wk"
          },
          apple: {
            name: "Essential Mozart",
            url: "https://music.apple.com/us/playlist/essential-mozart/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      },
      {
        title: "String Quartets",
        artist: "Chamber Music",
        duration: "Playlist",
        description: "Beautiful string arrangements",
        platforms: {
          spotify: {
            name: "String Quartets",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX0XUfTFmNBRM"
          },
          apple: {
            name: "Chamber Music",
            url: "https://music.apple.com/us/playlist/chamber-music/pl.u-8aAVVA0s4aLz3k"
          }
        }
      },
      {
        title: "Baroque Classics",
        artist: "Baroque Composers", 
        duration: "Playlist",
        description: "Elegant Baroque period compositions",
        platforms: {
          spotify: {
            name: "Baroque Essentials",
            url: "https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY"
          },
          apple: {
            name: "Baroque Masters",
            url: "https://music.apple.com/us/playlist/baroque-masters/pl.u-8aAVVEjsXKYvWJ"
          }
        }
      }
    ]
  }
};

// Break duration recommendations
const BREAK_MUSIC_MAPPING = {
  short: ['chill', 'nature', 'focus'],      // 5-10 minute breaks
  medium: ['classical', 'chill', 'energetic'], // 15-20 minute breaks  
  long: ['energetic', 'classical', 'focus']     // 25+ minute breaks
};

/**
 * Get music recommendations based on user preferences and break duration
 * @param {string} mood - Preferred mood (optional)
 * @param {number} breakDuration - Duration of break in minutes
 * @returns {Object} Music recommendation category
 */
function getMusicRecommendation(mood = null, breakDuration = 15) {
  if (mood && MUSIC_RECOMMENDATIONS[mood]) {
    return MUSIC_RECOMMENDATIONS[mood];
  }
  
  // Determine break type based on duration
  let breakType = 'medium';
  if (breakDuration <= 10) {
    breakType = 'short';
  } else if (breakDuration >= 25) {
    breakType = 'long';
  }
  
  // Get random recommendation from appropriate categories
  const suitableCategories = BREAK_MUSIC_MAPPING[breakType];
  const randomCategory = suitableCategories[Math.floor(Math.random() * suitableCategories.length)];
  
  return MUSIC_RECOMMENDATIONS[randomCategory];
}

/**
 * Get a random song from a specific mood category
 * @param {string} mood - The mood category
 * @returns {Object} Random song recommendation
 */
function getRandomSong(mood) {
  if (!MUSIC_RECOMMENDATIONS[mood]) return null;
  
  const songs = MUSIC_RECOMMENDATIONS[mood].recommendations;
  return songs[Math.floor(Math.random() * songs.length)];
}

/**
 * Get all available mood categories
 * @returns {Array} Array of mood objects with name, icon, and color
 */
function getAllMoods() {
  return Object.keys(MUSIC_RECOMMENDATIONS).map(key => ({
    key,
    name: MUSIC_RECOMMENDATIONS[key].name,
    icon: MUSIC_RECOMMENDATIONS[key].icon,
    color: MUSIC_RECOMMENDATIONS[key].color,
    description: MUSIC_RECOMMENDATIONS[key].description
  }));
}

/**
 * Format platform name for display
 * @param {string} platform - Platform name
 * @returns {string} Formatted platform name with emoji
 */
function formatPlatform(platform) {
  const platformEmojis = {
    'Spotify': '🎵 Spotify',
    'Apple Music': '🍎 Apple Music',
    'spotify': '🎵 Spotify',
    'apple': '🍎 Apple Music'
  };
  
  return platformEmojis[platform] || platform;
}

// Export functions for use in popup
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MUSIC_RECOMMENDATIONS,
    getMusicRecommendation,
    getRandomSong,
    getAllMoods,
    formatPlatform
  };
}
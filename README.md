# 🎵 Music Break Reminder

A Chrome extension that helps you take productive breaks with personalized music recommendations.

![Music Break Reminder](https://img.shields.io/badge/Chrome-Extension-green)
![Manifest](https://img.shields.io/badge/Manifest-V3-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

- ⏰ **Smart Break Timer** - Customizable countdown timer with pause/resume functionality
- 🎵 **Curated Music Recommendations** - 5 different moods with 25+ handpicked playlists
- 🎨 **Beautiful Interface** - Modern gradient design with smooth animations
- 📱 **Dual Platform Support** - Both Spotify and Apple Music links for every recommendation
- 💾 **User Preferences** - Saves your favorite music moods and settings
- 🔔 **Break Notifications** - Desktop notifications when it's time for a break
- 🎯 **Mood-Based Selection** - Choose from Chill, Focus, Energetic, Nature, or Classical

## 🎭 Music Moods

### 🌙 Chill & Relax
Perfect for winding down and relaxing
- Peaceful Piano, Lofi Beats, Ambient Sounds, Soft Jazz, Sleep Music

### 🧠 Focus & Concentration  
Music to enhance focus and productivity
- Brain Food, Deep Focus, Classical Study, Instrumental Hits, Ambient Study

### ⚡ Energetic & Upbeat
Boost your energy and motivation
- Power Hour, Workout Music, Feel Good Indie, Happy Hits, Electronic Energy

### 🌿 Nature & Ambient
Connect with nature for mindful breaks
- Forest Sounds, Ocean Waves, Rain & Thunder, Mountain Streams, Nature Soundscapes

### 🎼 Classical & Orchestral
Timeless classical pieces for elegant breaks
- Classical Essentials, Piano Classics, Mozart Collection, String Quartets, Baroque Masters

## 🚀 Installation

### From Chrome Web Store (Coming Soon)
1. Visit the Chrome Web Store
2. Search for "Music Break Reminder"
3. Click "Add to Chrome"

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the extension folder
6. The extension will appear in your Chrome toolbar

## 📖 Usage

1. **Click the extension icon** in your Chrome toolbar
2. **Set your break interval** (5-120 minutes)
3. **Click "Start Timer"** to begin your work session
4. **When break time arrives**, enjoy personalized music recommendations
5. **Choose your platform** - Spotify or Apple Music
6. **Save your preferences** for future breaks

### Timer Controls
- **Start/Pause/Resume** - Control your work timer
- **Reset** - Restart timer to full duration  
- **Skip Break** - Manually trigger break time

### Music Features
- **Mood Tabs** - Switch between different music styles
- **Refresh Song** - Get a new recommendation from the same mood
- **Surprise Me** - Random mood and song selection
- **Save Preference** - Remember your favorite mood

## 🛠️ Technical Details

### Built With
- **Manifest V3** - Latest Chrome extension standard
- **Vanilla JavaScript** - No external dependencies
- **Chrome Storage API** - Persistent settings and preferences
- **Chrome Notifications API** - Desktop break reminders
- **Chrome Alarms API** - Background timer functionality

### File Structure
```
music-break-reminder/
├── manifest.json              # Extension configuration
├── background.js              # Service worker
├── music-recommendations.js   # Curated music database
├── popup/
│   ├── popup.html            # Popup interface
│   ├── popup.css             # Styling
│   └── popup.js              # Popup logic
├── assets/
│   └── icon.png              # Extension icon
└── README.md                 # Documentation
```

### Key APIs Used
- `chrome.storage.sync` - Settings persistence
- `chrome.notifications` - Break time notifications  
- `chrome.alarms` - Background timer management
- `chrome.runtime` - Extension lifecycle and messaging

## 🔧 Development

### Prerequisites
- Google Chrome browser
- Basic knowledge of HTML, CSS, JavaScript

### Setup
1. Clone the repository
```bash
git clone https://github.com/yourusername/music-break-reminder.git
cd music-break-reminder
```

2. Load in Chrome
- Open `chrome://extensions/`
- Enable Developer mode
- Click "Load unpacked" and select the project folder

3. Make changes and reload
- Modify code as needed
- Click the refresh icon on the extension card to reload

### Adding New Music Recommendations
Edit `music-recommendations.js` to add new moods or songs:

```javascript
// Add to existing mood
recommendations: [
  {
    title: "Your Playlist Name",
    artist: "Artist/Curator", 
    duration: "Playlist",
    description: "Description of the music",
    platforms: {
      spotify: {
        name: "Spotify Playlist Name",
        url: "https://open.spotify.com/playlist/..."
      },
      apple: {
        name: "Apple Music Playlist Name", 
        url: "https://music.apple.com/playlist/..."
      }
    }
  }
]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Music playlists curated from Spotify and Apple Music
- Icons and design inspiration from modern web design trends
- Chrome Extension documentation and best practices

## 📧 Contact

Project Link: [https://github.com/yourusername/music-break-reminder](https://github.com/yourusername/music-break-reminder)

---

**Take breaks, stay productive, enjoy music! 🎵**
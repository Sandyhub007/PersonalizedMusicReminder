# 🎵 Spotify Integration Setup Guide

Follow these steps to connect your extension with your real Spotify account and playlists.

## Step 1: Create a Spotify Developer App

1. **Go to Spotify Developer Dashboard:**
   - Visit: https://developer.spotify.com/dashboard
   - Log in with your Spotify account

2. **Create a New App:**
   - Click "Create app"
   - Fill in the details:
     - **App name:** `Music Break Reminder Extension`
     - **App description:** `Chrome extension for personalized music break recommendations`
     - **Website:** `https://github.com/Sandyhub007/PersonalizedMusicReminder`
     - **Redirect URI:** `https://YOUR_EXTENSION_ID.chromiumapp.org/` (we'll update this)
   - Check the boxes for Terms of Service and Privacy Policy
   - Click "Save"

3. **Get Your Credentials:**
   - You'll see your **Client ID** (save this!)
   - Click "Show client secret" to get your **Client Secret** (save this too!)

## Step 2: Configure Your Extension

1. **Find Your Extension ID:**
   - Go to `chrome://extensions/`
   - Find "Music Break Reminder"
   - Copy the **ID** (long string of letters) under the extension name

2. **Update Spotify App Redirect URI:**
   - Go back to your Spotify app dashboard
   - Click "Edit Settings"
   - Update the **Redirect URI** to: `https://YOUR_EXTENSION_ID.chromiumapp.org/`
   - Replace `YOUR_EXTENSION_ID` with the actual ID from step 1
   - Click "Save"

## Step 3: Update Extension Configuration

You'll need to add your Spotify credentials to the extension. We'll create a secure way to do this.

### Option A: Direct Configuration (for personal use)
1. Open the extension popup
2. Go to Spotify Integration section
3. Click "Configure Spotify App"
4. Enter your Client ID and Client Secret
5. The extension will securely store these for authentication

### Option B: Environment Variables (for development)
1. Create a `.env` file in your extension directory
2. Add your credentials:
   ```
   SPOTIFY_CLIENT_ID=your_client_id_here
   SPOTIFY_CLIENT_SECRET=your_client_secret_here
   ```
3. The extension will read these automatically

## Step 4: Test the Connection

1. Click "Connect Spotify" in the extension popup
2. You'll be redirected to Spotify's authorization page
3. Grant the requested permissions:
   - View your Spotify account data
   - View your playlists
   - View your recently played tracks
4. You'll be redirected back to the extension
5. Your playlists will be loaded automatically

## Required Spotify Permissions

The extension requests these permissions (scopes):
- `user-read-private` - Basic profile information
- `user-read-email` - Your email address
- `playlist-read-private` - Access to your private playlists
- `playlist-read-collaborative` - Access to collaborative playlists
- `user-top-read` - Your top artists and tracks
- `user-read-recently-played` - Your recently played tracks

## How It Works

1. **Authentication:** Uses Spotify's OAuth 2.0 flow
2. **Playlist Access:** Fetches all your playlists and their tracks
3. **Smart Recommendations:** Matches playlist moods to your break preferences
4. **Random Selection:** Picks random songs from matching playlists
5. **Direct Playback:** Opens songs directly in Spotify

## Privacy & Security

- **Your credentials** are stored locally in Chrome's secure storage
- **No data** is sent to external servers (except Spotify's official API)
- **Tokens** are encrypted and automatically refreshed
- **You can disconnect** anytime to revoke access

## Troubleshooting

### "Invalid Client" Error
- Double-check your Client ID and Secret
- Ensure your Redirect URI matches exactly
- Try regenerating your Client Secret

### "Redirect URI Mismatch"
- Verify your extension ID in the redirect URI
- Make sure there are no extra characters or spaces
- The URI must end with `/`

### No Playlists Found
- Check that you have playlists in your Spotify account
- Ensure the extension has playlist permissions
- Try disconnecting and reconnecting

### Songs Won't Play
- Make sure you have Spotify installed
- Check that you're logged into Spotify
- Verify the song links are working in your browser

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify all steps in this guide
3. Try the demo mode first to ensure basic functionality works
4. Report issues on GitHub: https://github.com/Sandyhub007/PersonalizedMusicReminder

---

**Note:** This setup is required only once. After connecting, the extension will automatically use your playlists for personalized recommendations!

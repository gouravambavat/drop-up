# Video Downloader - Nothing OS Style

A single-page video downloader web app with Nothing OS pixelated design.

## Features

✅ Download from YouTube, Instagram, TikTok, Twitter/X
✅ Multiple quality options (360p, 720p, 1080p, Audio-only)
✅ Shows video thumbnail, title, and duration
✅ Nothing OS pixelated UI design
✅ No login required

## Setup & Usage

### Prerequisites
- Node.js (v14 or higher)
- Modern web browser

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the backend server:**
   ```bash
   npm start
   ```
   
   The backend will run on `http://localhost:3000`

3. **Open the frontend:**
   - Open `index.html` in your browser, OR
   - Use a simple HTTP server:
     ```bash
     python -m http.server 8080
     ```
   - Navigate to `http://localhost:8080`

### How to Use

1. **Paste a video URL** into the input field
   - Supports: YouTube, Instagram Reels, TikTok, Twitter/X videos
   
2. **Wait for auto-detection**
   - Video thumbnail, title, and duration will appear
   
3. **Select quality**
   - Click any quality button (1080P, 720P, 360P, AUDIO ONLY)
   
4. **Download starts automatically**

### Keyboard Shortcuts

- **Enter**: Process URL when input is focused
- **Escape**: Clear input and reset

## Tech Stack

### Frontend
- HTML5
- CSS3 (Nothing OS pixelated design)
- Vanilla JavaScript

### Backend
- Node.js
- Express.js
- ytdl-core (YouTube)
- Cobalt API fallback (Instagram, TikTok, Twitter)

## API Endpoints

### Backend Server (Port 3000)

**POST** `/api/download`
```json
{
  "url": "https://youtube.com/watch?v=...",
  "quality": "max",
  "isAudioOnly": false
}
```

Response:
```json
{
  "success": true,
  "url": "https://download-link.com/video.mp4",
  "text": "Video Title",
  "duration": 180,
  "thumbnail": "https://img.youtube.com/vi/.../maxresdefault.jpg",
  "platform": "YOUTUBE"
}
```

**GET** `/api/health`
```json
{
  "status": "ok",
  "message": "Video Downloader Backend Running"
}
```

## Troubleshooting

### Backend won't start
- Make sure Node.js is installed
- Run `npm install` first
- Check if port 3000 is available

### Can't download videos
- Ensure backend server is running (`npm start`)
- Check browser console for error messages
- Some videos may be region-locked or private

### CORS errors
- The backend includes CORS middleware
- Make sure both frontend and backend are running

## Design Features

- Pure black background (#000000)
- White text with red accents (#FF0000)
- Share Tech Mono font (pixel/dot-matrix style)
- Dotted grid background pattern
- Sharp pixel-art borders
- Blinking cursor animation
- Dot-matrix status messages

## Supported Platforms

- ✅ YouTube (including Shorts)
- ✅ Instagram Reels
- ✅ TikTok
- ✅ Twitter/X

## Notes

- The backend uses `ytdl-core` for YouTube downloads
- Other platforms use Cobalt API as fallback
- No authentication required
- Free to use
- For personal use only

## License

MIT License

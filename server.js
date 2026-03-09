const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Platform detection
function detectPlatform(url) {
    if (/youtube\.com|youtu\.be|youtube\.shorts/i.test(url)) return 'youtube';
    if (/instagram\.com|instagr\.am/i.test(url)) return 'instagram';
    if (/tiktok\.com/i.test(url)) return 'tiktok';
    if (/twitter\.com|x\.com/i.test(url)) return 'twitter';
    return 'unknown';
}

// Main download endpoint
app.post('/api/download', async (req, res) => {
    const { url, quality = 'max', isAudioOnly = false } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        const platform = detectPlatform(url);
        console.log(`Processing ${platform} video: ${url}`);

        let result = {};

        switch (platform) {
            case 'youtube':
                result = await processYouTube(url, quality, isAudioOnly);
                break;
            case 'instagram':
                result = await processInstagram(url);
                break;
            case 'tiktok':
                result = await processTikTok(url);
                break;
            case 'twitter':
                result = await processTwitter(url);
                break;
            default:
                // Try YouTube as fallback
                try {
                    result = await processYouTube(url, quality, isAudioOnly);
                } catch (e) {
                    throw new Error('Unsupported platform or invalid URL');
                }
        }

        res.json(result);
    } catch (error) {
        console.error('Error processing video:', error.message);
        res.status(500).json({ 
            error: error.message || 'Failed to process video',
            details: error.toString()
        });
    }
});

// YouTube processor using yt-dlp or cobalt fallback
async function processYouTube(url, quality, isAudioOnly) {
    try {
        // Try using yt-dlp first (more reliable)
        const qualityMap = {
            '1080': 'bestvideo[height<=1080]+bestaudio/best',
            '720': 'bestvideo[height<=720]+bestaudio/best',
            '360': 'bestvideo[height<=360]+bestaudio/best',
            'max': 'bestvideo+bestaudio/best',
            'audio': 'bestaudio'
        };

        const format = qualityMap[quality] || qualityMap['max'];
        
        try {
            const { stdout } = await execPromise(`yt-dlp -f "${format}" --get-url "${url}"`);
            const downloadUrl = stdout.trim();
            
            // Get video info
            const { stdout: infoStdout } = await execPromise(`yt-dlp --get-title --get-duration "${url}"`);
            const [title, duration] = infoStdout.trim().split('\n');
            
            // Extract video ID for thumbnail
            const videoId = url.match(/(?:youtu\.be\/|watch\?v=)([^&?]+)/)?.[1] || '';
            
            return {
                success: true,
                url: downloadUrl,
                text: title || 'YouTube Video',
                duration: parseInt(duration) || 0,
                thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                platform: 'YOUTUBE',
                quality: quality,
                isAudioOnly: isAudioOnly
            };
        } catch (ytDlpError) {
            console.log('yt-dlp failed, falling back to cobalt:', ytDlpError.message);
            
            // Fallback to cobalt API
            const response = await axios.post('https://co.wuk.sh/', {
                url: url,
                vQuality: quality === 'audio' ? 'audio' : (quality === '1080' ? 'max' : quality),
                isAudioOnly: isAudioOnly
            }, {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });

            if (response.data && response.data.url) {
                const videoId = url.match(/(?:youtu\.be\/|watch\?v=)([^&?]+)/)?.[1] || '';
                return {
                    success: true,
                    url: response.data.url,
                    text: response.data.text || 'YouTube Video',
                    thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                    platform: 'YOUTUBE',
                    quality: quality,
                    isAudioOnly: isAudioOnly
                };
            }
            
            throw new Error('Both yt-dlp and cobalt failed');
        }
    } catch (error) {
        throw new Error(`YouTube Error: ${error.message}`);
    }
}

// Instagram processor (using rapid API or cobalt as fallback)
async function processInstagram(url) {
    try {
        // Try cobalt API for Instagram
        const response = await axios.post('https://co.wuk.sh/', {
            url: url,
            isAudioOnly: false
        }, {
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        if (response.data && response.data.url) {
            return {
                success: true,
                url: response.data.url,
                text: response.data.text || 'Instagram Video',
                platform: 'INSTAGRAM'
            };
        }

        throw new Error('No download URL from Instagram');
    } catch (error) {
        throw new Error(`Instagram Error: ${error.message}`);
    }
}

// TikTok processor
async function processTikTok(url) {
    try {
        // Use cobalt API for TikTok
        const response = await axios.post('https://co.wuk.sh/', {
            url: url,
            isAudioOnly: false
        }, {
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        if (response.data && response.data.url) {
            return {
                success: true,
                url: response.data.url,
                text: response.data.text || 'TikTok Video',
                platform: 'TIKTOK'
            };
        }

        throw new Error('No download URL from TikTok');
    } catch (error) {
        throw new Error(`TikTok Error: ${error.message}`);
    }
}

// Twitter/X processor
async function processTwitter(url) {
    try {
        // Use cobalt API for Twitter
        const response = await axios.post('https://co.wuk.sh/', {
            url: url,
            isAudioOnly: false
        }, {
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        if (response.data && response.data.url) {
            return {
                success: true,
                url: response.data.url,
                text: response.data.text || 'Twitter Video',
                platform: 'TWITTER'
            };
        }

        throw new Error('No download URL from Twitter');
    } catch (error) {
        throw new Error(`Twitter Error: ${error.message}`);
    }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Video Downloader Backend Running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n[ VIDEO DOWNLOADER BACKEND ]`);
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API Endpoint: http://localhost:${PORT}/api/download`);
    console.log(`Health Check: http://localhost:${PORT}/api/health\n`);
});

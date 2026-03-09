// DOM Elements
const urlInput = document.getElementById('urlInput');
const statusEl = document.getElementById('status');
const videoInfo = document.getElementById('videoInfo');
const videoThumbnail = document.getElementById('videoThumbnail');
const videoTitle = document.getElementById('videoTitle');
const videoDuration = document.getElementById('videoDuration');
const platformBadge = document.getElementById('platformBadge');
const qualityOptions = document.getElementById('qualityOptions');
const loadingIndicator = document.getElementById('loadingIndicator');
const loadingText = document.getElementById('loadingText');

// State
let currentVideoData = null;
let debounceTimer = null;

// Platform detection patterns
const platforms = {
    youtube: /(youtube\.com|youtu\.be|youtube\.shorts)/i,
    instagram: /(instagram\.com|instagr\.am)/i,
    tiktok: /(tiktok\.com)/i,
    twitter: /(twitter\.com|x\.com)/i,
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateStatus('[ READY ]', 'ready');
    
    // Auto-detect paste event
    urlInput.addEventListener('paste', handlePaste);
    
    // Also check for input changes with debounce
    urlInput.addEventListener('input', handleInput);
});

function handlePaste(e) {
    setTimeout(() => {
        const url = urlInput.value.trim();
        if (url) {
            processURL(url);
        }
    }, 100);
}

function handleInput(e) {
    clearTimeout(debounceTimer);
    const url = e.target.value.trim();
    
    if (url.length > 10) {
        debounceTimer = setTimeout(() => {
            processURL(url);
        }, 800);
    }
}

function detectPlatform(url) {
    for (const [platform, pattern] of Object.entries(platforms)) {
        if (pattern.test(url)) {
            return platform.toUpperCase();
        }
    }
    return 'UNKNOWN';
}

async function processURL(url) {
    // Validate URL
    if (!isValidURL(url)) {
        updateStatus('[ INVALID URL ]', 'error');
        hideVideoInfo();
        return;
    }

    const platform = detectPlatform(url);
    console.log(`Detected platform: ${platform}`);

    // Show loading state
    showLoading('FETCHING VIDEO INFO...');
    updateStatus('[ FETCHING... ]', 'fetching');

    try {
        // Use local backend API
        const response = await fetch('http://localhost:3000/api/download', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: url,
                quality: 'max',
                isAudioOnly: false,
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Backend Error: ${response.status}`);
        }

        const data = await response.json();
        console.log('Backend Response:', data);
        
        if (data.url) {
            currentVideoData = {
                url: url,
                platform: data.platform || platform,
                downloadUrl: data.url,
                text: data.text || `${platform} Video`,
                audio: null,
                duration: data.duration,
                thumbnail: data.thumbnail
            };
            
            displayVideoInfo(currentVideoData);
            updateStatus('[ READY TO DOWNLOAD ]', 'ready');
        } else {
            throw new Error('No download URL received');
        }

    } catch (error) {
        console.error('Error fetching video:', error);
        updateStatus('[ ERROR ]', 'error');
        showError(`Failed to fetch video.\n\nError: ${error.message}\n\nMake sure the backend server is running (npm start)`);
    }
}

function isValidURL(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function displayVideoInfo(videoData) {
    hideLoading();
    
    // Set thumbnail (use backend thumbnail if available, otherwise generate)
    if (videoData.thumbnail) {
        videoThumbnail.src = videoData.thumbnail;
    } else if (videoData.platform === 'YOUTUBE') {
        const videoId = extractYouTubeID(videoData.url);
        if (videoId) {
            videoThumbnail.src = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        }
    } else {
        // Generic thumbnail placeholder
        videoThumbnail.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMTEwMDAwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJtb25vc3BhY2UiIGZvbnQtc2l6ZT0iNDAiIGZpbGw9IiNGRjAwMDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuMWVtIj5WSURFTzwvdGV4dD48L3N2Zz4=';
    }

    // Set title
    videoTitle.textContent = videoData.text || `${videoData.platform} Video`;
    
    // Set platform badge
    platformBadge.textContent = videoData.platform;
    
    // Duration (if available, otherwise show generic)
    if (videoData.duration) {
        const minutes = Math.floor(videoData.duration / 60);
        const seconds = videoData.duration % 60;
        videoDuration.textContent = `[ ${minutes}:${seconds.toString().padStart(2, '0')} ]`;
    } else {
        videoDuration.textContent = '[ VIDEO DETECTED ]';
    }

    // Show video info and quality options
    videoInfo.style.display = 'block';
    qualityOptions.style.display = 'block';

    // Store quality options
    window.currentDownloadUrl = videoData.downloadUrl;
    window.currentAudioUrl = videoData.audio;
}

function extractYouTubeID(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function showLoading(message) {
    hideVideoInfo();
    loadingText.textContent = message || 'PROCESSING';
    loadingIndicator.style.display = 'block';
}

function hideLoading() {
    loadingIndicator.style.display = 'none';
}

function hideVideoInfo() {
    videoInfo.style.display = 'none';
    qualityOptions.style.display = 'none';
}

function updateStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = 'status-text';
    
    switch(type) {
        case 'ready':
            statusEl.classList.add('status-ready');
            break;
        case 'fetching':
            statusEl.classList.add('status-fetching');
            break;
        case 'error':
            statusEl.classList.add('status-error');
            break;
    }
}

function showError(message) {
    hideLoading();
    hideVideoInfo();
    alert(`[ ERROR ]\n\n${message}`);
}

// Quality button event listeners
document.querySelectorAll('.quality-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
        const quality = e.currentTarget.dataset.quality;
        
        updateStatus('[ PROCESSING... ]', 'fetching');
        showLoading(`PREPARING ${quality === 'audio' ? 'AUDIO' : quality + 'P VIDEO'}...`);
        
        try {
            // Build request parameters based on quality
            const requestOptions = {
                url: currentVideoData.url,
                filenamePattern: 'basic',
                disableMetadata: false,
            };
            
            // Set quality parameter
            if (quality === 'audio') {
                requestOptions.isAudioOnly = true;
                requestOptions.audioFormat = 'mp3';
            } else {
                requestOptions.vQuality = quality === '1080' ? 'max' : quality;
                requestOptions.isAudioOnly = false;
            }
            
            // Call local backend API with selected quality
            const response = await fetch('http://localhost:3000/api/download', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    url: currentVideoData.url,
                    quality: quality === 'audio' ? 'audio' : quality,
                    isAudioOnly: quality === 'audio'
                })
            });

            const data = await response.json();
            
            if (data.url) {
                const ext = quality === 'audio' ? 'mp3' : (data.url.split('.').pop() || 'mp4');
                const filename = `video_${quality === 'audio' ? 'audio' : quality + 'p'}.${ext}`;
                triggerDownload(data.url, filename);
                updateStatus('[ DOWNLOAD STARTED ]', 'ready');
                hideLoading();
            } else if (data.error) {
                throw new Error(data.error.text || 'Download failed');
            } else {
                throw new Error('No download URL received');
            }
        } catch (error) {
            console.error('Download error:', error);
            updateStatus('[ ERROR ]', 'error');
            showError(`Failed to process download.\n\nError: ${error.message}`);
            hideLoading();
        }
    });
});

function triggerDownload(url, filename) {
    // Create a temporary anchor element
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    
    // Add to document, click, and remove
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Show feedback
    updateStatus('[ DOWNLOAD STARTED ]', 'ready');
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Enter key to process URL
    if (e.key === 'Enter' && document.activeElement === urlInput) {
        const url = urlInput.value.trim();
        if (url) {
            processURL(url);
        }
    }
    
    // Escape to clear
    if (e.key === 'Escape') {
        urlInput.value = '';
        urlInput.focus();
        hideVideoInfo();
        updateStatus('[ CLEARED ]', 'ready');
    }
});

// Focus input on page load
window.addEventListener('load', () => {
    urlInput.focus();
});

// Console easter egg
console.log('%c[ VIDEO DOWNLOADER ]', 'color: #FF0000; font-size: 20px; font-weight: bold;');
console.log('%cPowered by cobalt.tools API', 'color: #FFFFFF; font-size: 12px;');
console.log('%cNothing OS Pixelated Style', 'color: #FF0000; font-size: 12px;');

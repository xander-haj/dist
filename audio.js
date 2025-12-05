import * as tts from 'https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.4/+esm';

let isInitialized = false;
const voiceId = 'en_US-amy-medium'; // High quality, reasonable size (~50MB usually cached)
const audioElement = document.getElementById('tts-audio');

// State for playback rate
let currentPlaybackRate = 1.0;

/**
 * Initialize Piper WASM and download the voice model if needed.
 * @param {Function} progressCallback - updates status text
 */
export async function initPiper(progressCallback) {
    if (isInitialized) return;

    try {
        // Check if voice is already stored in OPFS (Origin Private File System)
        const storedVoices = await tts.stored();
        const isStored = storedVoices.includes(voiceId);

        if (!isStored) {
            if (progressCallback) progressCallback('Downloading Voice Model (this happens once)...');
            
            await tts.download(voiceId, (progress) => {
                if (progressCallback) {
                    const percent = Math.round((progress.loaded / progress.total) * 100);
                    progressCallback(`Downloading Voice: ${percent}%`);
                }
            });
        }
        
        isInitialized = true;
        if (progressCallback) progressCallback('Voice Ready');

        // Setup Media Session API for Lock Screen Controls
        if ('mediaSession' in navigator) {
            navigator.mediaSession.setActionHandler('play', () => audioElement.play());
            navigator.mediaSession.setActionHandler('pause', () => audioElement.pause());
            navigator.mediaSession.setActionHandler('stop', () => {
                audioElement.pause();
                audioElement.currentTime = 0;
            });
        }

    } catch (error) {
        console.error("Piper Init Error:", error);
        throw error;
    }
}

/**
 * Generate audio from text and play it.
 * Handles mobile lock screen persistence via MediaSession and Audio element.
 */
export async function speak(text) {
    if (!isInitialized) {
        console.warn("Piper not initialized, attempting init...");
        await initPiper();
    }

    try {
        // Generate PCM/WAV blob from Piper
        const wavBlob = await tts.predict({
            text: text,
            voiceId: voiceId,
        });

        // Create a URL for the blob
        const audioUrl = URL.createObjectURL(wavBlob);

        // Update Audio Element
        audioElement.src = audioUrl;
        audioElement.playbackRate = currentPlaybackRate;
        
        // Mobile Lock Screen Metadata
        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: 'Piper TTS Playback',
                artist: 'AI Assistant',
                album: 'Safe Eval App',
                artwork: [
                    { src: 'https://via.placeholder.com/96', sizes: '96x96', type: 'image/png' },
                    { src: 'https://via.placeholder.com/128', sizes: '128x128', type: 'image/png' },
                ]
            });
        }

        // Play
        await audioElement.play();

        // Cleanup blob URL after playback to free memory
        audioElement.onended = () => {
            URL.revokeObjectURL(audioUrl);
        };

    } catch (error) {
        console.error("Error synthesizing speech:", error);
        throw error;
    }
}

/**
 * Sets the playback speed.
 * @param {number} rate - 0.5 to 3.0
 */
export function setPlaybackRate(rate) {
    currentPlaybackRate = rate;
    if (audioElement) {
        audioElement.playbackRate = rate;
    }
}
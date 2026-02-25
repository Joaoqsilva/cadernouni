/**
 * Japanese Text-to-Speech utility
 * Uses Google Translate TTS directly — no Python needed.
 * Works in both browser (via Vite proxy) and Electron (direct fetch, no CORS).
 */

/** Check if text contains Japanese characters (Hiragana, Katakana, or Kanji) */
export function hasJapanese(text: string): boolean {
    try {
        return /\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Han}/u.test(text);
    } catch {
        return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF]/.test(text);
    }
}

/** Extract only Japanese characters from mixed text */
export function extractJapanese(text: string): string {
    try {
        const matches = text.match(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\u3000-\u303F]+/gu);
        return matches ? matches.join('') : '';
    } catch {
        const matches = text.match(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF\u3000-\u303F]+/g);
        return matches ? matches.join('') : '';
    }
}

/** Check if running inside Electron */
function isElectron(): boolean {
    return !!(window as any).electron || navigator.userAgent.toLowerCase().includes('electron');
}

/**
 * Build the correct TTS URL depending on environment:
 * - Electron (production): direct Google URL (no CORS in Electron)
 * - Browser dev: Vite proxy URL
 */
function getTTSUrl(text: string, lang: string = 'ja'): string {
    const encodedText = encodeURIComponent(text);

    if (isElectron()) {
        // Electron has no CORS restrictions, call Google directly
        return `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang}&q=${encodedText}`;
    } else {
        // Browser dev: use Vite proxy
        return `/api/gtts?tl=${lang}&q=${encodedText}`;
    }
}

/**
 * Generate TTS audio for Japanese text.
 * Returns a base64 data URL or null on failure.
 */
export async function generateJapaneseTTS(text: string): Promise<{ audio: string; textRead: string } | { error: string }> {
    // Try to extract Japanese characters
    let jaText = extractJapanese(text);

    // If extraction found nothing but text is short, use full text (might be all Japanese)
    if (!jaText && text.trim().length > 0 && text.trim().length <= 100) {
        jaText = text.trim();
    }

    if (!jaText) {
        return { error: 'no_japanese' };
    }

    console.log('[TTS] Generating audio for:', jaText, '| Electron:', isElectron());

    const url = getTTSUrl(jaText);
    console.log('[TTS] Fetching from:', url.substring(0, 80) + '...');

    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error('[TTS] HTTP Error:', response.status);
            return { error: 'fetch_failed' };
        }

        const blob = await response.blob();
        console.log('[TTS] Received audio blob, size:', blob.size);

        if (blob.size < 100) {
            return { error: 'fetch_failed' };
        }

        const base64 = await blobToBase64(blob);
        return { audio: base64, textRead: jaText };
    } catch (err) {
        console.error('[TTS] Network error:', err);
        return { error: 'network_error' };
    }
}

/** Convert a Blob to a base64 data URL */
function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

/**
 * Quick play Japanese text using Web Speech API (instant playback, no saving)
 */
export function speakJapanese(text: string, rate: number = 1): void {
    const jaText = extractJapanese(text) || text;
    if (!jaText) return;

    const utterance = new SpeechSynthesisUtterance(jaText);
    utterance.lang = 'ja-JP';
    utterance.rate = rate;

    const voices = speechSynthesis.getVoices();
    const jaVoice = voices.find(v => v.lang.startsWith('ja'));
    if (jaVoice) utterance.voice = jaVoice;

    speechSynthesis.speak(utterance);
}

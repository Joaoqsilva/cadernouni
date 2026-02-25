import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import https from 'https'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Custom plugin to handle Google TTS requests (bypasses CORS)
function googleTTSPlugin(): Plugin {
    return {
        name: 'google-tts-proxy',
        configureServer(server) {
            server.middlewares.use('/api/gtts', (req, res) => {
                const url = new URL(req.url || '', 'http://localhost');
                const tl = url.searchParams.get('tl') || 'ja';
                const q = url.searchParams.get('q') || '';

                if (!q) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({ error: 'Missing q parameter' }));
                    return;
                }

                const googleUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${tl}&q=${q}`;

                https.get(googleUrl, (googleRes) => {
                    res.setHeader('Content-Type', googleRes.headers['content-type'] || 'audio/mpeg');
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    googleRes.pipe(res);
                }).on('error', (err) => {
                    console.error('[TTS Proxy] Error:', err.message);
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: err.message }));
                });
            });
        },
    };
}

export default defineConfig({
    base: './',
    plugins: [
        react(),
        tailwindcss(),
        googleTTSPlugin(),
    ],
    resolve: {
        alias: {
            "@": resolve(__dirname, "./src"),
        },
    },
})

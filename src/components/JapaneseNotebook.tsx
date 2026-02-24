import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import type { Page } from '@/types';

// ─── THEME TOKENS ─────────────────────────────────────────
const C = {
    bg: 'var(--bg)', surface: 'var(--surface)', hover: 'var(--hover)',
    border: 'var(--border)', text: 'var(--text)', muted: 'var(--text-muted)',
    faint: 'var(--text-faint)', primary: 'var(--primary)', primaryDim: 'var(--primary-dim)',
    danger: 'var(--danger)',
};

// ─── KANA DATA ────────────────────────────────────────────
interface KanaChar {
    kana: string;
    romaji: string;
    type: 'vowel' | 'basic' | 'dakuten' | 'handakuten' | 'combo';
    row: string;
}

const HIRAGANA: KanaChar[] = [
    // Vowels
    { kana: 'あ', romaji: 'a', type: 'vowel', row: 'vowel' },
    { kana: 'い', romaji: 'i', type: 'vowel', row: 'vowel' },
    { kana: 'う', romaji: 'u', type: 'vowel', row: 'vowel' },
    { kana: 'え', romaji: 'e', type: 'vowel', row: 'vowel' },
    { kana: 'お', romaji: 'o', type: 'vowel', row: 'vowel' },
    // K row
    { kana: 'か', romaji: 'ka', type: 'basic', row: 'k' },
    { kana: 'き', romaji: 'ki', type: 'basic', row: 'k' },
    { kana: 'く', romaji: 'ku', type: 'basic', row: 'k' },
    { kana: 'け', romaji: 'ke', type: 'basic', row: 'k' },
    { kana: 'こ', romaji: 'ko', type: 'basic', row: 'k' },
    // S row
    { kana: 'さ', romaji: 'sa', type: 'basic', row: 's' },
    { kana: 'し', romaji: 'shi', type: 'basic', row: 's' },
    { kana: 'す', romaji: 'su', type: 'basic', row: 's' },
    { kana: 'せ', romaji: 'se', type: 'basic', row: 's' },
    { kana: 'そ', romaji: 'so', type: 'basic', row: 's' },
    // T row
    { kana: 'た', romaji: 'ta', type: 'basic', row: 't' },
    { kana: 'ち', romaji: 'chi', type: 'basic', row: 't' },
    { kana: 'つ', romaji: 'tsu', type: 'basic', row: 't' },
    { kana: 'て', romaji: 'te', type: 'basic', row: 't' },
    { kana: 'と', romaji: 'to', type: 'basic', row: 't' },
    // N row
    { kana: 'な', romaji: 'na', type: 'basic', row: 'n' },
    { kana: 'に', romaji: 'ni', type: 'basic', row: 'n' },
    { kana: 'ぬ', romaji: 'nu', type: 'basic', row: 'n' },
    { kana: 'ね', romaji: 'ne', type: 'basic', row: 'n' },
    { kana: 'の', romaji: 'no', type: 'basic', row: 'n' },
    // H row
    { kana: 'は', romaji: 'ha', type: 'basic', row: 'h' },
    { kana: 'ひ', romaji: 'hi', type: 'basic', row: 'h' },
    { kana: 'ふ', romaji: 'fu', type: 'basic', row: 'h' },
    { kana: 'へ', romaji: 'he', type: 'basic', row: 'h' },
    { kana: 'ほ', romaji: 'ho', type: 'basic', row: 'h' },
    // M row
    { kana: 'ま', romaji: 'ma', type: 'basic', row: 'm' },
    { kana: 'み', romaji: 'mi', type: 'basic', row: 'm' },
    { kana: 'む', romaji: 'mu', type: 'basic', row: 'm' },
    { kana: 'め', romaji: 'me', type: 'basic', row: 'm' },
    { kana: 'も', romaji: 'mo', type: 'basic', row: 'm' },
    // Y row
    { kana: 'や', romaji: 'ya', type: 'basic', row: 'y' },
    { kana: 'ゆ', romaji: 'yu', type: 'basic', row: 'y' },
    { kana: 'よ', romaji: 'yo', type: 'basic', row: 'y' },
    // R row
    { kana: 'ら', romaji: 'ra', type: 'basic', row: 'r' },
    { kana: 'り', romaji: 'ri', type: 'basic', row: 'r' },
    { kana: 'る', romaji: 'ru', type: 'basic', row: 'r' },
    { kana: 'れ', romaji: 're', type: 'basic', row: 'r' },
    { kana: 'ろ', romaji: 'ro', type: 'basic', row: 'r' },
    // W row + N
    { kana: 'わ', romaji: 'wa', type: 'basic', row: 'w' },
    { kana: 'を', romaji: 'wo', type: 'basic', row: 'w' },
    { kana: 'ん', romaji: 'n', type: 'basic', row: 'nn' },
    // Dakuten (voiced)
    { kana: 'が', romaji: 'ga', type: 'dakuten', row: 'g' },
    { kana: 'ぎ', romaji: 'gi', type: 'dakuten', row: 'g' },
    { kana: 'ぐ', romaji: 'gu', type: 'dakuten', row: 'g' },
    { kana: 'げ', romaji: 'ge', type: 'dakuten', row: 'g' },
    { kana: 'ご', romaji: 'go', type: 'dakuten', row: 'g' },
    { kana: 'ざ', romaji: 'za', type: 'dakuten', row: 'z' },
    { kana: 'じ', romaji: 'ji', type: 'dakuten', row: 'z' },
    { kana: 'ず', romaji: 'zu', type: 'dakuten', row: 'z' },
    { kana: 'ぜ', romaji: 'ze', type: 'dakuten', row: 'z' },
    { kana: 'ぞ', romaji: 'zo', type: 'dakuten', row: 'z' },
    { kana: 'だ', romaji: 'da', type: 'dakuten', row: 'd' },
    { kana: 'ぢ', romaji: 'di', type: 'dakuten', row: 'd' },
    { kana: 'づ', romaji: 'du', type: 'dakuten', row: 'd' },
    { kana: 'で', romaji: 'de', type: 'dakuten', row: 'd' },
    { kana: 'ど', romaji: 'do', type: 'dakuten', row: 'd' },
    { kana: 'ば', romaji: 'ba', type: 'dakuten', row: 'b' },
    { kana: 'び', romaji: 'bi', type: 'dakuten', row: 'b' },
    { kana: 'ぶ', romaji: 'bu', type: 'dakuten', row: 'b' },
    { kana: 'べ', romaji: 'be', type: 'dakuten', row: 'b' },
    { kana: 'ぼ', romaji: 'bo', type: 'dakuten', row: 'b' },
    // Handakuten (semi-voiced)
    { kana: 'ぱ', romaji: 'pa', type: 'handakuten', row: 'p' },
    { kana: 'ぴ', romaji: 'pi', type: 'handakuten', row: 'p' },
    { kana: 'ぷ', romaji: 'pu', type: 'handakuten', row: 'p' },
    { kana: 'ぺ', romaji: 'pe', type: 'handakuten', row: 'p' },
    { kana: 'ぽ', romaji: 'po', type: 'handakuten', row: 'p' },
    // Combo (Yōon)
    { kana: 'きゃ', romaji: 'kya', type: 'combo', row: 'ky' },
    { kana: 'きゅ', romaji: 'kyu', type: 'combo', row: 'ky' },
    { kana: 'きょ', romaji: 'kyo', type: 'combo', row: 'ky' },
    { kana: 'しゃ', romaji: 'sha', type: 'combo', row: 'sh' },
    { kana: 'しゅ', romaji: 'shu', type: 'combo', row: 'sh' },
    { kana: 'しょ', romaji: 'sho', type: 'combo', row: 'sh' },
    { kana: 'ちゃ', romaji: 'cha', type: 'combo', row: 'ch' },
    { kana: 'ちゅ', romaji: 'chu', type: 'combo', row: 'ch' },
    { kana: 'ちょ', romaji: 'cho', type: 'combo', row: 'ch' },
    { kana: 'にゃ', romaji: 'nya', type: 'combo', row: 'ny' },
    { kana: 'にゅ', romaji: 'nyu', type: 'combo', row: 'ny' },
    { kana: 'にょ', romaji: 'nyo', type: 'combo', row: 'ny' },
    { kana: 'ひゃ', romaji: 'hya', type: 'combo', row: 'hy' },
    { kana: 'ひゅ', romaji: 'hyu', type: 'combo', row: 'hy' },
    { kana: 'ひょ', romaji: 'hyo', type: 'combo', row: 'hy' },
    { kana: 'みゃ', romaji: 'mya', type: 'combo', row: 'my' },
    { kana: 'みゅ', romaji: 'myu', type: 'combo', row: 'my' },
    { kana: 'みょ', romaji: 'myo', type: 'combo', row: 'my' },
    { kana: 'りゃ', romaji: 'rya', type: 'combo', row: 'ry' },
    { kana: 'りゅ', romaji: 'ryu', type: 'combo', row: 'ry' },
    { kana: 'りょ', romaji: 'ryo', type: 'combo', row: 'ry' },
    { kana: 'ぎゃ', romaji: 'gya', type: 'combo', row: 'gy' },
    { kana: 'ぎゅ', romaji: 'gyu', type: 'combo', row: 'gy' },
    { kana: 'ぎょ', romaji: 'gyo', type: 'combo', row: 'gy' },
    { kana: 'じゃ', romaji: 'ja', type: 'combo', row: 'j' },
    { kana: 'じゅ', romaji: 'ju', type: 'combo', row: 'j' },
    { kana: 'じょ', romaji: 'jo', type: 'combo', row: 'j' },
    { kana: 'びゃ', romaji: 'bya', type: 'combo', row: 'by' },
    { kana: 'びゅ', romaji: 'byu', type: 'combo', row: 'by' },
    { kana: 'びょ', romaji: 'byo', type: 'combo', row: 'by' },
    { kana: 'ぴゃ', romaji: 'pya', type: 'combo', row: 'py' },
    { kana: 'ぴゅ', romaji: 'pyu', type: 'combo', row: 'py' },
    { kana: 'ぴょ', romaji: 'pyo', type: 'combo', row: 'py' },
];

const KATAKANA: KanaChar[] = [
    // Vowels
    { kana: 'ア', romaji: 'a', type: 'vowel', row: 'vowel' },
    { kana: 'イ', romaji: 'i', type: 'vowel', row: 'vowel' },
    { kana: 'ウ', romaji: 'u', type: 'vowel', row: 'vowel' },
    { kana: 'エ', romaji: 'e', type: 'vowel', row: 'vowel' },
    { kana: 'オ', romaji: 'o', type: 'vowel', row: 'vowel' },
    // K row
    { kana: 'カ', romaji: 'ka', type: 'basic', row: 'k' },
    { kana: 'キ', romaji: 'ki', type: 'basic', row: 'k' },
    { kana: 'ク', romaji: 'ku', type: 'basic', row: 'k' },
    { kana: 'ケ', romaji: 'ke', type: 'basic', row: 'k' },
    { kana: 'コ', romaji: 'ko', type: 'basic', row: 'k' },
    // S row
    { kana: 'サ', romaji: 'sa', type: 'basic', row: 's' },
    { kana: 'シ', romaji: 'shi', type: 'basic', row: 's' },
    { kana: 'ス', romaji: 'su', type: 'basic', row: 's' },
    { kana: 'セ', romaji: 'se', type: 'basic', row: 's' },
    { kana: 'ソ', romaji: 'so', type: 'basic', row: 's' },
    // T row
    { kana: 'タ', romaji: 'ta', type: 'basic', row: 't' },
    { kana: 'チ', romaji: 'chi', type: 'basic', row: 't' },
    { kana: 'ツ', romaji: 'tsu', type: 'basic', row: 't' },
    { kana: 'テ', romaji: 'te', type: 'basic', row: 't' },
    { kana: 'ト', romaji: 'to', type: 'basic', row: 't' },
    // N row
    { kana: 'ナ', romaji: 'na', type: 'basic', row: 'n' },
    { kana: 'ニ', romaji: 'ni', type: 'basic', row: 'n' },
    { kana: 'ヌ', romaji: 'nu', type: 'basic', row: 'n' },
    { kana: 'ネ', romaji: 'ne', type: 'basic', row: 'n' },
    { kana: 'ノ', romaji: 'no', type: 'basic', row: 'n' },
    // H row
    { kana: 'ハ', romaji: 'ha', type: 'basic', row: 'h' },
    { kana: 'ヒ', romaji: 'hi', type: 'basic', row: 'h' },
    { kana: 'フ', romaji: 'fu', type: 'basic', row: 'h' },
    { kana: 'ヘ', romaji: 'he', type: 'basic', row: 'h' },
    { kana: 'ホ', romaji: 'ho', type: 'basic', row: 'h' },
    // M row
    { kana: 'マ', romaji: 'ma', type: 'basic', row: 'm' },
    { kana: 'ミ', romaji: 'mi', type: 'basic', row: 'm' },
    { kana: 'ム', romaji: 'mu', type: 'basic', row: 'm' },
    { kana: 'メ', romaji: 'me', type: 'basic', row: 'm' },
    { kana: 'モ', romaji: 'mo', type: 'basic', row: 'm' },
    // Y row
    { kana: 'ヤ', romaji: 'ya', type: 'basic', row: 'y' },
    { kana: 'ユ', romaji: 'yu', type: 'basic', row: 'y' },
    { kana: 'ヨ', romaji: 'yo', type: 'basic', row: 'y' },
    // R row
    { kana: 'ラ', romaji: 'ra', type: 'basic', row: 'r' },
    { kana: 'リ', romaji: 'ri', type: 'basic', row: 'r' },
    { kana: 'ル', romaji: 'ru', type: 'basic', row: 'r' },
    { kana: 'レ', romaji: 're', type: 'basic', row: 'r' },
    { kana: 'ロ', romaji: 'ro', type: 'basic', row: 'r' },
    // W row + N
    { kana: 'ワ', romaji: 'wa', type: 'basic', row: 'w' },
    { kana: 'ヲ', romaji: 'wo', type: 'basic', row: 'w' },
    { kana: 'ン', romaji: 'n', type: 'basic', row: 'nn' },
    // Dakuten
    { kana: 'ガ', romaji: 'ga', type: 'dakuten', row: 'g' },
    { kana: 'ギ', romaji: 'gi', type: 'dakuten', row: 'g' },
    { kana: 'グ', romaji: 'gu', type: 'dakuten', row: 'g' },
    { kana: 'ゲ', romaji: 'ge', type: 'dakuten', row: 'g' },
    { kana: 'ゴ', romaji: 'go', type: 'dakuten', row: 'g' },
    { kana: 'ザ', romaji: 'za', type: 'dakuten', row: 'z' },
    { kana: 'ジ', romaji: 'ji', type: 'dakuten', row: 'z' },
    { kana: 'ズ', romaji: 'zu', type: 'dakuten', row: 'z' },
    { kana: 'ゼ', romaji: 'ze', type: 'dakuten', row: 'z' },
    { kana: 'ゾ', romaji: 'zo', type: 'dakuten', row: 'z' },
    { kana: 'ダ', romaji: 'da', type: 'dakuten', row: 'd' },
    { kana: 'ヂ', romaji: 'di', type: 'dakuten', row: 'd' },
    { kana: 'ヅ', romaji: 'du', type: 'dakuten', row: 'd' },
    { kana: 'デ', romaji: 'de', type: 'dakuten', row: 'd' },
    { kana: 'ド', romaji: 'do', type: 'dakuten', row: 'd' },
    { kana: 'バ', romaji: 'ba', type: 'dakuten', row: 'b' },
    { kana: 'ビ', romaji: 'bi', type: 'dakuten', row: 'b' },
    { kana: 'ブ', romaji: 'bu', type: 'dakuten', row: 'b' },
    { kana: 'ベ', romaji: 'be', type: 'dakuten', row: 'b' },
    { kana: 'ボ', romaji: 'bo', type: 'dakuten', row: 'b' },
    // Handakuten
    { kana: 'パ', romaji: 'pa', type: 'handakuten', row: 'p' },
    { kana: 'ピ', romaji: 'pi', type: 'handakuten', row: 'p' },
    { kana: 'プ', romaji: 'pu', type: 'handakuten', row: 'p' },
    { kana: 'ペ', romaji: 'pe', type: 'handakuten', row: 'p' },
    { kana: 'ポ', romaji: 'po', type: 'handakuten', row: 'p' },
    // Combo (Yōon)
    { kana: 'キャ', romaji: 'kya', type: 'combo', row: 'ky' },
    { kana: 'キュ', romaji: 'kyu', type: 'combo', row: 'ky' },
    { kana: 'キョ', romaji: 'kyo', type: 'combo', row: 'ky' },
    { kana: 'シャ', romaji: 'sha', type: 'combo', row: 'sh' },
    { kana: 'シュ', romaji: 'shu', type: 'combo', row: 'sh' },
    { kana: 'ショ', romaji: 'sho', type: 'combo', row: 'sh' },
    { kana: 'チャ', romaji: 'cha', type: 'combo', row: 'ch' },
    { kana: 'チュ', romaji: 'chu', type: 'combo', row: 'ch' },
    { kana: 'チョ', romaji: 'cho', type: 'combo', row: 'ch' },
    { kana: 'ニャ', romaji: 'nya', type: 'combo', row: 'ny' },
    { kana: 'ニュ', romaji: 'nyu', type: 'combo', row: 'ny' },
    { kana: 'ニョ', romaji: 'nyo', type: 'combo', row: 'ny' },
    { kana: 'ヒャ', romaji: 'hya', type: 'combo', row: 'hy' },
    { kana: 'ヒュ', romaji: 'hyu', type: 'combo', row: 'hy' },
    { kana: 'ヒョ', romaji: 'hyo', type: 'combo', row: 'hy' },
    { kana: 'ミャ', romaji: 'mya', type: 'combo', row: 'my' },
    { kana: 'ミュ', romaji: 'myu', type: 'combo', row: 'my' },
    { kana: 'ミョ', romaji: 'myo', type: 'combo', row: 'my' },
    { kana: 'リャ', romaji: 'rya', type: 'combo', row: 'ry' },
    { kana: 'リュ', romaji: 'ryu', type: 'combo', row: 'ry' },
    { kana: 'リョ', romaji: 'ryo', type: 'combo', row: 'ry' },
    { kana: 'ギャ', romaji: 'gya', type: 'combo', row: 'gy' },
    { kana: 'ギュ', romaji: 'gyu', type: 'combo', row: 'gy' },
    { kana: 'ギョ', romaji: 'gyo', type: 'combo', row: 'gy' },
    { kana: 'ジャ', romaji: 'ja', type: 'combo', row: 'j' },
    { kana: 'ジュ', romaji: 'ju', type: 'combo', row: 'j' },
    { kana: 'ジョ', romaji: 'jo', type: 'combo', row: 'j' },
    { kana: 'ビャ', romaji: 'bya', type: 'combo', row: 'by' },
    { kana: 'ビュ', romaji: 'byu', type: 'combo', row: 'by' },
    { kana: 'ビョ', romaji: 'byo', type: 'combo', row: 'by' },
    { kana: 'ピャ', romaji: 'pya', type: 'combo', row: 'py' },
    { kana: 'ピュ', romaji: 'pyu', type: 'combo', row: 'py' },
    { kana: 'ピョ', romaji: 'pyo', type: 'combo', row: 'py' },
];

type Script = 'hiragana' | 'katakana';
type FilterType = 'all' | 'vowel' | 'basic' | 'dakuten' | 'handakuten' | 'combo';
type ViewMode = 'chart' | 'practice' | 'quiz';

// ─── PRACTICE CANVAS ──────────────────────────────────────
function PracticeCanvas({ char, size = 200 }: { char: KanaChar; size?: number }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);

    const clearCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, size, size);
        // Draw grid
        ctx.strokeStyle = 'rgba(128,128,128,0.15)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
        ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
    }, [size]);

    useEffect(() => { clearCanvas(); }, [char, clearCanvas]);

    const getPos = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        if ('touches' in e) {
            return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
        }
        return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
    };

    const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        setLastPos(getPos(e));
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing || !lastPos) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(lastPos.x, lastPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = C.text;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();
        setLastPos(pos);
    };

    const endDraw = () => { setIsDrawing(false); setLastPos(null); };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ position: 'relative', width: size, height: size, borderRadius: 16, border: `2px solid ${C.border}`, overflow: 'hidden', background: C.bg }}>
                {/* Ghost character behind */}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 300, color: 'rgba(128,128,128,0.1)', pointerEvents: 'none', fontFamily: "'Noto Sans JP', sans-serif" }}>
                    {char.kana}
                </div>
                <canvas
                    ref={canvasRef}
                    width={size}
                    height={size}
                    style={{ cursor: 'crosshair', touchAction: 'none' }}
                    onMouseDown={startDraw}
                    onMouseMove={draw}
                    onMouseUp={endDraw}
                    onMouseLeave={endDraw}
                    onTouchStart={startDraw}
                    onTouchMove={draw}
                    onTouchEnd={endDraw}
                />
            </div>
            <button onClick={clearCanvas} style={{ padding: '6px 16px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.surface, color: C.muted, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                Limpar
            </button>
        </div>
    );
}

// ─── QUIZ MODE ────────────────────────────────────────────
function QuizMode({ data, onExit }: { data: KanaChar[]; onExit: () => void }) {
    const [deck, setDeck] = useState<KanaChar[]>([]);
    const [idx, setIdx] = useState(0);
    const [input, setInput] = useState('');
    const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
    const [score, setScore] = useState({ correct: 0, wrong: 0 });
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const shuffled = [...data].sort(() => Math.random() - 0.5);
        setDeck(shuffled);
        setIdx(0);
        setScore({ correct: 0, wrong: 0 });
    }, [data]);

    const current = deck[idx];
    const isFinished = idx >= deck.length;

    const handleSubmit = () => {
        if (!current || result) return;
        const correct = input.trim().toLowerCase() === current.romaji.toLowerCase();
        setResult(correct ? 'correct' : 'wrong');
        setScore(s => correct ? { ...s, correct: s.correct + 1 } : { ...s, wrong: s.wrong + 1 });
    };

    const handleNext = () => {
        setResult(null);
        setInput('');
        setIdx(i => i + 1);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    if (isFinished) {
        const pct = deck.length > 0 ? Math.round((score.correct / deck.length) * 100) : 0;
        return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 40 }}>
                <div style={{ fontSize: '4rem', fontWeight: 900, color: pct >= 80 ? '#34D399' : pct >= 50 ? '#F59E0B' : '#EF4444' }}>{pct}%</div>
                <p style={{ fontSize: '1.1rem', color: C.text, fontWeight: 700 }}>
                    {score.correct} corretas • {score.wrong} erradas de {deck.length}
                </p>
                <p style={{ color: C.muted, fontSize: '0.9rem' }}>
                    {pct >= 80 ? 'Sugoi! すごい！ Excelente!' : pct >= 50 ? 'Gambatte! がんばって！ Continue estudando!' : 'Ganbarimashou! がんばりましょう！Tente novamente!'}
                </p>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button onClick={onExit} style={{ padding: '12px 24px', borderRadius: 12, border: `1px solid ${C.border}`, background: C.surface, color: C.text, fontWeight: 700, cursor: 'pointer' }}>Voltar</button>
                    <button onClick={() => { setIdx(0); setScore({ correct: 0, wrong: 0 }); setDeck([...data].sort(() => Math.random() - 0.5)); setResult(null); setInput(''); }} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: C.primary, color: 'white', fontWeight: 700, cursor: 'pointer' }}>Tentar Novamente</button>
                </div>
            </div>
        );
    }

    if (!current) return null;

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 32, padding: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, alignSelf: 'stretch', justifyContent: 'space-between' }}>
                <button onClick={onExit} style={{ padding: '8px 16px', borderRadius: 10, border: `1px solid ${C.border}`, background: C.surface, color: C.text, fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>← Voltar</button>
                <div style={{ fontSize: '0.85rem', color: C.muted, fontWeight: 700 }}>
                    {idx + 1} / {deck.length} &nbsp; • &nbsp;
                    <span style={{ color: '#34D399' }}>✓ {score.correct}</span> &nbsp;
                    <span style={{ color: '#EF4444' }}>✗ {score.wrong}</span>
                </div>
            </div>

            <div style={{
                width: 200, height: 200, borderRadius: 24, background: C.surface,
                border: `2px solid ${result === 'correct' ? '#34D399' : result === 'wrong' ? '#EF4444' : C.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '6rem', fontFamily: "'Noto Sans JP', sans-serif",
                color: C.text, transition: 'all 0.3s', boxShadow: '0 12px 40px rgba(0,0,0,0.1)'
            }}>
                {current.kana}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <p style={{ fontSize: '0.85rem', color: C.muted, fontWeight: 600 }}>Digite o romaji deste caractere:</p>
                <div style={{ display: 'flex', gap: 12 }}>
                    <input
                        ref={inputRef}
                        autoFocus
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { result ? handleNext() : handleSubmit(); } }}
                        disabled={!!result}
                        style={{
                            width: 180, padding: '14px 20px', borderRadius: 14, fontSize: '1.2rem',
                            fontWeight: 700, textAlign: 'center', outline: 'none',
                            border: `2px solid ${result === 'correct' ? '#34D399' : result === 'wrong' ? '#EF4444' : C.border}`,
                            background: result ? (result === 'correct' ? 'rgba(52,211,153,0.1)' : 'rgba(239,68,68,0.1)') : C.bg,
                            color: C.text,
                        }}
                        placeholder="romaji..."
                    />
                    {!result ? (
                        <button onClick={handleSubmit} style={{ padding: '14px 24px', borderRadius: 14, border: 'none', background: C.primary, color: 'white', fontWeight: 800, cursor: 'pointer', fontSize: '1rem' }}>→</button>
                    ) : (
                        <button onClick={handleNext} style={{ padding: '14px 24px', borderRadius: 14, border: 'none', background: C.primary, color: 'white', fontWeight: 800, cursor: 'pointer', fontSize: '1rem' }}>Próximo</button>
                    )}
                </div>
                {result === 'wrong' && (
                    <p style={{ fontSize: '1rem', fontWeight: 800, color: '#EF4444', margin: 0 }}>
                        Resposta: <span style={{ color: '#34D399' }}>{current.romaji}</span>
                    </p>
                )}
            </div>
        </div>
    );
}

// ─── MAIN COMPONENT ───────────────────────────────────────
interface JapaneseNotebookProps {
    page: Page;
}

export function JapaneseNotebook({ page }: JapaneseNotebookProps) {
    const [script, setScript] = useState<Script>('hiragana');
    const [filter, setFilter] = useState<FilterType>('all');
    const [viewMode, setViewMode] = useState<ViewMode>('chart');
    const [selectedChar, setSelectedChar] = useState<KanaChar | null>(null);

    const data = script === 'hiragana' ? HIRAGANA : KATAKANA;

    const filtered = useMemo(() => {
        if (filter === 'all') return data.filter(c => c.type !== 'combo');
        return data.filter(c => c.type === filter);
    }, [data, filter]);

    const filterButtons: { key: FilterType; label: string; count: number }[] = useMemo(() => [
        { key: 'all', label: 'Básico', count: data.filter(c => c.type !== 'combo').length },
        { key: 'dakuten', label: 'Dakuten ゛', count: data.filter(c => c.type === 'dakuten').length },
        { key: 'handakuten', label: 'Handakuten ゜', count: data.filter(c => c.type === 'handakuten').length },
        { key: 'combo', label: 'Combinações', count: data.filter(c => c.type === 'combo').length },
    ], [data]);

    const typeColor = (type: KanaChar['type']): string => {
        switch (type) {
            case 'vowel': return '#8B5CF6';
            case 'basic': return C.primary;
            case 'dakuten': return '#F59E0B';
            case 'handakuten': return '#EC4899';
            case 'combo': return '#34D399';
        }
    };

    if (viewMode === 'quiz') {
        return <QuizMode data={filtered} onExit={() => setViewMode('chart')} />;
    }

    if (viewMode === 'practice' && selectedChar) {
        return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 32px', overflow: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                    <button onClick={() => { setViewMode('chart'); setSelectedChar(null); }} style={{ padding: '8px 16px', borderRadius: 10, border: `1px solid ${C.border}`, background: C.surface, color: C.text, fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>← Voltar</button>
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: C.text, margin: 0 }}>Praticar: {selectedChar.kana} ({selectedChar.romaji})</h2>
                </div>

                <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    {/* Reference */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                        <div style={{
                            width: 160, height: 160, borderRadius: 20,
                            background: `${typeColor(selectedChar.type)}15`,
                            border: `2px solid ${typeColor(selectedChar.type)}40`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '5rem', fontFamily: "'Noto Sans JP', sans-serif", color: C.text,
                        }}>
                            {selectedChar.kana}
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: C.primary }}>{selectedChar.romaji}</div>
                        <span style={{ fontSize: '0.75rem', color: C.muted, padding: '4px 12px', borderRadius: 8, background: `${typeColor(selectedChar.type)}15`, fontWeight: 700, textTransform: 'uppercase' }}>
                            {selectedChar.type === 'vowel' ? 'Vogal' : selectedChar.type === 'dakuten' ? 'Dakuten' : selectedChar.type === 'handakuten' ? 'Handakuten' : selectedChar.type === 'combo' ? 'Combinação' : 'Básico'}
                        </span>
                    </div>

                    {/* Practice grids */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <p style={{ fontSize: '0.85rem', color: C.muted, fontWeight: 600, margin: 0 }}>Pratique desenhando o caractere:</p>
                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                            <PracticeCanvas char={selectedChar} size={180} />
                            <PracticeCanvas char={selectedChar} size={180} />
                            <PracticeCanvas char={selectedChar} size={180} />
                        </div>
                    </div>
                </div>

                {/* Related characters */}
                <div style={{ marginTop: 32 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: C.muted, marginBottom: 16 }}>Mesmo grupo ({selectedChar.row})</h3>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        {data.filter(c => c.row === selectedChar.row).map(c => (
                            <button
                                key={c.kana}
                                onClick={() => setSelectedChar(c)}
                                style={{
                                    width: 64, height: 64, borderRadius: 12,
                                    border: `2px solid ${c.kana === selectedChar.kana ? C.primary : C.border}`,
                                    background: c.kana === selectedChar.kana ? C.primaryDim : C.surface,
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', gap: 2,
                                }}>
                                <span style={{ fontSize: '1.5rem', fontFamily: "'Noto Sans JP', sans-serif", color: C.text }}>{c.kana}</span>
                                <span style={{ fontSize: '0.6rem', color: C.muted, fontWeight: 700 }}>{c.romaji}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // ─── CHART VIEW ───
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 32px', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexShrink: 0 }}>
                <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: C.text, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                        🇯🇵 {script === 'hiragana' ? 'ひらがな Hiragana' : 'カタカナ Katakana'}
                    </h2>
                    <p style={{ fontSize: '0.8rem', color: C.muted, margin: '4px 0 0 0' }}>
                        {script === 'hiragana' ? 'Escrita cursiva para palavras nativas' : 'Escrita angular para estrangeirismos'}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setViewMode('quiz')} style={{
                        padding: '10px 20px', borderRadius: 12, border: 'none',
                        background: '#34D399', color: 'white', fontWeight: 800, cursor: 'pointer', fontSize: '0.85rem',
                    }}>
                        🧠 Quiz
                    </button>
                </div>
            </div>

            {/* Script toggle */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexShrink: 0 }}>
                <div style={{ display: 'flex', background: C.surface, borderRadius: 12, padding: 4, border: `1px solid ${C.border}` }}>
                    {(['hiragana', 'katakana'] as Script[]).map(s => (
                        <button
                            key={s}
                            onClick={() => { setScript(s); setFilter('all'); }}
                            style={{
                                padding: '8px 20px', borderRadius: 10, border: 'none', fontWeight: 800,
                                fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s',
                                background: script === s ? C.primary : 'transparent',
                                color: script === s ? 'white' : C.muted,
                            }}
                        >
                            {s === 'hiragana' ? 'ひらがな' : 'カタカナ'}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', background: C.surface, borderRadius: 12, padding: 4, border: `1px solid ${C.border}`, marginLeft: 12 }}>
                    {filterButtons.map(f => (
                        <button
                            key={f.key}
                            onClick={() => setFilter(f.key)}
                            style={{
                                padding: '8px 14px', borderRadius: 10, border: 'none', fontWeight: 700,
                                fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s',
                                background: filter === f.key ? `${C.primary}20` : 'transparent',
                                color: filter === f.key ? C.primary : C.muted,
                            }}
                        >
                            {f.label} <span style={{ opacity: 0.5 }}>({f.count})</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Chart Grid */}
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: 8 }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                    gap: 8,
                }}>
                    {filtered.map((char) => (
                        <button
                            key={char.kana + char.romaji}
                            onClick={() => { setSelectedChar(char); setViewMode('practice'); }}
                            style={{
                                aspectRatio: '1', borderRadius: 14,
                                border: `1.5px solid ${C.border}`,
                                background: C.surface,
                                display: 'flex', flexDirection: 'column',
                                alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', gap: 4, padding: 6,
                                transition: 'all 0.2s ease',
                                position: 'relative',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = typeColor(char.type); e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}
                        >
                            {/* Type indicator dot */}
                            <div style={{ position: 'absolute', top: 6, right: 6, width: 6, height: 6, borderRadius: '50%', background: typeColor(char.type) }} />
                            <span style={{ fontSize: '1.8rem', fontFamily: "'Noto Sans JP', sans-serif", color: C.text, lineHeight: 1 }}>
                                {char.kana}
                            </span>
                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: typeColor(char.type), letterSpacing: '0.5px' }}>
                                {char.romaji}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Legend */}
                <div style={{ display: 'flex', gap: 16, marginTop: 20, padding: '12px 16px', borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, flexWrap: 'wrap' }}>
                    {[
                        { type: 'vowel' as const, label: 'Vogais' },
                        { type: 'basic' as const, label: 'Consoantes' },
                        { type: 'dakuten' as const, label: 'Dakuten ゛ (sonoras)' },
                        { type: 'handakuten' as const, label: 'Handakuten ゜ (semi)' },
                        { type: 'combo' as const, label: 'Combinações (yōon)' },
                    ].map(l => (
                        <div key={l.type} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: typeColor(l.type) }} />
                            <span style={{ fontSize: '0.7rem', color: C.muted, fontWeight: 600 }}>{l.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

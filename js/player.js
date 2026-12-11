// Xi-Wave Radio 音乐播放器（支持封面、可拖拽进度条、纯 SVG 控件）+ 系统伪随机广播提示框
import { AudioEngine } from './audio-engine.js';

export const musicPlaylist = [
    { url: 'assets/audio/backgroundmusic001.mp3', name: 'Track 1: 429 - ♡不安定ガール♡(p.aden)', cover: 'assets/images/covers/cover001.jpg' },
    { url: 'assets/audio/backgroundmusic002.mp3', name: 'Track 2: Dan Salvato - Doki Doki Literature Club!', cover: 'assets/images/covers/cover002.jpg' },
    { url: 'assets/audio/backgroundmusic003.mp3', name: 'Track 3: Shi ji na no', cover: null },
    { url: 'assets/audio/backgroundmusic004.mp3', name: 'Track 4: ssstttaaarrr', cover: null },
    { url: 'assets/audio/backgroundmusic005.mp3', name: 'Track 5: DECO27,初音ミク - モニタリング', cover: 'assets/images/covers/cover005.jpg' },
    { url: 'assets/audio/backgroundmusic006.mp3', name: 'Track 6: DECO27,初音ミク - 乙女解剖', cover: 'assets/images/covers/cover006.jpg' },
    { url: 'assets/audio/backgroundmusic007.mp3', name: 'Track 7: Araguasumaxijinping', cover: null },
    { url: 'assets/audio/backgroundmusic008.mp3', name: 'Track 8: 香椎モイミ,音街ウナ - 初恋日記 feat.音街ウナ', cover: 'assets/images/covers/cover008.jpg' },
    { url: 'assets/audio/backgroundmusic009.mp3', name: 'Senya - Mermaid girl (Extended RRver.)', cover: 'assets/images/covers/cover009.jpg' },
    { url: 'assets/audio/backgroundmusic010.mp3', name: '陈绮贞 - 不应该', cover: 'assets/images/covers/cover010.jpg' }
];

const SVG_PLAY = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.14v14l11-7-11-7z"/></svg>';
const SVG_PAUSE = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
const SVG_MODE_SEQ = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>';
const SVG_MODE_ONE = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/></svg>';
const SVG_MODE_SHUF = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M10.59 9.17 5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>';

export const audioBGM = new Audio();
let currentTrackIndex = 0;
let playMode = 'sequence'; // sequence(按序) | loop_one(单曲循环) | shuffle(伪随机)
let shuffleBag = [];
let isMusicPlaying = false;
let wantMusicPlaying = false;
let isSeeking = false;
let playerInited = false;

export function getIsMusicPlaying() {
    return isMusicPlaying;
}

function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function updateProgressUI() {
    const fill = document.getElementById('player-progress-fill');
    const bar = document.getElementById('player-progress-bar');
    const curEl = document.getElementById('player-time-cur');
    const durEl = document.getElementById('player-time-dur');
    const dur = audioBGM.duration;
    const cur = audioBGM.currentTime;
    const pct = Number.isFinite(dur) && dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    if (fill) fill.style.width = `${pct}%`;
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    if (curEl) curEl.textContent = formatTime(cur);
    if (durEl) durEl.textContent = formatTime(dur);
}

function refillShuffleBag(excludeIndex) {
    const indices = musicPlaylist.map((_, idx) => idx).filter(idx => idx !== excludeIndex);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    shuffleBag = indices;
}

function pickNextTrackIndex() {
    if (playMode === 'shuffle') {
        if (shuffleBag.length === 0) refillShuffleBag(currentTrackIndex);
        return shuffleBag.shift();
    }
    return (currentTrackIndex + 1) % musicPlaylist.length;
}

function updateTrackInfo() {
    const track = musicPlaylist[currentTrackIndex];
    const marquee = document.getElementById('scrolling-track-name');
    if (marquee) {
        marquee.innerHTML = `<marquee scrollamount="3">${track.name}</marquee>`;
    }

    const coverImg = document.getElementById('player-cover-img');
    const coverFallback = document.getElementById('player-cover-fallback');
    if (coverImg && coverFallback) {
        if (track.cover) {
            coverImg.src = track.cover;
            coverImg.style.display = 'block';
            coverFallback.style.display = 'none';
            coverImg.onerror = () => {
                coverImg.style.display = 'none';
                coverFallback.style.display = 'flex';
            };
        } else {
            coverImg.removeAttribute('src');
            coverImg.style.display = 'none';
            coverFallback.style.display = 'flex';
        }
    }
    updateProgressUI();
}

function bindProgressSeek() {
    const bar = document.getElementById('player-progress-bar');
    if (!bar || bar.dataset.bound === '1') return;
    bar.dataset.bound = '1';

    const seekAtClientX = (clientX) => {
        const dur = audioBGM.duration;
        if (!Number.isFinite(dur) || dur <= 0) return;
        const rect = bar.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        audioBGM.currentTime = ratio * dur;
        updateProgressUI();
    };

    bar.addEventListener('pointerdown', (e) => {
        isSeeking = true;
        bar.setPointerCapture?.(e.pointerId);
        seekAtClientX(e.clientX);
    });
    bar.addEventListener('pointermove', (e) => {
        if (!isSeeking) return;
        seekAtClientX(e.clientX);
    });
    const endSeek = () => { isSeeking = false; };
    bar.addEventListener('pointerup', endSeek);
    bar.addEventListener('pointercancel', endSeek);
}

export function initMusicPlayer() {
    if (playerInited) return;
    playerInited = true;

    audioBGM.src = musicPlaylist[currentTrackIndex].url;
    audioBGM.volume = 0.5;
    updateTrackInfo();
    bindProgressSeek();

    audioBGM.addEventListener('play', () => {
        isMusicPlaying = true;
        wantMusicPlaying = true;
        const btn = document.getElementById('btn-play-pause');
        if (btn) btn.innerHTML = SVG_PAUSE;
        const ui = document.getElementById('music-player-ui');
        if (ui) ui.classList.add('playing-beat');
    });

    audioBGM.addEventListener('pause', () => {
        isMusicPlaying = false;
        if (!audioBGM.ended) {
            const btn = document.getElementById('btn-play-pause');
            if (btn) btn.innerHTML = SVG_PLAY;
            const ui = document.getElementById('music-player-ui');
            if (ui) ui.classList.remove('playing-beat');
        }
    });

    audioBGM.addEventListener('loadedmetadata', updateProgressUI);
    audioBGM.addEventListener('timeupdate', () => {
        if (!isSeeking) updateProgressUI();
    });

    audioBGM.addEventListener('ended', () => {
        if (playMode === 'loop_one') {
            audioBGM.currentTime = 0;
            audioBGM.play().catch(e => console.log('Loop replay failed', e));
        } else {
            playNextTrack(true);
        }
    });
}

export function toggleMusic() {
    if (audioBGM.paused) {
        wantMusicPlaying = true;
        audioBGM.play().catch(e => console.log('Play failed', e));
    } else {
        wantMusicPlaying = false;
        audioBGM.pause();
    }
}

export function playNextTrack(forcePlay = false) {
    const shouldPlay = forcePlay || isMusicPlaying || wantMusicPlaying;
    currentTrackIndex = pickNextTrackIndex();
    audioBGM.src = musicPlaylist[currentTrackIndex].url;
    updateTrackInfo();
    if (shouldPlay) {
        wantMusicPlaying = true;
        audioBGM.play().catch(e => console.log('Next track play failed', e));
    }
}

export function togglePlayMode() {
    const btn = document.getElementById('btn-mode');
    if (playMode === 'sequence') {
        playMode = 'loop_one';
        if (btn) {
            btn.innerHTML = SVG_MODE_ONE;
            btn.title = '单曲循环（点击切换）';
            btn.classList.add('mode-highlight');
        }
    } else if (playMode === 'loop_one') {
        playMode = 'shuffle';
        refillShuffleBag(currentTrackIndex);
        if (btn) {
            btn.innerHTML = SVG_MODE_SHUF;
            btn.title = '伪随机播放（点击切换）';
            btn.classList.add('mode-highlight');
        }
    } else {
        playMode = 'sequence';
        if (btn) {
            btn.innerHTML = SVG_MODE_SEQ;
            btn.title = '按序播放（点击切换）';
            btn.classList.remove('mode-highlight');
        }
    }
}

/* --- 系统随机提示框 (Tip Box，伪随机洗牌袋：一轮不重复且首尾不连播) --- */
const systemTips = [
    '📢 系统广播: 加入tg群组获取最新更新信息 t.me/nmudmlclub',
    '习猪头，我梯子卡了！！！！',
    '📢 系统广播: 全体居民请注意，今日核酸检测将在30分钟后开始。',
    '别做梦了，你的Remake目的地已锁定：河南驻马店。',
    '习主席最喜欢的食物是江米条',
    '📢 招募黑奴: 通过考核后可进入GitHub项目组 审核群 t.me/nmudmlclub',
    '📢 招募: 柬埔寨生物实验室诚招志愿者，包吃包住（永久）。',
    '💡 TIP: 吃饱了撑的没事干？不如去梁家河突开两个沼气池助助兴。',
    '有没有人给我一次完整的性爱........',
    '📢 寻人启事: where is 秦刚',
    '💡 TIP: 手机端点击顶部横屏按钮可一键自动切换横屏模式，游玩体验更佳！',
    '系统提示: 顶部奖杯按钮里藏着全部 8 个结局的收集进度，包含 1 个隐藏结局。',
    '📜 tips: 刚才手滑点太快没看清？游戏右上角「回看」可以翻记录，还能重播语音。',
    '<span class="sponsor-zhuanzhuan">💎 感谢甲方爸爸转转的大力支持，买二手手机上转转</span>'
];

let tipBag = [];
let lastTipIndex = -1;
let tipTimer = null;

function refillTipBag() {
    const indices = systemTips.map((_, idx) => idx);
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    if (indices.length > 1 && indices[0] === lastTipIndex) {
        [indices[0], indices[indices.length - 1]] = [indices[indices.length - 1], indices[0]];
    }
    tipBag = indices;
}

export function updateRandomTip() {
    const tipContent = document.getElementById('random-tip-content');
    if (!tipContent || systemTips.length === 0) return;
    if (tipBag.length === 0) refillTipBag();
    const idx = tipBag.shift();
    lastTipIndex = idx;
    tipContent.innerHTML = systemTips[idx];
}

export function resetTipTimer() {
    if (tipTimer) clearInterval(tipTimer);
    tipTimer = setInterval(updateRandomTip, 8000);
}

export function initTipBox() {
    updateRandomTip();
    resetTipTimer();
    const tipBox = document.querySelector('.tip-box-container');
    if (tipBox && !tipBox.dataset.boundClick) {
        tipBox.dataset.boundClick = '1';
        tipBox.title = '点击切换下一条广播';
        tipBox.addEventListener('click', () => {
            AudioEngine.playClickSound();
            updateRandomTip();
            resetTipTimer();
        });
    }
}

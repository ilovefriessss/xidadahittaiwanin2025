// Xi-Wave Radio 音乐播放器 + 系统随机广播提示框
import { AudioEngine } from './audio-engine.js';

export const musicPlaylist = [
    { url: 'assets/audio/backgroundmusic001.mp3', name: 'Track 1: 429 - ♡不安定ガール♡(p.aden)' },
    { url: 'assets/audio/backgroundmusic002.mp3', name: 'Track 2: Dan Salvato - Doki Doki Literature Club!' },
    { url: 'assets/audio/backgroundmusic003.mp3', name: 'Track 3: Shi ji na no' },
    { url: 'assets/audio/backgroundmusic004.mp3', name: 'Track 4: ssstttaaarrr' },
    { url: 'assets/audio/backgroundmusic005.mp3', name: 'Track 5: DECO27,初音ミク - モニタリング' },
    { url: 'assets/audio/backgroundmusic006.mp3', name: 'Track 6: DECO27,初音ミク - 乙女解剖' },
    { url: 'assets/audio/backgroundmusic007.mp3', name: 'Track 7: Araguasumaxijinping' },
    { url: 'assets/audio/backgroundmusic008.mp3', name: 'Track 8: 香椎モイミ,音街ウナ - 初恋日記 feat.音街ウナ' },
    { url: 'assets/audio/backgroundmusic009.mp3', name: 'Senya - Mermaid girl (Extended RRver.)' },
    { url: 'assets/audio/backgroundmusic010.mp3', name: '陈绮贞 - 不应该' }
];

export const audioBGM = new Audio();
let currentTrackIndex = 0;
let playMode = 'sequence'; // sequence(按序) | loop_one(单曲循环) | shuffle(伪随机)
let shuffleBag = [];
let isMusicPlaying = false;
let wantMusicPlaying = false;

export function getIsMusicPlaying() {
    return isMusicPlaying;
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
    const marquee = document.getElementById('scrolling-track-name');
    if (marquee) {
        marquee.innerHTML = `<marquee scrollamount="4">${musicPlaylist[currentTrackIndex].name}</marquee>`;
    }
}

export function initMusicPlayer() {
    audioBGM.src = musicPlaylist[currentTrackIndex].url;
    audioBGM.volume = 0.5;
    updateTrackInfo();

    audioBGM.addEventListener('play', () => {
        isMusicPlaying = true;
        wantMusicPlaying = true;
        const btn = document.getElementById('btn-play-pause');
        if (btn) btn.innerHTML = '⏸';
        const ui = document.getElementById('music-player-ui');
        if (ui) ui.classList.add('playing-beat');
    });

    audioBGM.addEventListener('pause', () => {
        isMusicPlaying = false;
        if (!audioBGM.ended) {
            const btn = document.getElementById('btn-play-pause');
            if (btn) btn.innerHTML = '▶';
            const ui = document.getElementById('music-player-ui');
            if (ui) ui.classList.remove('playing-beat');
        }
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
        if (btn) btn.innerHTML = '[单]';
    } else if (playMode === 'loop_one') {
        playMode = 'shuffle';
        refillShuffleBag(currentTrackIndex);
        if (btn) btn.innerHTML = '[随]';
    } else {
        playMode = 'sequence';
        if (btn) btn.innerHTML = '[序]';
    }
}

/* --- 系统随机提示框 (Tip Box) --- */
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
    '💡 TIP: 手机端点击顶部 📱 按钮可一键自动切换横屏模式，游玩体验更佳！',
    '系统提示: 顶部 🏆 按钮里藏着全部 8 个结局的收集进度，包含 1 个隐藏结局。',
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

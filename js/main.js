// 主入口：编排各业务模块并挂载供 HTML 内联事件调用的全局函数
import { AudioEngine } from './audio-engine.js';
import { initMusicPlayer, toggleMusic, playNextTrack, togglePlayMode, initTipBox } from './player.js';
import {
    verifyID,
    submitName,
    nextStep,
    skipVideo,
    handleGameClose,
    handleDisagreeClick,
    toggleBacklog,
    replayBacklogVoice,
    handleWatermarkClick,
    checkIdSkipOnEnter,
    initDevtoolsTrap,
    initGameKeyboard
} from './game-engine.js';
import { checkCensorship, goToComments } from './censorship.js';
import { renderAchievements, toggleAchievements } from './achievements.js';
import { toggleLandscapeMode, initOrientationListeners } from './orientation.js';
import { initShareAccordion } from './share.js';
import { initXiTok, togglePicker, handleReaction } from './xitok.js';

/* --- 浮动水印与碰撞反弹 --- */
let wmX = Math.random() * Math.max(100, window.innerWidth - 100);
let wmY = Math.random() * Math.max(100, window.innerHeight - 100);
let wmDx = 1.1;
let wmDy = 1.1;
let wmRunning = false;

function initWatermark() {
    const watermark = document.getElementById('bouncing-watermark');
    if (!watermark || watermark.dataset.bound === '1') return;
    watermark.dataset.bound = '1';

    watermark.addEventListener('click', () => {
        handleWatermarkClick(wmX, wmY);
    });
}

function animateWatermark() {
    const watermark = document.getElementById('bouncing-watermark');
    if (!watermark) return;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    if (wmX + 100 >= winW || wmX <= 0) wmDx = -wmDx;
    if (wmY + 100 >= winH || wmY <= 0) wmDy = -wmDy;
    wmX = Math.max(0, Math.min(wmX + wmDx, winW - 100));
    wmY = Math.max(0, Math.min(wmY + wmDy, winH - 100));
    watermark.style.left = `${wmX}px`;
    watermark.style.top = `${wmY}px`;
    requestAnimationFrame(animateWatermark);
}

/* --- 进站启动入口 --- */
function enterSite() {
    document.getElementById('start-screen-overlay').style.display = 'none';
    document.getElementById('main-container').style.display = 'grid';
    document.getElementById('music-player-ui').style.display = 'flex';

    AudioEngine.init();
    initMusicPlayer();
    toggleMusic();
    initTipBox();
    initDevtoolsTrap();
    checkIdSkipOnEnter();

    if (!wmRunning) {
        wmRunning = true;
        requestAnimationFrame(animateWatermark);
    }
}

// 暴露给 HTML 内联 onclick 事件
Object.assign(window, {
    enterSite,
    checkCensorship,
    toggleMusic,
    playNextTrack,
    togglePlayMode,
    toggleLandscapeMode,
    verifyID,
    submitName,
    nextStep,
    skipVideo,
    goToComments,
    toggleAchievements,
    handleGameClose,
    handleDisagreeClick,
    toggleBacklog,
    replayBacklogVoice,
    togglePicker,
    handleReaction
});

// 初始化基础组件
renderAchievements();
initWatermark();
initOrientationListeners();
initShareAccordion();
initGameKeyboard();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initXiTok();
        initShareAccordion();
    });
} else {
    initXiTok();
}

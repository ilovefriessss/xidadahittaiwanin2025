// Galgame 核心剧情引擎、对话回看、结局系统与隐藏真结局触发器
import { AudioEngine, fadeAudio } from './audio-engine.js';
import { audioBGM, getIsMusicPlaying } from './player.js';
import { gameData } from './story-data.js';
import { startGuide, stopGuide } from './guide.js';
import { SCENE_TO_ENDING, unlockEnding } from './achievements.js';

const audioVideoTrack = new Audio();
audioVideoTrack.loop = true;

const audioXiFuneral = new Audio('assets/audio/dead_music.mp3');
const audioHorror = new Audio('assets/audio/kongbu.mp3');
audioHorror.loop = true;

let currentVoice = null;
let currentSceneBGM = null;
let replayVoiceAudio = null;

let playerName = '莉卡酱';
let currentScene = null;
let isTyping = false;
let canTriggerTrueEnd = false;
let gameCloseClicks = 0;
let trueEndTriggered = false;
let siteEnterTime = 0;
let devtoolsTrapActive = false;
let nextSceneAfterVideo = null;
let skipBtnTimer = null;
let hasMetAjing = false;
let ajingClicks = 0;
let canTriggerAjingRoute = false;
let dialogueHistory = [];
let isEndingReached = false;
let keyboardBound = false;

let onClearCensorshipAmbush = () => {};

export function registerCensorshipCleanup(fn) {
    onClearCensorshipAmbush = fn;
}

export function isTrueEndTriggered() {
    return trueEndTriggered;
}

function getEls() {
    return {
        bg: document.getElementById('g-bg'),
        char: document.getElementById('g-char'),
        speaker: document.getElementById('g-speaker'),
        text: document.getElementById('g-text'),
        box: document.getElementById('d-box'),
        choices: document.getElementById('g-choices'),
        layerId: document.getElementById('layer-id-check'),
        layerName: document.getElementById('layer-name-input'),
        endBadXi: document.getElementById('end-bad-xi'),
        endBadExhaustion: document.getElementById('end-bad-exhaustion'),
        endBadCam: document.getElementById('end-bad-cambodia'),
        endGood: document.getElementById('end-good'),
        endGoodPink: document.getElementById('end-good-pink'),
        endTrue: document.getElementById('end-true'),
        video: document.getElementById('global-video-player'),
        skipBtn: document.getElementById('skip-video-btn')
    };
}

export function checkIdSkipOnEnter() {
    const els = getEls();
    let verified = false;
    try { verified = localStorage.getItem('xi_id_verified') === '1'; } catch (e) {}
    if (verified && els.layerId && els.layerName) {
        els.layerId.style.display = 'none';
        els.layerName.style.display = 'flex';
    }
}

export function verifyID() {
    AudioEngine.playClickSound();
    const els = getEls();
    const val = document.getElementById('input-id-card').value;
    const regex = /^\d{17}[\dXx]$/;
    if (regex.test(val)) {
        try { localStorage.setItem('xi_id_verified', '1'); } catch (e) {}
        els.layerId.style.display = 'none';
        els.layerName.style.display = 'flex';
    } else {
        alert('格式错误！\n你是没有户口的低端人口吗？\n请配合工作！');
    }
}

export function submitName() {
    AudioEngine.playClickSound();
    const els = getEls();
    const val = document.getElementById('input-player-name').value;
    if (val) playerName = val;
    els.layerName.style.display = 'none';
    els.box.style.display = 'block';
    loadScene('scene_greeting');
}

/* --- 对话回看（Backlog）系统 --- */
function pushBacklog(speaker, htmlText, voice) {
    dialogueHistory.push({ speaker, text: htmlText, voice: voice || null });
    if (dialogueHistory.length > 150) dialogueHistory.shift();
}

function setBacklogVisible(show) {
    const hud = document.getElementById('vn-hud-actions');
    const btn = document.getElementById('backlog-btn');
    const visible = show && !isEndingReached;
    if (hud) hud.style.display = visible ? 'flex' : 'none';
    if (btn) btn.style.display = visible ? 'inline-flex' : 'none';
    if (!visible) {
        toggleBacklog(false);
    }
}

/* --- Galgame 键盘快捷键支持（Space/Enter 推进、1-5 选分支、L 回看、Esc 关弹窗） --- */
export function initGameKeyboard() {
    if (keyboardBound) return;
    keyboardBound = true;
    window.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;

        const main = document.getElementById('main-container');
        if (!main || main.style.display === 'none') return;

        const backlogModal = document.getElementById('backlog-modal');
        const achOverlay = document.getElementById('ach-overlay');
        const backlogOpen = backlogModal && backlogModal.style.display === 'flex';
        const achOpen = achOverlay && achOverlay.style.display === 'flex';

        if (e.key === 'Escape') {
            if (backlogOpen) { toggleBacklog(false); e.preventDefault(); }
            else if (achOpen) { if (typeof window.toggleAchievements === 'function') window.toggleAchievements(false); e.preventDefault(); }
            return;
        }
        if (backlogOpen || achOpen || isEndingReached) return;

        const els = getEls();
        const choicesVisible = els.choices && els.choices.style.display === 'flex';
        const boxVisible = els.box && els.box.style.display === 'block';

        if (choicesVisible && /^[1-5]$/.test(e.key)) {
            const idx = Number(e.key) - 1;
            const btns = els.choices.querySelectorAll('.choice-btn');
            if (btns[idx]) {
                e.preventDefault();
                btns[idx].click();
            }
            return;
        }

        if (boxVisible && (e.key === ' ' || e.key === 'Enter')) {
            e.preventDefault();
            nextStep();
            return;
        }

        if ((boxVisible || choicesVisible) && (e.key === 'l' || e.key === 'L')) {
            e.preventDefault();
            toggleBacklog();
        }
    });
}

export function replayBacklogVoice(src) {
    if (!src || isEndingReached) return;
    try {
        if (replayVoiceAudio) { replayVoiceAudio.pause(); replayVoiceAudio = null; }
        if (currentVoice) { currentVoice.pause(); currentVoice = null; }
        replayVoiceAudio = new Audio(src);
        replayVoiceAudio.play().catch(() => {});
    } catch (e) {}
}

export function toggleBacklog(force) {
    const modal = document.getElementById('backlog-modal');
    const list = document.getElementById('backlog-list');
    if (!modal || !list) return;
    if (isEndingReached) {
        modal.style.display = 'none';
        return;
    }
    const open = typeof force === 'boolean' ? force : modal.style.display !== 'flex';
    AudioEngine.emit('ui:toggle', open);
    if (!open) {
        modal.style.display = 'none';
        if (replayVoiceAudio) { replayVoiceAudio.pause(); replayVoiceAudio = null; }
        return;
    }
    if (dialogueHistory.length === 0) {
        list.innerHTML = '<div class="backlog-empty">暂无对话记录</div>';
    } else {
        list.innerHTML = dialogueHistory.map((item) => `
            <div class="backlog-entry">
                <div class="backlog-entry-head">
                    <span class="backlog-speaker">${item.speaker}</span>
                    ${item.voice ? `<button class="backlog-voice-btn" onclick="replayBacklogVoice('${item.voice.replace(/'/g, "\\'")}')" title="重播语音">🔊</button>` : ''}
                </div>
                <div class="backlog-text">${item.text}</div>
            </div>
        `).join('');
    }
    modal.style.display = 'flex';
    list.scrollTop = list.scrollHeight;
}

function stopCurrentVoice() {
    if (currentVoice) {
        currentVoice.pause();
        currentVoice.currentTime = 0;
        currentVoice = null;
    }
    if (replayVoiceAudio) {
        replayVoiceAudio.pause();
        replayVoiceAudio.currentTime = 0;
        replayVoiceAudio = null;
    }
}

/* --- 强制视频播放与跳过 --- */
function playEndingVideo(videoSrc, audioUrl, nextSceneId) {
    const els = getEls();
    stopCurrentVoice();
    setBacklogVisible(false);
    audioBGM.pause();

    els.box.style.display = 'none';
    els.char.style.display = 'none';
    els.bg.style.display = 'none';
    els.choices.style.display = 'none';

    if (audioUrl) {
        audioVideoTrack.src = audioUrl;
        audioVideoTrack.currentTime = 0;
        audioVideoTrack.play().catch(e => console.log('Audio play prevented', e));
    } else {
        audioVideoTrack.pause();
        audioVideoTrack.src = '';
    }

    nextSceneAfterVideo = nextSceneId;
    els.video.loop = false;
    els.video.src = videoSrc;
    els.video.load();
    els.video.style.display = 'block';
    els.video.style.zIndex = '1000';
    els.skipBtn.style.display = 'none';

    els.video.onended = () => skipVideo();

    els.video.play().catch(e => {
        console.error('视频播放失败:', e);
        alert('视频加载失败,将自动跳过');
        setTimeout(() => skipVideo(), 2000);
    });

    clearTimeout(skipBtnTimer);
    skipBtnTimer = setTimeout(() => {
        els.skipBtn.style.display = 'block';
    }, 5000);
}

export function skipVideo() {
    const els = getEls();
    clearTimeout(skipBtnTimer);
    skipBtnTimer = null;
    audioVideoTrack.pause();
    audioVideoTrack.src = '';
    audioVideoTrack.load();

    els.video.pause();
    els.video.onended = null;
    els.video.src = '';
    els.video.load();
    els.video.style.display = 'none';
    els.skipBtn.style.display = 'none';

    if (getIsMusicPlaying()) audioBGM.play();

    const target = nextSceneAfterVideo;
    nextSceneAfterVideo = null;
    if (target) {
        if (target.startsWith('end_')) {
            triggerEnding(target);
        } else {
            loadScene(target);
        }
    }
}

export function nextStep() {
    if (isTyping) { isTyping = false; return; }
    if (!currentScene) return;
    const data = gameData[currentScene];

    if (data.type === 'video_ending') {
        playEndingVideo(data.video, data.audio, data.next);
        return;
    }
    if (data.next && data.next.startsWith('end_')) {
        triggerEnding(data.next);
        return;
    }
    if (data.next) loadScene(data.next);
}

export function loadScene(id) {
    const els = getEls();
    currentScene = id;
    stopGuide();
    if (SCENE_TO_ENDING[id]) unlockEnding(SCENE_TO_ENDING[id]);
    let data = gameData[id];

    if (id === 'scene_yumenglong_complaint' && hasMetAjing) {
        data = {
            ...data,
            text: '那个「小偷阿晶」虽然立了功，但也不能天天给我打骚扰电话吧，真是气死我了！',
            voice: 'assets/audio/27.mp3'
        };
    }

    if (data.type === 'video_ending') {
        playEndingVideo(data.video, data.audio, data.next);
        return;
    }

    if (id === 'scene_hard_unwilling_choice') { canTriggerAjingRoute = true; ajingClicks = 0; }
    else { canTriggerAjingRoute = false; }
    if (id === 'scene_choice_final') { canTriggerTrueEnd = true; gameCloseClicks = 0; }
    else { canTriggerTrueEnd = false; gameCloseClicks = 0; }
    if (canTriggerAjingRoute) startGuide();

    // 音频控制
    stopCurrentVoice();
    if (data.voice) {
        currentVoice = new Audio(data.voice);
        currentVoice.play().catch(e => console.log('Voice play error:', e));
    }

    if (data.sfx) {
        const sfx = new Audio(data.sfx);
        sfx.loop = false;
        sfx.play().catch(e => console.log('SFX play error:', e));
    }

    if (data.bgm) {
        if (data.bgm === 'stop') {
            if (currentSceneBGM) {
                const stopping = currentSceneBGM;
                currentSceneBGM = null;
                fadeAudio(stopping, 0, 750, () => {
                    stopping.pause();
                    stopping.currentTime = 0;
                });
            }
            if (getIsMusicPlaying()) {
                audioBGM.play().catch(() => {});
                fadeAudio(audioBGM, 0.5, 800);
            }
        } else {
            if (!audioBGM.paused) {
                fadeAudio(audioBGM, 0, 550, () => {
                    audioBGM.pause();
                    audioBGM.volume = 0.5;
                });
            }
            if (!(currentSceneBGM && currentSceneBGM.src.includes(data.bgm))) {
                if (currentSceneBGM) {
                    const prevBgm = currentSceneBGM;
                    fadeAudio(prevBgm, 0, 450, () => prevBgm.pause());
                }
                currentSceneBGM = new Audio(data.bgm);
                currentSceneBGM.loop = true;
                currentSceneBGM.volume = 0;
                currentSceneBGM.play()
                    .then(() => fadeAudio(currentSceneBGM, 0.72, 900))
                    .catch(e => console.log('Scene BGM error:', e));
            }
        }
    }

    // 界面渲染
    setBacklogVisible(true);
    if (data.type === 'choice') {
        AudioEngine.emit('vn:choice');
        els.choices.innerHTML = '';
        els.choices.style.display = 'flex';
        els.box.style.display = 'none';
        data.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.dataset.hotkey = String(idx + 1);
            btn.innerHTML = `<span class="choice-hotkey">${idx + 1}</span><span>${opt.label}</span>`;
            btn.onclick = () => {
                AudioEngine.emit('vn:select');
                els.choices.style.display = 'none';
                loadScene(opt.target);
            };
            els.choices.appendChild(btn);
        });
        return;
    }

    if (data.bg) els.bg.src = data.bg;
    els.bg.classList.toggle('bg-lean-zoom', data.bgEffect === 'lean-zoom');
    els.bg.style.display = 'block';
    els.box.style.display = 'block';

    if (data.char) {
        els.char.src = data.char;
        els.char.style.display = 'block';
    } else if (data.char === '') {
        els.char.style.display = 'none';
    }

    if (data.shake) {
        els.char.classList.add('shake');
        setTimeout(() => els.char.classList.remove('shake'), 500);
    }

    const resolvedSpeaker = data.speaker.replace('{name}', playerName);
    els.speaker.innerText = resolvedSpeaker;
    const content = data.text.replace('{name}', playerName);
    pushBacklog(resolvedSpeaker, content, data.voice);
    els.text.innerHTML = '';
    isTyping = true;
    let i = 0;

    function type() {
        if (!isTyping) {
            els.text.innerHTML = content;
            return;
        }
        if (i < content.length) {
            const ch = content.charAt(i);
            if (ch === '<') {
                const tagEnd = content.indexOf('>', i);
                if (tagEnd !== -1) {
                    els.text.innerHTML += content.substring(i, tagEnd + 1);
                    i = tagEnd + 1;
                } else { els.text.innerHTML += ch; i++; }
            } else { els.text.innerHTML += ch; i++; }
            if (i % 3 === 0) AudioEngine.emit('vn:type');
            setTimeout(type, 30);
        } else {
            isTyping = false;
        }
    }
    type();
}

export function triggerEnding(type) {
    const els = getEls();
    stopCurrentVoice();
    isEndingReached = true;
    setBacklogVisible(false);
    unlockEnding(type);
    els.box.style.display = 'none';
    audioBGM.pause();

    if (type === 'end_good') {
        audioBGM.play();
        els.endGood.style.display = 'flex';
    } else if (type === 'end_good_pink') {
        audioBGM.play();
        els.endGoodPink.style.display = 'flex';
    } else if (type === 'end_bad_xi') {
        audioXiFuneral.currentTime = 0;
        audioXiFuneral.play();
        els.endBadXi.style.display = 'flex';
    } else if (type === 'end_bad_cambodia') {
        audioHorror.pause();
        audioHorror.currentTime = 0;
        els.endBadCam.style.display = 'flex';
    } else if (type === 'end_bad_exhaustion') {
        audioXiFuneral.currentTime = 0;
        audioXiFuneral.play();
        els.endBadExhaustion.style.display = 'flex';
    }
}

/* --- 隐藏支线水印触发 --- */
export function handleWatermarkClick(x, y) {
    stopGuide();
    if (canTriggerAjingRoute) {
        const els = getEls();
        ajingClicks++;
        AudioEngine.playClickSound();
        const el = document.createElement('div');
        el.innerText = '🗿';
        el.style.cssText = `position:fixed; left:${x}px; top:${y}px; color:cyan; font-size:30px; font-weight:bold; pointer-events:none; z-index:10000;`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 500);
        if (ajingClicks >= 5) {
            canTriggerAjingRoute = false;
            hasMetAjing = true;
            els.choices.style.display = 'none';
            loadScene('scene_ajing_1');
        }
    }
}

/* --- 隐藏结局（真结局）多入口触发 --- */
export function handleGameClose() {
    AudioEngine.playClickSound();
    const btn = document.getElementById('game-close-btn');
    const root = document.getElementById('game-root');
    if (canTriggerTrueEnd) {
        gameCloseClicks++;
        if (root) {
            root.classList.add('shake');
            setTimeout(() => root.classList.remove('shake'), 400);
        }
        if (btn) btn.classList.add('warn');
        if (gameCloseClicks >= 2) {
            triggerTrueEnd('final_choice');
        }
    } else if (root) {
        root.classList.add('shake');
        setTimeout(() => root.classList.remove('shake'), 300);
    }
}

export function handleDisagreeClick() {
    if (canTriggerTrueEnd) {
        AudioEngine.playClickSound();
        triggerTrueEnd('final_choice');
    } else {
        alert('杂鱼杂鱼~');
    }
}

export function initDevtoolsTrap() {
    siteEnterTime = Date.now();
    if (devtoolsTrapActive) return;
    devtoolsTrapActive = true;
    const STAY_MS = 100 * 1000;
    const isReady = () => siteEnterTime > 0 && (Date.now() - siteEnterTime >= STAY_MS) && !trueEndTriggered;
    const isDevtoolsOpen = () => (window.outerWidth - window.innerWidth > 160) || (window.outerHeight - window.innerHeight > 160);
    let wasOpenAt100s = false;
    let checked100s = false;

    window.addEventListener('keydown', (e) => {
        if (!isReady()) return;
        const key = (e.key || '').toUpperCase();
        const isF12 = key === 'F12' || e.keyCode === 123;
        const isInspectCombo = (e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C'].includes(key);
        const isMacInspect = e.metaKey && e.altKey && ['I', 'J', 'C'].includes(key);
        if (isF12 || isInspectCombo || isMacInspect) {
            e.preventDefault();
            e.stopPropagation();
            triggerTrueEnd('devtools');
        }
    }, true);

    const checkDocked = () => {
        if (trueEndTriggered || !isReady()) return;
        if (!checked100s) {
            checked100s = true;
            wasOpenAt100s = isDevtoolsOpen();
            return;
        }
        const openNow = isDevtoolsOpen();
        if (openNow && !wasOpenAt100s) {
            triggerTrueEnd('devtools');
        }
        if (!openNow) wasOpenAt100s = false;
    };
    setInterval(checkDocked, 800);
    window.addEventListener('resize', checkDocked);
    window.addEventListener('contextmenu', () => {
        if (!isReady()) return;
        setTimeout(checkDocked, 400);
        setTimeout(checkDocked, 1000);
        setTimeout(checkDocked, 2000);
    });
}

export function triggerTrueEnd(way) {
    if (trueEndTriggered) return;
    const els = getEls();
    trueEndTriggered = true;
    onClearCensorshipAmbush();
    stopCurrentVoice();
    isEndingReached = true;
    setBacklogVisible(false);
    stopGuide();
    unlockEnding('end_true', way);
    canTriggerTrueEnd = false;

    els.choices.style.display = 'none';
    els.box.style.display = 'none';
    if (els.layerId) els.layerId.style.display = 'none';
    if (els.layerName) els.layerName.style.display = 'none';
    if (els.video) { els.video.pause(); els.video.style.display = 'none'; }
    if (els.skipBtn) els.skipBtn.style.display = 'none';
    const root = document.getElementById('game-root');
    if (root) root.scrollIntoView({ behavior: 'smooth', block: 'center' });

    try {
        console.clear();
        console.log(
            '%c⚠ STATE SECURITY ALERT ⚠\n检测到非法审查行为，终端已锁定，正在上报信息...',
            'color:#ff2a2a; background:#000; font-size:20px; font-weight:bold; padding:12px 16px; border:2px solid #ff2a2a;'
        );
    } catch (e) {}

    audioBGM.pause();
    audioHorror.loop = false;
    audioHorror.currentTime = 0;
    audioHorror.play();

    els.endTrue.style.display = 'flex';

    const r = (max) => Math.floor(Math.random() * max);
    const ipv4 = `114.2${r(9)}.${r(255)}.${r(255)}`;
    const ipv6 = `2409:8a${r(9)}:43${r(9)}:${r(9999)}:${r(9999)}:${r(9999)}:${r(9)}f`;
    const port = Math.floor(Math.random() * 60000) + 1024;
    const mac = `${r(16).toString(16)}${r(16).toString(16)}:${r(16).toString(16)}${r(16).toString(16)}:${r(16).toString(16)}${r(16).toString(16)}:EF:11:05`.toUpperCase();
    const host = `DESKTOP-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const webrtc = `192.168.1.${r(255)}`;
    const cookie = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);

    document.getElementById('net-info').innerHTML = `
> TARGET LOCKED.
> IPv4: ${ipv4}
> IPv6: ${ipv6}
> Port: ${port} (Open)
> MAC: ${mac}
> Host: ${host}
> WebRTC Leak: ${webrtc}
> Fingerprint: ${Math.random().toString(16).substring(2)}...
> Gateway: 192.168.1.1
> Cookie: session=${cookie}
> UPLOADING BIOMETRICS... 100%
    `;

    setTimeout(() => {
        const camAlert = document.getElementById('sys-cam-alert');
        if (camAlert) {
            camAlert.hidden = false;
            camAlert.style.display = 'flex';
            requestAnimationFrame(() => {
                camAlert.style.right = '20px';
            });
        }
    }, 1000);

    let count = 4;
    const countdownEl = document.getElementById('countdown');
    if (countdownEl) countdownEl.innerText = count;
    const timer = setInterval(() => {
        count--;
        if (count >= 0) {
            if (countdownEl) countdownEl.innerText = count;
        } else {
            clearInterval(timer);
            window.location.href = 'https://www.12339.gov.cn/message/message';
        }
    }, 1000);
}

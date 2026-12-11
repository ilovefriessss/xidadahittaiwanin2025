
// ================= Firebase 引入 =================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { startGuide, stopGuide } from "./guide.js";
import { forbiddenWords } from "./forbidden-words.js";
import { ENDINGS, SCENE_TO_ENDING, unlockEnding, renderAchievements, toggleAchievements, hasUnlockedNormalEnding } from "./achievements.js";
import { getFirestore, doc, onSnapshot, updateDoc, increment, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 🔴 请把你在 Firebase 控制台复制的配置填在这里！
const firebaseConfig = {
  apiKey: "AIzaSyAL7c4Kwq3pp33bTQiyWza-TWM1DmOD19E", // 替换你的
  authDomain: "xiblogxiblog.firebaseapp.com", // 替换你的
  projectId: "xiblogxiblog", // 替换你的
  storageBucket: "xiblogxiblog.firebasestorage.app", // 替换你的
  messagingSenderId: "949450298460", // 替换你的
  appId: "1:949450298460:web:462520701a6b0d7f38c299", // 替换你的
  measurementId: "G-C1EBTTJTZX"
};

// 初始化 Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 暴露全局函数，防止按钮点击失效
window.enterSite = enterSite;
window.checkCensorship = checkCensorship;
window.toggleMusic = toggleMusic;
window.playNextTrack = playNextTrack;
window.togglePlayMode = togglePlayMode;
window.verifyID = verifyID;
window.submitName = submitName;
window.nextStep = nextStep;
window.skipVideo = skipVideo;
window.goToComments = goToComments;
window.toggleAchievements = toggleAchievements;
window.handleGameClose = handleGameClose;
window.handleDisagreeClick = handleDisagreeClick;
window.toggleBacklog = toggleBacklog;
window.replayBacklogVoice = replayBacklogVoice;
window.toggleMobileViewMode = toggleMobileViewMode;
renderAchievements();

// --- 新增：音频状态管理器 ---
       let currentVoice = null;   // 用于存当前的人物语音
       let currentSceneBGM = null; // 用于存当前的场景BGM
        /* --- 0. 音频引擎 --- */
        const AudioEngine = {
            ctx: null,
            init: function() {
                if (!this.ctx) { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
                if (this.ctx.state === 'suspended') { this.ctx.resume(); }
            },
            playTone: function(freq, type, duration) {
                if (!this.ctx) return;
                const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
                osc.type = type; osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                gain.gain.setValueAtTime(0.1, this.ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
                osc.connect(gain); gain.connect(this.ctx.destination);
                osc.start(); osc.stop(this.ctx.currentTime + duration);
            },
            playTypeSound: function() { this.playTone(800 + Math.random()*200, 'square', 0.05); },
            playClickSound: function() { this.playTone(600, 'square', 0.1); },
            // 评论区违禁词触发抖动报错时的暗黑故障恐怖音效（Web Audio 合成，无需外部音频）
            playForbiddenHorrorSound: function() {
                this.init();
                if (!this.ctx) return;
                const ctx = this.ctx;
                const now = ctx.currentTime;

                // 1. 低频失真滑落低鸣（压迫感系统崩溃音）
                const lowOsc = ctx.createOscillator();
                const lowGain = ctx.createGain();
                lowOsc.type = 'sawtooth';
                lowOsc.frequency.setValueAtTime(112, now);
                lowOsc.frequency.exponentialRampToValueAtTime(42, now + 1.05);
                lowGain.gain.setValueAtTime(0.001, now);
                lowGain.gain.linearRampToValueAtTime(0.22, now + 0.06);
                lowGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
                lowOsc.connect(lowGain);
                lowGain.connect(ctx.destination);
                lowOsc.start(now);
                lowOsc.stop(now + 1.12);

                // 2. 不和谐高频小二度双音冲突（模拟警告红灯刺耳脉冲）
                [880, 932].forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(freq, now + 0.05);
                    osc.frequency.setValueAtTime(freq * 0.74, now + 0.28);
                    osc.frequency.setValueAtTime(freq * 0.92, now + 0.52);
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.075 - idx * 0.01, now + 0.07);
                    g.gain.setValueAtTime(0.06, now + 0.25);
                    g.gain.linearRampToValueAtTime(0.001, now + 0.72);
                    osc.connect(g);
                    g.connect(ctx.destination);
                    osc.start(now + 0.04);
                    osc.stop(now + 0.75);
                });

                // 3. CRT 电流撕裂白噪音突发（3 段短促故障静电）
                const sampleRate = ctx.sampleRate;
                const bufLen = Math.floor(sampleRate * 0.16);
                const noiseBuf = ctx.createBuffer(1, bufLen, sampleRate);
                const data = noiseBuf.getChannelData(0);
                for (let i = 0; i < bufLen; i++) {
                    data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
                }
                [0.02, 0.26, 0.58].forEach((offset, idx) => {
                    const src = ctx.createBufferSource();
                    src.buffer = noiseBuf;
                    const filter = ctx.createBiquadFilter();
                    filter.type = 'bandpass';
                    filter.frequency.setValueAtTime(1400 + idx * 650, now + offset);
                    filter.Q.setValueAtTime(2.2, now + offset);
                    const nGain = ctx.createGain();
                    nGain.gain.setValueAtTime(0.18, now + offset);
                    nGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
                    src.connect(filter);
                    filter.connect(nGain);
                    nGain.connect(ctx.destination);
                    src.start(now + offset);
                });
            },
            // 成就解锁提示音效（按好结局/支线/坏结局区分音色）
            playEndingUnlockSound: function(mood) {
                this.init();
                if (!this.ctx) return;
                const ctx = this.ctx;
                const now = ctx.currentTime;
                const notes = mood === 'good'
                    ? [
                        { freq: 523.25, t: 0, dur: 0.16, type: 'triangle', vol: 0.12 },
                        { freq: 659.25, t: 0.11, dur: 0.18, type: 'triangle', vol: 0.13 },
                        { freq: 783.99, t: 0.22, dur: 0.2, type: 'triangle', vol: 0.14 },
                        { freq: 1046.5, t: 0.34, dur: 0.45, type: 'sine', vol: 0.16 }
                    ]
                    : mood === 'side'
                    ? [
                        { freq: 587.33, t: 0, dur: 0.16, type: 'triangle', vol: 0.11 },
                        { freq: 880.0, t: 0.13, dur: 0.32, type: 'sine', vol: 0.13 }
                    ]
                    : [
                        { freq: 220.0, t: 0, dur: 0.24, type: 'sawtooth', vol: 0.09 },
                        { freq: 155.56, t: 0.2, dur: 0.45, type: 'triangle', vol: 0.11 }
                    ];
                notes.forEach(n => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = n.type;
                    osc.frequency.setValueAtTime(n.freq, now + n.t);
                    gain.gain.setValueAtTime(0.001, now + n.t);
                    gain.gain.linearRampToValueAtTime(n.vol, now + n.t + 0.02);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + n.t);
                    osc.stop(now + n.t + n.dur + 0.02);
                });
            }
        };
        window.__playEndingToastSound = (mood) => AudioEngine.playEndingUnlockSound(mood);

        /* --- 1. 音乐播放器 PRO --- */
        const musicPlaylist = [
            { url: 'assets/audio/backgroundmusic001.mp3', name: 'Track 1: 429 - ♡不安定ガール♡(p.aden)' },
            { url: 'assets/audio/backgroundmusic002.mp3', name: 'Track 2: Dan Salvato - Doki Doki Literature Club!' },
            { url: 'assets/audio/backgroundmusic003.mp3', name: 'Track 3: Shi ji na no' },
            { url: 'assets/audio/backgroundmusic004.mp3', name: 'Track 4: ssstttaaarrr' },
            { url: 'assets/audio/backgroundmusic005.mp3', name: 'Track 5: DECO27,初音ミク - モニタリング' },
            { url: 'assets/audio/backgroundmusic006.mp3', name: 'Track 6: DECO27,初音ミク - 乙女解剖' },
            { url: 'assets/audio/backgroundmusic007.mp3', name: 'Track 7: Araguasumaxijinping' },
            { url: 'assets/audio/backgroundmusic008.mp3', name: 'Track 8: 香椎モイミ,音街ウナ - 初恋日記 feat.音街ウナ' }
        ];
        let currentTrackIndex = 0;
        let playMode = 'sequence'; // sequence(按序) | loop_one(单曲循环) | shuffle(伪随机)
        let shuffleBag = [];       // 伪随机洗牌袋：确保一轮播完不重复、且不连续播同一首
        const audioBGM = new Audio();
        let isMusicPlaying = false;
        let wantMusicPlaying = false; // 记录玩家意图，避免 ended 前的 pause 事件打断自动连播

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

        function initMusicPlayer() {
            audioBGM.src = musicPlaylist[currentTrackIndex].url;
            audioBGM.volume = 0.5;
            updateTrackInfo();
            
            // 监听：播放时开启特效，按钮切换为“暂停”符号
            audioBGM.addEventListener('play', () => {
                isMusicPlaying = true;
                wantMusicPlaying = true;
                const btn = document.getElementById('btn-play-pause');
                if (btn) btn.innerHTML = "⏸";
                document.getElementById('music-player-ui').classList.add('playing-beat');
            });

            // 监听：暂停时关闭特效，按钮切换为“播放”符号（自然播放结束时不改 wantMusicPlaying）
            audioBGM.addEventListener('pause', () => {
                isMusicPlaying = false;
                if (!audioBGM.ended) {
                    const btn = document.getElementById('btn-play-pause');
                    if (btn) btn.innerHTML = "▶";
                    document.getElementById('music-player-ui').classList.remove('playing-beat');
                }
            });

            // 播完自动连播：按序 / 单曲循环 / 伪随机
            audioBGM.addEventListener('ended', () => {
                if (playMode === 'loop_one') {
                    audioBGM.currentTime = 0;
                    audioBGM.play().catch(e => console.log("Loop replay failed", e));
                } else {
                    playNextTrack(true);
                }
            });
        }

        function toggleMusic() {
            if (audioBGM.paused) {
                wantMusicPlaying = true;
                audioBGM.play().catch(e => console.log("Play failed", e));
            } else {
                wantMusicPlaying = false;
                audioBGM.pause();
            }
        }

        function playNextTrack(forcePlay = false) {
            const shouldPlay = forcePlay || isMusicPlaying || wantMusicPlaying;
            currentTrackIndex = pickNextTrackIndex();
            audioBGM.src = musicPlaylist[currentTrackIndex].url;
            updateTrackInfo();
            if (shouldPlay) {
                wantMusicPlaying = true;
                audioBGM.play().catch(e => console.log("Next track play failed", e));
            }
        }

        function togglePlayMode() {
            const btn = document.getElementById('btn-mode');
            if (playMode === 'sequence') {
                playMode = 'loop_one';
                if (btn) btn.innerHTML = "[单]";
            } else if (playMode === 'loop_one') {
                playMode = 'shuffle';
                refillShuffleBag(currentTrackIndex);
                if (btn) btn.innerHTML = "[随]";
            } else {
                playMode = 'sequence';
                if (btn) btn.innerHTML = "[序]";
            }
        }

        // 手机端/桌面端：横屏或专注宽屏视图切换按钮
        async function toggleMobileViewMode() {
            const btn = document.getElementById('btn-view-mode');
            const isMobile = window.innerWidth <= 850 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
            const isWide = document.body.classList.toggle('wide-view-mode');
            if (btn) btn.classList.toggle('active-mode', isWide);

            // 手机端尝试全屏并锁定横屏（Android 支持，iOS Safari 不支持时自动走宽屏聚焦样式兜底）
            if (isMobile) {
                try {
                    if (isWide) {
                        const root = document.getElementById('game-root') || document.documentElement;
                        if (!document.fullscreenElement && root.requestFullscreen) {
                            await root.requestFullscreen();
                        }
                        if (screen.orientation && screen.orientation.lock) {
                            await screen.orientation.lock('landscape');
                        }
                    } else {
                        if (screen.orientation && screen.orientation.unlock) {
                            screen.orientation.unlock();
                        }
                        if (document.fullscreenElement && document.exitFullscreen) {
                            await document.exitFullscreen();
                        }
                    }
                } catch (e) {
                    // iOS 等不支持横屏锁定或全屏的浏览器，静默降级为 CSS 宽屏聚焦模式
                }
            }
            const gameRoot = document.getElementById('game-root');
            if (isWide && gameRoot) {
                gameRoot.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }

        function updateTrackInfo() {
            const marquee = document.getElementById('scrolling-track-name');
            marquee.innerHTML = `<marquee scrollamount="4">${musicPlaylist[currentTrackIndex].name}</marquee>`;
        }

        // 视频专用音频对象
        const audioVideoTrack = new Audio(); 
        audioVideoTrack.loop = true;

        // 常量 URL 定义 (本地 MP3/AAC 路径)
        // 指令2: 修复音频格式为 MP3，并更新常量
        const URL_AUDIO_JAPAN_DEFEAT = 'assets/audio/xi win.mp3';
        const URL_AUDIO_CHINA_DEFEAT = 'assets/audio/xi lose.mp3';
        // 文科生救国不需要额外音频

        // 其他音效
        const audioXiFuneral = new Audio('assets/audio/dead_music.mp3');
        const audioHorror = new Audio('assets/audio/kongbu.mp3');
        audioHorror.loop = true;

        /* --- 2. 随机提示框 (Tip Box) --- */
        const systemTips = [
            "📢 系统广播: 加入tg群组获取最新更新信息 t.me/nmudmlclub",
            "习猪头，我梯子卡了！！！！",
            "📢 系统广播: 全体居民请注意，今日核酸检测将在30分钟后开始。",
            "别做梦了，你的Remake目的地已锁定：河南驻马店。",
            "习主席最喜欢的食物是江米条",
            "📢 招募黑奴: 通过考核后可进入GitHub项目组 审核群 t.me/nmudmlclub",
            "📢 招募: 柬埔寨生物实验室诚招志愿者，包吃包住（永久）。",
            "💡 TIP: 吃饱了撑的没事干？不如去梁家河突开两个沼气池助助兴。",
            "有没有人给我一次完整的性爱........",
            "📢 寻人启事: where is 秦刚",
            "💡 TIP: 手机端点击顶部 📺 按钮可切换宽屏/横屏模式，游戏体验更佳！",
            "系统提示: 顶部 🏆 按钮里藏着全部 8 个结局的收集进度，包含 1 个隐藏结局。",
            "📜 tips: 刚才手滑点太快没看清？游戏右上角「回看」可以翻记录，还能重播语音。"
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
            // 防止新旧两轮衔接时连续出现同一条
            if (indices.length > 1 && indices[0] === lastTipIndex) {
                [indices[0], indices[indices.length - 1]] = [indices[indices.length - 1], indices[0]];
            }
            tipBag = indices;
        }

        function updateRandomTip() {
            const tipContent = document.getElementById('random-tip-content');
            if (!tipContent || systemTips.length === 0) return;
            if (tipBag.length === 0) refillTipBag();
            const idx = tipBag.shift();
            lastTipIndex = idx;
            tipContent.innerHTML = systemTips[idx];
        }

        function resetTipTimer() {
            if (tipTimer) clearInterval(tipTimer);
            tipTimer = setInterval(updateRandomTip, 8000);
        }

        /* --- 3. 全局变量与启动 --- */
        let playerName = "莉卡酱";
        let canTriggerTrueEnd = false;
        let gameCloseClicks = 0; // 最终选项时点击游戏窗口 [X] 的次数
        let trueEndTriggered = false; // 防止真结局重复触发
        let siteEnterTime = 0; // 单次访问进入时间（用于满 100 秒后检测审查元素）
        let devtoolsTrapActive = false;
        let nextSceneAfterVideo = null;
        let hasMetAjing = false; // 阿晶剧情开关
        let ajingClicks = 0; // 阿晶触发计数
        let canTriggerAjingRoute = false; // 阿晶触发锁
        let dialogueHistory = []; // 本局对话回看记录（最多 150 条）
        let isEndingReached = false; // 是否已进入结局（进入后禁止回看）
        let replayVoiceAudio = null; // 回看重播语音实例

function enterSite() {
            document.getElementById('start-screen-overlay').style.display = 'none';
            document.getElementById('main-container').style.display = 'grid';
            document.getElementById('music-player-ui').style.display = 'flex';
            
            AudioEngine.init();
            initMusicPlayer();
            toggleMusic(); 
            requestAnimationFrame(animateWatermark);
            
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
            siteEnterTime = Date.now();
            initDevtoolsTrap();

            // 同一设备二周目：已验证过身份证格式则直接跳到起名界面
            let verified = false;
            try { verified = localStorage.getItem('xi_id_verified') === '1'; } catch (e) {}
            if (verified && els.layerId && els.layerName) {
                els.layerId.style.display = 'none';
                els.layerName.style.display = 'flex';
            }
        }

        /* --- 4. 水印与碰撞 --- */
        const watermark = document.getElementById('bouncing-watermark');
        let x = Math.random() * (window.innerWidth - 100);
        let y = Math.random() * (window.innerHeight - 100);
        let dx = 1.1; let dy = 1.1;

        function animateWatermark() {
            const rect = watermark.getBoundingClientRect();
            const winW = window.innerWidth; const winH = window.innerHeight;
            if (x + 100 >= winW || x <= 0) dx = -dx;
            if (y + 100 >= winH || y <= 0) dy = -dy;
            x += dx; y += dy;
            watermark.style.left = x + 'px'; watermark.style.top = y + 'px';
            requestAnimationFrame(animateWatermark);
        }

        watermark.addEventListener('click', function() {
            stopGuide();
            // 阿晶支线触发
            if (canTriggerAjingRoute) {
                ajingClicks++;
                AudioEngine.playClickSound();
                const el = document.createElement('div');
                el.innerText = "🗿"; 
                el.style.cssText = `position:fixed; left:${x}px; top:${y}px; color:cyan; font-size:30px; font-weight:bold; pointer-events:none; z-index:10000;`;
                document.body.appendChild(el);
                setTimeout(()=>el.remove(), 500);
                if (ajingClicks >= 5) {
                    canTriggerAjingRoute = false;
                    hasMetAjing = true;
                    els.choices.style.display = 'none'; // 新增:强制隐藏选项
                    loadScene('scene_ajing_1');
                }
            }
        });

        /* --- 5. Galgame 核心逻辑 --- */
        const els = {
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

        function verifyID() {
            AudioEngine.playClickSound();
            const val = document.getElementById('input-id-card').value;
            const regex = /^\d{17}[\dXx]$/;
            if (regex.test(val)) {
                // 同一设备只需验证一次：仅记录“已通过”标记，不保存身份证号本身
                try { localStorage.setItem('xi_id_verified', '1'); } catch (e) {}
                els.layerId.style.display = 'none'; els.layerName.style.display = 'flex';
            }
            else { alert("格式错误！\n你是没有户口的低端人口吗？\n请配合工作！"); }
        }

        function submitName() {
            AudioEngine.playClickSound();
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
            const btn = document.getElementById('backlog-btn');
            if (btn) btn.style.display = (show && !isEndingReached) ? 'inline-flex' : 'none';
            if (!show || isEndingReached) toggleBacklog(false);
        }

        function replayBacklogVoice(src) {
            if (!src || isEndingReached) return;
            try {
                if (replayVoiceAudio) { replayVoiceAudio.pause(); replayVoiceAudio = null; }
                if (currentVoice) { currentVoice.pause(); currentVoice = null; }
                replayVoiceAudio = new Audio(src);
                replayVoiceAudio.play().catch(() => {});
            } catch (e) {}
        }

        function toggleBacklog(force) {
            const modal = document.getElementById('backlog-modal');
            const list = document.getElementById('backlog-list');
            if (!modal || !list) return;
            if (isEndingReached) {
                modal.style.display = 'none';
                return;
            }
            const open = typeof force === 'boolean' ? force : modal.style.display !== 'flex';
            if (!open) {
                modal.style.display = 'none';
                if (replayVoiceAudio) { replayVoiceAudio.pause(); replayVoiceAudio = null; }
                return;
            }
            if (dialogueHistory.length === 0) {
                list.innerHTML = '<div class="backlog-empty">暂无对话记录</div>';
            } else {
                list.innerHTML = dialogueHistory.map((item, idx) => `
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

        /* --- 停止当前人物语音（切换任何对话、选项、视频、结局时统一调用） --- */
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

        /* --- 强制视频播放逻辑 (指令2: 修复视频播放函数) --- */
        function playEndingVideo(videoSrc, audioUrl, nextSceneId) {
            stopCurrentVoice();
            setBacklogVisible(false);
            // 1. 暂停BGM
            audioBGM.pause();
            
            // 2. 隐藏所有游戏界面元素
            els.box.style.display = 'none';
            els.char.style.display = 'none';
            els.bg.style.display = 'none';
            els.choices.style.display = 'none';
            
            // 3. 设置视频音频
            if (audioUrl) {
                audioVideoTrack.src = audioUrl;
                audioVideoTrack.currentTime = 0;
                audioVideoTrack.play().catch(e => console.log("Audio play prevented", e));
            } else {
                audioVideoTrack.pause();
                audioVideoTrack.src = ""; // 清空
            }

            // 4. 设置并播放视频
            nextSceneAfterVideo = nextSceneId;
            els.video.src = videoSrc;
            els.video.load(); // 新增:强制重新加载视频
            els.video.style.display = 'block'; 
            els.video.style.zIndex = '1000';
            els.skipBtn.style.display = 'none'; 

            // 新增:监听视频结束事件
            els.video.onended = function() {
                skipVideo();
            };

            els.video.play().catch(e => {
                console.error("视频播放失败:", e);
                alert("视频加载失败,将自动跳过");
                setTimeout(() => skipVideo(), 2000);
            });

            // 5秒后显示跳过按钮
            setTimeout(() => {
                els.skipBtn.style.display = 'block';
            }, 5000);
        }

        /* --- 指令3: 修复skipVideo函数 --- */
        function skipVideo() {
            // 停止视频音频
            audioVideoTrack.pause();
            audioVideoTrack.src = "";
            audioVideoTrack.load(); // 新增:强制重置音频
            
            // 隐藏视频
            els.video.pause();
            els.video.onended = null; // 新增:移除事件监听
            els.video.src = "";
            els.video.load(); // 新增:强制重置视频
            els.video.style.display = 'none';
            els.skipBtn.style.display = 'none';
            
            // 恢复 BGM
            if (isMusicPlaying) audioBGM.play();

            // 跳转下一幕
            if(nextSceneAfterVideo) {
                loadScene(nextSceneAfterVideo);
            }
        }

        /* --- 剧本数据 --- */
        const gameData = {
            'scene_greeting': {
                speaker: "习主席 ",
                text: "哼，{name}是吧？虽然名字听起来很蠢，但我勉强记在小本本上了。",
                char: "assets/images/photo.png", 
                voice: "assets/audio/1.mp3", 
                next: "scene_school_walk"
            },

            'scene_school_walk': {
                speaker: "旁白",
                text: "【走廊，人声嘈杂】你和习主席并排走在中南海附属中学的走廊上。突然，前方传来了沉重的脚步声。",
                bg: "assets/images/school.jpg",
                char: "", 
                next: "scene_school_bullies"
            },
            'scene_school_bullies': {
                speaker: "普京 (班霸)",
                text: "哟，这不是平子吗？今天的保护费准备好了吗？我的小弟金正恩说他饿了，想吃蛋炒饭。",
                bg: "https://placehold.co/800x450/500/000?text=Putin+&+Kim",
                voice: "assets/audio/putin.mp3", 
                next: "scene_school_trump"
            },
            'scene_school_trump': {
                speaker: "特朗普 (金毛情敌)",
                text: "（一把拽住习的手腕，声音不高却带着狠劲）",
                bg: "assets/images/frist01.png",
                char: "", 
                next: "scene_school_trump_2"
            },
            'scene_school_trump_2': {
                speaker: "特朗普",
                text: "Xi，又想躲我？再躲，我就把你所有出口货加到60%，让你哭都没地方哭。",
                voice: "assets/audio/tp1.mp3", 
                bg: "assets/images/frist01.png",
                char: "", 
                next: "scene_school_trump_3"
            },
            'scene_school_trump_3': {
                speaker: "习主席",
                text: "（皱眉抽手，没抽开，声音很轻）：你放手...",
                bg: "https://placehold.co/800x450/gold/000?text=Trump+Tower",
                voice: "assets/audio/2.mp3", 
                bg: "assets/images/frist01.png",
                char: "", 
                next: "scene_school_trump_4"
            },
            'scene_school_trump_4': {
                speaker: "特朗普",
                text: "（俯身，几乎贴到习主席耳边，笑得恶劣）",
                bg: "assets/images/frist04.png",
                char: "", 
                next: "scene_school_trump_5"
            },
            'scene_school_trump_5': {
                speaker: "特朗普",
                text: "不放。除非你说一句‘我愿意跟你喝咖啡’",
                voice: "assets/audio/tp2.mp3", 
                bg: "assets/images/frist04.png",
                char: "", 
                next: "scene_school_trump_6"
            },
            'scene_school_trump_6': {
                speaker: "习主席",
                text: "（抬头，冷冷看他一眼）：做梦",
                bg: "assets/images/frist01.png",
                char: "", 
                voice: "assets/audio/3.mp3", 
                next: "scene_school_trump_7"
            },
            'scene_school_trump_7': {
                speaker: "特朗普",
                text: "（手指收紧，嗓音低哑）：那就试试看，是你的经济先崩溃，还是我先松手",
                bg: "assets/images/frist01.png",
                char: "", 
                voice: "assets/audio/tp3.mp3", 
                next: "scene_xi_scared"
            },
            'scene_xi_scared': {
                speaker: "习主席 ",
                text: "{name}...（看向你的眼神像是遇见了救命稻草）",
                char: "assets/images/girl.png", 
                bg: "assets/images/school.jpg",
                shake: true,
                next: "scene_school_choice"
            },
            'scene_school_choice': {
                type: "choice",
                options: [
                    { label: "1. 挡在习主席面前：滚开！", target: "scene_school_run_next" },
                    { label: "2. 拉着习主席跑路", target: "scene_school_run" }
                ]
            },
            'scene_school_run_next': {
                speaker: "特朗普 ",
                text: "……（盯着你挡在习前面的身影，咬了下牙）",
                bg: "assets/images/frist03.png",
                char: "", 
                next: "scene_school_hero_next2"
            },
            'scene_school_hero_next2': {
                speaker: "特朗普 ",
                text: "呵，有意思。（突然笑了，转身就走）{name}，这笔账我迟早跟你算。",
                voice: "assets/audio/tp4.mp3", 
                bg: "assets/images/frist03.png",
                char: "", 
                next: "scene_school_hero"
            },
            'scene_school_hero': {
                speaker: "习主席 ",
                text: "（耳根微微发红，别过脸轻咳了一声）……你居然为了我，哼!多管闲事（脸颊微红）不过，谢谢你了。",
                char: "assets/images/girl.png", 
                bg: "assets/images/school.jpg",
                voice: "assets/audio/4.mp3", 
                next: "scene_night"
            },
            'scene_school_run': {
                speaker: "{name} ",
                text: "（一把拽住习主席的手）快走！",
                bg: "assets/images/frist02.png",
                char: "", 
                next: "scene_school_run_2"
            },
            'scene_school_run_2': {
                speaker: "特朗普 ",
                text: "Xi！（声音突然拔高）我说到做到！！",
                voice: "assets/audio/tp5.mp3", 
                bg: "assets/images/frist02.png",
                char: "", 
                next: "scene_school_run_3"
            },
            'scene_school_run_3': {
                speaker: "  ",
                text: "（特朗普站在原地没追，耳根却红得发烫，拳头攥得死紧）",
                bg: "assets/images/787878.png",
                char: "",
                next: "scene_school_run_4"
            },
            'scene_school_run_4': {
                speaker: "习主席 ",
                text: "呼... 呼... 跑得好快... 以后不许丢下我一个人！",
                char: "assets/images/girl.png", 
                bg: "assets/images/school.jpg",
                voice: "assets/audio/5.mp3", 
                next: "scene_night"
            },
            'scene_night': {
                speaker: "旁白",
                text: "（此处省略一些内容，总之习主席对你的表现非常满意...）",
                bg: "assets/images/night_censored.jpg",
                char: "",
                next: "scene_morning_president"
            },
            'scene_morning_president': {
                speaker: "习主席 ",
                text: "早安，{name}。既然你昨天表现这么好，朕决定封你为‘一日国家主席’！今天你想做什么都可以哦~",
                bg: "assets/images/morning_bedroom.jpg",
                char: "assets/images/photo.png",
                voice: "assets/audio/6.mp3", 
                next: "scene_president_menu"
            },
            'scene_president_menu': {
                speaker: "系统提示",
                text: "请选择今日的治国方针：",
                type: "choice",
                options: [
                    { label: "[着重军事建设]", target: "route_pres_military" },
                    { label: "[关心教育事业]", target: "route_pres_education" },
                    { label: "[心系祖国统一]", target: "route_pres_unification" },
                    { label: "[加强治安建设]", target: "route_pres_security" },
                    { label: "[推动经济发展]", target: "route_pres_economy" }
                ]
            },
            'route_pres_military': {
                speaker: "旁白",
                text: "你选择了军事！于是你紧急召开了全国优秀女兵表彰检阅大会。会场设在了封闭的中南海怀仁堂...",
                next: "route_pres_military_2"
            },
            'route_pres_military_2': {
                speaker: "旁白",
                text: "面对成千上万的女兵，你鞠躬尽瘁，日以继夜地检阅... 最终，你的身体透支了。",
                next: "end_bad_exhaustion"
            },
            'route_pres_education': {
                speaker: "张又侠委员",
                text: "根据您的指示，‘山河四省籍民不得参加中考、高考、研究生学位以及一切国家考试’已编入宪法！附加条款：‘谁乱改谁死全家’。执行完毕！",
                next: "scene_takaichi_intro"
            },
            'route_pres_unification': {
                speaker: "旁白",
                text: "你手持身份证，站在主席台上录制视频：“本人实名向尊敬的中华民国大总统赖清德让位，与台湾合并为中华汉族共和国...”",
                next: "route_pres_unification_2"
            },
            'route_pres_unification_2': {
                speaker: "中南海保镖",
                text: "！！！！！！！！！",
                next: "route_pres_unification_3"
            },
            'route_pres_unification_3': {
                speaker: "中南海保镖",
                text: "你被从主席台一脚踢飞！目标：柬埔寨生物实验室！",
                next: "end_bad_cambodia"
            },
            'route_pres_security': {
                speaker: "DickSuck AI🤖",
                text: "系统已上线。东三省居民电子脚镣已激活。dicksuckAI连坐大数据系统接入中.......",
                char: "🤖", 
                bg: "",
                voice: "assets/audio/bot01.mp3", 
                next: "route_pres_security_2"
            },
            'route_pres_security_2': {
                speaker: "DickSuck AI🤖",
                text: "接入成功🖇️全国各省份东北狗电子脚镣已激活。每有一个东北人因犯罪被抓，全体东北人就会被脚镣电一下...",
                char: "🤖", 
                bg: "",
                voice: "assets/audio/bot02.mp3", 
                next: "route_pres_security_3"
            },
            'route_pres_security_3': {
                speaker: "DickSuck AI🤖",
                text: "滴 ~💡 检测到海南省份有一起东北籍居民偷窃芒果行为，开始对全体东北人进行电击...滋滋滋滋滋⚡⚡⚡",
                char: "🤖", 
                bg: "",
                voice: "assets/audio/bot03.mp3", 
                next: "scene_takaichi_intro"
            },
            'route_pres_economy': {
                speaker: "旁白",
                text: "你公开拍卖了广场上的腊肉。要求使用USDT结算，资金统一汇入某个神秘地址。正当你准备辞职跑路时，被习主席微笑着拦下了。",
                next: "scene_takaichi_intro"
            },

            // --- 高市早苗支线 ---
            'scene_takaichi_intro': {
                speaker: "旁白",
                text: "正在你沉浸在治国理政的快感中时，电视机里突然插播了一条紧急新闻。",
                bg: "https://placehold.co/800x450/000/fff?text=TV+News:+Breaking",
                char: "", 
                next: "scene_takaichi_speech"
            },
            'scene_takaichi_speech': {
                speaker: "高市早苗",
                text: "“台巴子有事，就是大日本帝国有事，就是大亚细亚主义有事！如果某位‘旧日支配者’敢动手，大和民族的武士刀将不再沉默！”",
                next: "scene_takaichi_reaction"
            },
            'scene_takaichi_reaction': {
                speaker: "舆论 (旁白)",
                text: "坚决反驳习主席的挑衅！这样正面碰撞的勇气，恍惚间，好像看见大和民族的武士刀真的在腰间垂落了！",
                next: "scene_xi_furious"
            },
            'scene_xi_furious': {
                speaker: "习主席 ",
                text: "气死我了！一个个都针对我！那个女人... 竟敢说我是旧日支配者？！{name}，你说我该怎么办？",
                char: "assets/images/photo.png",
                voice: "assets/audio/7.mp3", 
                bg: "https://placehold.co/800x450/1a0b14/222?text=Zhongnanhai+Bedroom",
                shake: true,
                next: "scene_takaichi_choice_main"
            },

            // --- 高市早苗支线：关键选择 ---
            'scene_takaichi_choice_main': {
                type: "choice",
                options: [
                    { label: "[强硬回应] 操你妈倭狗，直接东风导弹洗地！", target: "route_takaichi_hard" },
                    { label: "[和平手段] 尝试通过外交途径化解风波", target: "route_takaichi_soft" }
                ]
            },

            // ------ 强硬线 (指令4: 重构[绝望]和[不甘]逻辑) ------
            'route_takaichi_hard': {
                speaker: "习主席",
                text: "好！说得对！我也早就看那群倭寇不爽了！传我命令，火箭军全体出动！",
                voice: "assets/audio/8.mp3", 
                next: "scene_takaichi_hard_war"
            },
            'scene_takaichi_hard_war': {
                speaker: "旁白",
                text: "你以为是一场闪电战，然而... 日本动漫里的EVA机甲、死亡笔记、电锯人居然都是真的！大日本帝国在21世纪再次以平推的方式占领了东北三省！！",
                next: "scene_takaichi_hard_war_2"
            },

            'scene_takaichi_hard_war_2': {
                speaker: "高市早苗",
                text: "从今天开始，满洲十四省的居民护照统一换成大日本帝国特别居住证！恭喜满洲人民重迎王师！でございます",
                next: "scene_takaichi_hard_war_3"
            },

            'scene_takaichi_hard_war_3': {
                speaker: "沈阳街头(旁白)",
                text: "こっち街へ行け行け、街へ行けて。",
                next: "scene_takaichi_hard_choice"
            },
            
            // 指令4 修改部分开始:
            'scene_takaichi_hard_choice': { 
                type: "choice", 
                options: [ 
                    { label: "[绝望] 没办法了,只能下跪道歉了...", target: "scene_hard_despair" } 
                ] 
            },
            'scene_hard_despair': {
                speaker: "{name}",
                text: "这...这下真的完了吗...?难道就这样认输...",
                next: "scene_hard_unwilling_choice"
            },
            'scene_hard_unwilling_choice': { 
                type: "choice", 
                options: [ 
                    { label: "[不甘] 难道这就结束了吗！！", target: "scene_hard_defeat_video" } 
                ] 
            },
            // 指令4 修改部分结束

            // --- 隐藏支线：小偷阿晶 (指令3: 补充缺失的视频结局场景数据) ---
            'scene_ajing_1': {
                speaker: "旁白",
                text: "就在万念俱灰之时，你突然想起了在肠粉店里认识的小偷阿晶。他自述仅凭一张表情包就把敌方论坛永封，也是个淡泊名利的战术大师！",
                bg: "https://placehold.co/800x450/000/333?text=Guangdong+Village",
                char: "",
                next: "scene_ajing_2"
            },
            'scene_ajing_2': {
                speaker: "旁白",
                text: "你连夜赶到广东某个城中村的老楼，咚咚咚砸着那破旧的铁门。",
                next: "scene_ajing_3"
            },
            'scene_ajing_3': {
                speaker: "小偷阿晶",
                text: "（门缝里传来声音）谁啊？大半夜的...",
                next: "scene_ajing_4"
            },
            'scene_ajing_4': {
                speaker: "{name}",
                text: "阿晶先生！国家危亡！习主席都准备穿和服签降书了!",
                next: "scene_ajing_5"
            },
            'scene_ajing_5': {
                speaker: "小偷阿晶",
                text: "……你说真的？习主席要投降？",
                next: "scene_ajing_6"
            },
            'scene_ajing_6': {
                speaker: "{name}",
                text: "阿晶先生，您是最后的希望！求您出山吧！",
                next: "scene_ajing_7"
            },
            'scene_ajing_7': {
                speaker: "小偷阿晶",
                text: "既然如此我就献出一计，你听好了",
                next: "scene_ajing_12"
            },
            'scene_ajing_12': {
                speaker: "{name}",
                text: "...这...？国家危急，也顾不得那么多了！阿晶先生，拜托您亲自部署！",
                next: "scene_yinmen_array"
            },
            'scene_yinmen_array': {
                speaker: "旁白",
                text: "一段时间后",
                next: "scene_yinmen_array_1"
            },
            // 魔法攻击
            'scene_yinmen_array_1': {
                speaker: "小偷阿晶（指挥现场）",
                text: "李强同志已经安排妥当，现在就等美日韩台联合舰队上钩",
                next: "scene_yinmen_array_2"
            },
            'scene_yinmen_array_2': {
                speaker: "李强（技术支持）",
                text: "主席，根据小偷阿晶先生的建议，我们已经利用大数据锁定了所有滞日支的家属，只要一声令下...",
                next: "scene_yinmen_array_3"
            },
            'scene_yinmen_array_3': {
                speaker: "习主席",
                text: "中华民族的败类.....死不足惜，美日韩台联军已逼近南海。尽快动手吧...",
                voice: "assets/audio/9.mp3", 
                next: "scene_yinmen_array_4"
            },
            'scene_yinmen_array_4': {
                speaker: "小偷阿晶（发狂地狞笑）",
                text: "《掰阴噬界门阵》就用女人的阴穴、怨气、秽潮，撕开现实，让漢族的真正母亲 -- 伟大阴母(人类的器官无法念出她的真实名字)！！！降临！！！就把整个太平洋舰队吞进子宫深渊，永世不得超生！",
                bgm: "assets/audio/thesea001.mp3",
                next: "scene_yinmen_array_5"
            },

            'scene_yinmen_array_5': {
                speaker: "小偷阿晶",
                text: "号召全国1-30岁所有女性（处女优先级最高，处女阴气最纯、最毒），总计三亿两千万。抗拒者——全家当场暴毙,已经准备好无人机投毒名单）",
                next: "scene_yinmen_array_6"
            },

            'scene_yinmen_array_6': {
                speaker: "小偷阿晶",
                text: "所有目标女性全部紧急空运、高铁运、货轮运至东海沿岸（辽宁到海南），排成一条长达4500公里的活人阵壁。",
                next: "scene_yinmen_teshu01"
            },

            'scene_yinmen_teshu01': {
                speaker: "",
                text: "无数幼儿园到大学的学校大门被破开，穿着小裙子的幼女被武警抱上军车，父母被枪托砸倒 。",
                next: "scene_yinmen_teshu02"
            },


            'scene_yinmen_teshu02': {
                speaker: "小女孩",
                text: "叔叔我们要去哪呀？",
                next: "scene_yinmen_teshu03"
            },


            'scene_yinmen_teshu03': {
                speaker: "武警",
                text: "（面色平静）去救中国。",
                next: "scene_yinmen_array_7"
            },

            'scene_yinmen_array_7': {
                speaker: "小偷阿晶",
                text: "强制服用超级发情药+利尿剂；统一姿势：全裸、M字开腿、双手掰开阴唇，面向大海；",
                next: "scene_yinmen_teshu04"
            },

            'scene_yinmen_teshu04': {
                speaker: "小偷阿晶（声音发颤，裤裆湿了）",
                text: "所有1-12岁处女跪趴翘臀，双手掰开菊穴！处子后庭最纯，最秽，最能取悦古神！",
                next: "scene_yinmen_array_8"
            },

            'scene_yinmen_array_8': {
                speaker: "",
                text: "各处子阵眼排成一个个巨型篆体“滅”字（卫星视角可见），中心在上海外滩外海，是一个巨大的“絶”字，所有阴蒂位置都正对准第一岛链经纬度。",
                next: "scene_yinmen_array_9"
            },

            'scene_yinmen_array_9': {
                speaker: "小偷阿晶（冷笑）",
                text: "只需等待联军舰队进入台湾海峡...",
                next: "scene_yinmen_array_10"
            },

            'scene_yinmen_array_10': {
                speaker: "旁白",
                text: "荷枪实弹的解放军及特别征召的安徽河南老农民工在阵眼守护，死一般地寂静",
                next: "scene_yinmen_array_11"
            },

            'scene_yinmen_array_11': {
                speaker: "习近平🔈",
                text: "中华民族到了最危险的时刻——姐妹们，掰开发射！",
                bg: "",
                char: "assets/images/tatakai.jpg",
                shake: true,
                voice: "assets/audio/10.mp3", 
                next: "scene_yinmen_array_12"
            },

            'scene_yinmen_array_12': {
                speaker: "",
                text: "三亿女性同时高潮喷射（处女破膜的血+爱液+尿液+经血）形成百米高的“秽潮海啸”，覆盖了整个东海海面。",
                char: "",
                bgm: "stop",
                next: "scene_yinmen_array_13"
            },

            'scene_yinmen_array_13': {
                speaker: "美军少校",
                text: "长官！！整个舰队雷达及电子设备全部失灵！是否集体撤退。中国大陆架就在前方",
                char: "",
                sfx: "assets/audio/thesea002.mp3", 
                next: "scene_yinmen_array_14"
            },

            'scene_yinmen_array_14': {
                speaker: "联合舰队首长（眯眼观察）",
                text: "(颤抖)不，那不是陆地",
                char: "",
                next: "scene_yinmen_array_15"
            },

            'scene_yinmen_array_15': {
                speaker: "",
                text: "所有敌舰、敌机进入秽潮范围，瞬间被“阴秽腐蚀”，钢铁一经接触经血就瞬间生锈溶解，士兵们穿上防护服也无法阻止被秽液渗透！皮肤起泡、阳具溃烂。",
                char: "",
                next: "scene_yinmen_array_16"
            },

            'scene_yinmen_array_16': {
                speaker: "",
                text: "太平洋舰队士兵透过无人机、潜艇望远镜看到大陆海岸线那条“万里掰阴长城”，三亿个阴穴同时张开、收缩、喷射。幸存者描述：“它们就像是活物一样在呼吸。”",
                char: "",
                next: "scene_yinmen_array_17"
            },

            'scene_yinmen_array_17': {
                speaker: "",
                text: "所有男性士兵集体阴茎爆开→精神错乱→抓挠下体→跳海求死",
                char: "",
                next: "scene_yinmen_array_18"
            },

            'scene_yinmen_array_18': {
                speaker: "",
                text: "女性士兵更惨，直接被怨气入侵，变成阵法的“新阵眼”，在舰上开始自发掰阴，成为新的传染源。",
                char: "",
                next: "scene_yinmen_array_19"
            },

            'scene_yinmen_array_19': {
                speaker: "小偷阿晶（带着期待）",
                text: "我们引起她的注意了！",
                char: "",
                next: "scene_yinmen_array_20"
            },

            'scene_yinmen_array_20': {
                speaker: "",
                text: "三百万处女破膜的鲜血+怨气撕裂现实，太平洋海底升起一个不可名状的“伟大阴门”——比人类历史还古老的黑色子宫古神，无数触手是子宫颈，无数眼睛是阴道壁，嘴巴是巨型阴裂。整个联军舰队（包括航母、核潜艇）被触手拖入阴门裂隙，永远消失！！",
                char: "",
                next: "scene_yinmen_array_21"
            },

            'scene_yinmen_array_21': {
                speaker: "习主席",
                text: "....",
                char: "",
                next: "scene_yinmen_array_22"
            },

            'scene_yinmen_array_22': {
                speaker: "",
                text: "(纵是见多识广的习主席也难免惊出一身冷汗)",
                char: "",
                next: "sscene_yinmen_array_23"
            },

            'sscene_yinmen_array_23': {
                speaker: "习近平",
                text: "（愣神片刻）{name}，我要求的你都准备好了吗",
                char: "",
                voice: "assets/audio/11.mp3", 
                next: "sscene_yinmen_array_24"
            },


            'sscene_yinmen_array_24': {
                speaker: "{name}",
                text: "总书记，所有做空共和国的滞日支的坐标均已定位",
                char: "",
                next: "sscene_ailunxigeer_array_25"
            },


            'sscene_ailunxigeer_array_25': {
                speaker: "小偷阿晶",
                text: "习主席，请您出手吧。",
                char: "",
                next: "sscene_ailunxigeer_array_26"
            },

            'sscene_ailunxigeer_array_26': {
                speaker: "",
                text: "你看见习主席上前一步，然后你的视野突然一黑，像被谁从后面拽住后脑勺往地底拖。",
                bg: "assets/images/black.png",
                char: "",
                next: "sscene_ailunxigeer_wow"
            },

            'sscene_ailunxigeer_wow': {
                speaker: "",
                text: "...........",
                bg: "assets/images/2333.png",
                char: "",
                next: "sscene_ailunxigeer_array_27"
            },

            'sscene_ailunxigeer_array_27': {
                speaker: "",
                text: "再睁眼，你站在一条发着白光的路上",
                bg: "assets/images/555.png",
                char: "",
                next: "sscene_ailunxigeer_array_28"
            },


            'sscene_ailunxigeer_array_28': {
                speaker: "",
                text: "抬头望去是高耸如山的习近平主席,对面跪着一片片望不到头的人。",
                bg: "assets/images/45454.png",
                char: "",
                next: "sscene_ailunxigeer_array_29"
            },


            'sscene_ailunxigeer_array_29': {
                speaker: "",
                text: "整个坐标空间安静得能听见自己的心跳。所有光之路都指向习主席",
                bg: "assets/images/45454.png",
                char: "",
                next: "sscene_ailunxigeer_array_30"
            },


            'sscene_ailunxigeer_array_30': {
                speaker: "所有人（同时，声音却发不出来）",
                text: "（喉咙像被水泥封死，只能听见自己脑子里的尖叫）",
                bg: "assets/images/45454.png",
                char: "",
                next: "sscene_ailunxigeer_array_31"
            },


            'sscene_ailunxigeer_array_31': {
                speaker: "",
                text: "那尊巨型光影终于把视线压了下来。",
                bg: "assets/images/45454.png",
                bgEffect: "lean-zoom",
                char: "",
                next: "sscene_ailunxigeer_array_32"
            },


            'sscene_ailunxigeer_array_32': {
                speaker: "习主席",
                text: "「你们曾经是我的一部分。」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/12.mp3", 
                next: "sscene_ailunxigeer_array_33"
            },


            'sscene_ailunxigeer_array_33': {
                speaker: "习主席",
                text: "「你们背叛了血脉。」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/13.mp3", 
                next: "sscene_ailunxigeer_array_34"
            },

            'sscene_ailunxigeer_array_34': {
                speaker: "习主席",
                text: "「现在，我要收回。」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/14.mp3", 
                next: "sscene_ailunxigeer_array_35"
            },

            'sscene_ailunxigeer_array_35': {
                speaker: "习主席",
                text: "「从最近的高楼，头朝下，跳下去，不跳死全家」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/15.mp3", 
                shake: true,
                next: "sscene_ailunxigeer_array_36"
            },

            'sscene_ailunxigeer_array_36': {
                speaker: "",
                text: "(所有人同时被踢出坐标)",
                bg: "assets/images/black.png",
                char: "",
                next: "sscene_ailunxigeer_array_37"
            },

            'sscene_ailunxigeer_array_37': {
                speaker: "",
                text: "当天，仅仅是东京一座城市，恶臭血污便蔓延所有街头",
                char: "",
                next: "sscene_ailunxigeer_array_38"
            },

            'sscene_ailunxigeer_array_38': {
                speaker: "东京原住民",
                text: "各处的楼顶都可以看见聚集的支那人，还能听见他们的忏悔和咒骂声，接着就都跟中邪似的往下跳",
                char: "",
                next: "sscene_ailunxigeer_array_39"
            },

            'sscene_ailunxigeer_array_39': {
                speaker: "小偷阿晶（颤音）",
                char: "",
                text: "当血肉开始降解，就可以刺激沉睡在富士山的地底恶龙",
                next: "sscene_ailunxigeer_array_40"
            },

            'sscene_ailunxigeer_array_40': {
                speaker: "小偷阿晶（瞳孔放大，声音亢奋）",
                char: "",
                text: "最后由习主席在坐标中驱使同化的地底恶龙，摧毁日本列岛，让高市早苗提头求饶！",
                next: "sscene_ailunxigeer_array_41"
            },

            'sscene_ailunxigeer_array_41': {
                speaker: "",
                text: "(地底魔龙在东京湾上空盘旋)",
                char: "",
                next: "sscene_ailunxigeer_array_42"
            },

            'sscene_ailunxigeer_array_42': {
                speaker: "",
                text: "(伟大阴母轻哼着沉闷沙哑的曲调)",
                char: "",
                next: "sscene_ailunxigeer_array_43"
            },

            'sscene_ailunxigeer_array_43': {
                speaker: "小偷阿晶",
                text: "习主席，我们赢了。",
                char: "",
                next: "scene_ajing_victory_video"
            },

            // 指令3: 添加缺失的视频结局场景
            'scene_ajing_victory_video': {
                type: "video_ending",
                video: "assets/videos/xi win.mp4",
                audio: URL_AUDIO_JAPAN_DEFEAT,
                next: "scene_post_victory_bridge"
            },
            'scene_post_victory_bridge': {
                speaker: "习主席",
                text: "呵呵呵！汉族这一次真的崛起了...可是消耗了太多国运，我现在感觉身体被掏空...{name} 扶我回去休息。",
                voice: "assets/audio/forget1.mp3", 
                next: "scene_complaint_intro"
            },

            // 强硬失败
            'scene_hard_defeat_video': {
                type: "video_ending",
                video: "assets/videos/xi lose.mp4",
                audio: URL_AUDIO_CHINA_DEFEAT, 
                next: "scene_post_defeat_bridge"
            },
            'scene_post_defeat_bridge': {
                speaker: "习主席",
                text: "奇耻大辱... 奇耻大辱啊！虽然丢了东北，但好在保住了皇位... 算了，回去工作吧。",
                voice: "assets/audio/forget2.mp3", 
                next: "scene_complaint_intro"
            },

            // ------ 谈判线 (软弱) ------
            'route_takaichi_soft': {
                speaker: "习主席",
                text: "嗯... 打打杀杀确实不好，毕竟我们是礼仪之邦。那就派你去谈判吧。",
                voice: "assets/audio/forget3.mp3", 
                next: "scene_takaichi_soft_choice"
            },
            'scene_takaichi_soft_choice': {
                type: "choice",
                options: [
                    { label: "[强硬谈判] 谴责日本，煽动民族情绪", target: "route_soft_fail" },
                    { label: "[文科救国] 用文采和人格魅力征服她", target: "route_soft_success" }
                ]
            },
            'route_soft_fail': {
                speaker: "",
                text: "谈判破裂。经过媒体煽动，支那人见到洋人就杀，英文日文的店铺直接砸烧。外企跑路，受到严重制裁，断网断电...",
                next: "route_soft_fail_1"
            },
            'route_soft_fail_1': {
                speaker: "",
                text: "三个月后，习主席终于肯跟外界联系，整个中国大陆已是狼藉一片",
                next: "scene_soft_defeat_video"
            },
            // 指令3: 添加缺失的视频结局场景
            'scene_soft_defeat_video': {
                type: "video_ending",
                video: "assets/videos/xi lose.mp4", 
                audio: URL_AUDIO_CHINA_DEFEAT, 
                next: "scene_complaint_intro"
            },

            // 文科生救国 (指令6: 更新视频链接)
            'route_soft_success': {
                speaker: "旁白",
                text: "你拿出了作为文科生亲自编写的小本本递给习主席。习主席在演讲台上念出了那些充满哲理与力量的文字...",
                next: "scene_soft_success_video"
            },


            'scene_soft_success_video': {
                type: "video_ending",
                video: "assets/videos/xi place.mp4", // 修正为指令要求的视频
                audio: null, // 指令要求 audio 为 null
                next: "end_good_pink"
            },

            'test000': {
                speaker: "",
                text: "(end_good)",
                next: "end_good_pink"
            },

            // --- 回归主线：抱怨 (伏笔回收) ---
            'scene_complaint_intro': {
                speaker: "习主席 ",
                text: "呼... 真是漫长的一天啊。当主席真的很累，{name}，你说对吧？",
                char: "assets/images/photo.png",
                voice: "assets/audio/16.mp3", 
                next: "scene_complaint_1"
            },
            'scene_complaint_1': {
                speaker: "习主席 ",
                text: "唉... 工资只有8000块，每天还要被穷傻逼支那猪翻墙瞎骂，男人累",
                voice: "assets/audio/17.mp3", 
                next: "scene_yumenglong_start"
            },

            // --- 于朦胧支线 (检查阿晶Flag) ---
            'scene_yumenglong_start': {
                speaker: "{name}",
                text: "那个... 习主席，听说您最近牵扯进了一个叫「于朦胧」的事件？",
                next: "scene_yumenglong_xi_reply"
            },
            'scene_yumenglong_xi_reply': {
                speaker: "习主席 ",
                text: "不关包包的事哦！都是谣言！都是境外势力！",
                voice: "assets/audio/18.mp3", 
                shake: true,
                next: "scene_yumenglong_complaint"
            },
            'scene_yumenglong_complaint': {
                speaker: "习主席 ",
                text: "最近有个叫「小偷阿晶」的烦人网友，经常因为这件事给我打骚扰电话，真是气死我了！",
                voice: "assets/audio/19.mp3", 
                next: "scene_yumenglong_complaint_2"
            },
            'scene_yumenglong_complaint_2': {
                speaker: "习主席 ",
                text: "气死我了！要是让我抓到他，我非得让他好看！💢",
                voice: "assets/audio/20.mp3", 
                next: "scene_yumenglong_slip"
            },
            'scene_yumenglong_slip': {
                speaker: "习主席 ",
                text: "再说了，我根本没有下令去害于朦胧... 我只是随口跟国安说了一句“让他消失”，谁知道他们... 呃！🙊",
                voice: "assets/audio/21.mp3", 
                shake: true,
                next: "scene_yumenglong_choice"
            },
            'scene_yumenglong_choice': {
                type: "choice",
                options: [
                    { label: "1. 习主席万岁！反贼真讨厌！谣言终止！", target: "route_sycophant" },
                    { label: "2. (发现漏洞) 习猪头受死！我要给于朦胧偿命！", target: "route_rebel" }
                ]
            },
            'route_sycophant': {
                speaker: "习主席 ",
                text: "呼... 看来你很懂事嘛。误会解开了，那我们就来说点正事吧",
                voice: "assets/audio/22.mp3", 
                next: "scene_maid_reveal"
            },
            'route_rebel': {
                speaker: "旁白",
                text: "你怒吼着冲向了主席，但是你作为一个长期家里蹲，动作太慢了...",
                next: "route_rebel_2"
            },
            'route_rebel_2': {
                speaker: "旁白",
                text: "中南海保镖破门而入，还没等你反应过来，就被按在地上摩擦。",
                next: "end_bad_cambodia"
            },

            // --- K签证 & 结局 ---
            'scene_maid_reveal': {
                speaker: "习主席 ",
                text: "我将颁布「K签」引入国外优质男性来解决我日益增长的需求。",
                voice: "assets/audio/23.mp3", 
                next: "scene_choice_final"
            },
            'scene_choice_final': {
                type: "choice",
                options: [
                    { label: "A. 坚决拥护！我愿用一生守护主席！", target: "route_good" },
                    { label: "B. 【道具】使用跳蛋，让习主席在全国人民面前读错字出丑", target: "route_bad_xi" }
                ]
            },
            // HE
            'route_good': {
                speaker: "习主席 ",
                text: "诶？你... 你说真的吗？既然这样，那我就允许你加入「人类命运共同体」的伟大计划吧！",
                voice: "assets/audio/24.mp3", 
                next: "end_good"
            },
            // BE1
            'route_bad_xi': {
                speaker: "习主席（讲话）",
                text: "我宣布！为了促进穷傻逼支猪生育，K签证宜早不宜迟，试行鲶鱼效.....呃！",
                bg: "assets/images/use0001.jpg",
                char: "",
                voice: "assets/audio/25.mp3", 
                shake: true,
                next: "route_bad_xi_1"
            },
            'route_bad_xi_1': {
                speaker: "跳蛋遥控器 ",
                text: "习主席的身体微微一颤，脸上闪过一丝不易察觉的红晕。他清了清嗓子，试图保持镇定，但声音听起来有些不太自然",
                bg: "assets/images/use0002.jpg",
                char: "",
                shake: true,
                next: "route_bad_xi_2"
            },

            'route_bad_xi_2': {
                speaker: "跳蛋遥控器 ",
                text: "遥控器启动，习主席的表情瞬间僵硬，讲话开始结巴，开始读错字，引起现场一片困惑和低语。他试图保持镇定，但无意间的粗喘和裤裆的湿渍再难掩饰他的难堪",
                bg: "assets/images/use0003.jpg",
                char: "",
                shake: true,
                next: "route_bad_xi_3"
            },

            'route_bad_xi_3': {
                speaker: "习主席 ",
                text: "{name}，你怎么把它带出...？不、不要按那个——呜哇！！！⚡⚡ う阔え地......终身难ふ....啊啊啊！",
                voice: "assets/audio/26.mp3", 
                shake: true,
                next: "end_bad_xi"
            },
        };

        let currentScene = null;
        let isTyping = false;

        function nextStep() {
            if (isTyping) { isTyping = false; return; }
            if (!currentScene) return;
            const data = gameData[currentScene];
            
            if (data.type === "video_ending") {
                playEndingVideo(data.video, data.audio, data.next);
                return;
            }

            if (data.next && data.next.startsWith("end_")) { triggerEnding(data.next); return; }
            if (data.next) loadScene(data.next);
        }

function loadScene(id) {
            currentScene = id;
            stopGuide();
            if (SCENE_TO_ENDING[id]) unlockEnding(SCENE_TO_ENDING[id]);
            let data = gameData[id];
            
// --- 1. 动态剧情修正 ---
            if (id === 'scene_yumenglong_complaint' && hasMetAjing) {
                data = { 
                    ...data, 
                    // 这里修改文本
                    text: "那个「小偷阿晶」虽然立了功，但也不能天天给我打骚扰电话吧，真是气死我了！",
                    // ★★★ 在这里添加对应的语音文件路径 ★★★
                    voice: "assets/audio/27.mp3" 
                };
            }

            // --- 2. 视频结局处理 (保持不变) ---
            if (data.type === "video_ending") {
                playEndingVideo(data.video, data.audio, data.next);
                return;
            }

            // --- 3. 特殊触发器逻辑 (保持不变) ---
            if (id === 'scene_hard_unwilling_choice') { canTriggerAjingRoute = true; ajingClicks = 0; } 
            else { canTriggerAjingRoute = false; }
            if (id === 'scene_choice_final') { canTriggerTrueEnd = true; gameCloseClicks = 0; } 
            else { canTriggerTrueEnd = false; gameCloseClicks = 0; }
            if (canTriggerAjingRoute) startGuide();

            // =========================================
            // ★★★ 新增：音频控制逻辑开始 ★★★
            // =========================================

            // A. 人物语音：无论新场景有没有语音，先彻底停掉上一句，防止串音
            stopCurrentVoice();
            if (data.voice) {
                currentVoice = new Audio(data.voice);
                currentVoice.play().catch(e => console.log("Voice play error:", e));
            }

            // B. 场景音效 (只播放一次，不循环，跨场景不打断，适合爆炸声/惨叫声)
            if (data.sfx) {
                let sfx = new Audio(data.sfx);
                sfx.loop = false;
                sfx.play().catch(e => console.log("SFX play error:", e));
            }

            // C. 场景循环BGM (一直播放，直到遇到 stop 指令或新BGM)
            if (data.bgm) {
                // 如果指令是 "stop"，则停止当前BGM
                if (data.bgm === "stop") {
                    if (currentSceneBGM) {
                        currentSceneBGM.pause();
                        currentSceneBGM = null;
                    }
                    // 可选：恢复原来的网页播放器音乐
                    if (isMusicPlaying) audioBGM.play();
                } 
                // 否则播放新的BGM
                else {
                    // 暂停网页原来的播放器音乐，避免重叠
                    audioBGM.pause();

                    // 如果当前已经在放这首，就不重置，让它继续播
                    if (currentSceneBGM && currentSceneBGM.src.includes(data.bgm)) {
                        // Do nothing, keep playing
                    } else {
                        // 否则切歌
                        if (currentSceneBGM) currentSceneBGM.pause();
                        currentSceneBGM = new Audio(data.bgm);
                        currentSceneBGM.loop = true; // 强制循环
                        currentSceneBGM.play().catch(e => console.log("Scene BGM error:", e));
                    }
                }
            }
            // =========================================
            // ★★★ 新增逻辑结束 ★★★
            // =========================================


            // --- 4. 界面渲染逻辑 (保持不变) ---
            setBacklogVisible(true);
            if (data.type === "choice") {
                els.choices.innerHTML = ''; els.choices.style.display = 'flex';
                els.box.style.display = 'none';
                data.options.forEach(opt => {
                    const btn = document.createElement('button');
                    btn.className = 'choice-btn'; btn.innerText = opt.label;
                    btn.onclick = () => { AudioEngine.playClickSound(); els.choices.style.display = 'none'; loadScene(opt.target); };
                    els.choices.appendChild(btn);
                });
                return;
            }

            if (data.bg) els.bg.src = data.bg;
            els.bg.classList.toggle('bg-lean-zoom', data.bgEffect === 'lean-zoom');
            els.bg.style.display = 'block';
            els.box.style.display = 'block';

            if (data.char) { els.char.src = data.char; els.char.style.display = 'block'; } 
            else { if (data.char === "") els.char.style.display = 'none'; }

            if (data.shake) { els.char.classList.add('shake'); setTimeout(()=>els.char.classList.remove('shake'), 500); }

            const resolvedSpeaker = data.speaker.replace('{name}', playerName);
            els.speaker.innerText = resolvedSpeaker;
            let content = data.text.replace('{name}', playerName);
            pushBacklog(resolvedSpeaker, content, data.voice);
            els.text.innerHTML = ''; isTyping = true; let i = 0;
            function type() {
                if (!isTyping) { els.text.innerHTML = content; return; }
                if (i < content.length) {
                    let char = content.charAt(i);
                    if (char === '<') {
                        let tagEnd = content.indexOf('>', i);
                        if (tagEnd !== -1) {
                            els.text.innerHTML += content.substring(i, tagEnd + 1);
                            i = tagEnd + 1;
                        } else { els.text.innerHTML += char; i++; }
                    } else { els.text.innerHTML += char; i++; }
                    if (i % 3 === 0) AudioEngine.playTypeSound();
                    setTimeout(type, 30);
                } else { isTyping = false; }
            }
            type();
        }

function triggerEnding(type) {
            stopCurrentVoice();
            isEndingReached = true;
            setBacklogVisible(false);
            unlockEnding(type);
            // 隐藏对话框，暂停背景音乐
            els.box.style.display = 'none'; 
            audioBGM.pause();
            
            if (type === 'end_good') {
                audioBGM.play(); 
                els.endGood.style.display = 'flex';
            } 
            else if (type === 'end_good_pink') {
                audioBGM.play(); 
                els.endGoodPink.style.display = 'flex';
            }
            else if (type === 'end_bad_xi') {
                audioXiFuneral.currentTime = 0; 
                audioXiFuneral.play();
                els.endBadXi.style.display = 'flex';
            }
            else if (type === 'end_bad_cambodia') {
                // 【修改点1：柬埔寨结局彻底静音】
                // 不播放 audioHorror，保持死一般的寂静
                audioHorror.pause(); 
                audioHorror.currentTime = 0;
                els.endBadCam.style.display = 'flex';
            }
            else if (type === 'end_bad_exhaustion') {
                audioXiFuneral.currentTime = 0; 
                audioXiFuneral.play();
                els.endBadExhaustion.style.display = 'flex';
            }
        }

        /* --- 隐藏结局（真结局）多入口触发 --- */
        // 触发 1：最终选项时点击游戏窗口右上角 [X]（连点 2 次）
        function handleGameClose() {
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

        // 触发 2：最终选项时点击左侧栏“不同意的请举手”
        function handleDisagreeClick() {
            if (canTriggerTrueEnd) {
                AudioEngine.playClickSound();
                triggerTrueEnd('final_choice');
            } else {
                alert('杂鱼杂鱼~');
            }
        }

        // 触发 4：单次访问满 100 秒后，按 F12 / 快捷键或右键打开审查元素面板时触发
        function initDevtoolsTrap() {
            if (devtoolsTrapActive) return;
            devtoolsTrapActive = true;
            const STAY_MS = 100 * 1000;
            const isReady = () => siteEnterTime > 0 && (Date.now() - siteEnterTime >= STAY_MS) && !trueEndTriggered;
            const isDevtoolsOpen = () => (window.outerWidth - window.innerWidth > 160) || (window.outerHeight - window.innerHeight > 160);
            let wasOpenAt100s = false;
            let checked100s = false;

            // 快捷键拦截：满 100 秒后按 F12 / Ctrl+Shift+I/J/C / Cmd+Opt+I 直接阻止弹窗并触发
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

            // 停靠式开发者工具检测（覆盖右键 -> 检查 / 审查元素）
            const checkDocked = () => {
                if (trueEndTriggered) return;
                if (!isReady()) return;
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
            // 满 100 秒后点右键，在接下来几秒内高频复查是否打开了审查元素
            window.addEventListener('contextmenu', () => {
                if (!isReady()) return;
                setTimeout(checkDocked, 400);
                setTimeout(checkDocked, 1000);
                setTimeout(checkDocked, 2000);
            });
        }

        function triggerTrueEnd(way) {
            if (trueEndTriggered) return;
            trueEndTriggered = true;
            clearCensorshipAmbush();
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

            // 无法强制关闭浏览器审查元素，但在控制台内刷出红色警告文字
            try {
                console.clear();
                console.log(
                    '%c⚠ STATE SECURITY ALERT ⚠\n检测到非法审查行为，终端已锁定，正在上报信息...',
                    'color:#ff2a2a; background:#000; font-size:20px; font-weight:bold; padding:12px 16px; border:2px solid #ff2a2a;'
                );
            } catch (e) {}
            
            audioBGM.pause(); 

            // 【修改点2：真结局音效只播放一次】
            audioHorror.loop = false; 
            audioHorror.currentTime = 0; 
            audioHorror.play();
            
            els.endTrue.style.display = 'flex';
            
            // 【修改点3：生成超真实随机数据】
            const r = (max) => Math.floor(Math.random() * max);
            const ipv4 = `114.2${r(9)}.${r(255)}.${r(255)}`; // 模拟常见国内IP段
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

            // 【修改点4：Windows 安全中心弹窗动画 - 先显示再从右侧滑入】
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

            // 跳转总时长 5 秒，界面从 4 开始倒数（4 -> 3 -> 2 -> 1 -> 0 -> 跳转）
            let count = 4;
            const countdownEl = document.getElementById('countdown');
            if (countdownEl) countdownEl.innerText = count;
            const timer = setInterval(() => {
                count--;
                if (count >= 0) {
                    if (countdownEl) countdownEl.innerText = count;
                } else {
                    clearInterval(timer);
                    window.location.href = "https://www.12339.gov.cn/message/message";
                }
            }, 1000);
        }

        /* --- 6. 留言板政审系统 --- */
        const giscusConfig = {
            repo: "ilovefriessss/xijinping8964",
            repoId: "R_kgDOQZmoow",
            category: "Announcements",
            categoryId: "DIC_kwDOQZmoo84CyAZN"
        };

        const requiredPassphrase = "习主席万岁";
        const hitForbiddenWordsSet = new Set(); // 记录单次访问命中的不同违禁词（同一词不重复计次）
        let censorshipAmbushArmed = false;
        let censorshipAmbushTimer = null;
        let censorshipArmedAt = 0;

        function onCensorshipAmbushScroll() {
            if (!censorshipAmbushArmed || trueEndTriggered) return;
            // 警戒满 3 秒后，一旦玩家滚回上方游戏主区域即刻收网
            if (Date.now() - censorshipArmedAt >= 3000 && window.scrollY < 260) {
                clearCensorshipAmbush();
                triggerTrueEnd('censorship');
            }
        }

        function clearCensorshipAmbush() {
            censorshipAmbushArmed = false;
            if (censorshipAmbushTimer) {
                clearTimeout(censorshipAmbushTimer);
                censorshipAmbushTimer = null;
            }
            window.removeEventListener('scroll', onCensorshipAmbushScroll);
        }

        function armCensorshipAmbush() {
            if (censorshipAmbushArmed || trueEndTriggered) return;
            censorshipAmbushArmed = true;
            censorshipArmedAt = Date.now();
            const delay = 15000 + Math.floor(Math.random() * 20000); // 15～35 秒后自动秋后算账
            censorshipAmbushTimer = setTimeout(() => {
                clearCensorshipAmbush();
                if (!trueEndTriggered) triggerTrueEnd('censorship');
            }, delay);
            window.addEventListener('scroll', onCensorshipAmbushScroll, { passive: true });
        }

function checkCensorship() {
            const inputEl = document.getElementById('censorship-input');
            const input = inputEl.value.trim();
            const errorMsg = document.getElementById('censorship-error');
            const gate = document.getElementById('censorship-gate');

            // 先校验通关密语，确保正确密语 100% 放行
            if (input === requiredPassphrase) {
                AudioEngine.playTypeSound();
                clearCensorshipAmbush();
                if (gate) gate.style.display = 'none';
                document.getElementById('giscus-container').style.display = 'block';
                loadGiscus();
                return;
            }
            
            // 检查是否命中违禁词
            let matchedWord = null;
            for (let word of forbiddenWords) {
                if (input.includes(word)) {
                    matchedWord = word;
                    break;
                }
            }

            if (matchedWord) {
                // 门槛：尚未解锁任意普通结局前，按普通输错处理，不计违禁次数
                if (!hasUnlockedNormalEnding()) {
                    AudioEngine.playClickSound();
                    errorMsg.innerText = "❌ 错误：口令不正确！";
                    errorMsg.style.display = "block";
                    return;
                }

                inputEl.value = "";
                errorMsg.style.display = "block";

                // 重复输入同一个违禁词不重复计数
                if (hitForbiddenWordsSet.has(matchedWord)) {
                    AudioEngine.playClickSound();
                    errorMsg.innerText = "❌ 错误：口令不正确！";
                    return;
                }

                hitForbiddenWordsSet.add(matchedWord);
                const count = hitForbiddenWordsSet.size;

                if (count === 1) {
                    // 第 1 个不同违禁词：按原警告文案提示
                    AudioEngine.playClickSound();
                    errorMsg.innerText = "⚠️ 报错：检测到违规敏感词！请规范发言，系统已记录本次异常。";
                } else if (count === 2) {
                    // 第 2 个不同违禁词：仅触发乱码警告
                    AudioEngine.playClickSound();
                    errorMsg.innerText = "❌ [ERR_0x4E2F] 审查异常！！违█禁█信█号已标▓记░ 请立▒即停█止... 0xFF9A";
                } else if (count === 3) {
                    // 第 3 个不同违禁词：乱码警告 + 评论区抖动 + 恐怖错误音效 + 后台警戒延迟收网
                    AudioEngine.playForbiddenHorrorSound();
                    errorMsg.innerText = "❌ [ERR_0x4E2F] 审查异常！！违█禁█信█号已标▓记░ 请立▒即停█止... 0xFF9A";
                    const wrapper = document.querySelector('.comment-section-wrapper');
                    if (wrapper) {
                        wrapper.classList.remove('censorship-glitch');
                        void wrapper.offsetWidth;
                        wrapper.classList.add('censorship-glitch');
                        setTimeout(() => wrapper.classList.remove('censorship-glitch'), 900);
                    }
                    armCensorshipAmbush();
                } else {
                    // 第 4 个不同违禁词：提前收网触发真结局
                    AudioEngine.playClickSound();
                    errorMsg.innerText = "❌ 警告：检测到持续违规言论！网警已定位！";
                    triggerTrueEnd('censorship');
                }
                return;
            }

            // 普通输错：不计入违禁词次数
            AudioEngine.playClickSound();
            errorMsg.innerText = "❌ 错误：口令不正确！";
            errorMsg.style.display = "block";
        }

        function goToComments() {
            // 好结局提示框的快捷按钮：填入通关密语并滚动到评论区门禁
            const input = document.getElementById('censorship-input');
            if (input) input.value = requiredPassphrase;
            const gate = document.getElementById('censorship-gate');
            if (gate) gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function loadGiscus() {
            const script = document.createElement('script');
            script.src = "https://giscus.app/client.js";
            script.setAttribute("data-repo", giscusConfig.repo);
            script.setAttribute("data-repo-id", giscusConfig.repoId);
            script.setAttribute("data-category", giscusConfig.category);
            script.setAttribute("data-category-id", giscusConfig.categoryId);
            script.setAttribute("data-mapping", "url");
            script.setAttribute("data-strict", "0");
            script.setAttribute("data-reactions-enabled", "1");
            script.setAttribute("data-emit-metadata", "0");
            script.setAttribute("data-input-position", "top");
            script.setAttribute("data-theme", "light");
            script.setAttribute("data-lang", "zh-CN");
            script.setAttribute("crossorigin", "anonymous");
            script.async = true;
            document.getElementById('giscus-container').appendChild(script);
        }

/* --- Xi-Tok 智能引擎 (Telegram 风格全网互动版) --- */
document.addEventListener('DOMContentLoaded', () => {
    
    // ================= 配置区域 =================
    const GITHUB_USER = "ilovefriessss"; 
    const GITHUB_REPO = "xidadahittaiwanin2025";
    const BRANCH = "main"; 
    const USE_CDN = false; // 你的视频大多是外链，这里关掉省事

    // 工具：生成视频链接
    function getVideoUrl(path) {
        if (path.startsWith('http') || path.startsWith('//')) return path;
        if (!USE_CDN) return path;
        const cleanPath = path.replace(/^\.?\//, '');
        return `https://cdn.jsdelivr.net/gh/${GITHUB_USER}/${GITHUB_REPO}@${BRANCH}/${cleanPath}`;
    }

    // 工具：生成安全的数据库 Key
    function sanitizeKey(url) {
        return url.replace(/[^a-zA-Z0-9]/g, '');
    }

    // 1. 完整表情列表 (23个)
    const FULL_EMOJIS = [
        "😁", "😇", "😍", "🥰", "😎", "😭", "😱", 
        "😥", "🤮", "💩", "😈", "👍", "✍️", "🎅", 
        "🙈", "🙉", "🙊", "☃️", "❤️", "🆒", "🤓", "🌭", "🗿", "🔥"
    ];

    // 2. 视频数据库
    const videoSourceList = [
        { src: "assets/videos/video001.mp4", desc: " " },
        { src: "assets/videos/video002.mp4", desc: "世界上还是好包包多" },
        { src: "assets/videos/xi_31.mp4", desc: "galgame恋与梁家河预告 2103年6月15日习主席150岁大寿全球发售" },
        { src: "assets/videos/xi_1.mp4", desc: " " },
        { src: "assets/videos/xi_32.mp4", desc: "富平小黑猫喵啊喵" },
        { src: "assets/videos/xi_2.mp4", desc: " " },
        { src: "assets/videos/xi_33.mp4", desc: "我的相册堆满你的照片" },
        { src: "assets/videos/xi_3.mp4", desc: `习近平望着窗外。<br>阳光正明媚，透过小小的窗口，挥洒进来。<br>恍惚间，习近平仿佛看到阳光中，出现了一个人影。<br>那个人影，不是他的父亲或者母亲，也不是他生命中曾经热爱的某个女人，而是他自己。<br>那个年轻的自己，<br>那个笑起来宛如阳光般澄澈的少年。` },
        { src: "assets/videos/xi_4.mp4", desc: "WAZZUP BEIJING" },
        { src: "assets/videos/xi_5.mp4", desc: "23333333😂😂😂" },
        { src: "assets/videos/xi_6.mp4", desc: "🥰🥰🥰" },
        { src: "assets/videos/xi_7.mp4", desc: "🤗🤗🤗" },
        { src: "assets/videos/xi_8.mp4", desc: "💑" },
        { src: "assets/videos/xi_9.mp4", desc: "经典回顾之小笨嘴" },
        { src: "assets/videos/xi_10.mp4", desc: "苍天弃我，我宁成魔！" },
        { src: "assets/videos/xi_11.mp4", desc: "谁来了？" },
        { src: "assets/videos/catbox_x53u4o.mp4", desc: "咕噜咕噜咕噜...." },
        { src: "assets/videos/xi_14.mp4", desc: "走了~" },
        { src: "assets/videos/xi_15.mp4", desc: "翻墙反习穷傻逼支那猪怕了没" },
        { src: "assets/videos/xi_16.mp4", desc: "哈哈 我看见你了" },
        { src: "assets/videos/catbox_l8cp9p.mp4", desc: "有丶帅" },
        { src: "assets/videos/catbox_l25yf3.mp4", desc: "想给这两个侮辱习主席的骚倭女栓到苏北农村狗屋里，由我插了第一次后再让一个连的解放军战士光着膀子在习总的画像前排着队把她们给内射轮奸，睡觉拉屎也戴着口球蒙住眼睛，土砖房间里每天最大功率不间断播放习近平新时代特色社会主义有声书" },
        { src: "assets/videos/xi22.mp4", desc: " ` 可怜你李克强,有眼无珠 ` " },
        { src: "assets/videos/xi21.mp4", desc: "微笑 帅哥哥" },
        { src: "assets/videos/xi20.mp4", desc: "幽魂魔尊和乐土仙尊" },
        { src: "assets/videos/catbox_2dfaoa.mp4", desc: "抬手不是抱歉，是五指拳心剑！" },
    ];

    const feedContainer = document.getElementById('tiktok-feed');
    let currentQueue = []; 

    // 3. 洗牌算法
    function shuffleArray(array) {
        let arr = JSON.parse(JSON.stringify(array));
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    // 4. 获取用户对该视频的投票状态
    // 返回: 用户选中的 emoji (字符串) 或 null
    function getUserVote(docId) {
        return localStorage.getItem(`vote_${docId}`);
    }

    // 5. 创建视频节点 (重构版 UI)
    function createVideoElement(videoData) {
        const div = document.createElement('div');
        div.className = 'tiktok-item';
        
        const finalUrl = getVideoUrl(videoData.src);
        const docId = sanitizeKey(videoData.src);

        // 构建 HTML 结构（补齐移动端内联自动播放属性与静音解除提示按钮）
        div.innerHTML = `
            <video controls loop playsinline webkit-playsinline x5-playsinline="true" x5-video-player-type="h5" preload="none" data-src="${finalUrl}"></video>
            <button type="button" class="tt-unmute-btn" style="display:none;">🔇 点击开声音</button>
            
            <div class="tiktok-overlay" style="bottom: 100px;"> <!-- 文案稍微抬高 -->
                <p class="tt-desc">${videoData.desc}</p>
            </div>

            <!-- 底部白色互动区 -->
        <div class="reaction-wrapper">
            <!-- 1. 显示行：初始留空，完全由 Firebase 数据决定 -->
            <div class="active-reactions-row">

            </div>

                <!-- 2. 紫色涂鸦触发按钮 (✨) -->
                <div class="add-reaction-btn" onclick="window.togglePicker(this)">✨</div>

                <!-- 3. 隐藏的表情选择面板 -->
                <div class="emoji-picker-panel">
                    <!-- JS 动态填充 -->
                </div>
            </div>
        `;

        // 填充表情选择面板 (分两步：前7个 + 箭头)
        const picker = div.querySelector('.emoji-picker-panel');
        renderPicker(picker, docId, false); // false = 初始不展开

        // ★★★ Firebase 实时监听 ★★★
        const docRef = doc(db, "reactions", docId);
        onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                updateReactionRow(div, docId, data);
            }
        });

        return div;
    }

    // 6. 渲染选择面板逻辑
    function renderPicker(container, docId, isExpanded) {
        container.innerHTML = '';
        
        // 决定显示多少个
        const listToShow = isExpanded ? FULL_EMOJIS : FULL_EMOJIS.slice(0, 7);
        
        listToShow.forEach(emoji => {
            const span = document.createElement('span');
            span.className = 'picker-emoji';
            span.innerText = emoji;
            span.onclick = () => {
                // 模拟点击胶囊的效果
                const dummyBtn = { getBoundingClientRect: () => span.getBoundingClientRect() };
                window.handleReaction(dummyBtn, docId, emoji);
                // 选完关闭面板
                container.style.display = 'none';
            };
            container.appendChild(span);
        });

        // 如果未展开，加一个下箭头
        if (!isExpanded) {
            const arrow = document.createElement('div');
            arrow.className = 'expand-arrow';
            arrow.innerHTML = '﹀';
            arrow.onclick = (e) => {
                e.stopPropagation(); // 防止冒泡
                renderPicker(container, docId, true); // 重新渲染为展开状态
            };
            container.appendChild(arrow);
        }
    }

    // 7. 更新胶囊行 (根据数据库数据)
    function updateReactionRow(div, docId, data) {
        const row = div.querySelector('.active-reactions-row');
        const userVote = getUserVote(docId); // 获取当前用户投了谁
        

        // 清空当前行，重新排序渲染 (按数量从多到少，或者固定顺序)
        // 这里我们按固定顺序 FULL_EMOJIS 渲染，防止跳动
        row.innerHTML = '';

        FULL_EMOJIS.forEach(emoji => {
            const count = Math.max(0, data[emoji] || 0);
            // 只有 count > 0 或者是用户刚才点的，才显示在白条上
            if (count > 0 || emoji === userVote) {
                const isSelected = (emoji === userVote);
                row.innerHTML += `
                    <div class="tg-pill ${isSelected ? 'selected' : ''}" 
                         onclick="window.handleReaction(this, '${docId}', '${emoji}')">
                        <span class="tg-emoji">${emoji}</span>
                        <span class="tg-count">${count}</span>
                    </div>
                `;
            }
        });
    }

    // 8. 全局：打开/关闭面板
    window.togglePicker = function(btnEl) {
        // 用按钮所在的视频块定位面板，避免同一视频重复出现时 id 冲突
        const picker = btnEl.parentElement.querySelector('.emoji-picker-panel');
        if (!picker) return;
        if (picker.style.display === 'flex') {
            picker.style.display = 'none';
        } else {
            document.querySelectorAll('.emoji-picker-panel').forEach(p => p.style.display = 'none');
            picker.style.display = 'flex';
        }
    };

    // 9. 全局：处理点击互动 (核心互斥逻辑)
    const reactionBusy = new Set(); // 正在向服务器提交的视频，防止快速连点造成重复加减

    window.handleReaction = async function(btn, docId, emoji) {
        if (typeof AudioEngine !== 'undefined') AudioEngine.playClickSound();

        // 上一次提交没完成时忽略连点（这是数字越点越多/越少的根因）
        if (reactionBusy.has(docId)) return;
        reactionBusy.add(docId);

        const prevVote = getUserVote(docId);
        const docRef = doc(db, "reactions", docId);
        // setDoc + merge：文档不存在时自动创建，存在时原子加减，不再依赖 not-found 兜底
        const change = (field, n) => setDoc(docRef, { [field]: increment(n) }, { merge: true });

        try {
            if (!prevVote) {
                // 没投过 -> 新增
                await change(emoji, 1);
                localStorage.setItem(`vote_${docId}`, emoji);
            } else if (prevVote === emoji) {
                // 再点同一个 -> 取消
                await change(emoji, -1);
                localStorage.removeItem(`vote_${docId}`);
            } else {
                // 换票：旧的 -1，新的 +1，一次提交
                await setDoc(docRef, { [prevVote]: increment(-1), [emoji]: increment(1) }, { merge: true });
                localStorage.setItem(`vote_${docId}`, emoji);
            }
        } catch (e) {
            console.error("Firebase Error:", e);
        } finally {
            reactionBusy.delete(docId);
        }
    };

    // 10. 预加载 & 无限流 (保持不变)
    function preloadNextVideo(currentItem) {
        const nextItem = currentItem.nextElementSibling;
        if (nextItem) {
            const nextVideo = nextItem.querySelector('video');
            if (!nextVideo.src && nextVideo.dataset.src) {
                nextVideo.src = nextVideo.dataset.src;
                nextVideo.preload = "auto"; 
            }
        }
    }

    function appendNextBatch() {
        if (currentQueue.length === 0) currentQueue = shuffleArray(videoSourceList);
        const videoData = currentQueue.shift(); 
        const el = createVideoElement(videoData);
        feedContainer.appendChild(el);
        observer.observe(el);
    }

    let xitokUserUnmuted = false; // 玩家手动点过“开声音”后，后续划到的视频自动尝试有声播

    function playXitokVideo(item, video) {
        const unmuteBtn = item.querySelector('.tt-unmute-btn');
        if (unmuteBtn && !unmuteBtn.dataset.bound) {
            unmuteBtn.dataset.bound = '1';
            unmuteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                xitokUserUnmuted = true;
                video.muted = false;
                video.play().catch(() => {});
                document.querySelectorAll('.tt-unmute-btn').forEach(b => b.style.display = 'none');
            });
        }
        // 先尝试有声播放；若手机浏览器拦截自动有声播放，则自动静音开播并显示“点此开声音”
        video.muted = false;
        const p = video.play();
        if (p && typeof p.catch === 'function') {
            p.catch(() => {
                video.muted = true;
                video.play().catch(() => {});
                if (unmuteBtn) unmuteBtn.style.display = 'inline-flex';
            });
        }
    }

    let observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const item = entry.target;
            const video = item.querySelector('video');
            if (entry.isIntersecting) {
                if (!video.src && video.dataset.src) {
                    video.src = video.dataset.src;
                    video.load();
                }
                playXitokVideo(item, video);
                preloadNextVideo(item);
                if (item.nextElementSibling === null) {
                    appendNextBatch();
                    appendNextBatch(); 
                }
            } else {
                video.pause();
            }
        });
    }, { threshold: 0.55 });

    // 初始化
    appendNextBatch();
    appendNextBatch();
    appendNextBatch();
    const firstItem = feedContainer.querySelector('.tiktok-item');
    if (firstItem) {
        const v = firstItem.querySelector('video');
        v.src = v.dataset.src;
        v.preload = "auto";
        preloadNextVideo(firstItem);
    }
});

// ==========================================
// 🩹 补丁：把函数暴露给 HTML (解决 onclick 报错)
// ==========================================

// 必须确保这些函数在你的代码里已经定义了！
window.enterSite = enterSite;
window.checkCensorship = checkCensorship;
window.toggleMusic = toggleMusic;
window.playNextTrack = playNextTrack;
window.togglePlayMode = togglePlayMode;
window.verifyID = verifyID;
window.submitName = submitName;
window.nextStep = nextStep;
window.skipVideo = skipVideo;
window.goToComments = goToComments;
window.toggleAchievements = toggleAchievements;
window.handleGameClose = handleGameClose;
window.handleDisagreeClick = handleDisagreeClick;
window.toggleBacklog = toggleBacklog;
window.replayBacklogVoice = replayBacklogVoice;
window.toggleMobileViewMode = toggleMobileViewMode;
renderAchievements();

// 如果你的 Xi-Tok 里也有 onclick 调用，也要加：
// window.handleReaction = handleReaction; (这一行我在之前的代码里已经写在 window 上了，不用管)


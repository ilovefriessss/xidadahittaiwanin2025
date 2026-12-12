// 事件驱动复古蒸汽波 Web Audio 音效引擎（统一母线限幅 + 平滑包络，零外部依赖）

const fadeTimers = new WeakMap();

/**
 * 平滑调节 HTML5 Audio 音量（用于 BGM 淡入淡出，避免硬切）
 */
export function fadeAudio(audio, targetVol, durationMs = 600, onDone = null) {
    if (!audio) {
        if (onDone) onDone();
        return;
    }
    const prev = fadeTimers.get(audio);
    if (prev) cancelAnimationFrame(prev);

    const startVol = Number.isFinite(audio.volume) ? audio.volume : targetVol;
    const clampedTarget = Math.min(1, Math.max(0, targetVol));
    if (durationMs <= 0 || Math.abs(startVol - clampedTarget) < 0.005) {
        audio.volume = clampedTarget;
        if (onDone) onDone();
        return;
    }

    const startTime = performance.now();
    const step = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // easeOutQuad 曲线听感更自然
        const eased = 1 - (1 - progress) * (1 - progress);
        audio.volume = Math.min(1, Math.max(0, startVol + (clampedTarget - startVol) * eased));
        if (progress < 1) {
            fadeTimers.set(audio, requestAnimationFrame(step));
        } else {
            fadeTimers.delete(audio);
            audio.volume = clampedTarget;
            if (onDone) onDone();
        }
    };
    fadeTimers.set(audio, requestAnimationFrame(step));
}

// 五声音阶频率表（让频繁触发的打字机/UI 反馈音和谐不刺耳）
const TYPE_PITCHES = [523.25, 587.33, 659.25, 783.99, 880.0];

export const AudioEngine = {
    ctx: null,
    master: null,

    init() {
        if (!this.ctx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            this.ctx = new Ctx();
            // 统一复古母线：轻量限幅器 + 主音量，保证连点不破音、音色统一
            const limiter = this.ctx.createDynamicsCompressor();
            limiter.threshold.setValueAtTime(-6, this.ctx.currentTime);
            limiter.knee.setValueAtTime(12, this.ctx.currentTime);
            limiter.ratio.setValueAtTime(6, this.ctx.currentTime);
            limiter.attack.setValueAtTime(0.003, this.ctx.currentTime);
            limiter.release.setValueAtTime(0.12, this.ctx.currentTime);

            this.master = this.ctx.createGain();
            this.master.gain.setValueAtTime(0.82, this.ctx.currentTime);
            this.master.connect(limiter);
            limiter.connect(this.ctx.destination);
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    _out() {
        return this.master || (this.ctx ? this.ctx.destination : null);
    },

    /**
     * 统一事件总线入口（按事件名映射到对应音效程序）
     */
    emit(eventName, payload) {
        switch (eventName) {
            case 'ui:click': return this.playClickSound();
            case 'ui:toggle': return this.playToggleSound(Boolean(payload));
            case 'vn:type': return this.playTypeSound();
            case 'vn:choice': return this.playChoicePopupSound();
            case 'vn:select': return this.playChoiceSelectSound();
            case 'reaction:pop': return this.playReactionPopSound(payload !== false);
            case 'horror:forbidden': return this.playForbiddenHorrorSound();
            case 'ending:unlock': return this.playEndingUnlockSound(payload || 'good');
            default: return;
        }
    },

    // vn:type — 柔和滤波复古机械打字音（短包络+低通滤波，长段对白不刺耳）
    playTypeSound() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        const freq = TYPE_PITCHES[Math.floor(Math.random() * TYPE_PITCHES.length)];
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.028);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1900, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this._out());
        osc.start(now);
        osc.stop(now + 0.036);
    },

    // ui:click — Win95 复古微动开关清脆点击音（0.055s）
    playClickSound() {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2400, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.095, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this._out());
        osc.start(now);
        osc.stop(now + 0.06);
    },

    // ui:toggle — 开关切换音（开启上滑，关闭下滑）
    playToggleSound(isOn = true) {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        if (isOn) {
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(740, now + 0.075);
        } else {
            osc.frequency.setValueAtTime(640, now);
            osc.frequency.exponentialRampToValueAtTime(360, now + 0.075);
        }

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

        osc.connect(gain);
        gain.connect(this._out());
        osc.start(now);
        osc.stop(now + 0.09);
    },

    // vn:choice — 分支选项弹出时的蒸汽波三音琶音（0.24s）
    playChoicePopupSound() {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const t = now + idx * 0.045;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.075, t + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(gain);
            gain.connect(this._out());
            osc.start(t);
            osc.stop(t + 0.15);
        });
    },

    // vn:select — 选定剧情分支时的清脆确认双音（0.15s）
    playChoiceSelectSound() {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        [659.25, 987.77].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const t = now + idx * 0.04;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.001, t);
            gain.gain.linearRampToValueAtTime(0.09, t + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
            osc.connect(gain);
            gain.connect(this._out());
            osc.start(t);
            osc.stop(t + 0.12);
        });
    },

    // reaction:pop — Telegram 风格清脆表情弹出/取消音
    playReactionPopSound(isSelect = true) {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        if (isSelect) {
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
        } else {
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(280, now + 0.08);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.095, now + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(this._out());
        osc.start(now);
        osc.stop(now + 0.12);
    },

    // horror:forbidden — 评论区违禁词触发抖动报错时的暗黑故障恐怖音效
    playForbiddenHorrorSound() {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;

        const lowOsc = ctx.createOscillator();
        const lowGain = ctx.createGain();
        lowOsc.type = 'sawtooth';
        lowOsc.frequency.setValueAtTime(112, now);
        lowOsc.frequency.exponentialRampToValueAtTime(42, now + 1.05);
        lowGain.gain.setValueAtTime(0.001, now);
        lowGain.gain.linearRampToValueAtTime(0.22, now + 0.06);
        lowGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
        lowOsc.connect(lowGain);
        lowGain.connect(this._out());
        lowOsc.start(now);
        lowOsc.stop(now + 1.12);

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
            g.connect(this._out());
            osc.start(now + 0.04);
            osc.stop(now + 0.75);
        });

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
            nGain.connect(this._out());
            src.start(now + offset);
        });
    },

    // ending:unlock — 成就解锁提示 Jingle（按好结局/支线/坏结局区分音色）
    playEndingUnlockSound(mood) {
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
            gain.connect(this._out());
            osc.start(now + n.t);
            osc.stop(now + n.t + n.dur + 0.02);
        });
    }
};

window.__playEndingToastSound = (mood) => AudioEngine.emit('ending:unlock', mood);

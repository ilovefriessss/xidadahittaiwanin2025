// Web Audio 合成音效引擎（零外部音频依赖）

export const AudioEngine = {
    ctx: null,

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playTone(freq, type, duration) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    },

    playTypeSound() {
        this.playTone(800 + Math.random() * 200, 'square', 0.05);
    },

    playClickSound() {
        this.playTone(600, 'square', 0.1);
    },

    // Telegram 风格清脆表情弹出音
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
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
        } else {
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(280, now + 0.08);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    },

    // 评论区违禁词触发抖动报错时的暗黑故障恐怖音效
    playForbiddenHorrorSound() {
        this.init();
        if (!this.ctx) return;
        const ctx = this.ctx;
        const now = ctx.currentTime;

        // 1. 低频失真滑落低鸣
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

        // 2. 不和谐高频小二度双音冲突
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

        // 3. CRT 电流撕裂白噪音突发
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
            gain.connect(ctx.destination);
            osc.start(now + n.t);
            osc.stop(now + n.t + n.dur + 0.02);
        });
    }
};

window.__playEndingToastSound = (mood) => AudioEngine.playEndingUnlockSound(mood);

// 隐藏剧情引导：玩家停在“可点击浮动图片”的场景一段时间后，
// 画面缓缓向前推进，四周变暗成昏暗房间 + 电脑显示器边框，
// 一只半透明的手伸向浮动图片并轻点，提示玩家可以去点它。
// 不遮挡、不拦截任何按钮，其它选项照常可用。

const DELAY_MS = 7000;          // 停留多久后开始引导
let timer = null;
let raf = null;
let active = false;
let handX = 0, handY = 0;
let overlay = null, hand = null, ring = null;

function ensureDom() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'dive-overlay';
    overlay.innerHTML = `
        <div class="dive-room"></div>
        <div class="dive-monitor"></div>
        <div class="dive-ring"></div>
        <svg class="dive-hand" viewBox="0 0 120 160" aria-hidden="true">
            <defs>
                <linearGradient id="dive-skin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#ffe0cf"/><stop offset="1" stop-color="#e9a98e"/>
                </linearGradient>
            </defs>
            <g fill="url(#dive-skin)" stroke="#5a2a3a" stroke-width="3" stroke-linejoin="round">
                <rect x="46" y="4" width="24" height="86" rx="12"/>
                <rect x="30" y="70" width="64" height="70" rx="22"/>
                <rect x="72" y="66" width="18" height="40" rx="9"/>
                <rect x="88" y="72" width="16" height="36" rx="8"/>
                <path d="M34 98 L14 84 Q8 80 14 74 Q20 70 26 76 L42 90 Z"/>
                <rect x="34" y="130" width="52" height="30" rx="6"/>
            </g>
        </svg>`;
    document.body.appendChild(overlay);
    hand = overlay.querySelector('.dive-hand');
    ring = overlay.querySelector('.dive-ring');
}

function follow() {
    if (!active) return;
    const wm = document.getElementById('bouncing-watermark');
    if (wm) {
        const r = wm.getBoundingClientRect();
        const tx = r.left + r.width / 2;
        const ty = r.top + r.height / 2;
        // 手慢慢飘向图片，手指尖对准图片中心偏下
        handX += (tx - handX) * 0.06;
        handY += (ty - handY) * 0.06;
        hand.style.transform = `translate(${handX - 52}px, ${handY - 6}px)`;
        ring.style.transform = `translate(${tx - 60}px, ${ty - 60}px)`;
    }
    raf = requestAnimationFrame(follow);
}

function begin() {
    ensureDom();
    active = true;
    handX = window.innerWidth * 0.5;
    handY = window.innerHeight + 80;
    document.body.classList.add('dive-on');
    overlay.classList.add('show');
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(follow);
}

// 进入可触发场景时调用：延迟一段时间后开始引导
export function startGuide() {
    stopGuide();
    timer = setTimeout(begin, DELAY_MS);
}

// 离开场景 / 玩家点中图片 / 进入结局时调用
export function stopGuide() {
    clearTimeout(timer);
    timer = null;
    active = false;
    cancelAnimationFrame(raf);
    document.body.classList.remove('dive-on');
    if (overlay) overlay.classList.remove('show');
}

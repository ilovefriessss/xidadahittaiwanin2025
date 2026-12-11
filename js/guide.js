// 隐藏剧情引导（虚拟昏暗房间 + 拟真显示屏）
// 时间轴：
// - 停留 3 秒后开始缓慢过渡，持续 3 秒，至第 6 秒完全到位
// - 到位后持续展示 4 秒（第 6 秒 ~ 第 10 秒）
// - 随后在第 5~6 秒（约 2 秒过渡）平滑退回正常视野；玩家随时点击水印也会立即退出
// 所有遮罩层均为 pointer-events: none，不影响玩家点击任何选项或浮动图片。

const START_DELAY_MS = 3000;   // 3 秒后开始过渡
const ENTER_DURATION_MS = 3000; // 进入过渡 3 秒，第 6 秒完全到位
const HOLD_DURATION_MS = 4000;  // 到位后维持 4 秒（第 6 秒 ~ 第 10 秒）
const EXIT_DURATION_MS = 2000;  // 随后平滑回退正常视野（约 2 秒完成）

let timer = null;
let exitTimer = null;
let cleanupTimer = null;
let raf = null;
let active = false;
let overlay = null;
let ring = null;

function ensureDom() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'dive-overlay';
    overlay.innerHTML = `
        <div class="dive-ambient"></div>
        <!-- 电脑 / 平板端：昏暗房间 + 蒸汽波透视网格 + Win95 CRT 显示器与桌面 -->
        <div class="dive-device dive-desktop">
            <div class="dive-room-grid"></div>
            <div class="dive-desk">
                <div class="dive-desk-kbd"></div>
            </div>
            <div class="dive-stand-base"></div>
            <div class="dive-stand-neck"></div>
            <div class="dive-screen-window">
                <div class="dive-vents" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
                <div class="dive-screen-glare"></div>
                <div class="dive-bezel-chin">
                    <span class="dive-brand">XI-CRT 95 // SVGA</span>
                    <div class="dive-chin-right">
                        <span class="dive-pwr-btn" aria-hidden="true">I/O</span>
                        <span class="dive-led"></span>
                    </div>
                </div>
            </div>
        </div>
        <!-- 手机端：昏暗环境 + 磨砂霓虹玻璃边框手机机身 -->
        <div class="dive-device dive-mobile">
            <div class="dive-phone-window">
                <div class="dive-phone-notch">
                    <span class="dive-phone-speaker"></span>
                    <span class="dive-phone-cam"></span>
                </div>
                <div class="dive-phone-btn-l1"></div>
                <div class="dive-phone-btn-l2"></div>
                <div class="dive-phone-btn-r"></div>
                <div class="dive-screen-glare"></div>
                <div class="dive-phone-homebar"></div>
            </div>
        </div>
        <!-- 跟随浮动图片的轻柔脉冲光环 -->
        <div class="dive-ring"></div>
    `;
    document.body.appendChild(overlay);
    ring = overlay.querySelector('.dive-ring');
}

function follow() {
    if (!active) return;
    const wm = document.getElementById('bouncing-watermark');
    if (wm && ring) {
        const r = wm.getBoundingClientRect();
        const tx = r.left + r.width / 2;
        const ty = r.top + r.height / 2;
        ring.style.transform = `translate(${tx - 60}px, ${ty - 60}px)`;
    }
    raf = requestAnimationFrame(follow);
}

function updateTransformOrigin() {
    const main = document.getElementById('main-container');
    if (!main) return;
    const rect = main.getBoundingClientRect();
    // 电脑/平板端屏幕窗口略偏上（留出底部底座与桌面），手机端居中
    const centerRatio = window.innerWidth >= 768 ? 0.44 : 0.5;
    const originY = Math.max(0, window.innerHeight * centerRatio - rect.top);
    main.style.transformOrigin = `50% ${originY}px`;
}

function begin() {
    ensureDom();
    updateTransformOrigin();
    active = true;
    // 强制触发一次重排，确保从初始态平滑过渡 3 秒
    void overlay.offsetWidth;
    document.body.classList.add('dive-on');
    overlay.classList.add('show');
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(follow);

    // 到位（第 6 秒）后再维持 4 秒（至第 10 秒），随后平滑回到正常视野
    clearTimeout(exitTimer);
    clearTimeout(cleanupTimer);
    exitTimer = setTimeout(() => {
        document.body.classList.remove('dive-on');
        if (overlay) overlay.classList.remove('show');
        cleanupTimer = setTimeout(() => {
            active = false;
            cancelAnimationFrame(raf);
        }, EXIT_DURATION_MS + 100);
    }, ENTER_DURATION_MS + HOLD_DURATION_MS);
}

// 进入可触发场景时调用：3 秒后启动渐进过渡，第 6 秒到位，维持 4 秒后第 5~6 秒回到正常
export function startGuide() {
    stopGuide();
    timer = setTimeout(begin, START_DELAY_MS);
}

// 离开场景 / 玩家点中图片 / 进入结局时调用：立即停止计时并退回正常状态
export function stopGuide() {
    clearTimeout(timer);
    clearTimeout(exitTimer);
    clearTimeout(cleanupTimer);
    timer = null;
    exitTimer = null;
    cleanupTimer = null;
    active = false;
    cancelAnimationFrame(raf);
    document.body.classList.remove('dive-on');
    if (overlay) overlay.classList.remove('show');
}

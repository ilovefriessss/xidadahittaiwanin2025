// 移动端自动横屏切换模块（📱 按钮）
// 策略：
// 1. 优先请求全屏 + screen.orientation.lock('landscape') 实现真硬件横屏（Android Chrome/Edge/Firefox 支持）
// 2. 若浏览器限制（如 iOS Safari 竖屏时）自动降级为 CSS 90° 横屏旋转视图，确保手机用户点一下就能横屏看
// 3. 再次点击或退出全屏时自动恢复正常竖屏

let isLandscapeActive = false;
let usedCssFallback = false;

function showOrientationToast(msg) {
    let el = document.getElementById('orientation-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'orientation-toast';
        document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showOrientationToast._t);
    showOrientationToast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

function updateButtonState() {
    const btn = document.getElementById('btn-landscape');
    if (!btn) return;
    btn.classList.toggle('active-landscape', isLandscapeActive);
    btn.title = isLandscapeActive ? '退出横屏模式' : '切换横屏模式';
}

async function exitLandscape() {
    isLandscapeActive = false;
    usedCssFallback = false;
    document.body.classList.remove('mobile-landscape-active', 'mobile-landscape-fallback');

    try {
        if (screen.orientation && typeof screen.orientation.unlock === 'function') {
            screen.orientation.unlock();
        }
    } catch (e) {}

    try {
        if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
            await document.exitFullscreen();
        } else if (document.webkitFullscreenElement && typeof document.webkitExitFullscreen === 'function') {
            document.webkitExitFullscreen();
        }
    } catch (e) {}

    updateButtonState();
}

export async function toggleLandscapeMode() {
    if (isLandscapeActive) {
        await exitLandscape();
        return;
    }

    isLandscapeActive = true;
    let lockedNatively = false;

    // 1. 尝试真横屏：大多数手机浏览器要求先进入全屏才允许 orientation.lock('landscape')
    try {
        const docEl = document.documentElement;
        if (!document.fullscreenElement) {
            if (typeof docEl.requestFullscreen === 'function') {
                await docEl.requestFullscreen({ navigationUI: 'hide' }).catch(() => docEl.requestFullscreen());
            } else if (typeof docEl.webkitRequestFullscreen === 'function') {
                docEl.webkitRequestFullscreen();
            }
        }
        if (screen.orientation && typeof screen.orientation.lock === 'function') {
            await screen.orientation.lock('landscape');
            lockedNatively = true;
        }
    } catch (e) {
        lockedNatively = false;
    }

    if (lockedNatively) {
        document.body.classList.add('mobile-landscape-active');
        usedCssFallback = false;
        showOrientationToast('已切换为横屏模式（再次点击 📱 退出）');
    } else {
        // 如果当前已经是横向屏幕（桌面端或用户本身已横拿手机），则仅提示，不做 CSS 强转
        const isPortrait = window.innerHeight > window.innerWidth;
        if (isPortrait) {
            usedCssFallback = true;
            document.body.classList.add('mobile-landscape-active', 'mobile-landscape-fallback');
            showOrientationToast('已启用横屏视图（再次点击 📱 恢复竖屏）');
        } else {
            isLandscapeActive = false;
            showOrientationToast('当前已是横屏状态');
        }
    }

    updateButtonState();
}

export function isMobileDevice() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const uaMobile = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|MicroMessenger/i.test(navigator.userAgent || '');
    return coarse || uaMobile;
}

export function initOrientationListeners() {
    // 电脑端隐藏/移除手机横屏按钮
    const btn = document.getElementById('btn-landscape');
    if (btn && !isMobileDevice()) {
        btn.remove();
    }

    // 若用户通过系统手势退出全屏，同步还原按钮与样式状态
    const onFsChange = () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement && isLandscapeActive && !usedCssFallback) {
            isLandscapeActive = false;
            document.body.classList.remove('mobile-landscape-active', 'mobile-landscape-fallback');
            try {
                if (screen.orientation && typeof screen.orientation.unlock === 'function') {
                    screen.orientation.unlock();
                }
            } catch (e) {}
            updateButtonState();
        }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    // 若用户在 CSS 兜底模式下手动旋转了手机为真横屏，自动解除 CSS 旋转防止双转
    window.addEventListener('resize', () => {
        if (usedCssFallback && window.innerWidth > window.innerHeight) {
            usedCssFallback = false;
            document.body.classList.remove('mobile-landscape-fallback');
        }
    });
}

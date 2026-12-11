// Xi-Tok 智能短视频流 + Telegram 风格全网互动表情（支持自定义图表情、按数量降序、乐观更新防错乱、粒子爆发特效）
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, doc, onSnapshot, increment, setDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { AudioEngine } from './audio-engine.js';
import { triggerReactionBurst } from './reaction-fx.js';

const firebaseConfig = {
    apiKey: 'AIzaSyAL7c4Kwq3pp33bTQiyWza-TWM1DmOD19E',
    authDomain: 'xiblogxiblog.firebaseapp.com',
    projectId: 'xiblogxiblog',
    storageBucket: 'xiblogxiblog.firebasestorage.app',
    messagingSenderId: '949450298460',
    appId: '1:949450298460:web:462520701a6b0d7f38c299',
    measurementId: 'G-C1EBTTJTZX'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const GITHUB_USER = 'ilovefriessss';
const GITHUB_REPO = 'xidadahittaiwanin2025';
const BRANCH = 'main';
const USE_CDN = false;

function getVideoUrl(path) {
    if (path.startsWith('http') || path.startsWith('//')) return path;
    if (!USE_CDN) return path;
    const cleanPath = path.replace(/^\.?\//, '');
    return `https://cdn.jsdelivr.net/gh/${GITHUB_USER}/${GITHUB_REPO}@${BRANCH}/${cleanPath}`;
}

function sanitizeKey(url) {
    return url.replace(/[^a-zA-Z0-9]/g, '');
}

// 统一表情注册表（支持 Unicode 表情与自定义图片表情）
// 自定义表情放在前 7 位内，点击 ✨ 即可第一时间看到
export const REACTION_ITEMS = [
    { key: '😁', type: 'emoji', value: '😁' },
    { key: '😇', type: 'emoji', value: '😇' },
    { key: '😍', type: 'emoji', value: '😍' },
    { key: '🥰', type: 'emoji', value: '🥰' },
    { key: '😎', type: 'emoji', value: '😎' },
    { key: 'custom_right_gif', type: 'image', src: 'assets/images/right.gif', label: 'right' },
    { key: 'custom_emoji_2', type: 'image', src: 'assets/images/custom_emoji_2.jpg', label: 'custom' },
    { key: '🫡', type: 'emoji', value: '🫡' },
    { key: '😭', type: 'emoji', value: '😭' },
    { key: '😱', type: 'emoji', value: '😱' },
    { key: '😥', type: 'emoji', value: '😥' },
    { key: '🤮', type: 'emoji', value: '🤮' },
    { key: '💩', type: 'emoji', value: '💩' },
    { key: '😈', type: 'emoji', value: '😈' },
    { key: '👍', type: 'emoji', value: '👍' },
    { key: '✍️', type: 'emoji', value: '✍️' },
    { key: '🎅', type: 'emoji', value: '🎅' },
    { key: '🙈', type: 'emoji', value: '🙈' },
    { key: '🙉', type: 'emoji', value: '🙉' },
    { key: '🙊', type: 'emoji', value: '🙊' },
    { key: '☃️', type: 'emoji', value: '☃️' },
    { key: '❤️', type: 'emoji', value: '❤️' },
    { key: '🆒', type: 'emoji', value: '🆒' },
    { key: '🤓', type: 'emoji', value: '🤓' },
    { key: '🌭', type: 'emoji', value: '🌭' },
    { key: '🗿', type: 'emoji', value: '🗿' },
    { key: '🔥', type: 'emoji', value: '🔥' }
];

const REACTION_MAP = new Map(REACTION_ITEMS.map((item, index) => [item.key, { ...item, order: index }]));

// 视频数据库（含 Downloads\x 新增的 7 个短视频，文案均为去后缀的原名）
const videoSourceList = [
    { src: 'assets/videos/video001.mp4', desc: ' ' },
    { src: 'assets/videos/video002.mp4', desc: '世界上还是好包包多' },
    { src: 'assets/videos/xi_31.mp4', desc: 'galgame恋与梁家河预告 2103年6月15日习主席150岁大寿全球发售' },
    { src: 'assets/videos/xi_1.mp4', desc: ' ' },
    { src: 'assets/videos/xi_32.mp4', desc: '富平小黑猫喵啊喵' },
    { src: 'assets/videos/xi_2.mp4', desc: ' ' },
    { src: 'assets/videos/xi_33.mp4', desc: '我的相册堆满你的照片' },
    { src: 'assets/videos/xi_3.mp4', desc: '习近平望着窗外。<br>阳光正明媚，透过小小的窗口，挥洒进来。<br>恍惚间，习近平仿佛看到阳光中，出现了一个人影。<br>那个人影，不是他的父亲或者母亲，也不是他生命中曾经热爱的某个女人，而是他自己。<br>那个年轻的自己，<br>那个笑起来宛如阳光般澄澈的少年。' },
    { src: 'assets/videos/xi_4.mp4', desc: 'WAZZUP BEIJING' },
    { src: 'assets/videos/xi_5.mp4', desc: '23333333😂😂😂' },
    { src: 'assets/videos/xi_6.mp4', desc: '🥰🥰🥰' },
    { src: 'assets/videos/xi_7.mp4', desc: '🤗🤗🤗' },
    { src: 'assets/videos/xi_8.mp4', desc: '💑' },
    { src: 'assets/videos/xi_9.mp4', desc: '经典回顾之小笨嘴' },
    { src: 'assets/videos/xi_10.mp4', desc: '苍天弃我，我宁成魔！' },
    { src: 'assets/videos/xi_11.mp4', desc: '谁来了？' },
    { src: 'assets/videos/catbox_x53u4o.mp4', desc: '咕噜咕噜咕噜....' },
    { src: 'assets/videos/xi_14.mp4', desc: '走了~' },
    { src: 'assets/videos/xi_15.mp4', desc: '翻墙反习穷傻逼支那猪怕了没' },
    { src: 'assets/videos/xi_16.mp4', desc: '哈哈 我看见你了' },
    { src: 'assets/videos/catbox_l8cp9p.mp4', desc: '有丶帅' },
    { src: 'assets/videos/catbox_l25yf3.mp4', desc: '想给这两个侮辱习主席的骚倭女栓到苏北农村狗屋里，由我插了第一次后再让一个连的解放军战士光着膀子在习总的画像前排着队把她们给内射轮奸，睡觉拉屎也戴着口球蒙住眼睛，土砖房间里每天最大功率不间断播放习近平新时代特色社会主义有声书' },
    { src: 'assets/videos/xi22.mp4', desc: ' ` 可怜你李克强,有眼无珠 ` ' },
    { src: 'assets/videos/xi21.mp4', desc: '微笑 帅哥哥' },
    { src: 'assets/videos/xi20.mp4', desc: '幽魂魔尊和乐土仙尊' },
    { src: 'assets/videos/catbox_2dfaoa.mp4', desc: '抬手不是抱歉，是五指拳心剑！' },
    // === 新增短视频（原名去后缀） ===
    { src: 'assets/videos/xi_34.mp4', desc: ' ' },
    { src: 'assets/videos/xi_35.mp4', desc: 'Among XI' },
    { src: 'assets/videos/xi_36.mp4', desc: '习近平的爸爸叫什么😁' },
    { src: 'assets/videos/xi_37.mp4', desc: '宁静，平和，令人向往？你明明来过这里，为什么你记忆里却没有？这个世界，不是真实的！！' },
    { src: 'assets/videos/xi_38.mp4', desc: '小偷阿晶' },
    { src: 'assets/videos/xi_39.mp4', desc: '有点像广西佬' },
    { src: 'assets/videos/xi_40.mp4', desc: '素质单男' }
];

// 本地状态缓存：解决 Firestore onSnapshot 与 localStorage 时序错乱的根因
const docDataCache = new Map();       // docId -> { [key]: number }
const docElementsMap = new Map();     // docId -> Set<HTMLElement>
const docUnsubscribed = new Set();    // 已注册实时监听的 docId
const reactionBusy = new Set();       // 防并发连点锁

function getUserVote(docId) {
    try { return localStorage.getItem(`vote_${docId}`); } catch (e) { return null; }
}

function setUserVote(docId, key) {
    try {
        if (key) localStorage.setItem(`vote_${docId}`, key);
        else localStorage.removeItem(`vote_${docId}`);
    } catch (e) {}
}

function renderReactionIcon(item, isPicker = false) {
    if (item.type === 'image') {
        const cls = isPicker ? 'picker-custom-emoji' : 'tg-custom-emoji';
        return `<img class="${cls}" src="${item.src}" alt="${item.label || ''}" loading="lazy" draggable="false">`;
    }
    return item.value;
}

function renderAllRowsForDoc(docId, popKey = null) {
    const els = docElementsMap.get(docId);
    if (!els) return;
    const data = docDataCache.get(docId) || {};
    els.forEach((div) => updateReactionRow(div, docId, data, popKey));
}

function updateReactionRow(div, docId, data, popKey = null) {
    const row = div.querySelector('.active-reactions-row');
    if (!row) return;
    const userVote = getUserVote(docId);

    // 按数量从多到少（从左向右）排序；数量相同按注册表顺序保持稳定
    const activeEntries = REACTION_ITEMS
        .map((item, order) => ({
            item,
            order,
            count: Math.max(0, Number(data[item.key]) || 0)
        }))
        .filter(({ item, count }) => count > 0 || item.key === userVote)
        .sort((a, b) => (b.count - a.count) || (a.order - b.order));

    row.innerHTML = '';
    activeEntries.forEach(({ item, count }) => {
        const isSelected = item.key === userVote;
        const displayCount = isSelected ? Math.max(1, count) : count;

        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `tg-pill${isSelected ? ' selected' : ''}${popKey === item.key ? ' tg-pill-pop' : ''}`;
        pill.dataset.reactionKey = item.key;
        pill.innerHTML = `
            <span class="tg-emoji">${renderReactionIcon(item, false)}</span>
            <span class="tg-count">${displayCount}</span>
        `;
        pill.addEventListener('click', (e) => {
            e.stopPropagation();
            handleReaction(pill, docId, item.key);
        });
        row.appendChild(pill);
    });
}

function ensureDocListener(docId) {
    if (docUnsubscribed.has(docId)) return;
    docUnsubscribed.add(docId);
    const docRef = doc(db, 'reactions', docId);
    onSnapshot(docRef, (docSnap) => {
        const serverData = docSnap.exists() ? docSnap.data() : {};
        docDataCache.set(docId, { ...serverData });
        renderAllRowsForDoc(docId);
    });
}

function renderPicker(container, docId, isExpanded) {
    container.innerHTML = '';
    const listToShow = isExpanded ? REACTION_ITEMS : REACTION_ITEMS.slice(0, 7);

    listToShow.forEach((item) => {
        const span = document.createElement('span');
        span.className = `picker-emoji${item.type === 'image' ? ' picker-emoji-img' : ''}`;
        span.innerHTML = renderReactionIcon(item, true);
        span.addEventListener('click', (e) => {
            e.stopPropagation();
            handleReaction(span, docId, item.key);
            container.style.display = 'none';
        });
        container.appendChild(span);
    });

    if (!isExpanded) {
        const arrow = document.createElement('div');
        arrow.className = 'expand-arrow';
        arrow.innerHTML = '﹀';
        arrow.addEventListener('click', (e) => {
            e.stopPropagation();
            renderPicker(container, docId, true);
        });
        container.appendChild(arrow);
    }
}

export function togglePicker(btnEl) {
    const picker = btnEl.parentElement.querySelector('.emoji-picker-panel');
    if (!picker) return;
    if (picker.style.display === 'flex') {
        picker.style.display = 'none';
    } else {
        document.querySelectorAll('.emoji-picker-panel').forEach((p) => { p.style.display = 'none'; });
        picker.style.display = 'flex';
    }
}

export async function handleReaction(triggerEl, docId, reactionKey) {
    if (reactionBusy.has(docId)) return;
    reactionBusy.add(docId);

    const item = REACTION_MAP.get(reactionKey);
    const prevVote = getUserVote(docId);
    const prevData = { ...(docDataCache.get(docId) || {}) };
    const nextData = { ...prevData };

    let nextVote = null;
    let isSelect = false;
    const firestoreDelta = {};

    if (!prevVote) {
        nextVote = reactionKey;
        isSelect = true;
        nextData[reactionKey] = Math.max(0, Number(nextData[reactionKey]) || 0) + 1;
        firestoreDelta[reactionKey] = increment(1);
    } else if (prevVote === reactionKey) {
        nextVote = null;
        isSelect = false;
        nextData[reactionKey] = Math.max(0, (Number(nextData[reactionKey]) || 0) - 1);
        firestoreDelta[reactionKey] = increment(-1);
    } else {
        nextVote = reactionKey;
        isSelect = true;
        nextData[prevVote] = Math.max(0, (Number(nextData[prevVote]) || 0) - 1);
        nextData[reactionKey] = Math.max(0, Number(nextData[reactionKey]) || 0) + 1;
        firestoreDelta[prevVote] = increment(-1);
        firestoreDelta[reactionKey] = increment(1);
    }

    // 先在重绘 DOM 前记录被点击表情元素的屏幕坐标（防止 DOM 重建后 rect 归零）
    let burstX = null;
    let burstY = null;
    if (triggerEl && typeof triggerEl.querySelector === 'function') {
        const iconEl = triggerEl.querySelector('.tg-emoji') || triggerEl;
        const rect = iconEl.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
            burstX = rect.left + rect.width / 2;
            burstY = rect.top + rect.height / 2;
        }
    } else if (triggerEl && typeof triggerEl.getBoundingClientRect === 'function') {
        const rect = triggerEl.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
            burstX = rect.left + rect.width / 2;
            burstY = rect.top + rect.height / 2;
        }
    }

    // 1. 先乐观更新本地状态与 UI（彻底消灭蓝底/取消不同步 bug）
    setUserVote(docId, nextVote);
    docDataCache.set(docId, nextData);
    renderAllRowsForDoc(docId, isSelect ? reactionKey : null);

    // 2. 播放音效与 Telegram 粒子爆发特效（定位到刚点击的表情附近）
    AudioEngine.playReactionPopSound(isSelect);
    if (isSelect && burstX !== null && burstY !== null) {
        triggerReactionBurst(burstX, burstY, item);
    }

    // 3. 同步写入 Firestore；失败时回滚本地乐观状态
    try {
        const docRef = doc(db, 'reactions', docId);
        await setDoc(docRef, firestoreDelta, { merge: true });
    } catch (e) {
        console.error('Firebase Error:', e);
        setUserVote(docId, prevVote);
        docDataCache.set(docId, prevData);
        renderAllRowsForDoc(docId);
    } finally {
        reactionBusy.delete(docId);
    }
}

function shuffleArray(array) {
    const arr = array.map(v => ({ ...v }));
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export function initXiTok() {
    const feedContainer = document.getElementById('tiktok-feed');
    if (!feedContainer) return;

    let currentQueue = [];
    let lastVideoSrc = null;

    // 点击空白处收起所有表情面板
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.reaction-wrapper')) {
            document.querySelectorAll('.emoji-picker-panel').forEach((p) => { p.style.display = 'none'; });
        }
    });

    function createVideoElement(videoData) {
        const div = document.createElement('div');
        div.className = 'tiktok-item';

        const finalUrl = getVideoUrl(videoData.src);
        const docId = sanitizeKey(videoData.src);

        div.innerHTML = `
            <video controls loop playsinline webkit-playsinline x5-playsinline="true" x5-video-player-type="h5" preload="none" data-src="${finalUrl}"></video>
            <button type="button" class="tt-unmute-btn" style="display:none;">🔇 点击开声音</button>
            
            <div class="tiktok-overlay" style="bottom: 100px;">
                <p class="tt-desc">${videoData.desc}</p>
            </div>

            <div class="reaction-wrapper">
                <div class="active-reactions-row"></div>
                <div class="add-reaction-btn" onclick="window.togglePicker(this)">✨</div>
                <div class="emoji-picker-panel"></div>
            </div>
        `;

        const picker = div.querySelector('.emoji-picker-panel');
        renderPicker(picker, docId, false);

        if (!docElementsMap.has(docId)) docElementsMap.set(docId, new Set());
        docElementsMap.get(docId).add(div);

        // 若已有缓存数据先渲染一次，并确保挂上实时监听
        if (docDataCache.has(docId)) {
            updateReactionRow(div, docId, docDataCache.get(docId));
        }
        ensureDocListener(docId);

        return div;
    }

    function preloadNextVideo(currentItem) {
        const nextItem = currentItem.nextElementSibling;
        if (nextItem) {
            const nextVideo = nextItem.querySelector('video');
            if (nextVideo && !nextVideo.src && nextVideo.dataset.src) {
                nextVideo.src = nextVideo.dataset.src;
                nextVideo.preload = 'auto';
            }
        }
    }

    function playXitokVideo(item, video) {
        const unmuteBtn = item.querySelector('.tt-unmute-btn');
        if (unmuteBtn && !unmuteBtn.dataset.bound) {
            unmuteBtn.dataset.bound = '1';
            unmuteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                video.muted = false;
                video.play().catch(() => {});
                document.querySelectorAll('.tt-unmute-btn').forEach(b => { b.style.display = 'none'; });
            });
        }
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

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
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

    function appendNextBatch() {
        if (currentQueue.length === 0) {
            currentQueue = shuffleArray(videoSourceList);
            // 伪随机洗牌袋防首尾连播：新一轮首条不与上一轮最后一条重复
            if (currentQueue.length > 1 && lastVideoSrc && currentQueue[0].src === lastVideoSrc) {
                [currentQueue[0], currentQueue[currentQueue.length - 1]] = [currentQueue[currentQueue.length - 1], currentQueue[0]];
            }
        }
        const videoData = currentQueue.shift();
        lastVideoSrc = videoData.src;
        const el = createVideoElement(videoData);
        feedContainer.appendChild(el);
        observer.observe(el);
    }

    appendNextBatch();
    appendNextBatch();
    appendNextBatch();
    const firstItem = feedContainer.querySelector('.tiktok-item');
    if (firstItem) {
        const v = firstItem.querySelector('video');
        v.src = v.dataset.src;
        v.preload = 'auto';
        preloadNextVideo(firstItem);
    }
}

// 结局成就系统：记录已解锁的结局，并渲染 Steam 风格的成就面板
// 数据只保存在玩家本机浏览器（localStorage），无需联网。

const STORAGE_KEY = 'xi_endings_unlocked';

// 全部结局清单。hidden:true 的结局解锁前不显示名称和描述。
// 想改名字、描述、图标，直接改这里即可。
export const ENDINGS = [
    { id: 'end_good',            icon: '❤',  title: 'HAPPY ENDING',       kind: '好结局', desc: '和习主席生下了八个孩子过上了没羞没臊幸福生活！' },
    { id: 'end_good_pink',       icon: '🌸', title: 'TRUE LOVE ENDING',   kind: '好结局', desc: '文科生救国！中日亲善！' },
    { id: 'side_win',            icon: '🗿', title: '支线结局：胜利',      kind: '支线',   desc: '阿晶支线的胜利结局。' },
    { id: 'side_lose',           icon: '💥', title: '支线结局：败北',      kind: '支线',   desc: '支线任务失败的结局。' },
    { id: 'end_bad_xi',          icon: '🕯', title: '习近平同志今日逝世',  kind: '坏结局', desc: '享年75岁。' },
    { id: 'end_bad_exhaustion',  icon: '☠',  title: 'OBITUARY',           kind: '坏结局', desc: '你殉职了。鞠躬尽瘁，死而后已。' },
    { id: 'end_bad_cambodia',    icon: '🩸', title: 'YOU DIED',           kind: '坏结局', desc: '最后一眼看到的，是柬埔寨潮湿的实验室天花板。' },
    { id: 'end_true',            icon: '🚓', title: 'STATE SECURITY ALERT', kind: '隐藏结局', desc: '你因涉嫌浏览反动非法网页，已被国安系统锁定。', hidden: true }
];

// 剧情场景 → 结局 的对应（用于视频类支线结局）
export const SCENE_TO_ENDING = {
    'scene_ajing_victory_video': 'side_win',
    'scene_hard_defeat_video': 'side_lose',
    'scene_soft_defeat_video': 'side_lose'
};

function load() {
    try {
        const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { return new Set(); }
}

function save(set) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...set])); } catch (e) {}
}

let unlocked = load();

function showToast(ending) {
    const toast = document.getElementById('ach-toast');
    if (!toast) return;
    toast.innerHTML = `<span class="ach-toast-icon">🏆</span><div><div class="ach-toast-head">结局已解锁</div><div class="ach-toast-name">${ending.hidden ? '隐藏结局' : ending.title}</div></div>`;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 3500);
}

// 解锁一个结局（重复调用不会重复提示）
export function unlockEnding(id) {
    const ending = ENDINGS.find(e => e.id === id);
    if (!ending || unlocked.has(id)) return;
    unlocked.add(id);
    save(unlocked);
    renderAchievements();
    // 真结局会立刻跳转网页，不弹提示；其余结局延迟一点显示
    if (!ending.hidden) setTimeout(() => showToast(ending), 600);
}

export function renderAchievements() {
    const total = ENDINGS.length;
    const got = ENDINGS.filter(e => unlocked.has(e.id)).length;

    const badge = document.getElementById('ach-badge');
    if (badge) badge.textContent = `${got}/${total}`;
    const count = document.getElementById('ach-count');
    if (count) count.textContent = `${got} / ${total}`;
    const fill = document.getElementById('ach-bar-fill');
    if (fill) fill.style.width = `${(got / total) * 100}%`;

    const list = document.getElementById('ach-list');
    if (!list) return;
    list.innerHTML = ENDINGS.map(e => {
        const on = unlocked.has(e.id);
        const secret = e.hidden && !on;
        const name = on ? e.title : (secret ? '隐藏结局' : '???');
        const desc = on ? e.desc : (secret ? '？？？？？？' : '尚未解锁，继续探索不同的选择吧');
        const icon = on ? e.icon : (secret ? '❓' : '🔒');
        return `<div class="ach-item ${on ? 'on' : 'off'} ${e.hidden ? 'secret' : ''}">
            <div class="ach-icon">${icon}</div>
            <div class="ach-info">
                <div class="ach-name">${name}</div>
                <div class="ach-desc">${desc}</div>
            </div>
            <div class="ach-kind">${secret ? '隐藏' : e.kind}</div>
        </div>`;
    }).join('');
}

export function toggleAchievements(force) {
    const overlay = document.getElementById('ach-overlay');
    if (!overlay) return;
    const open = typeof force === 'boolean' ? force : overlay.style.display !== 'flex';
    if (open) renderAchievements();
    overlay.style.display = open ? 'flex' : 'none';
}

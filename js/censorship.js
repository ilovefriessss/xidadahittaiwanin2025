// 留言板政审门禁、违禁词检测与 Giscus 评论加载模块
import { AudioEngine } from './audio-engine.js';
import { forbiddenWords } from './forbidden-words.js';
import { hasUnlockedNormalEnding } from './achievements.js';
import { triggerTrueEnd, isTrueEndTriggered, registerCensorshipCleanup } from './game-engine.js';

const giscusConfig = {
    repo: 'ilovefriessss/xijinping8964',
    repoId: 'R_kgDOQZmoow',
    category: 'Announcements',
    categoryId: 'DIC_kwDOQZmoo84CyAZN'
};

const requiredPassphrase = '习主席万岁';
const hitForbiddenWordsSet = new Set();
let censorshipAmbushArmed = false;
let censorshipAmbushTimer = null;
let censorshipArmedAt = 0;

function onCensorshipAmbushScroll() {
    if (!censorshipAmbushArmed || isTrueEndTriggered()) return;
    if (Date.now() - censorshipArmedAt >= 3000 && window.scrollY < 260) {
        clearCensorshipAmbush();
        triggerTrueEnd('censorship');
    }
}

export function clearCensorshipAmbush() {
    censorshipAmbushArmed = false;
    if (censorshipAmbushTimer) {
        clearTimeout(censorshipAmbushTimer);
        censorshipAmbushTimer = null;
    }
    window.removeEventListener('scroll', onCensorshipAmbushScroll);
}

registerCensorshipCleanup(clearCensorshipAmbush);

function armCensorshipAmbush() {
    if (censorshipAmbushArmed || isTrueEndTriggered()) return;
    censorshipAmbushArmed = true;
    censorshipArmedAt = Date.now();
    const delay = 15000 + Math.floor(Math.random() * 20000);
    censorshipAmbushTimer = setTimeout(() => {
        clearCensorshipAmbush();
        if (!isTrueEndTriggered()) triggerTrueEnd('censorship');
    }, delay);
    window.addEventListener('scroll', onCensorshipAmbushScroll, { passive: true });
}

function loadGiscus() {
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', giscusConfig.repo);
    script.setAttribute('data-repo-id', giscusConfig.repoId);
    script.setAttribute('data-category', giscusConfig.category);
    script.setAttribute('data-category-id', giscusConfig.categoryId);
    script.setAttribute('data-mapping', 'url');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', 'light');
    script.setAttribute('data-lang', 'zh-CN');
    script.setAttribute('crossorigin', 'anonymous');
    script.async = true;
    document.getElementById('giscus-container').appendChild(script);
}

export function checkCensorship() {
    const inputEl = document.getElementById('censorship-input');
    const input = inputEl.value.trim();
    const errorMsg = document.getElementById('censorship-error');
    const gate = document.getElementById('censorship-gate');

    if (input === requiredPassphrase) {
        AudioEngine.playTypeSound();
        clearCensorshipAmbush();
        if (gate) gate.style.display = 'none';
        document.getElementById('giscus-container').style.display = 'block';
        loadGiscus();
        return;
    }

    let matchedWord = null;
    for (const word of forbiddenWords) {
        if (input.includes(word)) {
            matchedWord = word;
            break;
        }
    }

    if (matchedWord) {
        if (!hasUnlockedNormalEnding()) {
            AudioEngine.playClickSound();
            errorMsg.innerText = '❌ 错误：口令不正确！';
            errorMsg.style.display = 'block';
            return;
        }

        inputEl.value = '';
        errorMsg.style.display = 'block';

        if (hitForbiddenWordsSet.has(matchedWord)) {
            AudioEngine.playClickSound();
            errorMsg.innerText = '❌ 错误：口令不正确！';
            return;
        }

        hitForbiddenWordsSet.add(matchedWord);
        const count = hitForbiddenWordsSet.size;

        if (count === 1) {
            AudioEngine.playClickSound();
            errorMsg.innerText = '⚠️ 报错：检测到违规敏感词！请规范发言，系统已记录本次异常。';
        } else if (count === 2) {
            AudioEngine.playClickSound();
            errorMsg.innerText = '❌ [ERR_0x4E2F] 审查异常！！违█禁█信█号已标▓记░ 请立▒即停█止... 0xFF9A';
        } else if (count === 3) {
            AudioEngine.playForbiddenHorrorSound();
            errorMsg.innerText = '❌ [ERR_0x4E2F] 审查异常！！违█禁█信█号已标▓记░ 请立▒即停█止... 0xFF9A';
            const wrapper = document.querySelector('.comment-section-wrapper');
            if (wrapper) {
                wrapper.classList.remove('censorship-glitch');
                void wrapper.offsetWidth;
                wrapper.classList.add('censorship-glitch');
                setTimeout(() => wrapper.classList.remove('censorship-glitch'), 900);
            }
            armCensorshipAmbush();
        } else {
            AudioEngine.playClickSound();
            errorMsg.innerText = '❌ 警告：检测到持续违规言论！网警已定位！';
            triggerTrueEnd('censorship');
        }
        return;
    }

    AudioEngine.playClickSound();
    errorMsg.innerText = '❌ 错误：口令不正确！';
    errorMsg.style.display = 'block';
}

export function goToComments() {
    const input = document.getElementById('censorship-input');
    if (input) input.value = requiredPassphrase;
    const gate = document.getElementById('censorship-gate');
    if (gate) gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

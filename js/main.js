function collectAndSaveBrowserInfo() {
    const info = {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        languages: navigator.languages ? navigator.languages.join(', ') : navigator.language,
        cookiesEnabled: navigator.cookieEnabled,
        onLine: navigator.onLine,
        screenWidth: screen.width,
        screenHeight: screen.height,
        screenColorDepth: screen.colorDepth,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        visitedAt: new Date().toLocaleString('uk-UA'),
        referrer: document.referrer || 'пряме відкриття',
        pageTitle: document.title,
    };

    const ua = navigator.userAgent;
    if (/Windows NT 10/.test(ua)) info.os = 'Windows 10/11';
    else if (/Windows NT 6.3/.test(ua)) info.os = 'Windows 8.1';
    else if (/Windows NT 6.1/.test(ua)) info.os = 'Windows 7';
    else if (/Mac OS X/.test(ua)) info.os = 'macOS ' + (ua.match(/Mac OS X ([\d_]+)/) || ['',''])[1].replace(/_/g, '.');
    else if (/Android/.test(ua)) info.os = 'Android ' + (ua.match(/Android ([\d.]+)/) || ['',''])[1];
    else if (/iPhone|iPad/.test(ua)) info.os = 'iOS';
    else if (/Linux/.test(ua)) info.os = 'Linux';
    else info.os = 'Невідома ОС';

    if (/Edg\//.test(ua)) info.browser = 'Microsoft Edge ' + (ua.match(/Edg\/([\d.]+)/) || ['',''])[1];
    else if (/OPR\//.test(ua)) info.browser = 'Opera ' + (ua.match(/OPR\/([\d.]+)/) || ['',''])[1];
    else if (/Chrome\//.test(ua)) info.browser = 'Google Chrome ' + (ua.match(/Chrome\/([\d.]+)/) || ['',''])[1];
    else if (/Firefox\//.test(ua)) info.browser = 'Mozilla Firefox ' + (ua.match(/Firefox\/([\d.]+)/) || ['',''])[1];
    else if (/Safari\//.test(ua)) info.browser = 'Safari ' + (ua.match(/Version\/([\d.]+)/) || ['',''])[1];
    else info.browser = 'Невідомий браузер';

    localStorage.setItem('browserInfo', JSON.stringify(info));
    return info;
}

function displayBrowserInfoInFooter(info) {
    const footer = document.querySelector('footer');
    if (!footer) return;

    const labels = {
        os: 'Операційна система',
        browser: 'Браузер',
        language: 'Мова браузера',
        languages: 'Всі мови',
        platform: 'Платформа',
        screenWidth: 'Ширина екрану (px)',
        screenHeight: 'Висота екрану (px)',
        screenColorDepth: 'Глибина кольору (біт)',
        windowWidth: 'Ширина вікна (px)',
        windowHeight: 'Висота вікна (px)',
        timezone: 'Часовий пояс',
        cookiesEnabled: 'Cookies увімкнено',
        onLine: 'Онлайн',
        visitedAt: 'Час відвідування',
        referrer: 'Джерело переходу',
    };

    const rows = Object.entries(labels)
        .map(([key, label]) => {
            let val = info[key];
            if (typeof val === 'boolean') val = val ? 'Так' : 'Ні';
            return `<tr><td class="info-label">${label}</td><td class="info-value">${val ?? '—'}</td></tr>`;
        })
        .join('');

    const infoBlock = document.createElement('div');
    infoBlock.id = 'browser-info-block';
    infoBlock.innerHTML = `
        <details>
            <summary>🖥️ Інформація про систему та браузер</summary>
            <table class="browser-info-table">
                <tbody>${rows}</tbody>
            </table>
        </details>
    `;
    footer.appendChild(infoBlock);
}

async function loadComments() {
    const rightSide = document.getElementById('right_side');
    if (!rightSide) return;

    const section = document.createElement('section');
    section.id = 'comments';
    section.innerHTML = `<h2>Відгуки</h2><div id="comments-list"><p class="loading-text">Завантаження відгуків...</p></div>`;
    rightSide.appendChild(section);

    const list = section.querySelector('#comments-list');

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts/10/comments');
        if (!response.ok) throw new Error('Помилка мережі');
        const comments = await response.json();

        list.innerHTML = '';
        comments.forEach((comment, index) => {
            const card = document.createElement('div');
            card.className = 'comment-card';
            card.style.animationDelay = `${index * 0.1}s`;
            card.innerHTML = `
                <div class="comment-header">
                    <span class="comment-name">${comment.name}</span>
                    <span class="comment-email">${comment.email}</span>
                </div>
                <p class="comment-body">${comment.body}</p>
            `;
            list.appendChild(card);
        });
    } catch (err) {
        list.innerHTML = `<p class="error-text">Не вдалося завантажити відгуки: ${err.message}</p>`;
    }
}

function createFeedbackModal() {
    const overlay = document.createElement('div');
    overlay.id = 'modal-overlay';
    overlay.innerHTML = `
        <div id="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button id="modal-close" aria-label="Закрити">&times;</button>
            <h2 id="modal-title">Зворотній зв'язок</h2>
            <p class="modal-subtitle">Ми цінуємо вашу думку! Залиште відгук.</p>
            <form id="feedback-form" novalidate>
                <div class="form-group">
                    <label for="fb-name">Ім'я *</label>
                    <input type="text" id="fb-name" name="name" placeholder="Ваше ім'я" required>
                </div>
                <div class="form-group">
                    <label for="fb-email">Email *</label>
                    <input type="email" id="fb-email" name="email" placeholder="email@example.com" required>
                </div>
                <div class="form-group">
                    <label for="fb-phone">Номер телефону</label>
                    <input type="tel" id="fb-phone" name="phone" placeholder="+380XXXXXXXXX">
                </div>
                <div class="form-group">
                    <label for="fb-message">Повідомлення *</label>
                    <textarea id="fb-message" name="message" rows="4" placeholder="Ваш відгук або запитання..." required></textarea>
                </div>
                <button type="submit" id="fb-submit">Відправити</button>
                <p id="form-status"></p>
            </form>
        </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('modal-close').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    document.getElementById('feedback-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('fb-name').value.trim();
        const email = document.getElementById('fb-email').value.trim();
        const phone = document.getElementById('fb-phone').value.trim();
        const message = document.getElementById('fb-message').value.trim();
        const status = document.getElementById('form-status');
        const submitBtn = document.getElementById('fb-submit');

        if (!name || !email || !message) {
            status.textContent = '⚠️ Будь ласка, заповніть обов\'язкові поля.';
            status.style.color = 'crimson';
            return;
        }

        const FORMSPREE_URL = 'https://formspree.io/f/xgoqokdg';

        submitBtn.disabled = true;
        submitBtn.textContent = 'Надсилання...';
        status.textContent = '';

        try {
            const response = await fetch(FORMSPREE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({ name, email, phone: phone || 'не вказано', message }),
            });

            if (response.ok) {
                status.textContent = '✅ Повідомлення надіслано! Дякуємо.';
                status.style.color = 'green';
                document.getElementById('feedback-form').reset();
                setTimeout(closeModal, 2500);
            } else {
                const data = await response.json();
                throw new Error(data?.errors?.[0]?.message || 'Помилка сервера');
            }
        } catch (err) {
            status.textContent = `❌ Не вдалося надіслати: ${err.message}`;
            status.style.color = 'crimson';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Відправити';
        }
    });

    requestAnimationFrame(() => overlay.classList.add('visible'));
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
        overlay.classList.remove('visible');
        setTimeout(() => overlay.remove(), 300);
    }
}

function scheduleModal() {
    setTimeout(() => {
        if (!document.getElementById('modal-overlay')) {
            createFeedbackModal();
        }
    }, 5000);
}

function isDaytime() {
    const hour = new Date().getHours();
    return hour >= 7 && hour < 21;
}

function applyTheme(theme) {
    document.body.classList.remove('theme-day', 'theme-night');
    document.body.classList.add(`theme-${theme}`);
    localStorage.setItem('preferredTheme', theme);

    const btn = document.getElementById('themeToggle');
    if (btn) {
        btn.textContent = theme === 'day' ? '🌙 Нічна тема' : '☀️ Денна тема';
    }
}

function initTheme() {
    const saved = localStorage.getItem('preferredTheme');
    const auto = isDaytime() ? 'day' : 'night';
    applyTheme(saved || auto);

    const btn = document.getElementById('themeToggle');
    if (btn) {
        btn.addEventListener('click', () => {
            const current = document.body.classList.contains('theme-day') ? 'day' : 'night';
            applyTheme(current === 'day' ? 'night' : 'day');
        });
    }

    setInterval(() => {
        const pref = localStorage.getItem('preferredTheme');
        const auto = isDaytime() ? 'day' : 'night';
        if (!pref) applyTheme(auto);
    }, 60000);
}

document.addEventListener('DOMContentLoaded', () => {
    const info = collectAndSaveBrowserInfo();
    displayBrowserInfoInFooter(info);

    loadComments();

    scheduleModal();

    initTheme();
});
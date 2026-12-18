/**
 * navbar.js — Споделено меню за всички страници на Geopeace
 * Употреба: добавете <div id="geopeace-navbar"></div> и <script src="navbar.js"></script>
 */

(function () {
  // Прилагаме запазената тема ВЕДНАГА, преди каквото и да е рендиране —
  // за да няма кратко проблясване на грешната тема при зареждане на страницата.
  // Единен, консистентен localStorage ключ ('theme': 'dark' | 'light') за
  // целия сайт — заменя по-старите, взаимно противоречащи си имплементации.
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
  }

  const css = `
    /* ── Navbar Variables ── */
    #geopeace-navbar {
      --nb-bg: #ffffff;
      --nb-text: #333333;
      --nb-hover: #4a90e2;
      --nb-border: #cccccc;
      font-family: 'Inter', sans-serif;
    }

    body.dark-theme #geopeace-navbar {
      --nb-bg: #1a1a1a;
      --nb-text: #e4e4e4;
      --nb-hover: #4a90e2;
      --nb-border: #333333;
    }

    #geopeace-navbar header {
      background-color: var(--nb-bg);
      padding: 20px 40px;
      border-bottom: 1px solid var(--nb-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    #geopeace-navbar .nb-logo h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      color: var(--nb-text);
      letter-spacing: 1px;
      text-decoration: none;
    }

    #geopeace-navbar .nb-logo a {
      text-decoration: none;
      color: var(--nb-text);
    }

    #geopeace-navbar nav ul {
      list-style: none;
      display: flex;
      margin: 0;
      padding: 0;
      gap: 20px;
    }

    #geopeace-navbar nav li {
      position: relative;
    }

    #geopeace-navbar nav a {
      text-decoration: none;
      color: var(--nb-text);
      font-weight: 600;
      font-size: 16px;
      padding: 10px 15px;
      border-radius: 6px;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 5px;
    }

    #geopeace-navbar nav a:hover {
      background-color: var(--nb-hover);
      color: #ffffff;
    }

    /* Dropdown */
    #geopeace-navbar .nb-dropdown-content {
      display: none;
      position: absolute;
      top: 100%;
      left: 0;
      background-color: var(--nb-bg);
      min-width: 200px;
      box-shadow: 0 10px 20px rgba(0,0,0,0.15);
      border-radius: 6px;
      border: 1px solid var(--nb-border);
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.3s ease;
      z-index: 100;
    }

    #geopeace-navbar .nb-dropdown-content.show {
      display: block;
      opacity: 1;
      transform: translateY(0);
    }

    #geopeace-navbar .nb-dropdown-content a {
      display: block;
      padding: 12px 20px;
      color: var(--nb-text);
      font-weight: 500;
      font-size: 15px;
      border-bottom: 1px solid var(--nb-border);
      border-radius: 0;
    }

    #geopeace-navbar .nb-dropdown-content a:last-child {
      border-bottom: none;
    }

    #geopeace-navbar .nb-dropdown-content a:hover {
      background-color: var(--nb-hover);
      color: #ffffff;
    }

    /* Хамбургер */
    #geopeace-navbar .nb-hamburger {
      display: none;
      flex-direction: column;
      cursor: pointer;
      padding: 8px;
      z-index: 1100;
      margin-left: 15px;
    }

    #geopeace-navbar .nb-hamburger span {
      width: 28px;
      height: 3px;
      background-color: var(--nb-text);
      margin: 5px 0;
      border-radius: 3px;
      transition: all 0.3s ease;
      display: block;
    }

    #geopeace-navbar .nb-hamburger.active span:nth-child(1) {
      transform: translateY(8px) rotate(45deg);
    }

    #geopeace-navbar .nb-hamburger.active span:nth-child(2) {
      opacity: 0;
    }

    #geopeace-navbar .nb-hamburger.active span:nth-child(3) {
      transform: translateY(-8px) rotate(-45deg);
    }

    /* Header Right */
    #geopeace-navbar .nb-header-right {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    #geopeace-navbar .nb-login-btn {
      background: none;
      border: 2px solid var(--nb-text);
      padding: 8px 16px;
      cursor: pointer;
      color: var(--nb-text);
      border-radius: 6px;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.3s ease;
      font-family: 'Inter', sans-serif;
    }

    #geopeace-navbar .nb-login-btn:hover {
      background-color: var(--nb-text);
      color: #ffffff;
      transform: translateY(-2px);
    }

    #geopeace-navbar .nb-theme-toggle {
      background: none;
      border: 2px solid var(--nb-border);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 17px;
      line-height: 1;
      transition: all 0.3s ease;
      flex-shrink: 0;
    }

    #geopeace-navbar .nb-theme-toggle:hover {
      border-color: var(--nb-hover);
      transform: translateY(-2px);
    }

    #geopeace-navbar .nb-mobile-extra .nb-theme-toggle {
      width: 80%;
      margin: 10px auto;
      border-radius: 6px;
      gap: 8px;
      font-size: 15px;
      font-weight: 600;
      color: var(--nb-text);
      font-family: 'Inter', sans-serif;
    }

    #geopeace-navbar select.nb-language {
      padding: 8px 12px;
      border: 2px solid var(--nb-border);
      border-radius: 6px;
      background-color: var(--nb-bg);
      color: var(--nb-text);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      font-family: 'Inter', sans-serif;
    }

    /* Mobile Extra */
    #geopeace-navbar .nb-mobile-extra {
      display: none;
    }

    /* Responsive */
    @media (max-width: 768px) {
      #geopeace-navbar header {
        padding: 15px 20px;
      }

      #geopeace-navbar .nb-hamburger {
        display: flex;
      }

      #geopeace-navbar nav ul {
        display: none;
        flex-direction: column;
        position: absolute;
        top: 65px;
        left: 0;
        width: 100%;
        background-color: var(--nb-bg);
        border-top: 1px solid var(--nb-border);
        padding: 20px 0;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 999;
      }

      #geopeace-navbar nav ul.active {
        display: flex;
      }

      #geopeace-navbar nav li {
        margin: 0;
        text-align: center;
        border-bottom: 1px solid var(--nb-border);
      }

      #geopeace-navbar nav li:last-child {
        border-bottom: none;
      }

      #geopeace-navbar nav a {
        font-size: 18px;
        padding: 12px;
        justify-content: center;
        width: 100%;
      }

      #geopeace-navbar .nb-dropdown-content {
        position: static;
        box-shadow: none;
        border: none;
        min-width: 100%;
        transform: none;
        opacity: 1;
      }

      #geopeace-navbar .nb-dropdown-content a {
        padding-left: 40px;
        text-align: left;
        font-size: 16px;
      }

      #geopeace-navbar .nb-mobile-extra {
        display: block;
        text-align: center;
      }

      #geopeace-navbar .nb-mobile-extra select,
      #geopeace-navbar .nb-mobile-extra button {
        width: 80%;
        margin: 10px auto;
        display: block;
      }

      #geopeace-navbar .nb-header-right {
        display: none;
      }
    }
  `;

  const html = `
    <header>
      <div class="nb-logo">
        <a href="./index.html"><h1>Geopeace</h1></a>
      </div>
      <nav>
        <ul id="nb-nav-menu">
          <li><a href="./index.html" data-i18n="home">Начало</a></li>
          <li><a href="./Biography.html" data-i18n="about">За мен</a></li>
          <li class="dropdown">
            <a href="#" id="nb-dropdownBtn" data-i18n="other">Други ▾</a>
            <div class="nb-dropdown-content" id="nb-dropdownMenu">
              <a href="./Maps.html" data-i18n="maps">Карти</a>
              <a href="./Login.html" id="nb-admin-link" data-i18n="admin">Админ</a>
            </div>
          </li>
          <li><a href="/contact.html" data-i18n="contact">Контакти</a></li>
          <li class="nb-mobile-extra">
            <button class="nb-login-btn" id="nb-login-btn-mobile" data-i18n="login_register">Вход / Регистрация</button>
          </li>
          <li class="nb-mobile-extra">
            <button class="nb-theme-toggle" id="nb-theme-toggle-mobile" type="button" aria-label="Смяна на темата">
              <span class="nb-theme-icon">🌙</span> <span class="nb-theme-label">Тъмна тема</span>
            </button>
          </li>
          <li class="nb-mobile-extra">
            <select class="nb-language" id="nb-language-mobile">
              <option value="bg" data-i18n="lang_bg">Български</option>
              <option value="en" data-i18n="lang_en">English</option>
              <option value="uk" data-i18n="lang_uk">Українська</option>
              <option value="ru" data-i18n="lang_ru">Русский</option>
            </select>
          </li>
        </ul>
        <div class="nb-hamburger" id="nb-hamburger">
          <span></span><span></span><span></span>
        </div>
      </nav>
      <div class="nb-header-right">
        <button class="nb-theme-toggle" id="nb-theme-toggle" type="button" aria-label="Смяна на темата" title="Смяна на темата">
          <span class="nb-theme-icon">🌙</span>
        </button>
        <select class="nb-language" id="nb-language">
          <option value="bg" data-i18n="lang_bg">Български</option>
          <option value="en" data-i18n="lang_en">English</option>
          <option value="uk" data-i18n="lang_uk">Українська</option>
          <option value="ru" data-i18n="lang_ru">Русский</option>
        </select>
        <button class="nb-login-btn" id="nb-login-btn" data-i18n="login_register">Вход / Регистрация</button>
      </div>
    </header>
  `;

  // Инжектираме CSS
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Инжектираме Google Font ако не е заредена
  if (!document.querySelector('link[href*="Inter"]')) {
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap';
    document.head.appendChild(font);
  }

  // Рендираме менюто
  const container = document.getElementById('geopeace-navbar');
  if (!container) {
    console.warn('navbar.js: Липсва <div id="geopeace-navbar"></div>');
    return;
  }
  container.innerHTML = html;

  // ── Логика ──

  const hamburger = document.getElementById('nb-hamburger');
  const navMenu = document.getElementById('nb-nav-menu');
  const dropdownBtn = document.getElementById('nb-dropdownBtn');
  const dropdownMenu = document.getElementById('nb-dropdownMenu');
  const loginBtn = document.getElementById('nb-login-btn');
  const loginBtnMobile = document.getElementById('nb-login-btn-mobile');
  const adminLink = document.getElementById('nb-admin-link');
  const themeToggle = document.getElementById('nb-theme-toggle');
  const themeToggleMobile = document.getElementById('nb-theme-toggle-mobile');

  // ── Тъмна/светла тема ──
  function updateThemeButtons() {
    const isDark = document.body.classList.contains('dark-theme');
    const icon = isDark ? '☀️' : '🌙';
    const label = isDark ? 'Светла тема' : 'Тъмна тема';
    if (themeToggle) themeToggle.querySelector('.nb-theme-icon').textContent = icon;
    if (themeToggleMobile) {
      themeToggleMobile.querySelector('.nb-theme-icon').textContent = icon;
      themeToggleMobile.querySelector('.nb-theme-label').textContent = label;
    }
  }

  function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    updateThemeButtons();
  }

  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
  if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);
  updateThemeButtons(); // отразява веднага състоянието, приложено в самото начало на файла

  // Хамбургер
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    dropdownMenu.classList.remove('show');
  });

  // Dropdown
  dropdownBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dropdownMenu.classList.toggle('show');
  });

  document.addEventListener('click', (e) => {
    if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
      dropdownMenu.classList.remove('show');
    }
  });

  // Вход / Изход
  function redirectToLogin(e) {
    e.preventDefault();
    window.location.href = './Login.html';
  }

  function logout(e) {
    e.preventDefault();
    localStorage.removeItem('currentUser');
    window.location.reload();
  }

  function checkLoggedIn() {
    // ВАЖНО: 'currentUser' е ключът, който Login.html и admin.html реално
    // ползват при вход/изход. По-рано тук се четеше 'loggedInUser' —
    // различен, никога незаписван ключ — затова навигацията винаги
    // "забравяше" входа при връщане на друга страница.
    const raw = localStorage.getItem('currentUser');
    const user = raw ? JSON.parse(raw) : null;
    const label = user ? 'Изход' : 'Вход / Регистрация';
    const handler = user ? logout : redirectToLogin;

    [loginBtn, loginBtnMobile].forEach(btn => {
      if (!btn) return;
      btn.textContent = label;
      btn.replaceWith(btn.cloneNode(true)); // премахва стари listeners
    });

    // Re-query след cloneNode
    const freshBtn = document.getElementById('nb-login-btn');
    const freshBtnM = document.getElementById('nb-login-btn-mobile');
    if (freshBtn) freshBtn.addEventListener('click', handler);
    if (freshBtnM) freshBtnM.addEventListener('click', handler);

    if (adminLink) adminLink.style.display = user ? 'block' : 'none';
  }

  // Инициализация на потребители
  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify([
      { email: 'dimitar2002man@gmail.com', password: 'password123' }
    ]));
  }

  checkLoggedIn();

  // ── ПРЕВОД (централизирано за целия сайт) ──
  // Всяка страница, която зареди navbar.js, автоматично получава
  // работещ езиков превод — не е нужно да се дублира логика по страниците.
  // Елементи с [data-i18n="key"] се превеждат чрез /<lang>.json файловете.

  const nbLangSelect = document.getElementById('nb-language');
  const nbLangSelectMobile = document.getElementById('nb-language-mobile');

  async function nbLoadTranslations(lang) {
    try {
      const response = await fetch(`./${lang}.json?t=${Date.now()}`);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const translations = await response.json();

      // ── Динамичен превод по статии ──
      // Ако страницата декларира <body data-i18n-slug="..."> (всяка статия го
      // прави автоматично), опитваме да заредим и нейния собствен файл с
      // преводи от /translations/<slug>.json. Файлът е структуриран така:
      //   { "en": { "t1": "...", "t2": "..." }, "ru": {...}, "uk": {...} }
      // "bg" не се нуждае от запис — оригиналният текст в HTML вече е на български.
      // Нови статии автоматично получават тази функционалност — не се налага
      // да се пипа navbar.js всеки път, стига да имат data-i18n-slug + data-i18n
      // атрибути и съответен файл в /translations/.
      const slug = document.body ? document.body.getAttribute('data-i18n-slug') : null;
      if (slug && lang !== 'bg') {
        try {
          const artRes = await fetch(`./translations/${slug}.json?t=${Date.now()}`);
          if (artRes.ok) {
            const artTranslations = await artRes.json();
            if (artTranslations[lang]) {
              Object.assign(translations, artTranslations[lang]);
            }
          }
          // Ако файлът липсва (все още непреведена статия), просто пропускаме —
          // страницата остава на български за тези елементи.
        } catch (e) {
          // тихо пропускаме — липсващ превод не е грешка
        }
      }

      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[key] == null) {
          // За елементи от статия без все още наличен превод на избрания
          // език, връщаме оригиналния (български) текст, ако сме го запазили.
          if (lang === 'bg' && el.dataset.i18nOriginal) {
            el.innerHTML = el.dataset.i18nOriginal;
          }
          return;
        }
        if (!el.dataset.i18nOriginal) {
          el.dataset.i18nOriginal = el.innerHTML;
        }
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.setAttribute('placeholder', translations[key]);
        } else {
          el.innerHTML = translations[key];
        }
      });
      document.documentElement.setAttribute('lang', lang);
    } catch (e) {
      console.error('navbar.js: неуспешно зареждане на превод за "' + lang + '"', e);
    }
  }

  function nbSetLang(lang) {
    localStorage.setItem('lang', lang);
    if (nbLangSelect) nbLangSelect.value = lang;
    if (nbLangSelectMobile) nbLangSelectMobile.value = lang;
    nbLoadTranslations(lang);
  }

  if (nbLangSelect) {
    nbLangSelect.addEventListener('change', (e) => nbSetLang(e.target.value));
  }
  if (nbLangSelectMobile) {
    nbLangSelectMobile.addEventListener('change', (e) => nbSetLang(e.target.value));
  }

  // Прилагаме запазения (или стандартния) език веднага при зареждане
  nbSetLang(localStorage.getItem('lang') || 'bg');

  // Правим функцията достъпна и извън navbar.js (напр. ако страница
  // презарежда съдържание динамично и иска да приложи текущия превод)
  window.geopeaceLoadTranslations = nbLoadTranslations;

})();

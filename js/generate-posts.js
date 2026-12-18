#!/usr/bin/env node
/**
 * generate-posts.js
 * ──────────────────
 * Сканира главната папка на сайта за HTML статии, изградени по стандартния
 * Geopeace шаблон (hero секция с .article-hero / .hero-title / .hero-category
 * и body[data-i18n-slug]), и автоматично добавя липсващите в posts.json.
 *
 * Не пипа вече съществуващи записи (запазва им статуса, id-то и евентуалните
 * ръчни промени, направени от admin панела) — само добавя НОВИ статии,
 * които открие на диска, но ги няма още в posts.json.
 *
 * Употреба:
 *   node scripts/generate-posts.js
 *
 * (В GitHub Actions се стартира автоматично при всеки push — виж
 *  .github/workflows/update-posts.yml)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const POSTS_JSON_PATH = path.join(ROOT, 'posts.json');
const POSTS_DATA_JS_PATH = path.join(ROOT, 'posts-data.js');

// Генерира posts-data.js от текущия масив в posts.json — това е файлът,
// зареждан през <script src="posts-data.js"> в index.html/admin.html,
// за да могат публикациите да се виждат и БЕЗ сървър (fetch() не работи
// при отваряне на HTML файла директно, но <script src> — работи).
function writePostsDataJs(posts) {
    const content =
        '// АВТОМАТИЧНО ГЕНЕРИРАН ФАЙЛ — НЕ РЕДАКТИРАЙ РЪЧНО.\n' +
        '// Генерира се автоматично от posts.json (виж scripts/generate-posts.js).\n' +
        '// Съществува, за да могат публикациите да се зареждат и БЕЗ сървър —\n' +
        '// през <script src> таг, който за разлика от fetch() работи и при file://.\n' +
        'window.GEOPEACE_POSTS_MANIFEST = ' + JSON.stringify(posts, null, 2) + ';\n';
    fs.writeFileSync(POSTS_DATA_JS_PATH, content, 'utf8');
}

// Файлове/папки, които никога не се третират като статии
const EXCLUDE_FILES = new Set([
    'index.html', 'admin.html', 'login.html', 'register.html',
    'post.html', 'maps.html', '404.html'
]);

const BG_MONTHS = {
    'януари': '01', 'февруари': '02', 'март': '03', 'април': '04',
    'май': '05', 'юни': '06', 'юли': '07', 'август': '08',
    'септември': '09', 'октомври': '10', 'ноември': '11', 'декември': '12'
};

function decodeEntities(str) {
    return str
        .replace(/&mdash;/g, '—')
        .replace(/&ndash;/g, '–')
        .replace(/&bull;/g, '•')
        .replace(/&bdquo;/g, '„')
        .replace(/&ldquo;/g, '“')
        .replace(/&rdquo;/g, '”')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/<[^>]*>/g, '') // премахва вложени тагове (напр. <strong>)
        .trim();
}

function bgDateToStandard(raw) {
    // "12 Юли 2026" -> "12.07.2026г."
    const m = raw.trim().match(/^(\d{1,2})\s+([А-Яа-яЁёЙй]+)\s+(\d{4})$/);
    if (!m) return raw.trim();
    const [, day, monthName, year] = m;
    const monthNum = BG_MONTHS[monthName.toLowerCase()];
    if (!monthNum) return raw.trim();
    return `${day.padStart(2, '0')}.${monthNum}.${year}г.`;
}

function parseArticle(filePath, fileName) {
    const html = fs.readFileSync(filePath, 'utf8');

    // Разпознаваме статия само ако има hero секцията от шаблона
    if (!html.includes('class="article-hero"') || !html.includes('hero-title')) {
        return null;
    }

    const slugMatch = html.match(/data-i18n-slug="([^"]+)"/);
    const titleMatch = html.match(/<h1 class="hero-title"[^>]*>([\s\S]*?)<\/h1>/);
    const categoryMatch = html.match(/<span class="hero-category">([^<]*)<\/span>/);
    const imageMatch = html.match(/<div class="article-hero">\s*<img src="([^"]+)"/);
    const authorMatch = html.match(/<span class="author-name">([^<]*)<\/span>/);

    // hero-meta съдържа: <span class="author-name">..</span> <span class="dot">•</span> <span>ДАТА</span> <span class="dot">•</span> <span>време за четене</span>
    const heroMetaMatch = html.match(/<div class="hero-meta">([\s\S]*?)<\/div>/);
    let dateRaw = '';
    if (heroMetaMatch) {
        const spans = [...heroMetaMatch[1].matchAll(/<span[^>]*>([^<]*)<\/span>/g)]
            .map(m => decodeEntities(m[1]).trim());
        // първият span е авторът, следват точки (•) и текстови стойности - датата е първата не-точка, не-автор стойност
        const authorText = authorMatch ? decodeEntities(authorMatch[1]).trim() : '';
        const candidates = spans.filter(s => s && s !== '•' && s !== authorText);
        if (candidates.length > 0) dateRaw = candidates[0];
    }

    if (!slugMatch || !titleMatch) return null;

    return {
        slug: slugMatch[1],
        title: decodeEntities(titleMatch[1]),
        category: categoryMatch ? decodeEntities(categoryMatch[1]) : 'История',
        image: imageMatch ? imageMatch[1].replace(/^\.\//, '') : 'images/posts/default.jpg',
        author: authorMatch ? decodeEntities(authorMatch[1]) : 'Димитър Манолов',
        date: dateRaw ? bgDateToStandard(dateRaw) : new Date().toLocaleDateString('bg-BG'),
        link: './' + fileName
    };
}

function main() {
    // 1. Зареждаме съществуващия posts.json (ако няма, започваме с празен масив)
    let posts = [];
    if (fs.existsSync(POSTS_JSON_PATH)) {
        posts = JSON.parse(fs.readFileSync(POSTS_JSON_PATH, 'utf8'));
    }

    const existingLinks = new Set(
        posts.map(p => (p.link || '').replace(/^\.\//, '').toLowerCase())
    );
    const existingSlugs = new Set(posts.map(p => p.slug));

    let nextId = posts.reduce((max, p) => Math.max(max, p.id || 0), 1000) + 1;

    // 2. Сканираме всички .html файлове в главната папка
    const htmlFiles = fs.readdirSync(ROOT).filter(f =>
        f.toLowerCase().endsWith('.html') && !EXCLUDE_FILES.has(f.toLowerCase())
    );

    const added = [];

    for (const fileName of htmlFiles) {
        const link = './' + fileName;
        if (existingLinks.has(link.toLowerCase())) continue; // вече е в манифеста

        const filePath = path.join(ROOT, fileName);
        const parsed = parseArticle(filePath, fileName);
        if (!parsed) continue; // не прилича на статия по шаблона

        if (existingSlugs.has(parsed.slug)) continue; // защита от дублиране по slug

        const entry = {
            id: nextId++,
            title: parsed.title,
            category: parsed.category,
            slug: parsed.slug,
            link: parsed.link,
            image: parsed.image,
            author: parsed.author,
            date: parsed.date,
            status: 'approved'
        };

        posts.push(entry);
        existingLinks.add(link.toLowerCase());
        existingSlugs.add(parsed.slug);
        added.push(entry);
    }

    if (added.length === 0) {
        console.log('Няма нови статии за добавяне. posts.json остава непроменен.');
        writePostsDataJs(posts); // все пак пазим posts-data.js синхронизиран с posts.json
        return;
    }

    fs.writeFileSync(POSTS_JSON_PATH, JSON.stringify(posts, null, 2) + '\n', 'utf8');
    writePostsDataJs(posts);

    console.log(`Добавени ${added.length} нова(и) публикация(и) в posts.json:`);
    added.forEach(a => console.log(`  • [${a.id}] ${a.title} (${a.link})`));
}

main();

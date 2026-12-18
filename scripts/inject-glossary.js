#!/usr/bin/env node
/**
 * inject-glossary.js
 * ────────────────────
 * Еднократен (пуска се и повторно безопасно) скрипт, който добавя блока
 * "Речник на понятията" в сайдбара на ВСИЧКИ статии в сайта — стари и нови —
 * без да се налага да редактираш всеки HTML файл ръчно.
 *
 * Какво прави за всеки .html файл, разпознат като статия (съдържа
 * class="article-hero"):
 *   1. Ако вече има <div id="geopeace-glossary">, пропуска файла (безопасно
 *      за повторно пускане).
 *   2. Добавя <div class="sidebar-block" id="geopeace-glossary"></div>
 *      точно преди затварящия </aside> таг.
 *   3. Добавя <script src="glossary-data.js"> и <script src="js/glossary.js">
 *      преди </body>, ако липсват.
 *
 * Употреба:
 *   node scripts/inject-glossary.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const EXCLUDE_FILES = new Set([
  'index.html', 'admin.html', 'login.html', 'register.html',
  'post.html', 'maps.html', '404.html'
]);

const GLOSSARY_CONTAINER = '<div class="sidebar-block" id="geopeace-glossary"></div>';
const GLOSSARY_DATA_SCRIPT = '<script src="glossary-data.js"></script>';
const GLOSSARY_JS_SCRIPT = '<script src="js/glossary.js"></script>';

function processFile(filePath, fileName) {
  let html = fs.readFileSync(filePath, 'utf8');

  if (!html.includes('class="article-hero"')) {
    return 'skip-not-article';
  }

  let changed = false;

  // 1. Контейнерът за речника
  if (!html.includes('id="geopeace-glossary"')) {
    if (html.includes('</aside>')) {
      html = html.replace('</aside>', `    ${GLOSSARY_CONTAINER}\n</aside>`);
      changed = true;
    } else {
      console.warn(`  ! ${fileName}: няма </aside> таг — пропуснат контейнерът за речник`);
    }
  }

  // 2. Скриптовете (данни + рендер), ако липсват
  if (!html.includes('glossary-data.js')) {
    html = html.replace('</body>', `${GLOSSARY_DATA_SCRIPT}\n${GLOSSARY_JS_SCRIPT}\n</body>`);
    changed = true;
  } else if (!html.includes('js/glossary.js')) {
    html = html.replace('</body>', `${GLOSSARY_JS_SCRIPT}\n</body>`);
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, html, 'utf8');
    return 'updated';
  }
  return 'already-ok';
}

function main() {
  const htmlFiles = fs.readdirSync(ROOT).filter(f =>
    f.toLowerCase().endsWith('.html') && !EXCLUDE_FILES.has(f.toLowerCase())
  );

  let updated = 0, skipped = 0, alreadyOk = 0;

  for (const fileName of htmlFiles) {
    const filePath = path.join(ROOT, fileName);
    const result = processFile(filePath, fileName);
    if (result === 'updated') { updated++; console.log(`  ✓ ${fileName}`); }
    else if (result === 'already-ok') { alreadyOk++; }
    else { skipped++; }
  }

  console.log(`\nГотово: ${updated} обновени, ${alreadyOk} вече имаха речника, ${skipped} пропуснати (не са статии).`);
}

main();

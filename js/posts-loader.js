/**
 * posts-loader.js — Единен източник на публикации за Geopeace
 *
 * Как работи:
 *  - Всички публикации на сайта се описват на ЕДНО място: posts.json (в главната папка).
 *  - Този файл зарежда posts.json и "засажда" localStorage['blogs'] с тях —
 *    точно както преди правеха index.html и admin.html поотделно (и често се разминаваха).
 *  - Нови/редактирани публикации в posts.json ВИНАГИ презаписват старите записи
 *    със същия id при следващо зареждане на сайта, така че промените в posts.json
 *    се отразяват навсякъде автоматично — без да пипаш index.html или admin.html.
 *  - Публикации, добавени ръчно от admin панела (без id от posts.json), се пазят непокътнати.
 *
 * За да добавиш нова статия:
 *   1) Качи html файла на статията в главната папка (както досега).
 *   2) Добави един нов обект за нея в posts.json (title, category, slug, link, image, author, date, status).
 *   3) Това е — статията ще се появи и в index.html, и в admin.html.
 *
 * Употреба: <script src="js/posts-loader.js"></script> — извиква geopeacePostsReady(),
 * което връща Promise с актуалния масив от публикации (localStorage['blogs']).
 */

(function () {
  async function fetchManifest() {
    // Приоритет 1: posts-data.js (зареден през <script>, работи и при file://,
    // защото script таговете за разлика от fetch() не се блокират локално).
    if (Array.isArray(window.GEOPEACE_POSTS_MANIFEST)) {
      return window.GEOPEACE_POSTS_MANIFEST;
    }
    // Резервен вариант: fetch на posts.json (за съвместимост, ако posts-data.js
    // липсва по някаква причина). Работи само през http(s), не и през file://.
    try {
      const res = await fetch(`./posts.json?t=${Date.now()}`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      console.error('posts-loader.js: неуспешно зареждане на posts.json (нито posts-data.js, нито fetch проработиха)', e);
      return [];
    }
  }

  // Почиства случайно дублирано разширение (напр. "...Great_html.html" -> "...Great.html")
  // и празни интервали, независимо дали линкът идва директно от posts.json
  // или е построен от slug — прилага се навсякъде, за да не се повтаря бъгът.
  function cleanLink(link) {
    if (!link || link === '#') return link;
    return link
      .trim()
      .replace(/_html\.html$/i, '.html')
      .replace(/\.html\.html$/i, '.html');
  }

  function mergeIntoBlogs(manifestPosts) {
    let blogs = [];
    try {
      blogs = JSON.parse(localStorage.getItem('blogs')) || [];
    } catch (e) {
      blogs = [];
    }

    manifestPosts.forEach(p => {
      const idx = blogs.findIndex(b => b.id === p.id);
      const record = {
        id: p.id,
        title: p.title,
        category: p.category || 'Публикация',
        slug: p.slug,
        link: cleanLink(p.link || (p.slug ? './' + p.slug + '.html' : '#')),
        image: p.image,
        author: p.author || 'Димитър Манолов',
        date: p.date || '',
        description: p.description || '',
        status: p.status || 'approved',
        fromManifest: true,
        views: (idx !== -1 && blogs[idx].views) ? blogs[idx].views : 0,
        content: (idx !== -1 && blogs[idx].content) ? blogs[idx].content : `<p>${p.title}</p>`,
        bg: { title: p.title, html: '' }
      };
      if (idx === -1) {
        blogs.push(record);
      } else {
        // posts.json е меродавен за тези полета — винаги ги опресняваме,
        // за да няма разминаване между index.html и admin.html
        blogs[idx] = { ...blogs[idx], ...record };
      }
    });

    localStorage.setItem('blogs', JSON.stringify(blogs));
    return blogs;
  }

  window.geopeacePostsReady = async function () {
    const manifestPosts = await fetchManifest();
    return mergeIntoBlogs(manifestPosts);
  };
})();

// js/glossary.js
// ────────────────
// Рисува "Речник на понятията" в сайдбара на всяка статия.
// Очаква контейнер: <div class="sidebar-block" id="geopeace-glossary"></div>
// и заредени данни през window.GEOPEACE_GLOSSARY (виж glossary-data.js).
//
// Работи и без сървър — не прави fetch(), само чете вече заредения масив.

(function () {
  function renderGlossary() {
    const container = document.getElementById('geopeace-glossary');
    if (!container) return; // тази страница няма контейнер за речник — просто пропускаме

    const terms = Array.isArray(window.GEOPEACE_GLOSSARY) ? window.GEOPEACE_GLOSSARY : [];
    const sorted = [...terms].sort((a, b) => a.term.localeCompare(b.term, 'bg'));

    container.innerHTML = `
      <div class="sidebar-block-title">&#10022; Речник на понятията</div>
      <div class="sidebar-block-body">
        <input
          type="text"
          id="glossary-search-input"
          placeholder="Търси понятие..."
          style="width:100%; padding:8px 12px; margin-bottom:12px; border:1px solid var(--border); border-radius:4px; font-family:'Source Serif 4', serif; font-size:13px; background:var(--paper); color:var(--ink);"
        >
        <div id="glossary-terms-list" style="max-height:320px; overflow-y:auto;"></div>
      </div>
    `;

    const listEl = document.getElementById('glossary-terms-list');
    const searchEl = document.getElementById('glossary-search-input');

    function renderList(filter) {
      const q = (filter || '').trim().toLowerCase();
      const filtered = q
        ? sorted.filter(t => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q))
        : sorted;

      if (filtered.length === 0) {
        listEl.innerHTML = '<p style="font-size:13px; color:var(--muted); font-style:italic; margin:0;">Няма намерени понятия.</p>';
        return;
      }

      listEl.innerHTML = filtered.map(t => `
        <div style="padding:10px 0; border-bottom:1px solid var(--border);">
          <div style="font-family:'Playfair Display', serif; font-weight:700; font-size:14px; color:var(--ink); margin-bottom:3px;">${t.term}</div>
          <div style="font-size:13px; line-height:1.5; color:var(--muted);">${t.definition}</div>
        </div>
      `).join('');
    }

    renderList('');
    searchEl.addEventListener('input', (e) => renderList(e.target.value));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderGlossary);
  } else {
    renderGlossary();
  }
})();

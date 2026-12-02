/*
 * site.js — renders data/profile.js and data/projects.js.
 * You should not need to edit this to add a project. See CLAUDE.md.
 * Text fields accept inline HTML (<strong>, <em>, <a>, <code>).
 */
(() => {
  const P = window.PROFILE;
  const PROJECTS = (window.PROJECTS || []).filter(p => !p.hidden);
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const baseTitle = document.title;

  // Loud console warnings so whoever adds a project sees mistakes.
  PROJECTS.forEach(p => {
    ['id', 'title', 'section', 'date', 'summary'].forEach(k => { if (!p[k]) console.warn(`[projects] "${p.id || p.title}" is missing "${k}"`); });
    if (!P.sections.some(s => s.id === p.section)) console.warn(`[projects] "${p.id}": unknown section "${p.section}"`);
  });

  // featured first, then cards with a result (so heights match per row), then newest
  const sorted = list => list.slice().sort((a, b) =>
    (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.result ? 1 : 0) - (a.result ? 1 : 0) ||
    String(b.date).localeCompare(String(a.date)));

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = d => { const [y, m] = String(d || '').split('-'); return m ? `${MONTHS[+m - 1]} ${y}` : (y || ''); };

  /* ---------- nav ---------- */
  const live = P.sections.filter(s => PROJECTS.some(p => p.section === s.id));
  $('.logo').innerHTML = `${esc(P.name)}${P.role ? `<span class="role">${esc(P.role)}</span>` : ''}`;
  $('#nav-links').innerHTML =
    live.map(s => `<a href="#${esc(s.id)}">${esc(s.title)}</a>`).join('') +
    `<a href="#about">About</a>` +
    P.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)} ↗</a>`).join('');

  /* ---------- sections ---------- */
  $('#sections').innerHTML = live.map(s => `
    <section class="block" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-h">
      <h2 class="block-title" id="${esc(s.id)}-h">${esc(s.title)}</h2>
      <div class="grid">${sorted(PROJECTS.filter(p => p.section === s.id)).map(card).join('')}</div>
    </section>`).join('');

  /* ---------- the card ----------
     Same anatomy for every project, read top to bottom:
       title            what it is
       summary          one sentence
       result           the number that matters + what it's compared to (optional)
       meta line        date · team · tech
     A featured card is full width and also draws its `chart`.
  */
  function card(p) {
    const meta = metaSpans(p);
    return `
      <button class="card${p.featured ? ' featured' : ''}" type="button" data-open="${esc(p.id)}">
        <span class="card-main">
          <span class="card-title">${esc(p.title)}${p.status ? ` <span class="status">${esc(p.status)}</span>` : ''}</span>
          <span class="card-sum">${esc(p.summary)}</span>
          ${p.result ? `<span class="result"><span class="v">${esc(p.result.value)}</span><span class="l">${esc(p.result.label)}</span></span>` : ''}
          <span class="card-foot"><span class="card-meta">${meta}</span>${(p.blocks || []).length ? '<span class="more">Details</span>' : ''}</span>
        </span>
        ${p.featured && p.chart ? miniChart(p.chart) : ''}
      </button>`;
  }

  function metaSpans(p) {
    return [fmtDate(p.date), p.team, ...(p.tags || [])].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
  }

  function miniChart(c) {
    const max = Math.max(...c.items.map(i => i.value));
    return `<span class="mini" aria-label="${esc(c.title)}">
      <span class="mini-t">${esc(c.title)}</span>
      ${c.items.map(i => `<span class="mini-row${i.hi ? ' hi' : ''}"><span class="n">${esc(i.label)}</span>
        <span class="tr"><span class="f" style="width:${Math.max(1.5, (i.value / max) * 100).toFixed(1)}%"></span></span>
        <span class="val">${esc(i.value)}</span></span>`).join('')}
    </span>`;
  }

  /* ---------- about ---------- */
  const skillUse = new Map();
  sorted(PROJECTS).forEach(p => (p.skills || []).forEach(k => {
    if (!skillUse.has(k)) skillUse.set(k, []);
    skillUse.get(k).push(p);
  }));
  const groups = P.about.skillGroups.map(g => ({ title: g.title, items: g.skills.filter(k => skillUse.has(k)) })).filter(g => g.items.length);
  const unplaced = [...skillUse.keys()].filter(k => !P.about.skillGroups.some(g => g.skills.includes(k)));
  if (unplaced.length) console.warn('[projects] skills not in any PROFILE.about.skillGroups:', unplaced);

  $('#about').innerHTML = `
    <h2 class="block-title" id="about-h">About</h2>
    <div class="about">
      <p class="about-text">${P.about.text}</p>
      <dl class="skills">${groups.map(g => `
        <div class="skill-row"><dt>${esc(g.title)}</dt><dd>${g.items.map(k => {
          const ps = skillUse.get(k);
          return `<a href="#p/${esc(ps[0].id)}" title="${esc(ps.map(p => p.title).join(', '))}">${esc(k)}</a>`;
        }).join('')}</dd></div>`).join('')}
      </dl>
    </div>`;

  $('#foot').innerHTML = `<span>${esc(P.name)}</span>${P.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join('')}`;

  /* ---------- project sheet ---------- */
  const sheet = $('#sheet'), body = $('#sheet-body');
  let lastFocus = null;

  function openProject(id, push = true) {
    const p = byId[id];
    if (!p) return;
    body.innerHTML = `
      <div class="sheet-top">
        <span class="crumb">${metaSpans(p)}</span>
        <button class="sheet-close" type="button" data-close>Close</button>
      </div>
      <h2 id="sheet-title" tabindex="-1">${esc(p.title)}</h2>
      <p class="sheet-sum">${p.summary}</p>
      ${(p.links || []).length ? `<p class="sheet-links">${p.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)} ↗</a>`).join('')}</p>` : ''}
      ${(p.blocks || []).map(block).join('')}`;
    if (!sheet.open) { lastFocus = document.activeElement; sheet.showModal(); }
    sheet.scrollTop = 0;
    $('#sheet-title').focus({ preventScroll: true });
    document.title = `${p.title} · ${P.name}`;
    if (push && location.hash !== `#p/${id}`) history.pushState(null, '', `#p/${id}`);
  }

  sheet.addEventListener('close', () => {
    document.title = baseTitle;
    if (location.hash.startsWith('#p/')) history.pushState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });
  sheet.addEventListener('click', e => {
    if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
  });
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) return openProject(o.dataset.open);
    const a = e.target.closest('a[href^="#p/"]');
    if (a) { e.preventDefault(); openProject(a.getAttribute('href').slice(3)); }
  });
  const route = () => {
    const m = location.hash.match(/^#p\/(.+)$/);
    if (m) openProject(decodeURIComponent(m[1]), false);
    else if (sheet.open) sheet.close();
  };
  addEventListener('popstate', route);
  addEventListener('hashchange', route);
  route();

  /* ---------- blocks ---------- */
  function block(b) {
    const h = b.title ? `<h3>${esc(b.title)}</h3>` : '';
    switch (b.type) {
      case 'text':
        return `<div class="b">${h}${[].concat(b.body).map(t => `<p>${t}</p>`).join('')}</div>`;
      case 'stats':
        return `<div class="b">${h}<div class="stats">${b.items.map(s => `
          <div class="stat"><div class="v">${esc(s.value)}</div><div class="l">${s.label}</div>${s.note ? `<div class="n">${s.note}</div>` : ''}</div>`).join('')}</div></div>`;
      case 'bars': {
        const max = b.max ?? Math.max(...b.items.map(i => i.value), b.ref ? b.ref.value : 0);
        const dec = Math.max(0, ...b.items.map(i => (String(i.value).split('.')[1] || '').length));
        const fmt = v => { const s = Number(v).toFixed(dec); return b.format ? b.format.replace('{v}', s) : s; };
        const refPos = b.ref ? (b.ref.value / max * 100).toFixed(1) : 0;
        const refLine = b.ref ? `<span class="ref" style="left:${refPos}%"></span>` : '';
        const refLabel = b.ref ? `<span class="ref-l" style="left:${refPos}%">${esc(b.ref.label)}</span>` : '';
        return `<div class="b"><figure class="bars">
          <figcaption><span class="t">${esc(b.title)}</span>${b.subtitle ? `<span class="s">${esc(b.subtitle)}</span>` : ''}</figcaption>
          <div class="bar-rows${b.ref ? ' has-ref' : ''}">${b.items.map((i, n) => `
            <div class="bar-row${i.highlight ? ' hi' : ''}">
              <span class="name">${esc(i.label)}</span>
              <span class="track"><span class="fill" style="width:${Math.max(1, (i.value / max) * 100).toFixed(1)}%"></span>${refLine}${n === 0 ? refLabel : ''}</span>
              <span class="val">${esc(fmt(i.value))}</span>
            </div>`).join('')}</div>
          ${b.note || b.foot ? `<div class="bars-note">${b.note || b.foot}</div>` : ''}</figure></div>`;
      }
      case 'table':
        return `<div class="b">${h}<div class="table-wrap"><table>
          <thead><tr>${b.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>${b.rows.map((r, i) => `<tr${[].concat(b.highlight ?? []).includes(i) ? ' class="hi"' : ''}>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div></div>`;
      case 'list':
        return `<div class="b">${h}<ul>${b.items.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
      case 'fold':
        return `<details class="b fold"><summary>${esc(b.title)}</summary>${(b.blocks || []).map(block).join('')}</details>`;
      case 'image':
        return `<figure class="b img"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" loading="lazy">${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
      case 'code':
        return `<div class="b">${h}<pre class="code"><code>${esc(b.body)}</code></pre></div>`;
      default:
        console.warn('[projects] unknown block type', b.type);
        return '';
    }
  }

  const onScroll = () => document.body.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('load', onScroll);
  onScroll();
})();

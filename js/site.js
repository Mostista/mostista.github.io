/*
 * site.js — renders data/profile.js, data/projects.js and data/github.js.
 * You should not need to edit this to add a project. See CLAUDE.md.
 * Text fields accept inline HTML (<strong>, <em>, <a>, <code>).
 */
(() => {
  const P = window.PROFILE;
  const GH = window.GITHUB;
  const PROJECTS = (window.PROJECTS || []).filter(p => !p.hidden);
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const baseTitle = document.title;

  // Loud console warnings so whoever adds a project sees mistakes.
  PROJECTS.forEach(p => {
    ['id', 'title', 'section', 'date', 'summary', 'overview'].forEach(k => { if (!p[k]) console.warn(`[projects] "${p.id || p.title}" is missing "${k}"`); });
    if (!P.sections.some(s => s.id === p.section)) console.warn(`[projects] "${p.id}": unknown section "${p.section}"`);
    if (p.blocks) console.warn(`[projects] "${p.id}": "blocks" is no longer used; use overview/results/how/limits (CLAUDE.md)`);
  });

  // featured first, then newest
  const sorted = list => list.slice().sort((a, b) =>
    (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.date).localeCompare(String(a.date)));

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = d => { const [y, m] = String(d || '').split('-'); return m ? `${MONTHS[+m - 1]} ${y}` : (y || ''); };
  const publicRepo = p => p.repo && !p.repo.private ? p.repo.url : '';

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
      ${sectionBody(sorted(PROJECTS.filter(p => p.section === s.id)))}
    </section>`).join('');

  // Projects with a picture get a card with a thumbnail; the rest go in a compact list below.
  function sectionBody(list) {
    const big = list.filter(thumbOf), small = list.filter(p => !thumbOf(p));
    const reg = big.filter(p => !p.featured);
    const last = reg.length % 2 ? reg[reg.length - 1] : null;   // spans both columns on mid-size screens
    return `${big.length ? `<div class="grid">${big.map(p => card(p, p === last)).join('')}</div>` : ''}
      ${small.length ? `<div class="rows">${big.length ? '<h3 class="rows-title">More</h3>' : ''}${small.map(row).join('')}</div>` : ''}`;
  }
  function thumbOf(p) { return p.thumb || (p.images || [])[0]; }

  /* ---------- the card ----------
     Same anatomy for every project:
       title · summary · meta line (date · team · tech) · [Code ↗] Details
     The whole card opens the project; the Code link goes straight to the repo.
     Results are not on the card; they are in the opened view.
  */
  function card(p, oddLast) {
    const t = thumbOf(p);
    return `
      <article class="card${p.featured ? ' featured' : ''}${oddLast ? ' odd-last' : ''}">
        <div class="thumb${t.invert ? ' inv' : ''}${t.fit === 'contain' ? ' fit' : ''}"><img src="${esc(t.src)}" alt="" loading="lazy"></div>
        <div class="card-body">
          <h3 class="card-title"><button class="card-open" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button></h3>
          <p class="card-sum">${esc(p.summary)}</p>
          ${foot(p)}
        </div>
      </article>`;
  }

  function row(p) {
    return `
      <article class="row">
        <h3 class="card-title"><button class="card-open" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button></h3>
        <p class="card-sum">${esc(p.summary)}</p>
        ${foot(p)}
      </article>`;
  }

  function foot(p) {
    const code = publicRepo(p);
    return `<div class="card-foot">
          <span class="card-meta">${metaSpans(p, false)}</span>
          <span class="card-act">${code ? `<a class="code" href="${esc(code)}">Code ↗</a>` : ''}<span class="more" aria-hidden="true">→</span></span>
        </div>`;
  }

  // cards: date · status. The opened view adds team and tech tags.
  function metaSpans(p, full = true) {
    return [fmtDate(p.date), p.status, ...(full ? [p.team, ...(p.tags || [])] : [])].filter(Boolean)
      .map(x => `<span${x === p.status ? ' class="status"' : ''}>${esc(x)}</span>`).join(' ');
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
      <div class="about-part about-intro">
        ${[].concat(P.about.text).map(t => `<p>${t}</p>`).join('')}
        <p class="about-links">${P.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}${P.handle && l.label === 'GitHub' ? `: ${esc(P.handle)}` : ''} ↗</a>`).join('')}</p>
        ${GH ? activity(GH) : ''}
      </div>
      <div class="about-part">
        <h3>Skills</h3>
        <dl class="skills">${groups.map(g => `
          <div class="skill-row"><dt>${esc(g.title)}</dt><dd>${g.items.map(k => {
            const ps = skillUse.get(k);
            return `<a href="#p/${esc(ps[0].id)}" title="Used in: ${esc(ps.map(p => p.title).join(', '))}">${esc(k)}</a>`;
          }).join('')}</dd></div>`).join('')}
        </dl>
      </div>
    </div>`;

  // GitHub activity: commits in the past year (private repos included), from tools/github_stats.py
  function activity(g) {
    const [uy, um, ud] = g.updated.split('-');
    return `
        <div class="act">
          <p class="act-num"><strong>${g.total}</strong> commits on GitHub in the past year, across ${g.repos} repos</p>
          <p class="hint">Includes private repositories. Updated ${+ud} ${MONTHS[+um - 1]} ${uy}.</p>
        </div>`;
  }

  $('#foot').innerHTML = `<span>${esc(P.name)}</span><span class="foot-r">${P.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join('')}<a href="#top">Top ↑</a></span>`;

  /* ---------- project sheet ----------
     Fixed order, so every project reads the same way:
       Overview → Results → Pictures → How it works / My part → Skills → Limits → All numbers
  */
  const sheet = $('#sheet'), body = $('#sheet-body');
  let lastFocus = null;

  const part = (title, html) => html ? `<section class="part"><h3>${esc(title)}</h3>${html}</section>` : '';
  const fold = (title, html) => html ? `<details class="part fold"><summary>${esc(title)}</summary>${html}</details>` : '';
  const list = items => (items || []).length ? `<ul>${items.map(t => `<li>${t}</li>`).join('')}</ul>` : '';
  const paras = items => [].concat(items || []).map(t => `<p>${t}</p>`).join('');

  function openProject(id, push = true) {
    const p = byId[id];
    if (!p) return;
    const code = publicRepo(p);
    const actions = [
      code ? `<a class="btn" href="${esc(code)}">View code on GitHub ↗</a>` : '',
      ...(p.links || []).map(l => `<a class="btn ghost" href="${esc(l.href)}">${esc(l.label)} ↗</a>`),
      p.repo && p.repo.private ? `<span class="private">Code is in a private repository</span>` : '',
    ].filter(Boolean).join('');
    const headline = p.result ? `<p class="headline"><span class="v">${esc(p.result.value)}</span><span class="l">${esc(p.result.label)}</span></p>` : '';

    body.innerHTML = `
      <div class="sheet-top">
        <span class="crumb">${metaSpans(p)}</span>
        <button class="sheet-close" type="button" data-close>Close</button>
      </div>
      <h2 id="sheet-title" tabindex="-1">${esc(p.title)}</h2>
      ${actions ? `<p class="actions">${actions}</p>` : ''}
      ${part('Overview', paras(p.overview))}
      ${part('Results', headline + (p.results || []).map(block).join(''))}
      ${part('Pictures', (p.images || []).map(i => block({ type: 'image', ...i })).join(''))}
      ${part('How it works', list(p.how))}
      ${part('My part', list(p.myPart))}
      ${part('Skills', (p.skills || []).length ? `<p class="chips">${p.skills.map(k => `<span>${esc(k)}</span>`).join('')}</p>` : '')}
      ${fold('Limits', list(p.limits))}
      ${fold('All numbers', (p.more || []).map(block).join(''))}`;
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

  /* ---------- blocks (inside Results and All numbers) ---------- */
  function block(b) {
    const h = b.title ? `<h4>${esc(b.title)}</h4>` : '';
    switch (b.type) {
      case 'text':
        return `<div class="b">${h}${paras(b.body)}</div>`;
      case 'bars': {
        const max = b.max ?? Math.max(...b.items.map(i => i.value), b.ref ? b.ref.value : 0);
        const dec = Math.max(0, ...b.items.map(i => (String(i.value).split('.')[1] || '').length));
        const fmt = v => { const s = Number(v).toFixed(dec); return b.format ? b.format.replace('{v}', s) : s; };
        const at = v => `calc((100% - 64px) * ${(v / max).toFixed(4)})`;   // 64px left for the value
        const refLine = b.ref ? `<span class="ref" style="left:${at(b.ref.value)}"></span>` : '';
        const refLabel = b.ref ? `<span class="ref-l" style="left:${at(b.ref.value)}">${esc(b.ref.label)}</span>` : '';
        return `<div class="b"><figure class="bars">
          <figcaption><span class="t">${esc(b.title)}</span>${b.subtitle ? `<span class="s">${esc(b.subtitle)}</span>` : ''}</figcaption>
          <div class="bar-rows${b.ref ? ' has-ref' : ''}">${b.items.map((i, n) => `
            <div class="bar-row${i.highlight ? ' hi' : ''}">
              <span class="name">${esc(i.label)}</span>
              <span class="track"><span class="fill" style="width:${at(Math.max(i.value, max * 0.01))}"></span><span class="val">${esc(fmt(i.value))}</span>${refLine}${n === 0 ? refLabel : ''}</span>
            </div>`).join('')}</div>
          ${b.note ? `<div class="bars-note">${b.note}</div>` : ''}</figure></div>`;
      }
      case 'table':
        return `<div class="b">${h}<div class="table-wrap"><table>
          <thead><tr>${b.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>${b.rows.map((r, i) => `<tr${[].concat(b.highlight ?? []).includes(i) ? ' class="hi"' : ''}>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div>${b.note ? `<div class="bars-note">${b.note}</div>` : ''}</div>`;
      case 'list':
        return `<div class="b">${h}${list(b.items)}</div>`;
      case 'image':
        return `<figure class="b img${b.invert ? ' inv' : ''}"><a href="${esc(b.src)}" target="_blank" rel="noopener"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" loading="lazy"></a>${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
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

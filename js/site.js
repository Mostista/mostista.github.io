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

  /* ---------- side column: name, nav, what I'm building, GitHub ---------- */
  const live = P.sections.filter(s => PROJECTS.some(p => p.section === s.id));
  const navItems = [...live, ...((P.papers || []).length ? [{ id: 'papers', title: 'Papers' }] : []), { id: 'about', title: 'About' }];
  $('#role').textContent = P.role || '';
  $('#tagline').textContent = P.tagline || '';
  $('#nav-links').innerHTML = navItems.map(s => `<a href="#${esc(s.id)}" data-nav="${esc(s.id)}"><span class="ln"></span>${esc(s.title)}</a>`).join('');

  const building = sorted(PROJECTS.filter(p => p.status === 'in progress'));
  if (building.length) $('#tagline').insertAdjacentHTML('afterend',
    `<p class="now"><span class="lbl">Building now</span>${building.map(p => `<a href="#p/${esc(p.id)}">${esc(p.title)}</a>`).join('')}</p>`);
  $('#side-bottom').innerHTML = `
    ${GH ? `<p class="gh" title="Across ${GH.repos} repositories, private ones included. Updated ${fmtDay(GH.updated)}."><strong>${GH.total}</strong> commits on GitHub in the past year</p>` : ''}
    <p class="side-links">${P.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}${P.handle && l.label === 'GitHub' ? ` · ${esc(P.handle)}` : ''} ↗</a>`).join('')}</p>`;
  function fmtDay(d) { const [y, m, dd] = String(d).split('-'); return `${+dd} ${MONTHS[+m - 1]} ${y}`; }

  /* ---------- project sections ----------
     Every project is one row: picture (or a date tile) · title · summary · meta · tech pills.
     The featured project gets a wide picture on top. The whole row opens the project.
  */
  $('#sections').innerHTML = live.map(s => `
    <section class="block" id="${esc(s.id)}" aria-labelledby="${esc(s.id)}-h">
      <h2 class="block-title" id="${esc(s.id)}-h">${esc(s.title)}</h2>
      <div class="list">${sorted(PROJECTS.filter(p => p.section === s.id)).map(item).join('')}</div>
    </section>`).join('');

  function thumbOf(p) { return p.thumb || (p.images || [])[0]; }

  function item(p) {
    const t = thumbOf(p);
    // a picture if there is one; otherwise the left column holds the date and status, like the papers list
    const pic = t
      ? `<div class="thumb${t.invert ? ' inv' : ''}${t.fit === 'contain' ? ' fit' : ''}"><img src="${esc(t.src)}" alt="" loading="lazy"${t.pos ? ` style="object-position:${esc(t.pos)}"` : ''}></div>`
      : `<p class="when">${esc(fmtDate(p.date))}${p.status ? `<span class="st">${esc(p.status)}</span>` : ''}</p>`;
    const code = publicRepo(p);
    const tags = [...(p.tags || []).map(esc), ...(t && p.status ? [`<span class="status">${esc(p.status)}</span>`] : [])];
    return `
      <article class="item${p.featured ? ' featured' : ''}${t ? '' : ' no-pic'}">
        ${pic}
        <div class="item-body">
          ${p.featured ? `<span class="flag">Featured<time datetime="${esc(p.date)}"> · ${esc(fmtDate(p.date))}</time></span>` : ''}
          <div class="item-head">
            <h3 class="item-title"><button class="card-open" type="button" data-open="${esc(p.id)}">${esc(p.title)}<span class="go" aria-hidden="true">→</span></button></h3>
            ${p.featured || !t ? '' : `<time datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time>`}
          </div>
          <p class="item-sum">${esc(p.summary)}</p>
          ${tags.length || code ? `<p class="item-tags">${tags.join(' · ')}${code ? ` <a class="code" href="${esc(code)}">Code ↗</a>` : ''}</p>` : ''}
        </div>
      </article>`;
  }

  // date · status on rows. The opened view adds team and tech tags.
  function metaSpans(p, full = true) {
    return [fmtDate(p.date), p.status, ...(full ? [p.team, ...(p.tags || [])] : [])].filter(Boolean)
      .map(x => `<span${x === p.status ? ' class="status"' : ''}>${esc(x)}</span>`).join(' ');
  }

  /* ---------- papers I build on ---------- */
  if ((P.papers || []).length) {
    $('#papers').innerHTML = `
      <h2 class="block-title" id="papers-h">Papers behind my projects</h2>
      <div class="list">${P.papers.map(x => `
        <article class="paper">
          <p class="venue">${x.short ? `<span class="short">${esc(x.short)}</span>` : ''}${esc(x.venue)}</p>
          <div>
            <h3 class="paper-title"><a href="${esc(x.href)}">${esc(x.title)} <span class="go" aria-hidden="true">↗</span></a></h3>
            <p class="item-sum">${esc(x.what)}</p>
            <p class="used">${esc(x.used)}${byId[x.project] ? ` <a href="#p/${esc(x.project)}">${esc(byId[x.project].title)}&nbsp;→</a>` : ''}</p>
          </div>
        </article>`).join('')}
      </div>`;
  } else $('#papers').remove();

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
    <div class="about-intro">${[].concat(P.about.text).map(t => `<p>${t}</p>`).join('')}</div>
    <div class="list about">
      <div class="about-skills">
        <h3>Skills</h3>
        <dl class="skills">${groups.map(g => `
          <div class="skill-row"><dt>${esc(g.title)}</dt><dd>${g.items.map(k => {
            const ps = skillUse.get(k);
            return `<a href="#p/${esc(ps[0].id)}" title="Used in: ${esc(ps.map(p => p.title).join(', '))}">${esc(k)}</a>`;
          }).join('')}</dd></div>`).join('')}
        </dl>
      </div>
    </div>`;

  $('#foot').innerHTML = `<p>Hand-written HTML, CSS and JavaScript, no framework. The black hole is drawn pixel by pixel on a canvas. Hosted on GitHub Pages.</p><a href="#top">Top ↑</a>`;

  /* ---------- nav highlights the section on screen ---------- */
  const navLinks = [...document.querySelectorAll('[data-nav]')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.dataset.nav === e.target.id));
    }), { rootMargin: '-35% 0px -60% 0px' });
    navItems.forEach(s => { const el = document.getElementById(s.id); if (el) io.observe(el); });
  }

  /* ---------- a faint orange glow follows the pointer, like light from the black hole ---------- */
  const spot = $('.spot');
  if (spot && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    let raf = 0, x = 0, y = 0;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => { spot.style.setProperty('--x', x + 'px'); spot.style.setProperty('--y', y + 'px'); spot.classList.add('on'); raf = 0; });
    }, { passive: true });
  }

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
        <span class="crumb">${metaSpans(p, false)}${p.team ? ` <span>${esc(p.team)}</span>` : ''}</span>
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

})();

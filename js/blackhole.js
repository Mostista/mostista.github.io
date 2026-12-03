/*
 * blackhole.js — the pixel-art black hole behind the page.
 *
 * Drawn into a low-res buffer (1 art pixel = 4 CSS px, 3 on phones) and scaled
 * up with nearest-neighbour. Pixel-art rules it follows:
 *   - 8-colour warm ramp, no dithering on the disk; a 50% checker only on the
 *     1px seams between glow bands.
 *   - Glow is stepped elliptical bands, not a gradient.
 *   - The photon ring is a true 1px midpoint circle.
 *   - Disk texture is a few wide bands, so it forms clusters instead of sand.
 *   - The centre sits on whole pixels so edges never crawl.
 *
 * Physics it borrows (loosely):
 *   - Point-lens star images: a star at radius b from the hole shows up at
 *     (b ± sqrt(b² + 4E²)) / 2 (E = Einstein radius), one image on each side.
 *   - Thin tilted disk with differential rotation (ω ∝ r^-1.5).
 *   - The far side of the disk lensed into an arc over (and under) the shadow.
 *   - Doppler beaming: the approaching (left) side is brighter.
 *
 * Speed: everything that depends only on the offset from the centre is
 * precomputed once per resize into a lookup table; each frame only rotates the
 * disk texture and moves stars.
 */
(() => {
  const CFG = {
    tilt: -0.08,     // disk roll (radians)
    squash: 0.08,    // disk thickness as seen edge-on (0 = a line)
    diskIn: 1.15,    // disk inner / outer edge, in shadow radii
    diskOut: 2.7,    // 2.5 on phones (set in resize)
    einstein: 1.6,   // Einstein radius, in shadow radii
    spin: 0.5,       // disk angular speed at r = 1 (rad/s)
    drift: 1.2,      // star drift (art px/s)
  };

  const RAMP = ['#07060a', '#2a1016', '#5a1c14', '#9a3a16', '#d8661e', '#f6a33c', '#fbd58a', '#fff7e6'];
  const STAR = ['#4f5a85', '#8fa8ff', '#cdd9ff', '#fff7e6', '#ffd28a'];
  const abgr = hex => { const v = parseInt(hex.slice(1), 16); return ((255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0; };
  const GLOW_MID = 8;                     // '#3a1418', used only by the glow bands
  const PAL = Uint32Array.from([...RAMP, '#3a1418'], abgr);
  const SPAL = Uint32Array.from(STAR, abgr);
  const TOP = RAMP.length - 1;

  // ---- disk texture: TR wide bands × TA angle steps -----------------------
  const TR = 14, TA = 128;
  const tex = new Float32Array(TR * TA);
  {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const raw = Array.from({ length: TR }, rnd);
    const band = raw.map((_, i) => {
      let s = 0, w = 0;
      for (let k = -2; k <= 2; k++) { const j = Math.min(TR - 1, Math.max(0, i + k)); const wk = 3 - Math.abs(k); s += raw[j] * wk; w += wk; }
      return s / w;
    });
    for (let i = 0; i < TR; i++) {
      const base = 0.62 + 0.2 * band[i];
      for (let j = 0; j < TA; j++) tex[i * TA + j] = base;
      // 2-3 hot streaks per ring, 25-40 degrees long, hard ends (+2 ramp steps)
      const n = i <= 2 ? 2 + (rnd() < 0.5 ? 1 : 0) : 0;   // streaks only on the inner rings
      for (let k = 0; k < n; k++) {
        const start = Math.floor(rnd() * TA), len = Math.round(TA * (25 + rnd() * 15) / 360);
        for (let m = 0; m < len; m++) tex[i * TA + ((start + m) % TA)] = base + 0.3;
      }
    }
  }

  // ---- stars: a fixed 512×512 tile so resizes never reshuffle them --------
  const TILE = 512;
  const stars = [];
  {
    let seed = 99;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 1300; i++) {
      const b = rnd();
      stars.push({
        x: rnd() * TILE, y: rnd() * TILE,
        c: b < 0.62 ? 0 : b < 0.88 ? 1 : b < 0.95 ? 2 : b < 0.985 ? 4 : 3,
        tw: b >= 0.88 && b < 0.95,
        plus: rnd() < 0.03,
        ph: rnd() * 6.283,
      });
    }
  }

  // ---- canvas ---------------------------------------------------------------
  const canvas = document.getElementById('sky');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let PX, W, H, R, image, out, baseCy, baseCx = null, lastW = 0, navRows = 0;
  // lookup table around the hole (side × side, centred)
  let side, half, kind, still, anim;
  // kind: 0 = sky (stars may show), 1 = opaque static, 2 = animated
  // still: static palette index; anim: packed animated pixels

  function resize() {
    const small = innerWidth < 600;
    const px = small ? 3 : 4;
    const w = Math.ceil(innerWidth / px);
    const h = Math.ceil(innerHeight / px);
    // Mobile address bars change the height a little while scrolling: ignore that.
    const sameW = w === lastW && px === PX;
    if (small && sameW && h <= H && H - h < 40) return;
    lastW = w; PX = px; W = w; H = small && sameW ? Math.max(h, H) : h;
    canvas.width = W; canvas.height = H;
    canvas.style.width = W * PX + 'px';
    canvas.style.height = H * PX + 'px';
    image = ctx.createImageData(W, H);
    out = new Uint32Array(image.data.buffer);

    CFG.diskOut = small ? 2.5 : 2.7;
    // Desktop: centre it in the side column's empty middle, so it isn't cut by the panels.
    const side = innerWidth >= 1024 ? document.querySelector('.side') : null;
    const sr = side && side.getBoundingClientRect();
    baseCx = sr ? Math.round((sr.left + sr.width / 2) / PX) : null;
    R = Math.round(Math.min(W, h) * (small ? 0.15 : sr ? 0.075 : 0.1));
    // below the section nav, above the GitHub line
    const nav = sr && side.querySelector('.side-nav'), foot = sr && side.querySelector('.side-bottom');
    baseCy = sr && nav && foot
      ? Math.round(Math.max((nav.getBoundingClientRect().bottom + foot.getBoundingClientRect().top) / 2 + 20,
                            nav.getBoundingClientRect().bottom + 32 + R * 1.6 * PX) / PX)
      : Math.round(h * 0.5);
    buildTable();
    frame(performance.now(), true);
  }

  function buildTable() {
    half = Math.ceil(R * 4.7);
    side = half * 2 + 1;
    kind = new Uint8Array(side * side);
    still = new Uint8Array(side * side);
    const frontMask = new Uint8Array(side * side);
    const rr = Math.round(1.03 * R);   // photon ring radius in art px
    const A = [];
    const ca = Math.cos(CFG.tilt), sa = Math.sin(CFG.tilt);
    const q = CFG.squash, dIn = CFG.diskIn, dOut = CFG.diskOut;
    const toTA = TA / 6.283185;
    const bands = [[1.6, 2], [2.2, GLOW_MID], [2.9, 1]];   // [outer radius, palette index]

    for (let j = 0; j < side; j++) {
      for (let i = 0; i < side; i++) {
        const dx = i - half, dy = j - half, li = j * side + i;
        const rp = Math.hypot(dx, dy), r = rp / R;

        // glow: stepped ellipses, checker on each 1px seam
        const re = Math.hypot(dx, dy / 0.7);
        let glow = 0;
        for (const [edge, idx] of bands) {   // innermost band wins
          if (glow) break;
          const d = re - edge * R;
          if (d < -0.6 || (d < 0.6 && ((i ^ j) & 1))) glow = idx;
        }
        // sparse outer glow: a thinning scatter of single pixels
        if (!glow && re < 3.15 * R && ((i ^ j) & 1)) glow = 1;   // one 50% checker ring, then sky
        still[li] = glow;

        if (rp < rr) { kind[li] = 1; still[li] = 0; }   // shadow

        // disk-frame coordinates
        const u = (dx * ca + dy * sa) / R, v = (-dx * sa + dy * ca) / R;
        const dv = v / q, dr = Math.hypot(u, dv);
        let best = null;
        const consider = (gain, ring, ang, rate, floor = 0) => { if (!best || gain > best[0]) best = [gain, ring, ang, rate, floor]; };

        if (dr >= dIn && dr < dOut) {
          const front = v > 0;
          if (front || rp >= rr) {
            const p = (dr - dIn) / (dOut - dIn);
            const phi = Math.atan2(dv, u);
            const prof = 0.35 + 0.75 * Math.pow(1 - p, 2.2);
            const beam = 1 - 0.28 * Math.cos(phi);
            const g = prof * beam;
            const ring = Math.min(TR - 1, Math.floor(p * TR));
            const rate = CFG.spin * Math.pow(dr, -1.5) * toTA;
            const ang = ((phi * toTA) % TA + TA) % TA;
            if (front) { // in front of everything: wins outright
              let floor = rp < rr ? 4 : 3;     // stays bright where it crosses the shadow
              if (p < 0.1) floor = u < 0 ? 6 : 5; // lit inner edge
              if (Math.abs(rp - rr) <= 1) floor = Math.max(floor, 5);
              kind[li] = 2; frontMask[li] = 1; A.push(li, g, ring, ang, rate, Math.max(glow === GLOW_MID ? 2 : glow, floor));
              continue;
            }
            consider(g, ring, ang, rate, 3);
          }
        }

        // lensed far side of the disk: an arc hugging the shadow
        const thA = Math.atan2(v, u), sA = Math.sin(thA);
        if (rp >= rr - 0.5 && r < (sA > 0 ? 1.22 : 1.45)) {   // 5) thin secondary image below
          const th = thA, s = sA;
          const sideW = s < 0 ? 0.62 + 0.45 * Math.sqrt(-s) : 0.3 + 0.15 * Math.sqrt(s);
          const f = Math.min(1, 1 - (rp - rr - 1) / (1.45 * R - rr - 1));   // bright inner edge
          const g = (0.5 + 0.55 * f) * sideW * (1 - 0.25 * Math.cos(th));
          const ring = Math.min(TR - 1, Math.floor((1 - f) * TR * 0.7));
          consider(g, ring, ((-th * toTA) % TA + TA) % TA, CFG.spin * 0.8 * toTA);
        }

        if (best) { kind[li] = 2; A.push(li, best[0], best[1], best[2], best[3], Math.max(glow === GLOW_MID ? 2 : glow, best[4])); continue; }

        // dark outline just outside the arc so it reads against the glow
        if (r >= 1.45 && r < 1.52) { kind[li] = 1; still[li] = 1; }
      }
    }

    // photon ring: 1px midpoint circle, Doppler-tinted
    const plot = (x, y) => {
      const li = (half + y) * side + (half + x);
      if (frontMask[li]) return;          // the near side of the disk passes in front
      const c = x / rr;                   // -1 left .. 1 right
      kind[li] = 1; still[li] = c < -0.2 ? TOP : c < 0.5 ? 6 : 5;
    };
    let x = rr, y = 0, err = 1 - rr;
    while (x >= y) {
      plot(x, y); plot(y, x); plot(-y, x); plot(-x, y); plot(-x, -y); plot(-y, -x); plot(y, -x); plot(x, -y);
      y++;
      if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
    }
    // animated entries overwritten by the ring become static
    const packed = [];
    for (let n = 0; n < A.length; n += 6) if (kind[A[n]] === 2) packed.push(...A.slice(n, n + 6));
    anim = Float32Array.from(packed);
  }

  let last = 0, lastScroll = 0;
  addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  function frame(now, force) {
    const fps = scrollY > innerHeight && now - lastScroll > 150 ? 12 : 24;
    if (!force && now - last < 1000 / fps) return;
    last = now;
    const t = reduce.matches ? 0 : now / 1000;

    const cx = baseCx ?? Math.round(W / 2);
    const cy = baseCy;   // fixed: it stays behind the content
    const ox = cx - half, oy = cy - half;
    out.fill(PAL[0]);

    // 1) glow
    for (let j = 0; j < side; j++) {
      const y = oy + j; if (y < 0 || y >= H) continue;
      for (let i = 0; i < side; i++) {
        const x = ox + i; if (x < 0 || x >= W) continue;
        const li = j * side + i;
        if (kind[li] === 0 && still[li]) out[y * W + x] = PAL[still[li]];
      }
    }

    // 2) stars, with both lens images
    const E2 = (CFG.einstein * R) ** 2, dX = t * CFG.drift;
    const put = (x, y, col) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      if (y < navRows) return;               // keep stars off the nav text
      const i = x - ox, j = y - oy;
      if (i >= 0 && j >= 0 && i < side && j < side && kind[j * side + i] !== 0) return;
      out[y * W + x] = col;
    };
    for (const s of stars) {
      let c = s.c;
      if (s.tw) { const w = Math.sin(t * 0.6 + s.ph); c = w > 0.5 ? 3 : w > -0.5 ? 2 : 1; }
      for (let tx = 0; tx * TILE < W + TILE; tx++) for (let ty = 0; ty * TILE < H + TILE; ty++) {
        const sx = ((s.x + dX) % TILE) + tx * TILE - TILE / 2;
        const sy = s.y + ty * TILE - TILE / 2;
        if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
        const bx = sx - cx, by = sy - cy, b = Math.hypot(bx, by) || 1e-6;
        const root = Math.sqrt(b * b + 4 * E2);
        const tp = (b + root) / 2, tm = (b - root) / 2;   // tm < 0: opposite side
        const ux = bx / b, uy = by / b;
        const px = cx + ux * tp, py = cy + uy * tp;
        put(px, py, SPAL[c]);
        if (tp < 1.25 * Math.sqrt(E2)) {        // stretched into a short arc near the ring
          put(px - uy, py + ux, SPAL[Math.max(0, c - 1)]); put(px + uy, py - ux, SPAL[Math.max(0, c - 1)]);
        }
        if (s.plus && b > 6) { put(px - 1, py, SPAL[0]); put(px + 1, py, SPAL[0]); put(px, py - 1, SPAL[0]); put(px, py + 1, SPAL[0]); }
        // secondary image: faint, only near the ring
        if (-tm > R * 1.05 && c >= 1) put(cx + ux * tm, cy + uy * tm, SPAL[0]);
      }
    }

    // 3) shadow, ring, outline
    for (let j = 0; j < side; j++) {
      const y = oy + j; if (y < 0 || y >= H) continue;
      for (let i = 0; i < side; i++) {
        const x = ox + i; if (x < 0 || x >= W) continue;
        const li = j * side + i;
        if (kind[li] === 1) out[y * W + x] = PAL[still[li]];
      }
    }

    // 4) disk + arc (no dithering: plain rounding to the ramp)
    for (let n = 0; n < anim.length; n += 6) {
      const li = anim[n] | 0, i = li % side, j = (li / side) | 0;
      const x = ox + i, y = oy + j;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      let a = (anim[n + 3] + t * anim[n + 4]) % TA; a = a | 0;
      const I = anim[n + 1] * tex[(anim[n + 2] | 0) * TA + a];
      let k = Math.round(I * TOP - 0.15);
      if (k > TOP) k = TOP;
      if (k < anim[n + 5]) k = anim[n + 5];
      out[y * W + x] = PAL[k];
    }

    ctx.putImageData(image, 0, 0);
  }

  function loop(now) {
    if (!reduce.matches && !document.hidden) frame(now, false);
    requestAnimationFrame(loop);
  }

  let pending = false;
  addEventListener('scroll', () => {
    if (!reduce.matches || pending) return;   // animated mode follows scroll on its own
    pending = true;
    requestAnimationFrame(() => { pending = false; frame(performance.now(), true); });
  }, { passive: true });
  addEventListener('resize', resize);
  reduce.addEventListener?.('change', () => frame(performance.now(), true));

  resize();
  requestAnimationFrame(loop);
})();

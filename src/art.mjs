// Procedural watercolour art for Sporelink: landscapes, panels, mascot, glyphs.
// Everything is generated at build time as SVG.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n) => Math.round(n * 10) / 10;

// ---------- shared filters ----------
export function filters(seed = 3, scale = 1) {
  return `
<filter id="wc" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${0.011 / scale} ${0.018 / scale}" numOctaves="3" seed="${seed}" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="${16 * scale}" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="${0.045 / scale}" numOctaves="2" seed="${seed + 7}" result="t2"/>
  <feColorMatrix in="t2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.25" result="mot"/>
  <feComposite in="d" in2="mot" operator="in" result="m"/>
  <feGaussianBlur in="d" stdDeviation="${4 * scale}" result="bl"/>
  <feComposite in="d" in2="bl" operator="arithmetic" k2="1" k3="-0.85" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values=".55 0 0 0 0  0 .55 0 0 0  0 0 .55 0 0  0 0 0 .55 0" result="rd"/>
  <feGaussianBlur in="m" stdDeviation="${0.7 * scale}" result="s"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="rd"/></feMerge>
</filter>
<filter id="wcs" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${0.04 / scale}" numOctaves="2" seed="${seed + 3}" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="${5 * scale}" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="${2 * scale}" result="bl"/>
  <feComposite in="d" in2="bl" operator="arithmetic" k2="1" k3="-0.8" result="rim"/>
  <feColorMatrix in="rim" type="matrix" values=".5 0 0 0 0  0 .5 0 0 0  0 0 .5 0 0  0 0 0 .6 0" result="rd"/>
  <feMerge><feMergeNode in="d"/><feMergeNode in="rd"/></feMerge>
</filter>
<filter id="disp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${0.03 / scale}" numOctaves="2" seed="${seed + 2}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${8 * scale}" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.2"/></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
  <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="${seed + 11}" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="9"/>
</filter>
<filter id="paper" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="${seed + 5}" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .42  0 0 0 0 .37  0 0 0 0 .28  0 0 0 -1.3 .78"/>
  <feGaussianBlur stdDeviation=".35"/>
</filter>
<filter id="gran" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.09 0.16" numOctaves="3" seed="${seed + 9}" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .32  0 0 0 0 .46  0 0 0 0 .64  0 0 0 -2 1.05"/>
  <feGaussianBlur stdDeviation=".8"/>
</filter>`;
}

// ---------- palettes ----------
const PAL = {
  day: {
    sky: ['#86aed3', '#a9c7e2', '#cfe0ec', '#edf1ea', '#f6efdc'],
    far: '#a9b6bf', hill: ['#c1cd9f', '#adc08a', '#9fb67c'],
    tree: ['#7f8f50', '#94a35f', '#6d7f45', '#a2ad69'],
    ground: ['#d0d18e', '#c7c77e', '#d9c48d', '#bfc479', '#e3d3a6'],
    tuft: '#7f8f4a', leaf: ['#6f8f4a', '#86a457', '#5d7c3e', '#9db769'],
    clover: '#b4405e', clover2: '#d77b93', daisy: '#fffdf6', eye: '#e6bf3e',
    seed: '#c79a4d', water: '#bdd5e2', water2: '#a7c4d4', roof: '#c06a45', wall: '#f1e6cf',
    cloud: '#ffffff', paper: .16,
  },
  night: {
    sky: ['#0d1f2c', '#15303f', '#21404c', '#2c4a4d', '#3a5249'],
    far: '#2e434b', hill: ['#334c45', '#2b443c', '#253c35'],
    tree: ['#1f342d', '#284036', '#1a2c26', '#2f473b'],
    ground: ['#3a4f3d', '#34493a', '#43513c', '#2f4436', '#4a5642'],
    tuft: '#22352b', leaf: ['#23392c', '#2d4734', '#1b3024', '#365239'],
    clover: '#6f3c55', clover2: '#8a5670', daisy: '#cfd8d2', eye: '#a89a52',
    seed: '#6f6a45', water: '#557886', water2: '#3f6070', roof: '#5d4a42', wall: '#8b8f86',
    cloud: '#5b7180', paper: .2,
  },
};

// ---------- primitives ----------
function hillPath(r, y, amp, w, h, waves = 3, phase = 0) {
  const pts = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * (w + 200) - 100;
    const yy = y - amp * (Math.sin((i / n) * Math.PI * waves + phase) * 0.6 + Math.sin((i / n) * Math.PI * waves * 2.3 + phase * 2) * 0.25) - r() * amp * 0.25;
    pts.push([x, yy]);
  }
  let d = `M${-100},${h + 50} L${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` Q${f1(x0)},${f1(y0)} ${f1(cx)},${f1((y0 + y1) / 2)}`;
  }
  d += ` L${w + 100},${h + 50} Z`;
  return d;
}

function blob(r, cx, cy, rx, ry, n = 9) {
  let d = '';
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.78 + r() * 0.4;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  for (let i = 0; i < n; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % n];
    const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    if (i === 0) d += `M${f1(m[0])},${f1(m[1])}`;
    const p2 = pts[(i + 2) % n];
    const m2 = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    d += ` Q${f1(p1[0])},${f1(p1[1])} ${f1(m2[0])},${f1(m2[1])}`;
  }
  return d + 'Z';
}

function treeCluster(r, x, y, s, cols) {
  let out = '';
  const n = 4 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const cx = x + (r() - 0.5) * s * 2.2, cy = y - r() * s * 0.9;
    const rr = s * (0.35 + r() * 0.45);
    out += `<path d="${blob(r, cx, cy, rr, rr * (0.8 + r() * 0.3))}" fill="${cols[Math.floor(r() * cols.length)]}" opacity="${f1(0.75 + r() * 0.25)}"/>`;
  }
  return out;
}

function grassBlade(r, x, y, len, col, lean = 0, width = 3) {
  const bend = (r() - 0.5) * len * 0.5 + lean * len;
  const tx = x + bend, ty = y - len;
  const w = width * (0.6 + r() * 0.8);
  return `<path d="M${f1(x - w)},${f1(y)} Q${f1(x + bend * 0.3)},${f1(y - len * 0.6)} ${f1(tx)},${f1(ty)} Q${f1(x + bend * 0.35 + w * 0.6)},${f1(y - len * 0.55)} ${f1(x + w)},${f1(y)}Z" fill="${col}"/>`;
}

function leaf(r, x, y, len, ang, col) {
  const a = ang * Math.PI / 180;
  const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * len * 0.22, ny = Math.cos(a) * len * 0.22;
  const mx = (x + tx) / 2, my = (y + ty) / 2;
  return `<path d="M${f1(x)},${f1(y)} Q${f1(mx + nx)},${f1(my + ny)} ${f1(tx)},${f1(ty)} Q${f1(mx - nx)},${f1(my - ny)} ${f1(x)},${f1(y)}Z" fill="${col}"/>`;
}

function daisy(r, x, y, s, p) {
  let o = `<path d="M${f1(x)},${f1(y)} q${f1((r() - .5) * 10)},${f1(s * 2)} ${f1((r() - .5) * 8)},${f1(s * 4.2)}" stroke="${p.leaf[0]}" stroke-width="${f1(s * 0.18)}" fill="none"/>`;
  const n = 11;
  const tilt = 0.55 + r() * 0.35;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const px = x + Math.cos(a) * s * 0.62, py = y + Math.sin(a) * s * 0.62 * tilt;
    o += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(s * 0.42)}" ry="${f1(s * 0.16)}" transform="rotate(${f1(a * 180 / Math.PI)} ${f1(px)} ${f1(py)})" fill="${p.daisy}"/>`;
  }
  o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(s * 0.3)}" ry="${f1(s * 0.26 * tilt + 1)}" fill="${p.eye}"/>`;
  return o;
}

function clover(r, x, y, s, p) {
  let o = `<path d="M${f1(x)},${f1(y)} q${f1((r() - .5) * 12)},${f1(s * 2)} ${f1((r() - .5) * 6)},${f1(s * 4)}" stroke="${p.leaf[2]}" stroke-width="${f1(s * 0.16)}" fill="none"/>`;
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, d = r() * s * 0.55;
    o += `<ellipse cx="${f1(x + Math.cos(a) * d)}" cy="${f1(y + Math.sin(a) * d * 1.1)}" rx="${f1(s * 0.22)}" ry="${f1(s * 0.3)}" fill="${r() > 0.4 ? p.clover : p.clover2}" opacity=".85"/>`;
  }
  o += leaf(r, x - 2, y + s * 1.2, s * 0.9, 200 + r() * 30, p.leaf[1]) + leaf(r, x + 2, y + s * 1.3, s * 0.9, -20 - r() * 30, p.leaf[0]);
  return o;
}

function seedHead(r, x, y, s, p) {
  let o = `<path d="M${f1(x)},${f1(y + s * 4)} Q${f1(x + (r() - .5) * 8)},${f1(y + s * 2)} ${f1(x)},${f1(y)}" stroke="${p.tuft}" stroke-width="1.4" fill="none"/>`;
  for (let i = 0; i < 7; i++) {
    const yy = y + i * s * 0.32;
    o += `<ellipse cx="${f1(x - s * 0.16)}" cy="${f1(yy)}" rx="${f1(s * 0.13)}" ry="${f1(s * 0.24)}" transform="rotate(-25 ${f1(x)} ${f1(yy)})" fill="${p.seed}"/>`;
    o += `<ellipse cx="${f1(x + s * 0.16)}" cy="${f1(yy + 2)}" rx="${f1(s * 0.13)}" ry="${f1(s * 0.24)}" transform="rotate(25 ${f1(x)} ${f1(yy)})" fill="${p.seed}"/>`;
  }
  return o;
}

function poppy(r, x, y, s) {
  return `<path d="M${f1(x)},${f1(y)} q${f1((r() - .5) * 10)},${f1(s * 2)} 0,${f1(s * 4)}" stroke="#6f8f4a" stroke-width="${f1(s * .14)}" fill="none"/>` +
    `<path d="${blob(r, x, y, s * 0.75, s * 0.6, 7)}" fill="#d2533a"/><path d="${blob(r, x + s * .15, y - s * .1, s * 0.45, s * 0.38, 6)}" fill="#e2724e" opacity=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .14)}" fill="#3a2a22"/>`;
}

function cloud(r, cx, cy, w, col, op = 0.95) {
  let o = '';
  const n = 6 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const x = cx + (i / (n - 1) - 0.5) * w;
    const rr = w * (0.12 + r() * 0.12) * (1 - Math.abs(i / (n - 1) - 0.5));
    o += `<ellipse cx="${f1(x)}" cy="${f1(cy - rr * 0.5 - r() * 10)}" rx="${f1(rr * 1.6 + 20)}" ry="${f1(rr + 12)}" fill="${col}"/>`;
  }
  o += `<ellipse cx="${f1(cx)}" cy="${f1(cy + 6)}" rx="${f1(w * 0.55)}" ry="${f1(w * 0.07 + 8)}" fill="${col}"/>`;
  return `<g filter="url(#soft)" opacity="${op}">${o}</g>`;
}

// ---------- landscape ----------
// kind: meadow | river | wheat | pond | poppies
// parts: any of 'sky','land','fore' (layers can be rendered separately to animate them)
export function landscape({ kind = 'meadow', time = 'day', w = 1600, h = 1000, seed = 7, horizon = 0.62, clouds = true, house = true, fore = 'corners', sun = false, moon = false, parts = ['sky', 'land', 'fore'], foreScale = 1, paper = true } = {}) {
  const r = rng(seed);
  const p = PAL[time];
  const H = h * horizon;
  const has = (k) => parts.includes(k);
  let defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".3" stop-color="${p.sky[1]}"/><stop offset="${f1(horizon * 0.62 * 100) / 100}" stop-color="${p.sky[2]}"/><stop offset="${f1(horizon * 0.95 * 100) / 100}" stop-color="${p.sky[3]}"/><stop offset="1" stop-color="${p.sky[4]}"/></linearGradient>
    <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ground[0]}"/><stop offset=".45" stop-color="${p.ground[1]}"/><stop offset="1" stop-color="${p.ground[2]}"/></linearGradient>
    <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.hill[0]}"/><stop offset="1" stop-color="${p.hill[2]}"/></linearGradient>`;
  let out = '';
  if (has('sky')) {
    out += `<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
    out += `<rect width="${w}" height="${f1(H * 1.05)}" filter="url(#gran)" opacity="${time === 'day' ? .16 : .12}"/>`;
    if (time === 'night') for (let i = 0; i < 110; i++) out += `<circle cx="${f1(r() * w)}" cy="${f1(r() * H * 0.85)}" r="${f1(0.6 + r() * 1.5)}" fill="#eef3d8" opacity="${f1(0.25 + r() * 0.65)}"/>`;
    if (moon) out += `<g filter="url(#wcs)"><circle cx="${w * 0.86}" cy="${h * 0.15}" r="${f1(h * .036)}" fill="#f3efd2"/><circle cx="${f1(w * 0.86 + h * .017)}" cy="${f1(h * 0.15 - h * .009)}" r="${f1(h * .032)}" fill="${p.sky[0]}"/></g><circle cx="${w * 0.86}" cy="${h * 0.15}" r="${f1(h * .09)}" fill="#f3efd2" opacity=".08" filter="url(#soft)"/>`;
    if (sun) out += `<circle cx="${w * 0.77}" cy="${h * 0.24}" r="90" fill="#fff6d8" opacity=".55" filter="url(#soft)"/>`;
    if (clouds) for (let i = 0; i < 4; i++) out += cloud(r, (i + .3 + r() * .4) * w / 4, H * (0.15 + r() * 0.4), 180 + r() * 240, p.cloud, time === 'day' ? 0.9 : 0.3);
  }
  if (has('land')) {
    let land = `<path d="${hillPath(r, H + 4, h * .05, w, h, 1.6, r() * 3)}" fill="${p.far}" opacity=".7"/>`;
    land += `<path d="${hillPath(r, H + h * .02, h * .035, w, h, 2.6, r() * 3)}" fill="${p.hill[0]}"/>`;
    let water = '';
    if (kind === 'meadow' || kind === 'pond') water += `<path d="${blob(r, w * 0.6, H + h * .035, w * .07, h * .007, 8)}" fill="${p.water}"/>`;
    if (kind === 'river') {
      let d = `M${w * 0.42},${H + 6}`;
      d += ` C${w * 0.66},${H + h * .02} ${w * 0.8},${H + h * .06} ${w * 0.56},${H + h * .1}`;
      d += ` S${w * 0.38},${H + h * .17} ${w * 0.7},${H + h * .23}`;
      d += ` S${w * 1.04},${H + h * .3} ${w * 0.96},${h * 1.02}`;
      water += `<path d="${d}" stroke="${p.water}" stroke-width="${f1(h * .05)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="${f1(h * .014)}" fill="none" opacity=".45" transform="translate(-6,-3)"/>`;
    }
    land += `<path d="${hillPath(r, H + h * .045, h * .05, w, h, 3.2, r() * 3)}" fill="url(#hl)"/>`;
    land += `<path d="${hillPath(r, H + h * .075, h * .04, w, h, 2.2, r() * 3)}" fill="${p.hill[1]}" opacity=".85"/>`;
    if (kind === 'river' || kind === 'wheat') {
      for (let i = 0; i < 10; i++) {
        const yy = H + h * .06 + i * h * .032;
        land += `<path d="${hillPath(r, yy, h * (.012 + i * .003), w, h, 1.5 + r() * 3, r() * 6)}" fill="${p.ground[i % p.ground.length]}" opacity=".5"/>`;
      }
    }
    let trees = '';
    const tc = kind === 'river' ? 22 : 12;
    for (let i = 0; i < tc; i++) {
      const side = i % 2 === 0 ? r() * w * 0.26 : w - r() * w * 0.26;
      const x = kind === 'river' ? r() * w : side;
      const yy = H + h * .03 + r() * h * (kind === 'river' ? 0.2 : 0.04);
      trees += treeCluster(r, x, yy, h * (.016 + r() * .03) * (kind === 'river' ? 1 + (yy - H) / h * 3 : 1), p.tree);
    }
    if (house) {
      const k = h / 1000, hx = w * 0.16, hy = H + h * .028;
      trees += `<g transform="translate(${f1(hx)},${f1(hy)}) scale(${f1(k * 1.2)})"><rect x="0" y="-16" width="30" height="16" fill="${p.wall}"/><path d="M-4,-15 L15,-28 L34,-15Z" fill="${p.roof}"/><rect x="34" y="-11" width="18" height="11" fill="${p.wall}"/><path d="M32,-10 L43,-18 L54,-10Z" fill="${p.roof}" opacity=".9"/><path d="${blob(r, 70, -16, 14, 16, 8)}" fill="${p.tree[0]}"/><path d="${blob(r, 86, -12, 10, 12, 8)}" fill="${p.tree[2]}"/></g>`;
    }
    let ground = `<path d="${hillPath(r, H + h * .1, h * .025, w, h, 2.5, r() * 3)}" fill="url(#gr)"/>`;
    for (let i = 0; i < 26; i++) {
      const cx = r() * w, cy = H + h * .12 + r() * (h - H - h * .12);
      ground += `<path d="${blob(r, cx, cy, w * (.06 + r() * .16), h * (.015 + r() * .04), 9)}" fill="${p.ground[1 + Math.floor(r() * (p.ground.length - 1))]}" opacity="${f1(0.3 + r() * 0.4)}"/>`;
    }
    let tufts = '';
    for (let i = 0; i < 220; i++) {
      const x = r() * w, y = H + h * .1 + Math.pow(r(), 0.85) * (h - H - h * .1);
      const k = (y - H) / (h - H);
      for (let j = 0; j < 3; j++) tufts += grassBlade(r, x + j * 4 * k, y, h * (.006 + k * .03 * r()), p.tuft, (r() - .5) * .5, 1 + k * 1.8);
    }
    if (kind === 'wheat') for (let i = 0; i < 110; i++) {
      const x = r() * w, y = H + h * .14 + r() * (h - H - h * .14);
      tufts += seedHead(r, x, y - 30, 6 + ((y - H) / (h - H)) * 9, p);
    }
    out += `<g filter="url(#wc)">${land}</g><g filter="url(#disp)" opacity=".9">${water}</g><g filter="url(#wc)">${ground}</g><g filter="url(#wcs)">${trees}</g><g filter="url(#wcs)" opacity=".75">${tufts}</g>`;
  }
  if (has('fore')) {
    let flora = '';
    const S = foreScale * h / 1000;
    const corner = (x0, x1, dens, tall = 1) => {
      for (let i = 0; i < dens; i++) {
        const x = x0 + r() * (x1 - x0);
        flora += grassBlade(r, x, h + 10, (90 + r() * 230) * S * tall, p.leaf[Math.floor(r() * 4)], (r() - .5) * .7, (4 + r() * 5) * S);
      }
      for (let i = 0; i < dens / 3; i++) {
        const x = x0 + r() * (x1 - x0);
        flora += leaf(r, x, h + 6, (70 + r() * 120) * S * tall, -50 - r() * 80, p.leaf[Math.floor(r() * 4)]);
      }
      for (let i = 0; i < dens / 3.5; i++) {
        const x = x0 + r() * (x1 - x0), y = h - (30 + r() * 230 * tall) * S;
        const t = r();
        if (kind === 'poppies') flora += poppy(r, x, y, (16 + r() * 14) * S);
        else if (t < 0.42) flora += daisy(r, x, y, (14 + r() * 16) * S, p);
        else if (t < 0.74) flora += clover(r, x, y, (16 + r() * 14) * S, p);
        else flora += seedHead(r, x, y - 20 * S, (10 + r() * 7) * S, p);
      }
    };
    if (fore === 'corners') { corner(-40, w * 0.32, 120); corner(w * 0.7, w + 40, 120); corner(w * 0.32, w * 0.7, 40, .5); }
    else if (fore === 'left') corner(-40, w * 0.36, 80);
    else if (fore === 'right') corner(w * 0.64, w + 40, 80);
    else if (fore === 'full') corner(-40, w + 40, 160);
    out += `<g filter="url(#wcs)">${flora}</g>`;
  }
  if (paper && has('sky')) out += `<rect width="${w}" height="${h}" filter="url(#paper)" opacity="${p.paper}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs>${filters(seed)}${defs}</defs>${out}</svg>`;
}

// a single drifting cloud, rendered alone for animation
export function cloudSVG(seed = 1, time = "day") {
  // a drifting puff of ground mist: round, soft, kept well inside the frame so the blur is never clipped
  const r = rng(seed);
  let o = "";
  const n = 8 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), k = Math.sin(t * Math.PI);
    o += `<ellipse cx="${f1(140 + t * 320)}" cy="${f1(138 - k * 16 + (r() - .5) * 26)}" rx="${f1(38 + k * 34 + r() * 14)}" ry="${f1(22 + k * 26 + r() * 10)}" fill="#fff"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260"><defs><filter id="mist" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.016 0.03" numOctaves="3" seed="${seed}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="44" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="20 15"/></filter></defs><g filter="url(#mist)" opacity="${time === "day" ? .62 : .25}">${o}</g></svg>`;
}

// ---------- panel washes: mostly white paper, pale trunks in the mist at the edges, a wash on top and forest floor at the bottom ----------
export function panel({ kind = "flowers", w = 800, h = 600, seed = 21, time = "day", tint = "sky" } = {}) {
  const r = rng(seed);
  const p = PAL[time], fp = FPAL.day;
  let body = `<rect width="${w}" height="${h}" fill="#e8f5f1"/>`;
  if (kind !== "plain") {
    let trunks = "";
    for (let i = 0; i < 6; i++) { const x = i % 2 ? r() * w * 0.17 : w - r() * w * 0.17; trunks += fTrunk(r, x, h * (0.94 + r() * 0.1), 12 + r() * 22, -30, i < 3 ? "#d3ebe5" : "#c0e0d8", "#9cc4ba", "#ffffff", (r() - .5) * 10); }
    body += `<g filter="url(#wcs)" opacity=".8">${trunks}</g><rect width="${w}" height="${f1(h * 0.75)}" fill="url(#pfade)"/>`;
  }
  const skyCol = tint === "sky" ? "#a6d5cb" : tint === "warm" ? "#cfe3cf" : tint === "green" ? "#b6dccf" : "#c9e0db";
  for (let i = 0; i < 7; i++) body += `<path d="${blob(r, r() * w, h * (0.05 + r() * 0.35), 120 + r() * 220, 40 + r() * 70)}" fill="${skyCol}" opacity="${f1(.18 + r() * .25)}" filter="url(#soft)"/>`;
  if (kind !== "plain") for (let i = 0; i < 4; i++) body += `<path d="${blob(r, r() * w, h * (0.82 + r() * .2), 160 + r() * 200, 40 + r() * 30)}" fill="${fp.moss[i % 4]}" opacity=".28" filter="url(#soft)"/>`;
  let flora = "";
  const n = kind === "ferns" ? 30 : 80;
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const edge = Math.min(x, w - x) / (w / 2);
    const len = (kind === "reeds" ? 220 : 120) * (1.2 - edge * 0.7) * (0.5 + r());
    flora += grassBlade(r, x, h + 6, len * (kind === "ferns" ? .6 : 1), fp.leaf[Math.floor(r() * 4)], (r() - .5) * .5, 2 + r() * 3);
  }
  if (kind === "ferns") for (let i = 0; i < 8; i++) { const x = (i + r() * 0.8) * w / 7.5; const edge = Math.min(x, w - x) / (w / 2); flora += fFernClump(r, x, h + 14, (150 + r() * 110) * (1.15 - edge * 0.45), fp.leaf, 7); }
  if (kind === "reeds") for (let i = 0; i < 6; i++) { const x = r() < .5 ? r() * w * .2 : w - r() * w * .2; flora += fFernClump(r, x, h + 14, 170 + r() * 90, fp.leaf, 6); }
  if (kind === "flowers" || kind === "meadow") {
    for (let i = 0; i < 22; i++) {
      const x = r() * w, y = h - 14 - r() * h * 0.2;
      const t = r();
      if (t < .5) flora += fShroomCluster(r, x, y, 6 + r() * 8, fp, 1 + Math.floor(r() * 3));
      else if (t < .8) flora += fFernClump(r, x, y + 10, 40 + r() * 40, fp.leaf, 5);
      else flora += seedHead(r, x, y - 20, 6 + r() * 5, p);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs>${filters(seed, 0.7)}<linearGradient id="pfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f5f1" stop-opacity=".95"/><stop offset="1" stop-color="#e8f5f1" stop-opacity="0"/></linearGradient></defs>
${body}
<g filter="url(#wcs)">${flora}</g>
<rect width="${w}" height="${h}" filter="url(#paper)" opacity=".12"/>
</svg>`;
}

// ---------- mascot: one round mushroom, a little lost ----------
// costume: bandana | glasses | shades | crown | headset | sleepy
export const CAPS = { brown: ['#b8683f', '#94502f'], red: ['#c4493a', '#9c3529'], ochre: ['#c89443', '#a2722f'], plum: ['#8d5a6b', '#6d4251'], moss: ['#8d9a4d', '#6f7a37'] };
export function mascot({ costume = 'bandana', cap = 'brown', id = 'm', look = 'lost', filter = true, scarf = '#b8e03c', part = 'all' } = {}) {
  const [c1, c2] = CAPS[cap] || CAPS.brown;
  const ink = '#4a2e1e';
  const pupils = look === 'lost' ? [[-5, 1], [5, -1]] : look === 'up' ? [[1, -6], [-1, -6]] : look === 'down' ? [[0, 5], [0, 5]] : [[0, 0], [0, 0]];
  const eye = (cx, i) => `<g class="eye"><ellipse cx="${cx}" cy="128" rx="25" ry="27" fill="#fff" stroke="${ink}" stroke-width="2.4"/><ellipse cx="${cx - 6}" cy="120" rx="9" ry="6" fill="#fff" opacity=".9"/>${costume === 'sleepy' ? `<path d="M${cx - 20},130 q20,10 40,0" stroke="${ink}" stroke-width="3" fill="none"/>` : `<circle class="pupil" cx="${cx + pupils[i][0]}" cy="${128 + pupils[i][1]}" r="4.6" fill="#141010"/>`}</g>`;
  let extra = '';
  if (costume === 'glasses') extra = `<circle cx="74" cy="128" r="29" fill="none" stroke="#2c2420" stroke-width="5"/><circle cx="128" cy="128" r="29" fill="none" stroke="#2c2420" stroke-width="5"/><path d="M103,126 h-4" stroke="#2c2420" stroke-width="5"/>`;
  if (costume === 'shades') extra = `<path d="M44,118 q30,-8 56,0 q0,22 -28,26 q-28,-2 -28,-26Z M102,118 q30,-8 56,0 q0,22 -28,26 q-28,-2 -28,-26Z" fill="#141414"/><path d="M98,120 h8" stroke="#141414" stroke-width="4"/><path d="M52,122 q8,-4 16,0" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>`;
  if (costume === 'crown') extra = `<path d="M72,30 l8,-22 l12,16 l9,-20 l9,20 l12,-16 l8,22Z" fill="#e6c14a" stroke="${ink}" stroke-width="2"/>`;
  if (costume === 'headset') extra = `<path d="M40,112 q60,-80 122,0" stroke="#2c2c2c" stroke-width="6" fill="none"/><rect x="32" y="108" width="14" height="26" rx="6" fill="#2c2c2c"/><rect x="156" y="108" width="14" height="26" rx="6" fill="#2c2c2c"/>`;
  const hoodie = costume === 'glasses';
  const body = hoodie ? '#4b5048' : '#f0e2c2';
  const svg = `
<g class="mascot-body" ${filter ? `filter="url(#${id}-t)"` : ''}>
  <path d="M62,196 q-4,16 8,18 q10,0 12,-14Z M120,200 q2,14 14,12 q10,-4 4,-18Z" fill="#7a4a2c" stroke="${ink}" stroke-width="2"/>
  <path d="M46,92 C40,150 52,206 101,206 C150,206 162,150 156,92 Z" fill="${body}" stroke="${ink}" stroke-width="2.4"/>
  <path d="M60,170 C70,196 132,196 142,170" fill="none" stroke="${hoodie ? '#3a3e37' : '#ddc9a0'}" stroke-width="10" opacity=".6"/>
  <path d="M46,150 q-20,8 -18,30" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M156,150 q20,8 18,30" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M18,98 C14,40 62,6 101,6 C140,6 188,40 184,98 C150,108 52,108 18,98Z" fill="${c1}" stroke="${ink}" stroke-width="2.4"/>
  <path d="M30,92 C30,52 66,22 101,20 C72,30 50,58 46,96Z" fill="#fff" opacity=".18"/>
  <path d="M40,98 C70,106 132,106 162,98 C140,112 62,112 40,98Z" fill="${c2}" opacity=".7"/>
  <ellipse cx="66" cy="46" rx="13" ry="9" fill="#f6ead0"/><ellipse cx="118" cy="30" rx="10" ry="7" fill="#f6ead0"/><ellipse cx="148" cy="62" rx="12" ry="8" fill="#f6ead0"/><ellipse cx="96" cy="70" rx="8" ry="6" fill="#f6ead0"/><ellipse cx="40" cy="78" rx="6" ry="5" fill="#f6ead0"/>
  </g><g class="mascot-face">
  ${eye(74, 0)}${eye(128, 1)}
  <path d="M93,166 h16" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
  ${hoodie ? '' : `<path d="M50,178 C80,192 122,192 152,178 L150,190 C120,204 82,204 52,190Z" fill="${scarf}" stroke="#6f8f1e" stroke-width="1.6"/><path d="M146,182 l22,-6 l-6,14 l10,8 l-22,2Z" fill="${scarf}" stroke="#6f8f1e" stroke-width="1.6"/>`}
  ${extra}
</g>`;
  const filt = filter ? `<filter id="${id}-f" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="${id}-t" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="8" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .32  0 0 0 0 .2  0 0 0 0 .1  0 0 0 -.9 .5" result="nn"/><feComposite in="nn" in2="SourceGraphic" operator="in" result="tex"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tex"/></feMerge></filter>` : '';
  // part: 'body' = textured body only (for rasterising), 'face' = plain vector face only (eyes stay live)
  const pick = part === 'body' ? svg.replace(/<g class="mascot-face">[\s\S]*$/, '') : part === 'face' ? svg.replace(/^[\s\S]*?<\/g><g class="mascot-face">/, '<g class="mascot-face">') : svg;
  if (part === 'face') return { defs: '', body: pick, viewBox: '0 0 204 222' };
  return { defs: filt, body: `<g ${filter ? `filter="url(#${id}-f)"` : ''}>${pick}</g>`, viewBox: '0 0 204 222' };
}
export function mascotSVG(opts = {}) {
  const m = mascot(opts);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.viewBox}"><defs>${m.defs}</defs>${m.body}</svg>`;
}

// ---------- seed (acorn-like spore pod) ----------
export function sporeSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80"><path d="M30,8 C50,10 56,40 46,62 C40,76 20,76 14,62 C4,40 10,10 30,8Z" fill="#b8743f" stroke="#5a3520" stroke-width="2"/><path d="M30,12 C26,30 26,56 30,72" stroke="#8a5130" stroke-width="2" fill="none"/><path d="M20,24 C18,36 18,50 22,60" stroke="#fff" stroke-width="3" opacity=".3" fill="none"/><path d="M30,8 q2,-6 8,-6" stroke="#5a3520" stroke-width="2.5" fill="none"/></svg>`;
}

// ---------- coin ----------
export function coinSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${filters(5, .4)}</defs><g filter="url(#wcs)"><circle cx="100" cy="104" r="86" fill="#3f6a1c"/><circle cx="100" cy="98" r="86" fill="#5b8a2b"/><circle cx="100" cy="98" r="70" fill="none" stroke="#88b44e" stroke-width="6"/>${markPath('#f4f7ee', 62, 56, 76)}</g></svg>`;
}

// ---------- brand mark: a tiny mushroom with a link ring ----------
export function markPath(col = 'currentColor', x = 0, y = 0, s = 24) {
  const k = s / 24;
  const c = (cx, cy, r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
  const cap = 'M1.4,12.6 C1.4,6.4 6.1,2 12,2 C17.9,2 22.6,6.4 22.6,12.6 C22.6,13.6 21.8,14.2 20.8,14 C15,13 9,13 3.2,14 C2.2,14.2 1.4,13.6 1.4,12.6Z';
  const stem = 'M8.9,15 C8.5,17.6 8.5,19.8 9.1,21.2 C9.5,22.1 10.5,22.6 12,22.6 C13.5,22.6 14.5,22.1 14.9,21.2 C15.5,19.8 15.5,17.6 15.1,15 C13,14.7 11,14.7 8.9,15Z';
  return `<g transform="translate(${x},${y}) scale(${k})" fill="${col}" fill-rule="evenodd"><path d="${cap}${c(7.9, 7.6, 2)}${c(14.9, 5.3, 1.3)}${c(16.9, 9.9, 1.35)}"/><path d="${stem}${c(10.7, 18.1, 0.95)}${c(13.3, 18.1, 0.95)}"/></g>`;
}
export function markSVG(col = 'currentColor') {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${markPath(col)}</svg>`;
}

// ---------- forest: the Sporelink mushroom wood ----------
// Tall trunks fading into mist, light falling through the canopy, moss, ferns and mushrooms.
// At night the caps glow lime and spores drift in the dark.
const FPAL = {
  day: {
    air: ["#b2dad2", "#c9e7e0", "#dbf0eb", "#e5f4f0"],
    far: ["#c3e2db", "#a8cfc6"], farCanopy: ["#b0d7cc", "#bfe0d6", "#a3cec2"],
    mid: ["#86b0a6", "#79a59a", "#92bab0"], midBark: "#5b857c",
    trunk: ["#5d746c", "#50665f", "#687e76", "#485d56"], bark: "#283a36", lit: "#eafff9",
    canopy: ["#5d9a89", "#72ad9b", "#4e8777", "#8bc1b0", "#427a6b"],
    moss: ["#8ac2af", "#9ecfbd", "#77b39f", "#b2dccc"],
    floor: ["#c6e5db", "#b3d9cd", "#bbd8cb", "#a4cebf"], earth: "#a7c4b7", path: "#e6f5f0",
    leaf: ["#4e8f7b", "#65a590", "#3e7a68", "#7fb9a5"], litter: ["#9bc4b5", "#c49f78", "#84b0a1", "#b38c66"],
    ray: "#f6fffc", rayOp: .55, mist: "#ffffff", mistOp: .55,
    bracket: "#c99a62", caps: ["#c8604a", "#d07a52", "#d3a25a", "#a86b4e"], stem: "#f2f3e8", stemShade: "#c6d4c4", gill: "#e2e6d3", dot: "#fffdf5",
    rock: "#a6c6bd", water: "#a6dbd4", water2: "#d6f2ec", mote: "#f6fffc", glow: false, paper: .14,
  },
  night: {
    air: ["#081615", "#0c1e1d", "#112725", "#16302c"],
    far: ["#14302d", "#183834"], farCanopy: ["#0f2523", "#12302c", "#0c201e"],
    mid: ["#112825", "#14302b", "#0f2421"], midBark: "#0a1b19",
    trunk: ["#0b1c1a", "#0f2320", "#132824", "#091715"], bark: "#050f0e", lit: "#4f8f82",
    canopy: ["#0c1f1c", "#102824", "#091916", "#14302b", "#071412"],
    moss: ["#1b3d36", "#22483f", "#17352f", "#2a5248"],
    floor: ["#14302b", "#122b27", "#18352f", "#102623"], earth: "#18302b", path: "#1f3d37",
    leaf: ["#173a33", "#1f473e", "#12302a", "#275148"], litter: ["#213a33", "#284239", "#1c332d", "#2e483e"],
    ray: "#c8fff0", rayOp: .12, mist: "#4f8f84", mistOp: .22,
    bracket: "#2c524a", caps: ["#7ce8cf", "#9ff3df", "#5fd6c4", "#c6fff0"], stem: "#d0efe7", stemShade: "#7fb7aa", gill: "#8fe3cf", dot: "#eafffa",
    rock: "#18302b", water: "#1c3f3c", water2: "#346a63", mote: "#a8ffe9", glow: true, paper: .2,
  },
};
const FAUTUMN = {
  day: { canopy: ["#c9a46a", "#b88b57", "#d8bb83", "#7fb5a3", "#5f9a89"], farCanopy: ["#d9d8b8", "#e2e3c6", "#cfd2b0"], floor: ["#d6e0c8", "#c9d8bd", "#cfd9c1", "#bfcfb2"], leaf: ["#8f9a5a", "#a7a565", "#6f8f6a", "#b9ad72"], ray: "#fffbea" },
  night: {},
};

function fTrunk(r, x, base, wd, top, col, bark, lit, lean = 0) {
  const hw = wd / 2, tw = hw * 0.8, fl = hw * (1.45 + r() * 0.5), L = base - top;
  const off = (y) => lean * (base - y) / L;
  const yN = base - wd * 1.3;
  const d = `M${f1(x - fl)},${f1(base + 6)} Q${f1(x - hw)},${f1(base - wd * 0.3)} ${f1(x - hw + off(yN))},${f1(yN)} L${f1(x - tw + lean)},${f1(top)} L${f1(x + tw + lean)},${f1(top)} L${f1(x + hw + off(yN))},${f1(yN)} Q${f1(x + hw)},${f1(base - wd * 0.3)} ${f1(x + fl)},${f1(base + 6)}Z`;
  let o = `<path d="${d}" fill="${col}"/>`;
  o += `<path d="M${f1(x + hw * 0.35 + off(yN))},${f1(yN)} L${f1(x + tw * 0.4 + lean)},${f1(top)} L${f1(x + tw * 0.95 + lean)},${f1(top)} L${f1(x + hw * 0.95 + off(yN))},${f1(yN)}Z" fill="${lit}" opacity=".18"/>`;
  const n = Math.max(2, Math.round(wd / 12));
  for (let i = 0; i < n; i++) {
    const bx = x - hw * 0.75 + ((i + 0.3 + r() * 0.4) / n) * hw * 1.5;
    const y0 = base - wd * 0.4 - r() * L * 0.25, y1 = top + r() * L * 0.45;
    const m = (y0 + y1) / 2;
    o += `<path d="M${f1(bx + off(y0))},${f1(y0)} Q${f1(bx + off(m) + (r() - .5) * wd * .18)},${f1(m)} ${f1(bx + off(y1))},${f1(y1)}" stroke="${bark}" stroke-width="${f1(1 + wd * 0.035)}" fill="none" stroke-linecap="round" opacity="${f1(.18 + r() * .25)}"/>`;
  }
  return o;
}

function fCanopy(r, cx, cy, s, cols, n = 9) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const x = cx + (r() - .5) * s * 2.6, y = cy + (r() - .5) * s * 1.1;
    const rr = s * (0.3 + r() * 0.42);
    o += `<path d="${blob(r, x, y, rr * 1.25, rr * (0.7 + r() * .3), 10)}" fill="${cols[Math.floor(r() * cols.length)]}" opacity="${f1(.72 + r() * .28)}"/>`;
  }
  return o;
}

function fFern(r, x, y, L, ang, cols) {
  let a = ang * Math.PI / 180, px = x, py = y;
  const n = 15, droop = (ang > -90 ? 1 : -1) * (0.03 + r() * 0.035);
  const pts = [];
  for (let i = 1; i <= n; i++) { a += droop; px += Math.cos(a) * L / n; py += Math.sin(a) * L / n; pts.push([px, py, a]); }
  let o = `<path d="M${f1(x)},${f1(y)}${pts.map(([qx, qy]) => ` L${f1(qx)},${f1(qy)}`).join('')}" stroke="${cols[2]}" stroke-width="${f1(1.2 + L * 0.008)}" fill="none" stroke-linecap="round"/>`;
  for (let i = 1; i < n; i++) {
    const [qx, qy, qa] = pts[i]; const t = (i + 1) / n;
    const ll = L * (0.19 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95)) + 0.025);
    const deg = qa * 180 / Math.PI;
    o += leaf(r, qx, qy, ll, deg + 58, cols[i % cols.length]) + leaf(r, qx, qy, ll, deg - 58, cols[(i + 1) % cols.length]);
  }
  return o;
}
function fFernClump(r, x, y, L, cols, k = 7) {
  let o = '';
  for (let i = 0; i < k; i++) {
    const ang = -165 + (i + r() * 0.8) * (150 / k);
    o += fFern(r, x + (r() - .5) * L * 0.1, y, L * (0.55 + r() * 0.5) * (1 - Math.abs(ang + 90) / 260), ang, cols);
  }
  return o;
}

function fShroom(r, x, y, s, p, capCol) {
  const sw = s * (0.28 + r() * 0.1), sh = s * (0.9 + r() * 0.9), lean = (r() - .5) * s * 0.5;
  const top = y - sh;
  let o = '';
  if (p.glow) o += `<circle cx="${f1(x + lean)}" cy="${f1(top - s * .2)}" r="${f1(s * 3)}" fill="url(#glow)"/>`;
  const stem = (a, b) => `M${f1(x + sw * a * 1.2)},${f1(y)} Q${f1(x + sw * a * 0.9 + lean * 0.3)},${f1(y - sh * 0.5)} ${f1(x + sw * a * 0.8 + lean)},${f1(top)} L${f1(x + sw * b * 0.8 + lean)},${f1(top)} Q${f1(x + sw * b * 0.9 + lean * 0.3)},${f1(y - sh * 0.5)} ${f1(x + sw * b * 1.2)},${f1(y)}Z`;
  o += `<path d="${stem(-1, 1)}" fill="${p.stem}"/><path d="${stem(0.3, 1)}" fill="${p.stemShade}" opacity=".55"/>`;
  const cx = x + lean, cy = top + s * 0.12, ch = s * (0.65 + r() * 0.4), pk = ch * 0.83;
  o += `<path d="M${f1(cx - s)},${f1(cy)} C${f1(cx - s)},${f1(cy - ch * 1.1)} ${f1(cx + s)},${f1(cy - ch * 1.1)} ${f1(cx + s)},${f1(cy)} Q${f1(cx)},${f1(cy - s * 0.2)} ${f1(cx - s)},${f1(cy)}Z" fill="${capCol}"/>`;
  o += `<path d="M${f1(cx - s * 0.9)},${f1(cy - s * 0.03)} Q${f1(cx)},${f1(cy - s * 0.2)} ${f1(cx + s * 0.9)},${f1(cy - s * 0.03)} Q${f1(cx)},${f1(cy + s * 0.12)} ${f1(cx - s * 0.9)},${f1(cy - s * 0.03)}Z" fill="${p.gill}" opacity=".8"/>`;
  o += `<path d="${blob(r, cx - s * 0.36, cy - pk * 0.62, s * 0.26, s * 0.12, 7)}" fill="#fff" opacity="${p.glow ? .45 : .24}"/>`;
  const ns = 2 + Math.floor(r() * 4);
  for (let i = 0; i < ns; i++) {
    const u = (r() * 2 - 1) * 0.72;
    const yy = cy - pk * (1 - u * u) * (0.3 + r() * 0.55);
    o += `<ellipse cx="${f1(cx + u * s)}" cy="${f1(yy)}" rx="${f1(s * (0.07 + r() * 0.07))}" ry="${f1(s * (0.05 + r() * 0.04))}" fill="${p.dot}" opacity=".9"/>`;
  }
  return o;
}
function fShroomCluster(r, x, y, s, p, n = 3) {
  const items = [];
  const cap = p.caps[Math.floor(r() * p.caps.length)];
  for (let i = 0; i < n; i++) items.push([x + (r() - .5) * s * 3.2, y + (r() - .5) * s * 0.5, s * (i === 0 ? 1 : 0.4 + r() * 0.5), r() < 0.75 ? cap : p.caps[Math.floor(r() * p.caps.length)]]);
  items.sort((a, b) => a[1] - b[1] || b[2] - a[2]);
  return items.map(([a, b, c, d]) => fShroom(r, a, b, c, p, d)).join('');
}
function fMoss(r, x, y, s, p) {
  let o = `<path d="${blob(r, x, y, s, s * 0.42, 9)}" fill="${p.moss[Math.floor(r() * p.moss.length)]}"/>`;
  for (let i = 0; i < 7; i++) o += `<path d="${blob(r, x + (r() - .5) * s * 1.4, y - r() * s * 0.25, s * (0.12 + r() * 0.18), s * (0.08 + r() * 0.1), 7)}" fill="${p.moss[Math.floor(r() * p.moss.length)]}" opacity=".85"/>`;
  return o;
}
function fRock(r, x, y, s, p) {
  return `<path d="${blob(r, x, y - s * 0.3, s, s * 0.62, 8)}" fill="${p.rock}"/><path d="${blob(r, x - s * 0.1, y - s * 0.72, s * 0.75, s * 0.25, 8)}" fill="${p.moss[0]}" opacity=".9"/>`;
}
function fLog(r, x, y, len, th, p) {
  let o = `<path d="M${f1(x)},${f1(y - th)} L${f1(x + len)},${f1(y - th * 1.08)} Q${f1(x + len + th * 0.5)},${f1(y - th * 0.5)} ${f1(x + len)},${f1(y + th * 0.05)} L${f1(x)},${f1(y)}Z" fill="${p.trunk[1]}"/>`;
  o += `<ellipse cx="${f1(x)}" cy="${f1(y - th * 0.5)}" rx="${f1(th * 0.32)}" ry="${f1(th * 0.52)}" fill="${p.earth}"/><ellipse cx="${f1(x)}" cy="${f1(y - th * 0.5)}" rx="${f1(th * 0.16)}" ry="${f1(th * 0.28)}" fill="none" stroke="${p.trunk[3]}" stroke-width="2" opacity=".6"/>`;
  for (let i = 0; i < 4; i++) { const yy = y - th * (0.25 + i * 0.18); o += `<path d="M${f1(x + th * 0.4)},${f1(yy)} L${f1(x + len * (0.5 + r() * 0.4))},${f1(yy - th * 0.04)}" stroke="${p.bark}" stroke-width="1.6" opacity=".25"/>`; }
  o += `<path d="${blob(r, x + len * 0.45, y - th * 1.02, len * 0.4, th * 0.18, 9)}" fill="${p.moss[1]}"/>`;
  for (let i = 0; i < 3; i++) { const bx = x + len * (0.25 + i * 0.22); o += `<path d="M${f1(bx - th * .3)},${f1(y - th * .35)} Q${f1(bx)},${f1(y - th * .7)} ${f1(bx + th * .3)},${f1(y - th * .35)}Z" fill="${p.bracket}"/>`; }
  return o;
}

export function forest({ kind = 'glade', time = 'day', w = 1600, h = 1000, seed = 7, horizon = 0.62, parts = ['sky', 'land', 'fore'], fore = 'corners', foreScale = 1, paper = true, near = true, canopy = true, log = true, path = true, rays = true, clear = 0.5 } = {}) {
  const r = rng(seed);
  const p = { ...FPAL[time], ...(kind === 'autumn' ? FAUTUMN[time] : {}) };
  const H = h * horizon, S = h / 1000;
  const has = (k) => parts.includes(k);
  const cL = w * (clear - 0.14), cR = w * (clear + 0.14);
  const inClear = (x) => x > cL && x < cR;
  const defs = `<linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.air[0]}"/><stop offset=".35" stop-color="${p.air[1]}"/><stop offset="${f1(horizon * 85) / 100}" stop-color="${p.air[2]}"/><stop offset="1" stop-color="${p.air[3]}"/></linearGradient>
<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.floor[0]}"/><stop offset=".5" stop-color="${p.floor[1]}"/><stop offset="1" stop-color="${p.floor[3]}"/></linearGradient>
<linearGradient id="rayg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ray}" stop-opacity="1"/><stop offset=".65" stop-color="${p.ray}" stop-opacity=".4"/><stop offset="1" stop-color="${p.ray}" stop-opacity="0"/></linearGradient>
<linearGradient id="mistg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mist}" stop-opacity="0"/><stop offset=".6" stop-color="${p.mist}" stop-opacity="1"/><stop offset="1" stop-color="${p.mist}" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#b9fff0" stop-opacity=".55"/><stop offset=".45" stop-color="#7ce8cf" stop-opacity=".18"/><stop offset="1" stop-color="#7ce8cf" stop-opacity="0"/></radialGradient>`;
  let out = '';
  if (has('sky')) {
    out += `<rect width="${w}" height="${h}" fill="url(#air)"/>`;
    out += `<rect width="${w}" height="${f1(H)}" filter="url(#gran)" opacity="${time === 'day' ? .1 : .1}"/>`;
    if (p.glow) {
      for (let i = 0; i < 50; i++) out += `<circle cx="${f1(cL + r() * (cR - cL))}" cy="${f1(r() * H * 0.3)}" r="${f1(0.6 + r() * 1.3)}" fill="#e3fff8" opacity="${f1(0.2 + r() * 0.55)}"/>`;
      out += `<circle cx="${f1(w * (clear + 0.08))}" cy="${f1(h * 0.06)}" r="${f1(h * 0.16)}" fill="#d6fff4" opacity=".1" filter="url(#soft)"/>`;
    }
    let far = '';
    if (canopy) for (let i = 0; i < 16; i++) far += `<path d="${blob(r, (i + r()) * w / 15, h * (-0.04 + r() * 0.1), w * (0.05 + r() * 0.05), h * (0.06 + r() * 0.05), 10)}" fill="${p.farCanopy[i % 3]}" opacity="${f1(.55 + r() * .35)}"/>`;
    for (let i = 0; i < 26; i++) { const x = (i + r()) * w / 25; far += fTrunk(r, x, H + h * 0.005, (7 + r() * 11) * S, -40, p.far[0], p.far[1], p.lit, (r() - .5) * 10); }
    far += `<rect x="0" y="${f1(H - h * 0.22)}" width="${w}" height="${f1(h * 0.3)}" fill="url(#mistg)" opacity="${p.mistOp}"/>`;
    for (let i = 0; i < 15; i++) { const x = (i + r()) * w / 14; if (inClear(x) && r() < .6) continue; far += fTrunk(r, x, H + h * 0.02, (14 + r() * 16) * S, -40, p.far[1], p.midBark, p.lit, (r() - .5) * 16); }
    out += `<g filter="url(#wcs)">${far}</g>`;
    out += `<rect x="0" y="${f1(H - h * 0.12)}" width="${w}" height="${f1(h * 0.16)}" fill="url(#mistg)" opacity="${p.mistOp * 0.8}" filter="url(#soft)"/>`;
  }
  if (has('land')) {
    let ground = `<path d="${hillPath(r, H + h * 0.02, h * 0.012, w, h, 2.2, r() * 3)}" fill="url(#fl)"/>`;
    for (let i = 0; i < 22; i++) { const cx = r() * w, cy = H + h * 0.04 + r() * (h - H); ground += `<path d="${blob(r, cx, cy, w * (.05 + r() * .12), h * (.012 + r() * .03), 9)}" fill="${r() < .6 ? p.moss[Math.floor(r() * 4)] : p.floor[2]}" opacity="${f1(.22 + r() * .26)}"/>`; }
    if (path) {
      const bx = w * (clear - 0.02), tx = w * clear;
      ground += `<path d="M${f1(bx - w * 0.2)},${h + 20} C${f1(bx - w * 0.12)},${f1(h - (h - H) * 0.45)} ${f1(tx + w * 0.1)},${f1(H + (h - H) * 0.35)} ${f1(tx - w * 0.012)},${f1(H + h * 0.025)} L${f1(tx + w * 0.012)},${f1(H + h * 0.025)} C${f1(tx + w * 0.16)},${f1(H + (h - H) * 0.35)} ${f1(bx + w * 0.08)},${f1(h - (h - H) * 0.45)} ${f1(bx + w * 0.17)},${h + 20}Z" fill="${p.path}" opacity=".85"/>`;
    }
    let water = '';
    if (kind === 'stream') {
      let d = `M${f1(w * 0.46)},${f1(H + h * 0.02)} C${f1(w * 0.62)},${f1(H + h * 0.05)} ${f1(w * 0.7)},${f1(H + h * 0.1)} ${f1(w * 0.56)},${f1(H + h * 0.16)} S${f1(w * 0.48)},${f1(H + h * 0.27)} ${f1(w * 0.72)},${f1(h * 1.05)}`;
      water += `<path d="${d}" stroke="${p.water}" stroke-width="${f1(h * 0.045)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${p.water2}" stroke-width="${f1(h * 0.012)}" fill="none" opacity=".6" transform="translate(-5,-3)"/>`;
      for (let i = 0; i < 5; i++) water += fRock(r, w * (0.5 + r() * 0.2), H + h * (0.08 + i * 0.07), h * 0.018, p);
    }
    if (kind === 'pool') {
      water += `<path d="${blob(r, w * clear, H + h * 0.12, w * 0.2, h * 0.06, 12)}" fill="${p.water}"/><path d="${blob(r, w * clear - 20, H + h * 0.11, w * 0.15, h * 0.03, 10)}" fill="${p.water2}" opacity=".6"/>`;
      for (let i = 0; i < 7; i++) { const x = w * (clear - 0.15 + r() * 0.3), y = H + h * (0.09 + r() * 0.07); water += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(h * 0.022)}" ry="${f1(h * 0.008)}" fill="${p.leaf[1]}"/>`; }
    }
    let mid = '';
    for (let i = 0; i < 9; i++) {
      let x = r() * w; if (inClear(x)) x = r() < .5 ? cL - r() * w * 0.12 : cR + r() * w * 0.12;
      const base = H + h * (0.03 + r() * 0.05);
      mid += fTrunk(r, x, base, (28 + r() * 26) * S, -40, p.mid[i % 3], p.midBark, p.lit, (r() - .5) * 20);
      mid += fMoss(r, x, base, (30 + r() * 20) * S, p);
    }
    let nearT = '';
    if (near) [[0.035, 0.085, 0.97], [0.17, 0.045, 0.86], [0.84, 0.05, 0.88], [0.975, 0.09, 1.0]].forEach(([fx, fw, fb]) => {
      const x = w * fx + (r() - .5) * w * 0.02, base = h * fb, wd = w * fw;
      nearT += fTrunk(r, x, base, wd, -60, p.trunk[Math.floor(r() * 4)], p.bark, p.lit, (r() - .5) * wd * 0.4);
      nearT += fMoss(r, x, base - 4, wd * 0.9, p);
    });
    let cano = '';
    if (canopy) {
      for (let i = 0; i < 20; i++) {
        const x = (i + r() * 0.8) * w / 19;
        const edge = Math.min(1, Math.abs(x / w - clear) / 0.5);
        if (inClear(x)) { if (r() < 0.5) cano += fCanopy(r, x, -h * 0.05, h * 0.05, p.canopy, 5); continue; }
        cano += fCanopy(r, x, -h * 0.04 + edge * h * 0.06 + r() * h * 0.04, h * (0.06 + edge * 0.09), p.canopy, 8 + Math.round(edge * 6));
      }
      for (let i = 0; i < 14; i++) {
        const x = r() < .5 ? r() * w * 0.3 : w - r() * w * 0.3, y0 = h * (0.05 + r() * 0.12);
        for (let j = 0; j < 6; j++) cano += leaf(r, x + (r() - .5) * 20, y0 + j * h * 0.022, h * (0.02 + r() * 0.015), 60 + r() * 60, p.canopy[j % 5]);
      }
    }
    let light = '';
    if (rays) {
      const sx = w * (clear + 0.2);
      for (let i = 0; i < (p.glow ? 4 : 7); i++) {
        const x0 = sx + (r() - .5) * w * 0.32, w0 = (18 + r() * 46) * S, slope = 0.3 + r() * 0.14, L = h * (0.7 + r() * 0.3), w1 = w0 * (3 + r() * 2.5), x1 = x0 - slope * L;
        light += `<path d="M${f1(x0 - w0 / 2)},-20 L${f1(x0 + w0 / 2)},-20 L${f1(x1 + w1 / 2)},${f1(L)} L${f1(x1 - w1 / 2)},${f1(L)}Z" fill="url(#rayg)" opacity="${f1(p.rayOp * (0.45 + r() * 0.6))}"/>`;
      }
    }
    let floor = '';
    for (let i = 0; i < 7; i++) { const x = r() * w; if (inClear(x)) continue; floor += fRock(r, x, H + h * (0.05 + r() * 0.2), (14 + r() * 18) * S, p); }
    for (let i = 0; i < 14; i++) { const x = r() * w, y = H + h * (0.04 + r() * 0.18); floor += fFernClump(r, x, y, (40 + (y - H) / (h - H) * 120) * S, p.leaf, 5); }
    if (log) floor += fLog(r, w * 0.1, H + h * 0.15, w * 0.2, h * 0.05, p);
    for (let i = 0; i < 16; i++) { const x = r() * w, y = H + h * (0.04 + r() * (1 - horizon) * 0.7), k = (y - H) / (h - H); floor += fShroomCluster(r, x, y, (5 + k * 22) * S, p, 1 + Math.floor(r() * 3)); }
    if (kind === 'toadstool') for (let i = 0; i < 18; i++) { const x = r() * w, y = H + h * (0.06 + r() * (1 - horizon) * 0.8), k = (y - H) / (h - H); floor += fShroom(r, x, y, (8 + k * 30) * S, p, p.caps[0]); }
    let litter = '';
    for (let i = 0; i < 160; i++) {
      const x = r() * w, y = H + h * 0.03 + Math.pow(r(), 0.8) * (h - H), k = (y - H) / (h - H);
      if (r() < .45) litter += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1((2 + k * 7) * S)}" ry="${f1((1 + k * 3) * S)}" transform="rotate(${f1(r() * 180)} ${f1(x)} ${f1(y)})" fill="${p.litter[Math.floor(r() * 4)]}" opacity=".8"/>`;
      else for (let j = 0; j < 2; j++) litter += grassBlade(r, x + j * 3, y, h * (.006 + k * .022 * r()), p.leaf[Math.floor(r() * 4)], (r() - .5) * .5, 1 + k * 1.4);
    }
    let motes = '';
    const nm = p.glow ? 46 : 36;
    for (let i = 0; i < nm; i++) {
      const x = r() * w, y = h * (0.12 + r() * (horizon + 0.15)), rr = (p.glow ? 1.2 + r() * 2.2 : 1 + r() * 1.8) * S;
      if (p.glow) motes += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 6)}" fill="url(#glow)"/>`;
      motes += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${p.mote}" opacity="${f1(.45 + r() * .5)}"/>`;
    }
    out += `<g filter="url(#wc)">${ground}</g><g filter="url(#disp)" opacity=".92">${water}</g><g filter="url(#wcs)">${mid}</g><g filter="url(#wcs)">${floor}</g><g filter="url(#wcs)" opacity=".8">${litter}</g><g filter="url(#soft)">${light}</g><g filter="url(#wcs)">${nearT}${cano}</g>${motes}`;
  }
  if (has('fore')) {
    let flora = '';
    const F = foreScale * S;
    const corner = (x0, x1, dens, tall = 1) => {
      for (let i = 0; i < dens; i++) flora += grassBlade(r, x0 + r() * (x1 - x0), h + 10, (60 + r() * 160) * F * tall, p.leaf[Math.floor(r() * 4)], (r() - .5) * .7, (3 + r() * 4) * F);
      for (let i = 0; i < Math.max(1, dens / 30); i++) flora += fFernClump(r, x0 + r() * (x1 - x0), h + 20, (180 + r() * 160) * F * tall, p.leaf, 8);
      for (let i = 0; i < Math.max(1, dens / 40); i++) flora += fShroomCluster(r, x0 + r() * (x1 - x0), h - (8 + r() * 50) * F, (26 + r() * 24) * F * tall, p, 2 + Math.floor(r() * 3));
      for (let i = 0; i < dens / 4; i++) flora += leaf(r, x0 + r() * (x1 - x0), h + 6, (50 + r() * 90) * F * tall, -40 - r() * 100, p.leaf[Math.floor(r() * 4)]);
      flora += fMoss(r, x0 + (x1 - x0) * (0.3 + r() * 0.4), h + 14, (x1 - x0) * 0.18, p);
    };
    if (fore === 'corners') { corner(-40, w * 0.3, 90); corner(w * 0.72, w + 40, 90); }
    else if (fore === 'left') corner(-40, w * 0.36, 70);
    else if (fore === 'right') corner(w * 0.64, w + 40, 70);
    else if (fore === 'full') { corner(-40, w * 0.36, 70); corner(w * 0.32, w * 0.68, 40, .6); corner(w * 0.64, w + 40, 70); }
    out += `<g filter="url(#wcs)">${flora}</g>`;
  }
  if (paper && has('sky')) out += `<rect width="${w}" height="${h}" filter="url(#paper)" opacity="${p.paper}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs>${filters(seed)}${defs}</defs>${out}</svg>`;
}

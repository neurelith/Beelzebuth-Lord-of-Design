() => {
  const one = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { one.clearRect(0, 0, 1, 1); one.fillStyle = 'rgba(0,0,0,0)'; one.fillStyle = c; one.fillRect(0, 0, 1, 1); const d = one.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const css = (e) => getComputedStyle(e), box = (e) => e.getBoundingClientRect();
  const light = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const lay = (t, u) => [0, 1, 2].map((i) => Math.round(t[i] * t[3] + u[i] * (1 - t[3])));
  const seen = (e) => { const r = box(e), s = css(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.closest('[aria-hidden=true],[hidden],[inert]') && !(e.closest('details:not([open])') && !e.closest('summary') && !e.matches('details')); };
  const name = (e) => { const t = (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 32); return `<${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : ''}>${t ? ` "${t}"` : ''}`; };
  const ground = (e) => { const st = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = css(n); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] > 0.99) break; } if (/absolute|fixed/.test(s.position) && c[3] < 0.99) return null; } return st.reverse().reduce((u, c) => lay(c, u), [255, 255, 255]); };
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();

  const everything = [...document.body.querySelectorAll('*')].filter(seen);
  const texts = everything.filter((e) => own(e) && !e.closest('script,style,svg,noscript,template'));
  const lowContrast = [], faces = {}, sizes = {}, inkUse = {}; let unjudged = 0, words = 0;
  for (const e of texts) {
    const t = own(e), s = css(e), px = parseFloat(s.fontSize), weight = t.length * px;
    words += t.split(/\s+/).length; sizes[Math.round(px)] = 1;
    const face = s.fontFamily.split(',')[0].replace(/["']/g, '').trim(); faces[face] = (faces[face] || 0) + weight;
    const g = ground(e); if (!g || /text/.test(s.webkitBackgroundClip || '')) { unjudged++; continue; }
    const ink = lay(rgb(s.color), g), big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700), need = big ? 3 : 4.5, r = ratio(ink, g);
    if (r < need && !e.closest(':disabled,[aria-disabled=true]')) lowContrast.push({ text: t.slice(0, 36), ratio: +r.toFixed(2), need, ink: `rgb(${ink})`, ground: `rgb(${g})` });
    if (Math.max(...ink) - Math.min(...ink) > 50) inkUse[ink] = (inkUse[ink] || 0) + weight;
  }
  const vw = document.documentElement.clientWidth, sideways = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - vw;
  const widest = sideways > 1 ? name(everything.reduce((a, b) => (box(b).right > box(a).right ? b : a))) : null;
  const cutOff = texts.filter((e) => { const s = css(e); return (/hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2 && s.textOverflow !== 'ellipsis') || (/hidden|clip/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 4 && s.webkitLineClamp === 'none'); }).slice(0, 5).map(name);
  const still = texts.filter((e) => !e.closest('[style*="position"],header,nav,dialog') && !/fixed|sticky/.test(css(e).position)).slice(0, 500);
  const rects = still.map((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); const slack = b.height * (b.height > 60 ? 0.22 : 0.12); return { e, l: b.left, t: b.top + slack, r: b.right, b: b.bottom - slack }; });
  const collisions = [];
  for (let i = 0; i < rects.length && collisions.length < 4; i++) for (let j = i + 1; j < rects.length; j++) { const p = rects[i], q = rects[j]; if (p.e.contains(q.e) || q.e.contains(p.e)) continue; const w = Math.min(p.r, q.r) - Math.max(p.l, q.l), h = Math.min(p.b, q.b) - Math.max(p.t, q.t); const small = Math.min((p.r - p.l) * (p.b - p.t), (q.r - q.l) * (q.b - q.t)); if (w > 6 && h > 8 && w * h > small * 0.3) { collisions.push(`${name(p.e)} and ${name(q.e)}`); break; } }
  const controls = everything.filter((e) => e.matches('button,input:not([type=hidden]),select,textarea,[role=button],nav a'));
  const smallTargets = controls.filter((e) => { const r = box(e), l = e.closest('label') && box(e.closest('label')); return Math.max(r.height, l ? l.height : 0) < 24 || Math.max(r.width, l ? l.width : 0) < 24; }).slice(0, 6).map(name);
  const actionInFirstView = everything.some((e) => { const r = box(e); if (r.bottom > innerHeight || r.top < 0) return false; return e.matches('button,input,select,textarea,[role=button]') || (e.matches('a') && !e.closest('nav') && (rgb(css(e).backgroundColor)[3] > 0.5 || parseFloat(css(e).borderTopWidth) > 0 || r.height >= 36)); });

  const heads = everything.filter((e) => /^H[1-4]$/.test(e.tagName)), tells = {};
  const tell = (k, list) => { if (list.length) tells[k] = list.slice(0, 3).map(name).concat(list.length > 3 ? [`and ${list.length - 3} more`] : []); };
  tell('tracked capitals label', texts.filter((e) => { const s = css(e), t = own(e); return t.length > 2 && t.length < 50 && parseFloat(s.fontSize) <= 15 && parseFloat(s.letterSpacing) > 0.4 && (s.textTransform === 'uppercase' || (t === t.toUpperCase() && /[A-Z]{3}/.test(t))); }));
  tell('small label above a heading', heads.filter((h) => { const p = h.previousElementSibling; return p && seen(p) && p.innerText && p.innerText.length < 60 && !/^(NAV|BUTTON|A)$/.test(p.tagName) && parseFloat(css(p).fontSize) <= 16 && parseFloat(css(p).fontSize) < parseFloat(css(h).fontSize) * 0.6; }));
  tell('dot-joined facts', texts.filter((e) => /\S\s·\s\S|^·$/.test(own(e)))); tell('arrow on a link', everything.filter((e) => e.matches('a,button') && /[→↗➜]/.test(e.innerText || '')));
  tell('emoji as icon', texts.filter((e) => /\p{Extended_Pictographic}/u.test(own(e)) && !/[©®™↔↗]/.test(own(e)))); tell('gradient-filled text', everything.filter((e) => /text/.test(css(e).webkitBackgroundClip || '')));
  tell('01/02/03 markers', texts.filter((e) => /^0\d[./]?$/.test(own(e)))); tell('coloured side stripe', everything.filter((e) => { const s = css(e); return parseFloat(s.borderLeftWidth) >= 2 && parseFloat(s.borderTopWidth) < 1 && parseFloat(s.borderRightWidth) < 1 && box(e).height > 30 && e.innerText; }));
  tell('one restyled word in a heading', heads.filter((h) => [...h.querySelectorAll('em,i,span')].some((x) => own(x) && (css(x).fontStyle !== css(h).fontStyle || css(x).color !== css(h).color) && own(h)))); tell('dash-joined fragment', texts.filter((e) => /—/.test(own(e))));
  tell('row of identical cards', everything.filter((e) => { const k = [...e.children].filter(seen); if (k.length < 3) return false; const r = k.map(box); return r.every((x) => Math.abs(x.top - r[0].top) < 3 && Math.abs(x.width - r[0].width) < 3 && x.height > 90 && x.width > 140) && k.every((x) => parseFloat(css(x).borderRadius) >= 6 && x.querySelector('h2,h3,h4')); }));
  tell('text under 13px', texts.filter((e) => parseFloat(css(e).fontSize) < 13));
  const habit = Object.keys(faces).filter((f) => /^(inter|roboto|poppins|space grotesk|fraunces|instrument serif|playfair display|dm serif display|arial|system-ui)$/i.test(f)); if (habit.length) tells['reflex typeface'] = habit;

  const area = {}; for (const e of [document.body, ...everything]) { const c = rgb(css(e).backgroundColor); if (c[3] < 0.9) continue; const r = box(e); area[c.slice(0, 3)] = (area[c.slice(0, 3)] || 0) + r.width * r.height; }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0].split(',').map(Number));
  const h1 = document.querySelector('h1'), hb = h1 && box(h1), mid = hb && (hb.left + hb.right) / 2;
  const pic = everything.filter((e) => e.matches('img,svg,canvas,video,picture') && box(e).top < 900 && box(e).width * box(e).height > 60000).sort((a, b) => box(b).width * box(b).height - box(a).width * box(a).height)[0];
  const side = (r) => { const m = (r.left + r.right) / 2 / vw; return r.width > vw * 0.8 ? 'full' : m < 0.42 ? 'left' : m > 0.58 ? 'right' : 'centre'; };
  // Running order: what each full-width block is made of, so a familiar skeleton shows up however it is dressed.
  let root = document.querySelector('main') || document.body; while (root.children.length === 1 && root.firstElementChild.children.length > 1) root = root.firstElementChild;
  const blocks = [...root.children].filter((e) => seen(e) && box(e).height > 110 && box(e).width > vw * 0.5 && !/^(NAV|SCRIPT|STYLE)$/.test(e.tagName));
  const sections = blocks.map((b) => {
    if (b.querySelectorAll('details').length > 1) return 'questions';
    if (b.querySelector('form,input:not([type=checkbox]):not([type=radio]):not([type=hidden])')) return 'form';
    const row = [b, ...b.querySelectorAll('*')].filter(seen).map((e) => { const k = [...e.children].filter((x) => seen(x) && box(x).width > 90 && (x.innerText || x.querySelector('svg,img,canvas') || x.matches('svg,img,canvas'))); if (k.length < 2) return 0; const r = k.map(box); return r.every((x) => x.top < r[0].bottom - 10 && x.bottom > r[0].top + 10) && r[r.length - 1].right - r[0].left > vw * 0.45 ? k.length : 0; }).reduce((a, n) => Math.max(a, n), 0);
    return row === 2 ? 'split' : row > 2 ? `row of ${row}` : 'single';
  });
  const plan = `heading ${!h1 ? 'none' : css(h1).textAlign === 'center' ? 'centre' : side(hb)}, picture ${pic ? side(box(pic)) : 'none'}`;
  return { lowContrast: lowContrast.slice(0, 12), unjudged, sideways, widest, cutOff, collisions, smallTargets, actionInFirstView, tells, words, sizes: Object.keys(sizes).map(Number), faces: Object.entries(faces).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]), grounds: top(area, 4), accents: top(inkUse, 2), plan, sections };
}

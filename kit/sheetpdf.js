/* Mathemission Teach · "Download PDF" for a prepared sheet (27 Dec 2026).
   Makes the PDF file itself, page by page, so it does not need the browser's print window: on some tablets and
   installed apps that window never opens (a teacher's report, 27 Dec 2026).
     const file = await MMSHEETPDF.make(sheetEl, { foot, onPage(done, total) })   → Blob (application/pdf)
   sheetEl is the drawn #sheet (maths and options already laid out at A4 width). It is copied, never changed. */
(() => {
'use strict';
const MM = 96 / 25.4, PAGE = { w: 210, h: 297, side: 14, top: 13, body: 269 };
const loaded = {};
const script = src => loaded[src] || (loaded[src] = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; s.remove(); bad(new Error('no connection')); }; document.head.appendChild(s); }));
const el = (cls, parent) => { const d = document.createElement('div'); d.className = cls; if (parent) parent.appendChild(d); return d; };
const CSS = `#sheet .mmpages{position:absolute;left:0;top:0;width:${PAGE.w}mm;visibility:hidden;z-index:-1}
#sheet .mmpage{position:relative;width:${PAGE.w}mm;height:${PAGE.h}mm;background:#fff;overflow:hidden}
#sheet .mmbody{position:absolute;left:${PAGE.side}mm;right:${PAGE.side}mm;top:${PAGE.top}mm;display:flow-root}
#sheet .mmfoot{position:absolute;left:${PAGE.side}mm;right:${PAGE.side}mm;bottom:7mm;display:flex;justify-content:space-between;gap:6mm;font:8pt/1.2 Inter,sans-serif;color:#6b7799}
#sheet .mmcols{display:grid;grid-template-columns:1fr 1fr;gap:9mm;position:relative;align-items:start}
#sheet .mmcols>div{display:flow-root;min-width:0}
#sheet .mmpages .mast::after,#sheet .mmpages .pq .n::after,#sheet .mmcols::before{content:none}
#sheet .mmpages .pq .n{font-variant-numeric:normal}
#sheet .mmpages .mmline{position:absolute}`;

/* A block that must stay with the one after it (a section bar, a paragraph before its question). */
const sticks = b => b && /^(mast|secbar|psg|keyset|title)$/.test(b.classList[0] || '');
const isBreak = n => n.nodeType === 1 && (n.tagName === 'BR' || n.matches('mjx-container[display="true"]') || /^(block|flex|grid|table|list-item)$/.test(getComputedStyle(n).display));

/* Cut one block that is taller than a page into pieces of at most `room` px, only at line breaks, paragraphs or displayed maths. */
function split(block, host, room) {
  const out = [];
  let left = block;
  for (let guard = 0; guard < 60; guard++) {
    host.appendChild(left);
    if (left.getBoundingClientRect().height <= room) { left.remove(); out.push(left); return out; }
    const top = left.getBoundingClientRect().top;
    /* go down to the innermost part that crosses the limit and can be cut */
    let at = null;
    for (let box = left; box;) {
      const kids = [...box.childNodes]; let cut = null, down = null;
      for (let i = 0; i < kids.length; i++) {
        const r = document.createRange(); r.selectNode(kids[i]);
        const b = r.getBoundingClientRect();
        if (b.bottom - top > room) { if (kids[i].nodeType === 1 && !kids[i].matches('mjx-container,table,svg,img')) down = kids[i]; break; }
        if (i + 1 < kids.length && (isBreak(kids[i]) || (kids[i + 1].nodeType === 1 && kids[i + 1].tagName !== 'BR' && isBreak(kids[i + 1])))) cut = kids[i + 1];
      }
      if (cut) at = cut;
      box = down;
    }
    if (!at) { const h = left.getBoundingClientRect().height, k = Math.max(0.4, room / h * 0.98); left.style.transformOrigin = '0 0'; left.style.transform = `scale(${k.toFixed(3)})`; left.style.marginBottom = -h * (1 - k) + 'px'; left.remove(); out.push(left); return out; }
    const r = document.createRange(); r.setStartBefore(left); r.setEndBefore(at);
    const head = r.extractContents().firstElementChild;   // the part before the cut, inside copies of its parents
    left.remove(); out.push(head);
  }
  out.push(left);
  return out;
}

/* A copy of one block. Wide maths is fitted with CSS zoom on screen; Safari and Chrome measure zoom differently, so the copy uses the letter size. */
function copy(node) {
  const c = node.cloneNode(true);
  c.querySelectorAll('mjx-container').forEach(m => { const z = parseFloat(m.style.zoom); if (!z) return; const f = m.style.fontSize; m.style.zoom = ''; m.style.fontSize = (/%$/.test(f) ? parseFloat(f) / 100 : 1) * z + 'em'; });
  c.querySelectorAll('mjx-assistive-mml,.pvEd').forEach(x => x.remove());   // screen-reader copy of the maths and the Edit buttons
  return c;
}
function paginate(sheet, stage, foot) {
  const LIMIT = PAGE.body * MM, pages = [];
  const newPage = () => { const p = el('mmpage', stage), b = el('mmbody', p); pages.push({ p, b }); return b; };
  /* a table wider than its place gets smaller letters */
  const fit = b => b.querySelectorAll('table').forEach(t => { for (let i = 0, k = 1; i < 4; i++) { const w = t.getBoundingClientRect(), room = t.parentElement.getBoundingClientRect(); if (w.width <= room.width + 1) return; k *= Math.max(0.6, room.width / w.width) * 0.97; t.style.fontSize = k.toFixed(3) + 'em'; } });
  let body;
  const full = () => body.getBoundingClientRect().height > LIMIT + 0.5;
  /* take the blocks that must stay with the next one off the end of a column or page */
  const tail = box => { const t = []; while (box.lastElementChild && box.children.length > 1 && sticks(box.lastElementChild)) { t.unshift(box.lastElementChild); box.lastElementChild.remove(); } return t; };
  const put = b => {
    body.appendChild(b); fit(b); if (!full()) return;
    b.remove();
    if (![...body.children].every(sticks)) {   // otherwise the heading would be left alone on its page
      const carry = tail(body);
      newBody(); body.append(...carry);
      body.appendChild(b); if (!full()) return;
      b.remove();
    }
    const used = body.children.length ? body.getBoundingClientRect().height : 0;
    split(b, body, LIMIT - used - 8).forEach((x, i) => { if (i) newBody(); body.appendChild(x); });
  };
  const newBody = () => { body = newPage(); };
  const putCols = blocks => {
    let cols, col;
    const open = () => { cols = el('mmcols', body); el('', cols); el('', cols); col = 0; };
    const over = () => { const carry = tail(cols.children[col]);
      if (col === 0) col = 1; else { newBody(); open(); }
      cols.children[col].append(...carry); };
    open();
    blocks.forEach(b => {
      cols.children[col].appendChild(b); fit(b);
      for (let k = 0; full() && k < 3; k++) {
        b.remove();
        if (!cols.children[col].children.length && col === 0 && body.children.length > 1) { const bar = []; cols.remove(); while (sticks(body.lastElementChild)) { bar.unshift(body.lastElementChild); body.lastElementChild.remove(); } newBody(); body.append(...bar); open(); }
        else if (!cols.children[col].children.length && col === 0) { split(b, cols.children[0], LIMIT - 8).forEach((x, i) => { if (i) over(); cols.children[col].appendChild(x); }); return; }
        else over();
        cols.children[col].appendChild(b);
      }
    });
    /* last page: even out the two columns, as a printed page does */
    const all = [...cols.children].flatMap(c => [...c.children]);
    let best = null;
    for (let i = 1; i <= all.length; i++) {
      if (sticks(all[i - 1]) && i < all.length) continue;
      cols.children[0].replaceChildren(...all.slice(0, i)); cols.children[1].replaceChildren(...all.slice(i));
      const h = cols.getBoundingClientRect().height; if (!best || h < best.h - 0.5) best = { h, i };
    }
    if (best) { cols.children[0].replaceChildren(...all.slice(0, best.i)); cols.children[1].replaceChildren(...all.slice(best.i)); }
  };
  [...sheet.children].filter(s => s.classList.contains('set')).forEach(set => {
    newBody();
    [...set.children].forEach(part => {
      const kids = () => [...part.children].map(copy);
      if (part.classList.contains('cols')) putCols(kids());
      else if (!part.className && part.children.length) kids().forEach(put);
      else put(copy(part));
    });
  });
  pages.forEach(({ p }, i) => { const f = el('mmfoot', p), a = document.createElement('span'), b = document.createElement('span'); a.textContent = foot || ''; b.textContent = `Page ${i + 1} of ${pages.length}`; f.append(a, b); });
  return pages.map(x => x.p);
}

/* The few decorations that the style sheet draws with ::before / ::after, as real elements the painter can see. */
function decorate(stage) {
  const line = (box, css) => { const d = el('mmline', box); d.style.cssText = css; };
  stage.querySelectorAll('.mast').forEach(m => line(m, 'left:0;bottom:-5px;width:46mm;height:2px;background:var(--gold)'));
  stage.querySelectorAll('.pq .n').forEach(n => { n.textContent += '.'; });
  stage.querySelectorAll('.mmcols').forEach(c => line(c, 'left:50%;top:0;bottom:0;width:1px;background:var(--rule)'));
}

/* ---------- painting one page on a canvas ----------
   The browser has already laid the page out; this reads where everything is and draws it: boxes, pictures, maths (SVG) and text. */
const SCALE = 2.4;   // about 230 dots per inch
const clear = c => !c || c === 'transparent' || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
const loadImg = (src, cors) => new Promise(ok => { const im = new Image(); if (cors) im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
let mathCss = '';
const svgCache = new Map();
function svgImg(svg, r, cs) {
  const c = svg.cloneNode(true), maths = !!svg.closest('mjx-container');
  if (!c.getAttribute('viewBox') && !maths) c.setAttribute('viewBox', `0 0 ${svg.clientWidth || r.width} ${svg.clientHeight || r.height}`);
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  c.removeAttribute('style'); c.removeAttribute('class');
  c.setAttribute('width', (r.width * SCALE).toFixed(1)); c.setAttribute('height', (r.height * SCALE).toFixed(1));
  c.style.color = cs.color; c.style.overflow = 'visible';
  if (!maths) { c.style.fontFamily = cs.fontFamily; c.style.fontSize = cs.fontSize; c.style.fill = cs.fill; c.style.stroke = cs.stroke; }
  if (maths && mathCss && c.querySelector('[data-line],[data-frame],[data-mjx-error]')) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'style'); s.textContent = mathCss; c.prepend(s); }
  const text = new XMLSerializer().serializeToString(c), key = text.replace(/MJX-\d+-/g, 'MJX-');
  if (!svgCache.has(key)) svgCache.set(key, loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text)));
  return svgCache.get(key);
}
const roman = n => [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((o, [v, t]) => { while (n >= v) { o += t; n -= v; } return o; }, '');
function marker(li, type) {
  if (type === 'none') return '';
  if (/disc|circle|square/.test(type)) return '•';
  const list = li.parentElement; let n = list && list.start ? list.start : 1;
  for (const k of list ? list.children : []) { if (k.tagName !== 'LI') continue; if (k.hasAttribute('value')) n = k.value; if (k === li) break; n++; }
  const t = /alpha|latin/.test(type) ? String.fromCharCode(96 + n) : /roman/.test(type) ? roman(n) : String(n);
  return (/upper/.test(type) ? t.toUpperCase() : t) + '.';
}
async function paint(page) {
  const o = page.getBoundingClientRect(), cv = document.createElement('canvas');
  cv.width = Math.round(o.width * SCALE); cv.height = Math.round(o.height * SCALE);
  const g = cv.getContext('2d'); if (!g) throw new Error('no canvas');
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.scale(SCALE, SCALE); g.translate(-o.left, -o.top); g.textBaseline = 'alphabetic';
  const spaced = 'letterSpacing' in g, range = document.createRange(), later = [];
  const shape = (x, y, w, h, rad) => { g.beginPath(); if (rad.some(v => v) && g.roundRect) g.roundRect(x, y, w, h, rad); else g.rect(x, y, w, h); };
  const boxOf = (e, cs) => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
    const px = v => parseFloat(v) || 0, rad = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(px);
    if (!clear(cs.backgroundColor)) { shape(r.left, r.top, r.width, r.height, rad); g.fillStyle = cs.backgroundColor; g.fill(); }
    const b = ['Top', 'Right', 'Bottom', 'Left'].map(s => ({ w: cs[`border${s}Style`] === 'none' || cs[`border${s}Style`] === 'hidden' ? 0 : px(cs[`border${s}Width`]), c: cs[`border${s}Color`], st: cs[`border${s}Style`] }));
    if (!b.some(x => x.w && !clear(x.c))) return;
    const dash = x => g.setLineDash(x.st === 'dashed' ? [x.w * 3, x.w * 3] : x.st === 'dotted' ? [x.w, x.w] : []);
    if (b.every(x => x.w === b[0].w && x.c === b[0].c)) {
      const w = b[0].w; g.strokeStyle = b[0].c; g.lineWidth = w; dash(b[0]);
      shape(r.left + w / 2, r.top + w / 2, r.width - w, r.height - w, rad.map(v => Math.max(0, v - w / 2))); g.stroke();
    } else {
      const { left: l, top: t, right: R, bottom: B } = r;
      [[l, t + b[0].w / 2, R, t + b[0].w / 2], [R - b[1].w / 2, t, R - b[1].w / 2, B], [l, B - b[2].w / 2, R, B - b[2].w / 2], [l + b[3].w / 2, t, l + b[3].w / 2, B]].forEach((q, i) => {
        if (!b[i].w || clear(b[i].c)) return; g.strokeStyle = b[i].c; g.lineWidth = b[i].w; dash(b[i]); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); });
    }
    g.setLineDash([]);
  };
  const setFont = cs => { g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = cs.color; };
  /* one run of letters on one line: r is where the browser put it */
  const run = (t, r, cs) => {
    setFont(cs);
    const m = g.measureText(t), asc = m.fontBoundingBoxAscent, h = asc + m.fontBoundingBoxDescent;
    const k = r.height / h, zoomed = k < 0.93 || k > 1.07;   // a part shrunk to fit the page
    g.save(); g.translate(r.left, r.top + asc * (zoomed ? k : 1) + (zoomed ? 0 : (r.height - h) / 2)); if (zoomed) g.scale(k, k);
    g.fillText(t, 0, 0);
    g.restore();
    if (/underline/.test(cs.textDecorationLine)) g.fillRect(r.left, r.top + r.height * 0.88, r.width, Math.max(0.6, r.height * 0.05));
  };
  const textOf = (n, cs) => {
    const s = n.data, up = cs.textTransform === 'uppercase', ls = parseFloat(cs.letterSpacing) || 0;
    if (spaced) g.letterSpacing = ls + 'px';
    const re = ls && !spaced ? /\S/gu : /\S+/g; let m;
    while ((m = re.exec(s))) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      const rs = [...range.getClientRects()].filter(r => r.width);
      const show = t => (up ? t.toUpperCase() : cs.textTransform === 'capitalize' ? t.replace(/^\p{L}/u, c => c.toUpperCase()) : t);
      if (rs.length === 1) run(show(m[0]), rs[0], cs);
      else if (rs.length) for (let i = m.index; i < m.index + m[0].length;) {   // a long word broken over two lines
        const c = String.fromCodePoint(s.codePointAt(i)); range.setStart(n, i); range.setEnd(n, i += c.length);
        const r = range.getClientRects()[0]; if (r && r.width) run(show(c), r, cs);
      }
    }
    if (spaced) g.letterSpacing = '0px';
  };
  const walk = async e => {
    const cs = getComputedStyle(e); if (cs.display === 'none') return;
    if (e.tagName.toLowerCase() === 'svg') { const r = e.getBoundingClientRect(); if (r.width && r.height) later.push(svgImg(e, r, cs).then(im => im && (() => g.drawImage(im, r.left, r.top, r.width, r.height)))); return; }
    boxOf(e, cs);
    if (e.tagName === 'IMG') {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      const src = e.currentSrc || e.src, own = /^(data|blob):/.test(src) || new URL(src, location.href).origin === location.origin;
      const rad = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(v => parseFloat(v) || 0);
      const im = own && e.complete && e.naturalWidth ? e : await loadImg(src, !own);
      if (!im) { missing++; return; }
      const f = cs.objectFit === 'contain' ? Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight) : 0, w = f ? im.naturalWidth * f : r.width, h = f ? im.naturalHeight * f : r.height;
      g.save(); shape(r.left, r.top, r.width, r.height, rad); g.clip(); g.drawImage(im, r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h); g.restore();
      return;
    }
    if (cs.display === 'list-item') {
      const mk = marker(e, cs.listStyleType);
      if (mk) { range.selectNodeContents(e); const r = range.getClientRects()[0]; if (r) { setFont(cs); const m = g.measureText(mk); g.fillText(mk, r.left - m.width - parseFloat(cs.fontSize) * 0.45, r.top + (r.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); } }
    }
    for (const n of e.childNodes) { if (n.nodeType === 3) textOf(n, cs); else if (n.nodeType === 1) await walk(n); }
  };
  let missing = 0;
  await walk(page);
  (await Promise.all(later)).forEach(draw => { if (draw) draw(); else missing++; });
  if (missing) throw new Error('a picture or formula did not load');
  return cv;
}

let busy = false;
async function make(sheet, o = {}) {
  if (busy) throw new Error('already making a PDF');
  busy = true;
  const st = document.createElement('style'), stage = document.createElement('div');
  try {
    await script('/kit/jspdf.min.js?v=1');
    st.textContent = CSS; document.head.appendChild(st);
    stage.className = 'mmpages'; sheet.appendChild(stage);
    const mj = document.getElementById('MJX-SVG-styles'); mathCss = mj ? mj.textContent.replace(/mjx-container\[jax="SVG"\]\s*(?=[[>a-z])/g, '') : '';
    const pages = paginate(sheet, stage, o.foot);
    decorate(stage);
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    if (o.title) pdf.setProperties({ title: o.title });
    for (let i = 0; i < pages.length; i++) {
      if (o.onPage) o.onPage(i + 1, pages.length);
      await new Promise(r => setTimeout(r));   // let the count show
      const cv = await paint(pages[i]);
      if (i) pdf.addPage();
      pdf.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, PAGE.w, PAGE.h, undefined, 'FAST');
      cv.width = cv.height = 0;   // tablets have little canvas memory
    }
    return pdf.output('blob');
  } finally { busy = false; svgCache.clear(); stage.remove(); st.remove(); }
}
window.MMSHEETPDF = { make };
})();

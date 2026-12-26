/* From screenshot (20 Dec 2026): turn screenshots or photos of questions into picture questions on the sheet.
 * 1. Add pictures: paste (Ctrl+V), drop, or choose files / take a photo.
 * 2. Mark the questions: Teach draws a box round each question it finds (blank gaps between blocks of lines);
 *    drag on the picture to draw a box, × removes one, "Whole picture" makes one box.
 * 3. Type and answer for each, then "Add to the sheet". Each becomes a My Question with img:true
 *    (picture in user_kv teach_qimg_<id>, see kit.js), so it can be used again in any sheet.
 * Dark screenshots are inverted so they print as dark text on white. Crops are at most 1000 px wide.
 * See-through pictures (copied writing with no page behind it) get a page colour first, or they would print as a black box.
 * Step 3 (26 Dec 2026): the picture and a live print preview on the left, the text, answer and maths buttons on the right.
 * MMShot.open({ track, chapters, onDone(records) })
 * MMShot.edit({ rec, data, chapters, onDone(records) }): a picture question already on the sheet → text (26 Dec 2026) */
(function () {
const K = window.MMK, esc = K.esc;
const MAXW = 1000, LIMIT = 30;
/* Colours come from the page's theme variables. The selectors start with .shot-win so they win over the generated theme rules. */
const CSS = `
.shot-win.box{max-width:1160px;width:100%;max-height:min(92vh,900px);padding:0;margin:0;display:flex;flex-direction:column;overflow:hidden;border-radius:16px}
.shot-win .sw-h,.shot-win .sw-f{flex:none;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 18px}
.shot-win .sw-h{border-bottom:1px solid var(--line)}.shot-win .sw-f{border-top:1px solid var(--line)}
.shot-win .sw-h h3{margin:0;font-size:16.5px;color:var(--text)}
.shot-win .sw-h select.i{width:auto;max-width:250px;margin-left:auto}
.shot-win .sw-h .sw-x{font-size:22px;line-height:1;width:34px;height:34px;border-radius:9px;color:var(--muted)}.shot-win .sw-h .sw-x:hover{color:var(--text);background:var(--panel2)}
.shot-win .sw-f p{margin:0 auto 0 0;font-size:13px;color:var(--muted)}
.shot-win .sw-b{flex:1;min-height:0;overflow-y:auto;padding:16px 18px;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.shot-win .sq{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:start}
.shot-win .sq+.sq{margin-top:20px;padding-top:20px;border-top:1px solid var(--line)}
.shot-win .sq-l{position:sticky;top:0}
.shot-win .sq-t{font-size:12.5px;font-weight:600;color:var(--muted);margin:0 0 6px}
.shot-win .sq-l img{display:block;max-width:100%;max-height:300px;margin:0 auto;background:#fff}
.shot-win .sq-pic,.shot-win .sq-paper{background:#fff;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.shot-win .sq-paper{color:#14182b;padding:14px 16px;font:15.5px/1.55 "Source Serif 4",Georgia,serif;display:flex;gap:9px;overflow-x:auto}
.shot-win .sq-paper>b{font:700 15px/1.6 Inter,sans-serif;color:#1d4fc4}.shot-win .sq-paper>div{flex:1;min-width:0}
.shot-win .sq-paper p{margin:0 0 6px}.shot-win .sq-paper img{max-height:220px;margin:6px 0}
.shot-win .sq-paper ol{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:5px 18px}.shot-win .sq-paper ol.c2{grid-template-columns:1fr 1fr}
.shot-win .sq-paper li b{font-weight:600;color:#0b1f4d;margin-right:6px}
.shot-win .sq-paper em{font-style:normal;color:#6b7799}
.shot-win .sq-l .sq-t+*{margin-bottom:14px}
.shot-win .sq-warn{font-size:13px;color:var(--gold);margin:-6px 0 12px}
.shot-win textarea.i{line-height:1.6;resize:vertical;min-height:110px;font-size:14.5px}
.shot-win .sq-keys{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px}
.shot-win .sq-keys button{min-width:34px;height:32px;padding:0 9px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);color:var(--text);font-size:14px}
.shot-win .sq-keys button:hover{border-color:var(--blue)}
.shot-win .sq-opt{display:flex;align-items:center;gap:8px;margin-top:7px}
.shot-win .sq-opt button{flex:none;width:34px;height:34px;border-radius:9px;border:1px solid var(--line);background:var(--panel2);color:var(--muted);font-weight:700}
.shot-win .sq-opt button.on{background:var(--blue);border-color:var(--blue);color:#fff}
.shot-win .sq-read{border:1px dashed var(--line);border-radius:12px;padding:16px;margin-bottom:16px}
.shot-win .sq-read p{margin:0 0 10px}
.shot-win .sq-sec{margin-top:16px}.shot-win .sq-sec>.sq-t{margin-bottom:7px}
.shot-win .sq-lnk{color:var(--cyan);font-size:13px;font-weight:600;padding:2px 0}
.shot-win .sq-ft{display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap;margin-top:14px}.shot-win .sq-ft .cb{margin:0}
.shot-win .sw-tip{font-size:13.5px;color:var(--muted);margin:0 0 12px}
.shot-win .sw-tools{display:flex;gap:8px;margin-left:auto;flex-wrap:wrap}.shot-win .sw-tools .btn{padding:7px 12px;font-size:13px}
.shot-win .sw-b.mark{display:flex;flex-direction:column;align-items:center}.shot-win .sw-b.mark .sw-tip{align-self:flex-start}
.shot-win .shot-stage{margin:0;width:fit-content;max-width:100%;overflow:visible;border-radius:4px}
.shot-win .shot-stage>img{width:auto;max-width:100%;max-height:calc(min(92vh,900px) - 205px)}
.shot-win .shot-box{cursor:move;border-radius:3px}.shot-win .shot-box.full{cursor:crosshair}.shot-win .shot-box.ghost{pointer-events:none}
.shot-win .shot-box i{position:absolute;width:24px;height:24px;display:grid;place-items:center}
.shot-win .shot-box i::after{content:"";width:12px;height:12px;border-radius:50%;background:#fff;border:2.5px solid var(--blue)}
.shot-win .shot-box i.nw{left:-13px;top:-13px;cursor:nwse-resize}.shot-win .shot-box i.se{right:-13px;bottom:-13px;cursor:nwse-resize}
.shot-win .shot-box i.ne{right:-13px;top:-13px;cursor:nesw-resize}.shot-win .shot-box i.sw{left:-13px;bottom:-13px;cursor:nesw-resize}
.shot-win .shot-box span{left:8px;top:8px;border-radius:5px;background:var(--blue);color:#fff}
.shot-win .shot-box button{right:8px;top:8px;border-radius:7px;width:26px;height:26px;color:#fff;background:#dc2626}
.shot-win button:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
@media(max-width:820px){.shot-win .sq{grid-template-columns:minmax(0,1fr);gap:14px}.shot-win .sq-l{position:static}.shot-win .sw-h select.i{max-width:min(250px,50vw)}}
`;
let st = null;   // { pics: [{ img, w, h, dark, boxes:[{x,y,w,h}] }], i, crops:[...], track, chapters, onDone }

function open(o) {
  st = { pics: [], i: 0, crops: [], track: o.track || 'adv', chapters: o.chapters || [], onDone: o.onDone };
  document.querySelector('.shot-sheet')?.remove();
  if (!document.getElementById('shotCss')) { const c = document.createElement('style'); c.id = 'shotCss'; c.textContent = CSS; document.head.appendChild(c); }
  const el = document.createElement('div'); el.className = 'shot-sheet';
  document.body.appendChild(el);
  el.addEventListener('click', e => { if (e.target.closest('[data-x]') || (e.target === el && !el.querySelector('.shot-win'))) close(); });   // a stray click outside must not lose typed work
  document.addEventListener('paste', onPaste);
  stageAdd();
}
/* one saved picture question, straight to step 3; its record is updated, not copied */
function edit(o) {
  open({ track: o.rec.track, chapters: o.chapters, onDone: o.onDone });
  st.edit = o.rec;
  st.crops = [{ type: o.rec.type, ans: o.rec.ans, text: o.rec.stem || '', marks: o.rec.marks || 4, ai: null, keepPic: true, data: o.data }];
  stageAnswers();
  box().querySelector('[data-ai]').click();
}
function close() { document.removeEventListener('paste', onPaste); document.querySelector('.shot-sheet')?.remove(); st = null; }
const box = () => document.querySelector('.shot-sheet');
function card(html) { box().innerHTML = `<div class="box shot-card">${html}</div>`; return box().querySelector('.shot-card'); }

/* ---------- 1. add pictures ---------- */
function stageAdd() {
  const c = card(`<h3>Questions from a screenshot</h3>
    <p class="small">Paste a screenshot (<b>Ctrl+V</b>), drop pictures here, or choose them. Teach finds each question; you check the boxes, then set the answer.</p>
    <label class="shot-drop" id="shDrop"><input type="file" accept="image/*" multiple hidden id="shFile"><b>Drop pictures here, or click to choose</b><span class="small dim">PNG or JPG · a phone photo of a page works too</span></label>
    <div class="actions"><button class="btn ghost" data-x>Close</button></div>`);
  const drop = c.querySelector('#shDrop');
  c.querySelector('#shFile').onchange = e => addFiles([...e.target.files]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); };
  drop.ondragleave = () => drop.classList.remove('on');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); addFiles([...e.dataTransfer.files]); };
}
function onPaste(e) {
  if (!st || st.edit) return;
  const files = [...(e.clipboardData || {}).items || []].filter(i => i.type.startsWith('image/')).map(i => i.getAsFile()).filter(Boolean);
  if (files.length) { e.preventDefault(); addFiles(files); }
}
async function addFiles(files) {
  files = files.filter(f => f && f.type.startsWith('image/'));
  if (!files.length) return K.toast('That isn’t a picture. Use a PNG or JPG screenshot.');
  for (const f of files) {
    try { st.pics.push(await readPic(f)); } catch (e) { K.toast('Couldn’t open one of the pictures.'); }
  }
  if (st.pics.length) { st.i = Math.max(0, st.pics.length - files.length); stageMark(); }
}
function readPic(file) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const sc = Math.min(1, 2400 / img.naturalWidth), w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h); fillPage(cv);
      URL.revokeObjectURL(url);
      const found = findQuestions(cv);
      ok({ cv, w, h, dark: found.dark, boxes: found.boxes });
    };
    img.onerror = () => { URL.revokeObjectURL(url); bad(new Error('bad image')); };
    img.src = url;
  });
}

/* see-through picture: put white behind dark writing, or a dark page behind light writing */
function fillPage(cv) {
  const x = cv.getContext('2d'), v = x.getImageData(0, 0, cv.width, cv.height).data;
  let clear = 0, n = 0, lum = 0;
  for (let i = 0; i < v.length; i += 4) { if (v[i + 3] < 128) clear++; else { n++; lum += (v[i] + v[i + 1] + v[i + 2]) / 3; } }
  const seeThrough = clear > v.length / 4 * 0.02;
  x.globalCompositeOperation = 'destination-over';
  x.fillStyle = seeThrough && n && lum / n > 140 ? '#000' : '#fff';
  x.fillRect(0, 0, cv.width, cv.height);
  x.globalCompositeOperation = 'source-over';
}

/* ---------- question finder: rows of ink separated by blank rows; a big gap starts a new question ---------- */
function findQuestions(cv) {
  const w = cv.width, h = cv.height, px = cv.getContext('2d').getImageData(0, 0, w, h).data;
  const at = (x, y) => { const i = (y * w + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  const edge = []; for (let x = 0; x < w; x += Math.max(1, w >> 6)) { edge.push(at(x, 0), at(x, h - 1)); } for (let y = 0; y < h; y += Math.max(1, h >> 6)) { edge.push(at(0, y), at(w - 1, y)); }
  const med = k => edge.map(p => p[k]).sort((a, b) => a - b)[edge.length >> 1], bg = [med(0), med(1), med(2)];
  const dark = (bg[0] + bg[1] + bg[2]) / 3 < 110;
  const ink = (x, y) => { const i = (y * w + x) * 4; return Math.abs(px[i] - bg[0]) + Math.abs(px[i + 1] - bg[1]) + Math.abs(px[i + 2] - bg[2]) > 90; };
  const step = w > 1200 ? 2 : 1, minInk = Math.max(2, Math.round(w / step * 0.002));
  const rowInk = new Uint8Array(h);
  for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x += step) if (ink(x, y) && ++n >= minInk) break; rowInk[y] = n >= minInk ? 1 : 0; }
  const blocks = []; let y0 = -1;
  for (let y = 0; y <= h; y++) { const on = y < h && rowInk[y]; if (on && y0 < 0) y0 = y; if (!on && y0 >= 0) { if (y - y0 >= 3) blocks.push([y0, y]); y0 = -1; } }
  const whole = [{ x: 0, y: 0, w, h }];
  if (blocks.length < 2) return { dark, boxes: whole };
  const gaps = blocks.slice(1).map((b, i) => b[0] - blocks[i][1]), sorted = gaps.slice().sort((a, b) => a - b);
  const g = sorted[sorted.length >> 1], lineH = blocks.map(b => b[1] - b[0]).sort((a, b) => a - b)[blocks.length >> 1];
  const cut = Math.max(g * 1.8, g + lineH * 0.6, 14);
  const groups = [[blocks[0]]];
  gaps.forEach((gp, i) => { if (gp > cut) groups.push([]); groups[groups.length - 1].push(blocks[i + 1]); });
  if (groups.length < 2 || groups.length > 15) return { dark, boxes: whole };
  const boxes = groups.map(gr => {
    const top = gr[0][0], bot = gr[gr.length - 1][1]; let x0 = w, x1 = 0;
    for (let y = top; y < bot; y += 2) for (let x = 0; x < w; x += step) if (ink(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
    const pad = 10;
    return { x: Math.max(0, x0 - pad), y: Math.max(0, top - pad), w: Math.min(w, x1 + pad) - Math.max(0, x0 - pad), h: Math.min(h, bot + pad) - Math.max(0, top - pad) };
  }).filter(b => b.w > 20 && b.h > 12);
  return { dark, boxes: boxes.length ? boxes : whole };
}

/* ---------- 2. mark the questions ---------- */
function stageMark() {
  const p = st.pics[st.i], last = st.i === st.pics.length - 1;
  const c = card(`<div class="sw-h"><h3>Mark the questions${st.pics.length > 1 ? ` · picture ${st.i + 1} of ${st.pics.length}` : ''}</h3>
      <div class="sw-tools"><button class="btn ghost" id="shWhole">Use the whole picture</button><button class="btn ghost" id="shClear">Clear boxes</button><button class="btn ghost" id="shMore"><i class=ix-plus></i>Add a picture</button></div>
      <button class="sw-x" data-x aria-label="Close" title="Close">×</button></div>
    <div class="sw-b mark"><p class="sw-tip">Draw one box round each question, with its figure. Drag a box to move it, or a corner to resize it.</p>
      <div class="shot-stage"><img src="${p.cv.toDataURL('image/jpeg', .85)}" alt="" draggable="false"><div class="shot-boxes"></div></div></div>
    <div class="sw-f"><p id="shCount"></p>${st.i > 0 ? '<button class="btn ghost" id="shBack">Back</button>' : ''}<button class="btn" id="shNext">${last ? 'Next: check the text' : 'Next picture'}</button></div>`);
  c.classList.remove('shot-card'); c.classList.add('shot-win');
  const stage = c.querySelector('.shot-stage'), layer = c.querySelector('.shot-boxes'), img = stage.querySelector('img');
  const pc = (v, of) => (v / of * 100) + '%', place = (el, b) => Object.assign(el.style, { left: pc(b.x, p.w), top: pc(b.y, p.h), width: pc(b.w, p.w), height: pc(b.h, p.h) });
  const full = b => b.w * b.h > p.w * p.h * .9;   // a box round (nearly) everything: drawing inside it replaces it
  const draw = () => {
    layer.innerHTML = p.boxes.map((b, i) => `<div class="shot-box${full(b) ? ' full' : ''}" data-b="${i}"><span>${i + 1}</span><button data-rm="${i}" aria-label="Remove box ${i + 1}" title="Remove">×</button>${['nw', 'ne', 'sw', 'se'].map(h => `<i class="${h}" data-h="${h}"></i>`).join('')}</div>`).join('');
    layer.querySelectorAll('.shot-box').forEach((el, i) => place(el, p.boxes[i]));
    c.querySelector('#shCount').textContent = p.boxes.length ? `${p.boxes.length} question${p.boxes.length > 1 ? 's' : ''} marked` : 'No box yet: drag on the picture';
  };
  draw();
  layer.onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { p.boxes.splice(+b.dataset.rm, 1); draw(); } };
  let drag = null;   // { mode: 'new' | 'move' | corner, x, y, el, b (box now), o (box at the start) }
  const pos = e => { const r = img.getBoundingClientRect(); return { x: Math.max(0, Math.min(p.w, (e.clientX - r.left) / r.width * p.w)), y: Math.max(0, Math.min(p.h, (e.clientY - r.top) / r.height * p.h)) }; };
  stage.onpointerdown = e => {
    if (e.button || e.target.closest('[data-rm]')) return;
    const at = pos(e), el = e.target.closest('.shot-box'), h = e.target.closest('[data-h]'), b = el && p.boxes[+el.dataset.b];
    if (b && (h || !full(b))) drag = { mode: h ? h.dataset.h : 'move', ...at, el, b, o: { ...b } };
    else { const g = document.createElement('div'); g.className = 'shot-box ghost'; layer.appendChild(g); drag = { mode: 'new', ...at, el: g, b: { x: at.x, y: at.y, w: 0, h: 0 } }; place(g, drag.b); }
    stage.setPointerCapture(e.pointerId); e.preventDefault();
  };
  stage.onpointermove = e => {
    if (!drag) return; const { mode, b, o } = drag, at = pos(e), dx = at.x - drag.x, dy = at.y - drag.y;
    if (mode === 'new') Object.assign(b, { x: Math.min(at.x, drag.x), y: Math.min(at.y, drag.y), w: Math.abs(dx), h: Math.abs(dy) });
    else if (mode === 'move') { b.x = Math.max(0, Math.min(p.w - b.w, o.x + dx)); b.y = Math.max(0, Math.min(p.h - b.h, o.y + dy)); }
    else {
      const min = 24, r = o.x + o.w, m = o.y + o.h;
      if (mode[1] === 'w') { b.x = Math.max(0, Math.min(r - min, o.x + dx)); b.w = r - b.x; } else b.w = Math.max(min, Math.min(p.w - o.x, o.w + dx));
      if (mode[0] === 'n') { b.y = Math.max(0, Math.min(m - min, o.y + dy)); b.h = m - b.y; } else b.h = Math.max(min, Math.min(p.h - o.y, o.h + dy));
    }
    place(drag.el, b);
  };
  stage.onpointerup = stage.onpointercancel = () => {
    if (!drag) return; const { mode, b } = drag; drag = null;
    if (mode === 'new' && b.w > 20 && b.h > 12) p.boxes = p.boxes.filter(x => !full(x)).concat(b);
    p.boxes.sort((a, z) => a.y - z.y || a.x - z.x); draw();
  };
  c.querySelector('#shWhole').onclick = () => { p.boxes = [{ x: 0, y: 0, w: p.w, h: p.h }]; draw(); };
  c.querySelector('#shClear').onclick = () => { p.boxes = []; draw(); };
  c.querySelector('#shMore').onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = true; f.onchange = () => addFiles([...f.files]); f.click(); };
  if (c.querySelector('#shBack')) c.querySelector('#shBack').onclick = () => { st.i--; stageMark(); };
  c.querySelector('#shNext').onclick = () => {
    if (!last) { st.i++; return stageMark(); }
    const all = st.pics.flatMap(pic => pic.boxes.map(b => ({ pic, b })));
    if (!all.length) return K.toast('Draw at least one box round a question.');
    if (all.length > LIMIT) return K.toast(`Up to ${LIMIT} questions at a time.`);
    const old = st.crops; st.crops = all.map(({ pic, b }, i) => Object.assign({ type: 'sc', ans: null, text: '', marks: 4, ai: null, keepPic: true }, old[i] || {}, { data: crop(pic, b) }));
    stageAnswers();
  };
}
/* the crop as a small picture for print: dark boxes inverted, at most MAXW wide, PNG or JPEG, whichever is smaller.
 * Dark or light is judged on the box, not the screenshot: a white card inside a dark app must not be inverted (26 Dec 2026). */
/* Is the box mostly dark? A light box drawn a little too wide over a dark page (or the other way round) loses that rim. */
function trim(cv, b) {
  const x0 = Math.floor(b.x), y0 = Math.floor(b.y), w = Math.max(1, Math.min(cv.width - x0, Math.round(b.w))), h = Math.max(1, Math.min(cv.height - y0, Math.round(b.h)));
  const v = cv.getContext('2d').getImageData(x0, y0, w, h).data, isDark = (x, y) => { const i = (y * w + x) * 4; return v[i] + v[i + 1] + v[i + 2] < 330; };
  const share = (n, f) => { const st = Math.max(1, n >> 7); let d = 0, k = 0; for (let i = 0; i < n; i += st) { k++; if (f(i)) d++; } return d / k; };
  const dark = share(h, y => share(w, x => isDark(x, y)) > .5) > .5, rim = s => (dark ? s < .4 : s > .6);
  let l = 0, r = w, t = 0, m = h; const mx = Math.floor(w * .2), my = Math.floor(h * .25);
  while (t < my && rim(share(w, x => isDark(x, t)))) t++;
  while (h - m < my && rim(share(w, x => isDark(x, m - 1)))) m--;
  while (l < mx && rim(share(m - t, y => isDark(l, t + y)))) l++;
  while (w - r < mx && rim(share(m - t, y => isDark(r - 1, t + y)))) r--;
  if (t || h - m || l || w - r) { const e = 2; l = l && l + e; t = t && t + e; r -= r < w ? e : 0; m -= m < h ? e : 0; }   // and the soft edge
  return { dark, b: { x: x0 + l, y: y0 + t, w: Math.max(1, r - l), h: Math.max(1, m - t) } };
}
function crop(p, b) {
  const t = trim(p.cv, b); b = t.b;
  const sc = Math.min(1, MAXW / b.w), w = Math.max(1, Math.round(b.w * sc)), h = Math.max(1, Math.round(b.h * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.fillStyle = t.dark ? '#000' : '#fff'; x.fillRect(0, 0, w, h);
  if (t.dark) x.filter = 'invert(1) hue-rotate(180deg)';
  x.drawImage(p.cv, b.x, b.y, b.w, b.h, 0, 0, w, h);
  if (t.dark && !('filter' in CanvasRenderingContext2D.prototype)) {   // no canvas filters (old Safari): invert by hand
    const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = 255 - d.data[i]; d.data[i + 1] = 255 - d.data[i + 1]; d.data[i + 2] = 255 - d.data[i + 2]; } x.putImageData(d, 0, 0);
  }
  { // page colour → pure white, so it prints clean (a grey or cream screenshot background, or an inverted dark one)
    const d = x.getImageData(0, 0, w, h), v = d.data, c = [v[0], v[1], v[2]];
    if (c[0] + c[1] + c[2] > 540) for (let i = 0; i < v.length; i += 4) if (Math.abs(v[i] - c[0]) + Math.abs(v[i + 1] - c[1]) + Math.abs(v[i + 2] - c[2]) < 36) v[i] = v[i + 1] = v[i + 2] = 255;
    x.putImageData(d, 0, 0);
  }
  const png = cv.toDataURL('image/png'), jpg = cv.toDataURL('image/jpeg', .85);
  return png.length <= jpg.length ? png : jpg;
}

/* ---------- 3. text and answer ---------- */
const TYPES = [['sc', 'Single correct'], ['mc', 'Multiple correct'], ['num', 'Numerical'], ['subj', 'Subjective']];
const addLabel = () => (st.edit ? 'Save the question' : st.crops.length === 1 ? 'Add to the sheet' : `Add ${st.crops.length} to the sheet`);
/* maths buttons: label, what goes in (¦ = where the cursor, or the selected text, goes), tooltip */
const KEYS = [['a/b', '\\frac{¦}{}', 'Fraction'], ['x²', '^{¦}', 'Power'], ['x₁', '_{¦}', 'Subscript'], ['√', '\\sqrt{¦}', 'Square root'], ['|x|', '\\left|¦\\right|', 'Modulus'], ['≤', '\\le ', 'Less than or equal'], ['≥', '\\ge ', 'Greater than or equal'], ['≠', '\\ne ', 'Not equal'],
  ['π', '\\pi ', 'Pi'], ['θ', '\\theta ', 'Theta'], ['∞', '\\infty ', 'Infinity'], ['∫', '\\int_{¦}^{} ', 'Integral'], ['lim', '\\lim_{x \\to ¦} ', 'Limit']];
const inMath = t => (t.replace(/\\\$/g, '').match(/\$/g) || []).length % 2 === 1;
function put(ta, tpl) {
  const a = ta.selectionStart, b = ta.selectionEnd, sel = ta.value.slice(a, b), maths = inMath(ta.value.slice(0, a));
  const wrap = tpl !== '$' && !maths, t = tpl === '$' ? '$¦$' : wrap ? '$' + tpl.trimEnd() + '$' : tpl;
  const at = t.indexOf('¦'), txt = t.replace('¦', sel);
  ta.focus();
  if (!document.execCommand('insertText', false, txt)) { ta.setRangeText(txt, a, b, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }   // execCommand keeps Ctrl+Z working
  const pos = at < 0 ? a + txt.length - (wrap ? 1 : 0) : a + at + sel.length; ta.setSelectionRange(pos, pos);
}
/* sub-parts (i) (ii) (iii)… or (a) (b) (c)…: each on its own line, or side by side */
const PARTS = [['(i)', '(ii)', '(iii)', '(iv)', '(v)', '(vi)', '(vii)', '(viii)'], ['(a)', '(b)', '(c)', '(d)', '(e)', '(f)']];
function partsAt(t) {   // the positions of the parts, only when the first one starts a line and at least two follow in order
  for (const set of PARTS) {
    const m = new RegExp('(^|\\n)[ \\t]*' + set[0].replace(/[()]/g, '\\$&')).exec(t); if (!m) continue;
    const at = [m.index + m[0].length - set[0].length];
    for (const k of set.slice(1)) { const p = t.indexOf(k, at[at.length - 1] + 1); if (p < 0 || inMath(t.slice(0, p)) || /\b(and|or|to)\s*$/.test(t.slice(0, p))) break; at.push(p); }
    if (at.length > 1) return at;
  }
  return null;
}
function setParts(t, lines) {
  const at = partsAt(t); if (!at) return t;
  return t.slice(0, at[0]) + at.map((p, i) => (i < at.length - 1 ? t.slice(p, at[i + 1]).trim() : t.slice(p))).join(lines ? '\n' : '\u2003\u2003');
}
const partsInLines = t => { const at = partsAt(t); return !!at && at.slice(1).every(p => /\n[ \t]*$/.test(t.slice(0, p))); };
/* What the reader sends, made ready to print: maths inside a sentence stays in the sentence, parts go on their own lines. */
function tidy(t) {
  t = t.replace(/\$\$([\s\S]+?)\$\$/g, (all, m, at) => {
    const before = t.slice(0, at).split('\n').pop().trim(), after = t.slice(at + all.length).split('\n')[0].trim();
    if (!before && !after) return all;
    const end = /[.,;]\s*$/.exec(m), body = (end ? m.slice(0, end.index) : m).trim();
    return `$${/\\(frac|int|sum|lim|prod)\b/.test(body) ? '\\displaystyle ' : ''}${body}$${end ? end[0].trim() : ''}`;
  });
  return setParts(t, true).trim();
}

function stageAnswers() {
  const chs = st.chapters.filter(ch => ch.track === st.track), many = st.crops.length > 1;
  const c = card(`<div class="sw-h"><h3>${st.edit ? 'Edit the question' : many ? `Check ${st.crops.length} questions` : 'Check the question'}</h3>
      ${many ? '<button class="btn ghost" id="shAll"><i class=ix-zap></i>Turn all into text</button>' : ''}
      ${chs.length ? `<select class="i" id="shChap" aria-label="Chapter (optional)"><option value="">Chapter (optional)</option>${chs.map(ch => `<option value="${ch.id}"${st.edit && +st.edit.chapter_id === +ch.id ? ' selected' : ''}>${esc(ch.name)}</option>`).join('')}</select>` : '<span style="margin-left:auto"></span>'}
      <button class="sw-x" data-x aria-label="Close" title="Close">×</button></div>
    <div class="sw-b">${st.crops.map((q, i) => `<div class="sq shot-q" data-i="${i}"><div class="sq-l"></div><div class="sq-r"></div></div>`).join('')}</div>
    <div class="sw-f"><p>Also saved in My Questions.</p>${st.edit ? '' : '<button class="btn ghost" id="shBack">Back to the boxes</button>'}<button class="btn" id="shAdd">${addLabel()}</button></div>`);
  c.classList.remove('shot-card'); c.classList.add('shot-win');
  const chk = q => (q.checkAns ? ' <span class="lockt">Check this: read from the picture</span>' : '');
  const answer = q => {
    if (q.type === 'sc' || q.type === 'mc') {
      const on = j => (q.type === 'mc' ? (q.ans || []).includes(j) : q.ans === j), o = q.ai && q.ai.options.length ? q.ai.options : null;
      return `<div class="sq-sec"><p class="sq-t">${o ? 'Options: tap the letter of' : 'Tap'} the correct option${q.type === 'mc' ? 's' : ''}${chk(q)}</p>${o ? o.map((t, j) => `<div class="sq-opt"><button data-o="${j}" class="${on(j) ? 'on' : ''}" aria-pressed="${on(j)}">${'ABCDEF'[j]}</button><input class="i" data-opt="${j}" value="${esc(t)}" aria-label="Option ${'ABCDEF'[j]}"></div>`).join('')
        : `<div class="sq-opt" style="margin:0">${['A', 'B', 'C', 'D'].map((L, j) => `<button data-o="${j}" class="${on(j) ? 'on' : ''}" aria-pressed="${on(j)}">${L}</button>`).join('')}</div>`}</div>`;
    }
    if (q.type === 'num') return `<div class="sq-sec"><p class="sq-t">Answer (a number)${chk(q)}</p><input class="i" data-num inputmode="decimal" style="max-width:200px" value="${esc(q.ans ?? '')}" aria-label="Answer"></div>`;
    return `<div class="sq-sec" style="display:grid;grid-template-columns:90px 1fr;gap:12px"><div><p class="sq-t">Marks</p><input class="i" data-marks type="number" min="1" value="${q.marks || 4}" aria-label="Marks"></div><div><p class="sq-t">Short answer for the key (optional)</p><input class="i" data-subj value="${esc(typeof q.ans === 'string' ? q.ans : '')}" aria-label="Short answer"></div></div>`;
  };
  const partsBtn = q => { const at = partsAt(q.ai.stem); return at ? `<button data-parts>${partsInLines(q.ai.stem) ? 'Parts side by side' : 'Parts on new lines'}</button>` : ''; };
  /* right: text, type, answer */
  const drawR = el => {
    const q = st.crops[+el.dataset.i];
    el.querySelector('.sq-r').innerHTML = `${q.ai ? `<p class="sq-t">Question text (maths goes between $ signs)</p>
        <div class="sq-keys"><button data-key="$" title="Maths: puts $ signs round the selected text">$ $</button>${KEYS.map(([l, , tip], k) => `<button data-key="${k}" title="${tip}" aria-label="${tip}">${l}</button>`).join('')}<span data-pslot style="display:contents">${partsBtn(q)}</span></div>
        <textarea class="i" data-stem aria-label="Question text">${esc(q.ai.stem)}</textarea>`
      : `<div class="sq-read"><p class="small">Turn the picture into text: it prints sharper, and you can edit it.</p><button class="btn" data-ai><i class=ix-zap></i>Turn into text</button></div>`}
      <div class="sq-sec"><p class="sq-t">Type</p><div class="seg">${TYPES.map(([k, n]) => `<button data-t="${k}" class="${q.type === k ? 'on' : ''}" aria-pressed="${q.type === k}">${n}</button>`).join('')}</div></div>
      ${answer(q)}
      ${q.ai ? `<div class="sq-ft"><label class="cb"><input type="checkbox" data-keep ${q.keepPic ? 'checked' : ''}>Also print the picture${q.ai.has_figure ? ' (it has a figure)' : ''}</label><button class="sq-lnk" data-noai>Use only the picture</button></div>`
      : `<details class="small" style="margin-top:14px"${q.text ? ' open' : ''}><summary>Add text above the picture (optional)</summary><textarea class="i" rows="2" style="min-height:64px" data-text placeholder="e.g. Question from last year's test. Maths between $…$">${esc(q.text)}</textarea></details>`}`;
    grow(el);
  };
  const grow = el => { const t = el.querySelector('[data-stem]'); if (t) { t.style.height = 'auto'; t.style.height = Math.min(340, t.scrollHeight + 4) + 'px'; } };
  /* left: the picture, and under it the question as it will print */
  const drawL = el => {
    const q = st.crops[+el.dataset.i], n = +el.dataset.i + 1;
    el.querySelector('.sq-l').innerHTML = `<p class="sq-t">${many ? `Question ${n}: your` : 'Your'} picture</p><div class="sq-pic"><img src="${q.data}" alt="Question ${n}"></div>
      ${q.ai ? `<p class="sq-t">How it prints</p><div class="sq-paper"><b>${n}.</b><div class="sq-pv"></div></div><p class="sq-warn" hidden></p>${q.ai.note ? `<p class="small dim">Reader’s note: ${esc(q.ai.note)}</p>` : ''}` : ''}`;
    pv(el);
  };
  const pv = async el => {
    const q = st.crops[+el.dataset.i], out = el.querySelector('.sq-pv'), warn = el.querySelector('.sq-warn'); if (!out || !q.ai) return;
    const o = ['sc', 'mc'].includes(q.type) && q.ai.options.some(t => t.trim()) ? q.ai.options : [], short = o.every(t => t.replace(/\\[a-z]+|[${}\\]/gi, '').length < 24);
    out.innerHTML = (K.texToHtml(q.ai.stem) || '<em>No text yet</em>') + (o.length ? `<ol class="${short ? 'c2' : ''}">${o.map((t, j) => `<li><b>(${'ABCDEF'[j]})</b>${esc(t)}</li>`).join('')}</ol>` : '') + (q.keepPic ? `<img src="${q.data}" alt="">` : '');
    const odd = [q.ai.stem, ...o].some(inMath), say = m => { warn.hidden = !m; warn.textContent = m; };
    say(odd ? 'A $ sign is missing: every piece of maths needs one before and one after it.' : '');
    await K.typeset(out);
    if (!odd && out.isConnected && out.querySelector('mjx-merror,[data-mml-node="merror"]')) say('Some maths could not be shown. Check for a missing { } or a wrong command.');
  };
  const draw = el => { drawL(el); drawR(el); };
  const soon = el => { const q = st.crops[+el.dataset.i]; clearTimeout(q.pt); q.pt = setTimeout(() => { if (st) pv(el); }, 350); };
  /* shot-to-question Edge Function: the question as LaTeX text, to check and fix. True when it was read. */
  const readAi = async el => {
    const q = st.crops[+el.dataset.i], btn = el.querySelector('[data-ai]'); if (!btn || btn.disabled) return false;
    btn.disabled = true; btn.textContent = 'Reading…';
    try {
      const { data: { session } } = await K.sb.auth.getSession();
      if (!session) throw new Error('Sign in first.');
      const r = await fetch(`${K.SB_URL}/functions/v1/shot-to-question`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K.SB_KEY, Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ image: q.data }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.error) throw new Error(d.error || 'The reading service is not ready yet. Keep it as a picture for now.');
      if (!st || !el.isConnected) return false;   // closed while reading
      q.ai = { stem: tidy(String(d.stem || '')), options: (d.options || []).slice(0, 4), note: d.note || '', has_figure: !!d.has_figure };
      q.keepPic = !!d.has_figure;
      if (!st.edit) {   // an edited question keeps the type and answer the teacher already set
        if (d.type !== q.type && TYPES.some(([k]) => k === d.type)) { q.type = d.type; q.ans = q.type === 'mc' ? [] : null; }
        const pa = String(d.printed_answer || '').toUpperCase();   // printed in the picture: pre-selected, marked "check this"
        if (pa && (q.type === 'sc' || q.type === 'mc')) { const idx = [...pa.matchAll(/[A-D1-4]/g)].map(x => 'ABCD1234'.indexOf(x[0]) % 4); if (idx.length) { q.ans = q.type === 'mc' ? [...new Set(idx)].sort() : idx[0]; q.checkAns = true; } }
        else if (pa && q.type === 'num' && !isNaN(parseFloat(pa))) { q.ans = pa; q.checkAns = true; }
      }
      fillOpts(q); draw(el);
      if (typeof d.left === 'number' && d.left <= 5) K.toast(`${d.left} read${d.left === 1 ? '' : 's'} left.`);
      return true;
    } catch (e) { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = '<i class=ix-zap></i>Turn into text'; } K.toast(e.message); return false; }
  };
  const fillOpts = q => { if (q.ai && q.ai.options.length && ['sc', 'mc'].includes(q.type)) while (q.ai.options.length < 4) q.ai.options.push(''); };
  c.querySelectorAll('.shot-q').forEach(el => {
    const q = st.crops[+el.dataset.i]; draw(el);
    el.addEventListener('mousedown', e => { if (e.target.closest('[data-key]')) e.preventDefault(); });   // keep the cursor where it is in the text
    el.addEventListener('click', e => {
      const hit = a => e.target.closest(`[data-${a}]`), t = hit('t'), o = hit('o'), key = hit('key');
      if (t && t.dataset.t !== q.type) { const was = q.type; q.type = t.dataset.t; q.ans = q.type === 'mc' ? (was === 'sc' && typeof q.ans === 'number' ? [q.ans] : []) : null; q.checkAns = false; fillOpts(q); drawR(el); pv(el); }
      if (o) { const j = +o.dataset.o; if (q.type === 'mc') { const s = new Set(q.ans || []); s.has(j) ? s.delete(j) : s.add(j); q.ans = [...s].sort(); } else q.ans = j; q.checkAns = false; drawR(el); }
      if (hit('ai')) readAi(el);
      if (hit('noai')) { q.ai = null; q.keepPic = true; draw(el); }
      if (key) { const a = document.activeElement, ta = a && a.matches('[data-stem],[data-opt]') && el.contains(a) ? a : el.querySelector('[data-stem]'); put(ta, key.dataset.key === '$' ? '$' : KEYS[+key.dataset.key][1]); }
      if (hit('parts')) { q.ai.stem = setParts(q.ai.stem, !partsInLines(q.ai.stem)); drawR(el); pv(el); }
    });
    el.addEventListener('input', e => {
      const f = e.target, is = a => f.matches(`[data-${a}]`);
      if (is('num')) { q.ans = f.value.trim(); q.checkAns = false; }
      if (is('subj')) q.ans = f.value;
      if (is('marks')) q.marks = Math.max(1, +f.value || 4);
      if (is('text')) q.text = f.value;
      if (q.ai && is('stem')) { q.ai.stem = f.value; el.querySelector('[data-pslot]').innerHTML = partsBtn(q); grow(el); soon(el); }
      if (q.ai && is('opt')) { q.ai.options[+f.dataset.opt] = f.value; soon(el); }
    });
    el.addEventListener('change', e => { if (e.target.matches('[data-keep]')) { q.keepPic = e.target.checked; pv(el); } });
  });
  if (many) c.querySelector('#shAll').onclick = async e => {   // one after another; stops at the first problem (e.g. no reads left)
    const b = e.currentTarget; b.disabled = true;
    for (const el of c.querySelectorAll('.shot-q')) { if (!st || !b.isConnected) return; if (!st.crops[+el.dataset.i].ai && !await readAi(el)) break; }
    if (st && b.isConnected) { b.disabled = false; b.hidden = st.crops.every(q => q.ai); }
  };
  if (!st.edit) c.querySelector('#shBack').onclick = () => { st.i = st.pics.length - 1; stageMark(); };
  c.querySelector('#shAdd').onclick = async () => {
    const miss = st.crops.findIndex(q => (q.type === 'sc' && typeof q.ans !== 'number') || (q.type === 'mc' && !(q.ans || []).length) || (q.type === 'num' && isNaN(parseFloat(String(q.ans ?? '').replace('−', '-')))));
    if (miss >= 0) { c.querySelectorAll('.shot-q')[miss].scrollIntoView({ behavior: 'smooth', block: 'center' }); return K.toast(`Question ${miss + 1}: add the answer.`); }
    const b = c.querySelector('#shAdd'); b.disabled = true; b.textContent = 'Saving…';
    try {
      const chap = +(c.querySelector('#shChap') || {}).value || null, now = Date.now(), recs = [];
      for (const [i, q] of st.crops.entries()) {
        const id = st.edit ? st.edit.id : 'q' + now.toString(36) + i.toString(36) + Math.random().toString(36).slice(2, 5);
        const pic = !q.ai || q.keepPic || !q.ai.stem.trim();
        if (pic && !await K.saveQimg(id, q.data)) throw new Error('Couldn’t save the pictures to your account. Check your internet and try again.');
        const opts = q.ai && q.ai.options.some(t => t.trim()) ? q.ai.options.map(t => t.trim()) : ['', '', '', ''];
        const { img: _img, ...was } = st.edit || {};   // an edited question keeps its other fields (extra chapters, solution, difficulty)
        recs.push({ difficulty: 'Moderate', solution: '', ...was, id, track: st.track, chapter_id: chap, type: q.type, stem: (q.ai ? q.ai.stem : q.text).trim(), ...(pic ? { img: true } : {}), src: q.ai ? 'screenshot-ai' : 'screenshot',
          ...(q.type === 'sc' || q.type === 'mc' ? { options: opts } : {}), ans: q.type === 'subj' ? (q.ans || '') : q.ans, marks: q.type === 'subj' ? q.marks : 4,
          updated: now });
      }
      const all = await K.myQuestions(); recs.forEach(r => { all[r.id] = r; });
      await K.saveMyQuestions(all);
      const done = st.onDone; close(); done && done(recs);
    } catch (e) { b.disabled = false; b.textContent = addLabel(); K.toast(esc(e.message)); }
  };
}

window.MMShot = { open, edit, findQuestions };
})();

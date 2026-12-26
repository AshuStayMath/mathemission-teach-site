/* From screenshot (20 Dec 2026): turn screenshots or photos of questions into picture questions on the sheet.
 * 1. Add pictures: paste (Ctrl+V), drop, or choose files / take a photo.
 * 2. Mark the questions: Teach draws a box round each question it finds (blank gaps between blocks of lines);
 *    drag on the picture to draw a box, × removes one, "Whole picture" makes one box.
 * 3. Type and answer for each, then "Add to the sheet". Each becomes a My Question with img:true
 *    (picture in user_kv teach_qimg_<id>, see kit.js), so it can be used again in any sheet.
 * Dark screenshots are inverted so they print as dark text on white. Crops are at most 1000 px wide.
 * See-through pictures (copied writing with no page behind it) get a page colour first, or they would print as a black box.
 * MMShot.open({ track, chapters, onDone(records) })
 * MMShot.edit({ rec, data, chapters, onDone(records) }): a picture question already on the sheet → text (26 Dec 2026) */
(function () {
const K = window.MMK, esc = K.esc;
const MAXW = 1000, LIMIT = 30;
let st = null;   // { pics: [{ img, w, h, dark, boxes:[{x,y,w,h}] }], i, crops:[...], track, chapters, onDone }

function open(o) {
  st = { pics: [], i: 0, crops: [], track: o.track || 'adv', chapters: o.chapters || [], onDone: o.onDone };
  document.querySelector('.shot-sheet')?.remove();
  const el = document.createElement('div'); el.className = 'shot-sheet';
  document.body.appendChild(el);
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-x]')) close(); });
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
  const c = card(`<h3>Check the boxes${st.pics.length > 1 ? ` · picture ${st.i + 1} of ${st.pics.length}` : ''}</h3>
    <p class="small">One box per question. Drag on the picture to draw a box; <b>×</b> removes one. A figure inside a box stays with its question.</p>
    <div class="shot-stage"><img src="${p.cv.toDataURL('image/jpeg', .8)}" alt="" draggable="false"><div class="shot-boxes"></div></div>
    <div class="actions"><button class="btn ghost" id="shWhole">Whole picture is one question</button><button class="btn ghost" id="shClear">Clear the boxes</button><button class="btn ghost" id="shMore">Add another picture</button></div>
    <div class="actions"><button class="btn" id="shNext">${last ? 'Next: answers' : 'Next picture'} (${p.boxes.length})</button>${st.i > 0 ? '<button class="btn ghost" id="shBack">Back</button>' : ''}<button class="btn ghost" data-x>Cancel</button></div>`);
  const stage = c.querySelector('.shot-stage'), layer = c.querySelector('.shot-boxes'), img = stage.querySelector('img');
  const draw = () => {
    const k = img.clientWidth / p.w || 1;
    layer.innerHTML = p.boxes.map((b, i) => `<div class="shot-box" style="left:${b.x * k}px;top:${b.y * k}px;width:${b.w * k}px;height:${b.h * k}px"><span>${i + 1}</span><button data-rm="${i}" aria-label="Remove box ${i + 1}">×</button></div>`).join('');
    c.querySelector('#shNext').textContent = `${last ? 'Next: answers' : 'Next picture'} (${p.boxes.length})`;
  };
  img.complete ? draw() : (img.onload = draw);
  layer.onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { p.boxes.splice(+b.dataset.rm, 1); draw(); } };
  let start = null, ghost = null;
  stage.onpointerdown = e => {
    if (e.target.closest('[data-rm]')) return;
    const r = img.getBoundingClientRect(); start = { x: e.clientX - r.left, y: e.clientY - r.top };
    ghost = document.createElement('div'); ghost.className = 'shot-box ghost'; layer.appendChild(ghost); stage.setPointerCapture(e.pointerId); e.preventDefault();
  };
  stage.onpointermove = e => {
    if (!start) return; const r = img.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
    Object.assign(ghost.style, { left: Math.min(x, start.x) + 'px', top: Math.min(y, start.y) + 'px', width: Math.abs(x - start.x) + 'px', height: Math.abs(y - start.y) + 'px' });
  };
  stage.onpointerup = () => {
    if (!start) return; const k = p.w / img.clientWidth, g = ghost.style;
    const b = { x: parseFloat(g.left) * k, y: parseFloat(g.top) * k, w: parseFloat(g.width) * k, h: parseFloat(g.height) * k };
    start = null; ghost.remove();
    if (b.w > 20 && b.h > 12) { p.boxes.push(b); p.boxes.sort((a, z) => a.y - z.y || a.x - z.x); }
    draw();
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
/* the crop as a small picture for print: dark screenshots inverted, at most MAXW wide, PNG or JPEG, whichever is smaller */
function crop(p, b) {
  const sc = Math.min(1, MAXW / b.w), w = Math.max(1, Math.round(b.w * sc)), h = Math.max(1, Math.round(b.h * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.fillStyle = p.dark ? '#000' : '#fff'; x.fillRect(0, 0, w, h);
  if (p.dark) x.filter = 'invert(1) hue-rotate(180deg)';
  x.drawImage(p.cv, b.x, b.y, b.w, b.h, 0, 0, w, h);
  if (p.dark && !('filter' in CanvasRenderingContext2D.prototype)) {   // no canvas filters (old Safari): invert by hand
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

/* ---------- 3. type and answer ---------- */
const TYPES = [['sc', 'Single correct'], ['mc', 'Multiple correct'], ['num', 'Numerical'], ['subj', 'Subjective']];
const addLabel = () => (st.edit ? 'Save the question' : `Add ${st.crops.length} to the sheet`);
function stageAnswers() {
  const chs = st.chapters.filter(ch => ch.track === st.track);
  const c = card(`<h3>Type and answer · ${st.crops.length} question${st.crops.length > 1 ? 's' : ''}</h3>
    <p class="small">The answer goes in the answer key. Each question is also saved in <b>My Questions</b>, so you can use it again.</p>
    ${chs.length ? `<label class="f">Chapter for these questions <span class="small dim">(optional)</span></label><select class="i" id="shChap"><option value="">No chapter</option>${chs.map(ch => `<option value="${ch.id}"${st.edit && +st.edit.chapter_id === +ch.id ? ' selected' : ''}>${esc(ch.name)}</option>`).join('')}</select>` : ''}
    <div class="shot-list">${st.crops.map((q, i) => `<div class="q shot-q" data-i="${i}">
      <header><span><span class="qn">${i + 1}</span></span></header>
      <img src="${q.data}" alt="Question ${i + 1}">
      <div class="seg shot-type">${TYPES.map(([k, n]) => `<button data-t="${k}" class="${q.type === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="shot-ans"></div>
      <div class="shot-ai"></div>
    </div>`).join('')}</div>
    <div class="actions"><button class="btn" id="shAdd">${addLabel()}</button>${st.edit ? '' : '<button class="btn ghost" id="shBack">Back to the boxes</button>'}<button class="btn ghost" data-x>Cancel</button></div>`);
  const drawAns = el => {
    const q = st.crops[+el.dataset.i], a = el.querySelector('.shot-ans');
    const chk = q.checkAns ? ' <span class="lockt">Check this: read from the picture</span>' : '';
    if (q.type === 'sc' || q.type === 'mc') a.innerHTML = `<label class="f">Correct option${q.type === 'mc' ? 's' : ''}${chk}</label><div class="seg">${['A', 'B', 'C', 'D'].map((L, j) => `<button data-o="${j}" class="${(q.type === 'mc' ? (q.ans || []).includes(j) : q.ans === j) ? 'on' : ''}">${L}</button>`).join('')}</div>`;
    else if (q.type === 'num') a.innerHTML = `<label class="f">Answer (a number)${chk}</label><input class="i" data-num inputmode="decimal" style="max-width:200px" value="${esc(q.ans ?? '')}">`;
    else a.innerHTML = `<div class="row"><div><label class="f">Marks</label><input class="i" data-marks type="number" min="1" style="max-width:120px" value="${q.marks || 4}"></div><div><label class="f">Short answer for the key <span class="small dim">(optional)</span></label><input class="i" data-subj value="${esc(typeof q.ans === 'string' ? q.ans : '')}"></div></div>`;
  };
  /* Make it editable (shot-to-question Edge Function): the question as LaTeX text beside the picture, to check and fix */
  const drawAi = el => {
    const q = st.crops[+el.dataset.i], box = el.querySelector('.shot-ai');
    if (!q.ai) {
      box.innerHTML = `<div class="actions" style="margin-top:4px"><button class="btn ghost" data-ai><i class=ix-zap></i>Make it editable</button>
        <span class="small dim">Teach reads the picture and writes it as text you can edit. Or keep it as a picture.</span></div>
        <details class="small"><summary>Add text above the picture (optional)</summary><textarea class="i" rows="2" data-text placeholder="e.g. Question from last year's test. LaTeX between $…$">${esc(q.text)}</textarea></details>`;
      return;
    }
    const o = q.ai.options;
    box.innerHTML = `<div class="shot-edit"><label class="f">Question as text <span class="small dim">(check it against the picture; maths between $…$)</span></label>
      <textarea class="i" rows="4" data-stem>${esc(q.ai.stem)}</textarea>
      ${o.length ? o.map((t, j) => `<div class="row" style="align-items:center;gap:6px"><b style="width:28px">(${'ABCDEF'[j]})</b><input class="i" data-opt="${j}" value="${esc(t)}"></div>`).join('') : ''}
      <div class="shot-pv"></div>
      ${q.ai.note ? `<p class="small dim">Note: ${esc(q.ai.note)}</p>` : ''}
      <label class="cb"><input type="checkbox" data-keep ${q.keepPic ? 'checked' : ''}>Also print the picture${q.ai.has_figure ? ' (it has a figure)' : ''}</label>
      <button class="btn ghost" data-noai style="margin-top:4px">Use only the picture</button></div>`;
    pv(el);
  };
  const pv = el => { const q = st.crops[+el.dataset.i], out = el.querySelector('.shot-pv'); if (!out || !q.ai) return;
    out.innerHTML = K.texToHtml(q.ai.stem) + (q.ai.options.length ? `<ol class="opts" style="list-style:none;padding-left:4px">${q.ai.options.map((t, j) => `<li>(${'ABCDEF'[j]}) ${esc(t)}</li>`).join('')}</ol>` : '');
    K.typeset(out); };
  const readAi = async (el, btn) => {
    const q = st.crops[+el.dataset.i];
    btn.disabled = true; btn.textContent = 'Reading…';
    try {
      const { data: { session } } = await K.sb.auth.getSession();
      if (!session) throw new Error('Sign in first.');
      const r = await fetch(`${K.SB_URL}/functions/v1/shot-to-question`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K.SB_KEY, Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ image: q.data }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.error) throw new Error(d.error || 'The reading service is not ready yet. Keep it as a picture for now.');
      q.ai = { stem: d.stem, options: (d.options || []).slice(0, 4), note: d.note || '', has_figure: !!d.has_figure };
      while (q.ai.options.length && q.ai.options.length < 4 && ['sc', 'mc'].includes(d.type)) q.ai.options.push('');
      q.keepPic = !!d.has_figure;
      if (st.edit) { drawAi(el); return; }   // its type and answer were already set by the teacher
      if (d.type !== q.type) { q.type = d.type; q.ans = q.type === 'mc' ? [] : null; el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === q.type)); }
      const pa = String(d.printed_answer || '').toUpperCase();   // printed in the picture: pre-selected, marked "check this"
      if (pa && (q.type === 'sc' || q.type === 'mc')) { const idx = [...pa.matchAll(/[A-D1-4]/g)].map(x => 'ABCD1234'.indexOf(x[0]) % 4); if (idx.length) { q.ans = q.type === 'mc' ? [...new Set(idx)].sort() : idx[0]; q.checkAns = true; } }
      else if (pa && q.type === 'num' && !isNaN(parseFloat(pa))) { q.ans = pa; q.checkAns = true; }
      drawAns(el); drawAi(el);
      if (typeof d.left === 'number' && d.left <= 5) K.toast(`${d.left} read${d.left === 1 ? '' : 's'} left.`);
    } catch (e) { btn.disabled = false; btn.innerHTML = '<i class=ix-zap></i>Make it editable'; K.toast(e.message); }
  };
  c.querySelectorAll('.shot-q').forEach(el => {
    const q = st.crops[+el.dataset.i]; drawAns(el); drawAi(el);
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-t]'), o = e.target.closest('[data-o]');
      if (t) { q.type = t.dataset.t; q.ans = q.type === 'mc' ? [] : null; el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b === t)); drawAns(el); }
      if (o) { const j = +o.dataset.o; if (q.type === 'mc') { const s = new Set(q.ans || []); s.has(j) ? s.delete(j) : s.add(j); q.ans = [...s].sort(); } else q.ans = j; q.checkAns = false; drawAns(el); }
      const ai = e.target.closest('[data-ai]'); if (ai) readAi(el, ai);
      if (e.target.closest('[data-noai]')) { q.ai = null; q.keepPic = true; drawAi(el); }
    });
    el.addEventListener('input', e => {
      if (e.target.matches('[data-num]')) q.ans = e.target.value.trim();
      if (e.target.matches('[data-subj]')) q.ans = e.target.value;
      if (e.target.matches('[data-marks]')) q.marks = Math.max(1, +e.target.value || 4);
      if (e.target.matches('[data-text]')) q.text = e.target.value;
      if (e.target.matches('[data-num]')) q.checkAns = false;
      if (q.ai && e.target.matches('[data-stem]')) { q.ai.stem = e.target.value; clearTimeout(q.pt); q.pt = setTimeout(() => pv(el), 500); }
      if (q.ai && e.target.matches('[data-opt]')) { q.ai.options[+e.target.dataset.opt] = e.target.value; clearTimeout(q.pt); q.pt = setTimeout(() => pv(el), 500); }
    });
    el.addEventListener('change', e => { if (e.target.matches('[data-keep]')) q.keepPic = e.target.checked; });
  });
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

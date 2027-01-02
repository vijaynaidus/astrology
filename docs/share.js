/* Share and save: PDF of any result page, print, a link to a chart, today's panchang as text,
 * and the birth chart as a picture. Everything is made in the browser; nothing is uploaded.
 * Load after app.js:  <script src="share.js" defer></script>  */
(() => {
  'use strict';
  if (!window.App) return;
  const A = window.App, $ = (i) => document.getElementById(i);
  const SITE = 'https://astro.trivionapps.com/';
  // Loaded only when someone makes a PDF (MIT licence, see lib/LICENSES.txt).
  const LIBS = ['lib/html2canvas.min.js', 'lib/jspdf.umd.min.js'];
  const TITLES = { today: 'Today', chart: 'Birth chart', detail: 'Detailed predictions', past: 'Your past', hard: 'Bad time help', wear: 'What to wear', future: 'Your future', unknown: 'No birth details', timing: 'Timing', strength: 'Yogas and strength', solutions: 'Problems and solutions', match: 'Matching', muhurta: 'Good days', palm: 'Palm', face: 'Face', reading: 'Full reading' };
  const PERSONAL = ['chart', 'detail', 'past', 'hard', 'wear', 'future', 'timing', 'strength', 'solutions', 'reading'];
  const tab = () => { const h = location.hash.slice(1); return TITLES[h] ? h : (h ? '' : 'today'); };
  const prof = () => { const S = A.S; const list = S.list.length ? S.list : []; return list.find((p) => p.id === S.cur) || null; };
  const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const p2 = (n) => String(n).padStart(2, '0');
  const slug = (s) => String(s || '').normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'chart';

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #shx{position:fixed;right:16px;bottom:16px;z-index:15;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font:16px/1.4 Mukta,system-ui,sans-serif}
  #shx-btn{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 20px;border:0;border-radius:999px;background:var(--red,#9c1233);color:#fff;font-weight:700;box-shadow:0 8px 24px #241b1440;cursor:pointer}
  #shx-menu{background:#fff;border:1px solid #241b1424;border-radius:10px;box-shadow:0 16px 40px #241b1433;padding:6px;min-width:250px;max-width:calc(100vw - 32px)}
  #shx-menu button{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:none;border:0;border-radius:6px;padding:10px 12px;min-height:46px;cursor:pointer;color:#241b14}
  #shx-menu button:hover,#shx-menu button:focus-visible{background:#f3f1ed}
  #shx-menu b{display:block;font-weight:700}#shx-menu small{display:block;color:#6b5f55;font-size:13.5px;line-height:1.35}
  #shx-menu i{font-style:normal;font-size:20px;line-height:1.2;width:24px;flex:none;text-align:center}
  #shx-toast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:16;background:#241b14;color:#fff;padding:10px 18px;border-radius:8px;max-width:calc(100vw - 32px);font:15px/1.4 Mukta,system-ui,sans-serif;box-shadow:0 8px 24px #0004}
  @media print{
    #shx,#shx-toast,#bar,#nav,nav,#who form,#who .pair,#cam,.cambtn,.pick,#scrub,#now,button,.btn,input[type=file]{display:none!important}
    body{font-size:12pt;background:#fff}
    .band{padding:10pt 0!important;break-inside:auto}
    section,.card,.golden,.per,.chap,table,.gb>div{break-inside:avoid-page}
    details{display:block}details>*{display:block}
    #who{display:block!important;padding:0!important;background:#fff!important}
    #shx-head{display:block!important}
    a{color:inherit;text-decoration:none}
  }
  #shx-head{display:none;border-bottom:2px solid #b5862f;padding:0 0 8pt;margin:0 0 8pt;font:12pt/1.4 Mukta,sans-serif}
  #shx-head b{font:400 18pt/1.2 Marcellus,Georgia,serif;display:block}`;
  document.head.appendChild(css);

  /* ---------- UI ---------- */
  const box = document.createElement('div'); box.id = 'shx';
  box.innerHTML = `<div id="shx-menu" role="menu" hidden></div><button id="shx-btn" type="button" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true">⤴</span> Share or save</button>`;
  document.body.appendChild(box);
  const menu = $('shx-menu'), btn = $('shx-btn');
  let toastT = 0;
  function toast(msg, ms = 3200) {
    let t = $('shx-toast'); if (!t) { t = document.createElement('div'); t.id = 'shx-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
  }
  const canShareFiles = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] })); } catch { return false; } };
  function item(icon, title, sub, fn) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem');
    b.innerHTML = `<i aria-hidden="true">${icon}</i><span><b></b><small></small></span>`;
    b.querySelector('b').textContent = title; b.querySelector('small').textContent = sub;
    b.onclick = () => { close(); fn(); };
    return b;
  }
  function buildMenu() {
    const t = tab(), p = prof();
    menu.textContent = '';
    const page = TITLES[t] || 'this page';
    menu.append(item('📄', canShareFiles() ? `Share “${page}” as PDF` : `Download “${page}” as PDF`, canShareFiles() ? 'Send it on WhatsApp, email or any app' : 'A PDF file you can send or keep', () => makePdf(true)));
    if (canShareFiles()) menu.append(item('⬇️', 'Download PDF', 'Save the file on this device', () => makePdf(false)));
    menu.append(item('🖨️', 'Print', 'Or choose “Save as PDF” in the print window', printPage));
    if (t === 'chart' && $('kundli')?.querySelector('svg')) menu.append(item('🖼️', 'Save chart picture', 'The kundli as an image', chartImage));
    if (t === 'today') menu.append(item('💬', 'Share today’s panchang', 'Tithi, nakshatra and Rahu Kaal as text', sharePanchang));
    if (p && PERSONAL.includes(t) || p && t === 'match') menu.append(item('🔗', 'Share a link to this chart', 'Opens the same chart for family or your astrologer', shareLink));
    for (const f of (window.AstroShare?.menuExtra || [])) { try { const it = f(t, p); if (it) menu.append(item(...it)); } catch { /* optional */ } }
  }
  function open() { buildMenu(); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); menu.querySelector('button')?.focus(); }
  function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  btn.onclick = () => (menu.hidden ? open() : close());
  document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
  const sync = () => { box.hidden = !TITLES[tab()]; close(); };
  addEventListener('hashchange', sync); sync();

  /* ---------- heading used by print and PDF ---------- */
  function subject() {
    const t = tab(), p = prof();
    const when = new Date();
    const made = `${when.getDate()} ${MON[when.getMonth()]} ${when.getFullYear()}`;
    let who = '';
    if (p && (PERSONAL.includes(t) || t === 'match')) who = `${p.name} · born ${p.d} ${MON[p.m - 1]} ${p.y}${p.unk ? ', time unknown' : `, ${p2(p.h)}:${p2(p.mi)}`}, ${p.place}`;
    else if (t === 'today') who = `${$('pdate')?.value || made} · ${$('pplace')?.value || ''}`;
    return { title: TITLES[t] || 'Reading', who, made };
  }
  function head() {
    let h = $('shx-head');
    if (!h) { h = document.createElement('div'); h.id = 'shx-head'; document.querySelector('main')?.prepend(h); }
    const s = subject();
    h.innerHTML = '<b></b><span></span><br><small></small>';
    h.querySelector('b').textContent = `${s.title}${s.who ? '' : ''}`;
    h.querySelector('span').textContent = s.who;
    h.querySelector('small').textContent = `Made ${s.made} at astro.trivionapps.com · Traditional belief, not proven fact.`;
    return h;
  }

  /* ---------- print ---------- */
  function printPage() {
    head();
    const opened = openDetails();
    const done = () => { opened.forEach((d) => { d.open = false; }); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    setTimeout(() => window.print(), 50);
  }
  function openDetails() {
    const root = document.querySelector(`[data-tab="${tab()}"]`);
    const list = root ? [...root.querySelectorAll('details:not([open])')] : [];
    list.forEach((d) => { d.open = true; });
    return list;
  }

  /* ---------- PDF ---------- */
  let libsP = null;
  function loadLibs() {
    if (window.html2canvas && window.jspdf) return Promise.resolve();
    if (libsP) return libsP;
    libsP = LIBS.reduce((p, src) => p.then(() => new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src;
      s.onload = res; s.onerror = () => rej(new Error('Could not load the PDF maker. Check your connection.'));
      document.head.appendChild(s);
    })), Promise.resolve()).catch((e) => { libsP = null; throw e; });
    return libsP;
  }
  // The blocks that make up the current page, in reading order.
  function blocks() {
    const t = tab(), out = [];
    const ban = $('ban'); if (ban && !ban.hidden) out.push(ban);
    const who = $('wholine'); if (who && !$('who').hidden && who.textContent.trim()) out.push(who);
    const root = document.querySelector(`[data-tab="${t}"]`);
    if (root) for (const s of root.children) if (s.offsetHeight > 0 && !s.hidden && s.tagName !== 'STYLE' && s.tagName !== 'SCRIPT') out.push(s);
    return out;
  }
  let busy = false;
  /* A PDF engine shared with premium.js.
   * opts: { title, who, cover (element or null), sections: [{ heading, blocks: async () => [elements] }],
   *         scale, quality, onProgress(done, total) } -> Blob */
  // PDFs and pictures are always made in the light theme, even when the device uses dark mode.
  async function buildPdf(opts) {
    const root = document.documentElement, had = root.classList.contains('force-light');
    root.classList.add('force-light');
    try { return await buildPdfLight(opts); } finally { if (!had) root.classList.remove('force-light'); }
  }
  async function buildPdfLight(opts) {
    await loadLibs();
    await (document.fonts?.ready || Promise.resolve());
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
    const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
    const M = 32, TOP = 64, BOTTOM = 40, CW = W - 2 * M, CH = H - TOP - BOTTOM;
    const made = subject().made;
    const scale = opts.scale || 1.5, quality = opts.quality || 0.82;
    let page = 1, y = TOP, current = opts.title;
    const decorate = () => {
      pdf.setFillColor(156, 18, 51); pdf.rect(0, 0, W, 6, 'F');
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13); pdf.setTextColor(36, 27, 20);
      pdf.text(ascii(`Jyotish and palm reader - ${current}`), M, 30);
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(107, 95, 85);
      if (opts.who) pdf.text(ascii(opts.who), M, 45, { maxWidth: CW });
      pdf.setDrawColor(181, 134, 47); pdf.setLineWidth(1); pdf.line(M, 52, W - M, 52);
      pdf.setFontSize(8.5);
      pdf.text(`astro.trivionapps.com - made ${made} - Traditional belief, not proven fact.`, M, H - 18);
      pdf.text(`Page ${page}`, W - M, H - 18, { align: 'right' });
    };
    const newPage = () => { pdf.addPage(); page++; decorate(); y = TOP; };
    const place = async (el) => {
      const canvas = await window.html2canvas(el, { scale, backgroundColor: '#ffffff', useCORS: true, logging: false, ignoreElements: (n) => n.tagName === 'BUTTON' || n.id === 'shx' || n.id === 'apx' || n.classList?.contains('pick') || n.classList?.contains('ap-skip'), windowWidth: Math.max(document.documentElement.clientWidth, 900) });
      if (!canvas.width || !canvas.height) return;
      const k = CW / canvas.width;
      let sy = 0;
      while (sy < canvas.height) {
        let room = TOP + CH - y;
        if (room < 60 && y > TOP) { newPage(); room = CH; }
        const sliceH = Math.min(canvas.height - sy, Math.floor(room / k));
        const part = document.createElement('canvas'); part.width = canvas.width; part.height = sliceH;
        part.getContext('2d').drawImage(canvas, 0, sy, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
        pdf.addImage(part.toDataURL('image/jpeg', quality), 'JPEG', M, y, CW, sliceH * k, undefined, 'FAST');
        y += sliceH * k + 8; sy += sliceH;
        if (sy < canvas.height) newPage();
      }
    };
    const toc = [];
    let contentsPage = 0;
    if (opts.cover) {
      // Cover page: full-page picture of the cover element, then a contents page filled in at the end.
      const c = await window.html2canvas(opts.cover, { scale: 2, backgroundColor: '#ffffff', logging: false });
      const k = Math.min(W / c.width, H / c.height);
      pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', (W - c.width * k) / 2, 0, c.width * k, c.height * k);
      if (opts.sections.length > 1) { pdf.addPage(); page++; contentsPage = page; }
      pdf.addPage(); page++;
    }
    decorate();
    const total = opts.sections.length;
    for (let i = 0; i < total; i++) {
      const sec = opts.sections[i];
      opts.onProgress?.(i, total, sec.heading);
      if (i > 0 || opts.cover) { if (y > TOP) newPage(); }
      current = sec.heading || opts.title;
      if (opts.cover) { pdf.setPage(page); decorateTitle(); }
      toc.push([sec.heading, page]);
      for (const el of await sec.blocks()) await place(el);
    }
    function decorateTitle() {
      // repaint the running title of the page we just opened with the new section name
      pdf.setFillColor(255, 255, 255); pdf.rect(0, 14, W, 22, 'F');
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13); pdf.setTextColor(36, 27, 20);
      pdf.text(ascii(`Jyotish and palm reader - ${current}`), M, 30);
    }
    if (contentsPage) {
      pdf.setPage(contentsPage);
      pdf.setFillColor(156, 18, 51); pdf.rect(0, 0, W, 6, 'F');
      pdf.setFont('times', 'normal'); pdf.setFontSize(28); pdf.setTextColor(36, 27, 20); pdf.text('Contents', M + 10, 90);
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(13);
      toc.forEach(([h, pg], i) => {
        const yy = 130 + i * 28;
        pdf.setTextColor(36, 27, 20); pdf.text(ascii(h), M + 10, yy);
        pdf.setTextColor(156, 18, 51); pdf.text(String(pg), W - M - 10, yy, { align: 'right' });
        pdf.setDrawColor(230, 222, 210); pdf.line(M + 10, yy + 9, W - M - 10, yy + 9);
      });
      pdf.setFontSize(10); pdf.setTextColor(107, 95, 85);
      pdf.text(pdf.splitTextToSize('Everything in this report follows the traditional Indian (Jyotish) method, with planet positions from real astronomy. Tradition is a belief, not proven fact: please use it for reflection and never instead of medical, legal or financial advice.', W - 2 * M - 20), M + 10, 150 + toc.length * 28);
      pdf.setFontSize(8.5); pdf.text(`Page ${contentsPage}`, W - M, H - 18, { align: 'right' });
    }
    opts.onProgress?.(total, total, '');
    return pdf.output('blob');
  }
  async function deliver(blob, name, share, title, text) {
    const file = new File([blob], name, { type: 'application/pdf' });
    if (share && canShareFiles()) {
      try { await navigator.share({ files: [file], title, text }); return 'shared'; }
      catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
    download(blob, name); toast(`Saved ${name}`); return 'saved';
  }
  async function makePdf(share) {
    if (busy) return; busy = true;
    const label = btn.innerHTML; btn.disabled = true; btn.textContent = 'Making PDF…';
    const opened = openDetails();
    box.style.visibility = 'hidden';
    try {
      const s = subject();
      const blob = await buildPdf({ title: s.title, who: s.who, sections: [{ heading: s.title, blocks: async () => blocks() }] });
      const p = prof();
      const name = `${slug(p && (PERSONAL.includes(tab()) || tab() === 'match') ? p.name : 'jyotish')}-${slug(s.title)}.pdf`.toLowerCase();
      await deliver(blob, name, share, `${s.title} · Jyotish and palm reader`, `${s.title}${s.who ? ` for ${s.who.split(' · ')[0]}` : ''}. Made free at ${SITE}`);
    } catch (e) {
      toast(`${e.message || 'The PDF could not be made.'} You can use Print instead.`, 5000);
    } finally {
      opened.forEach((d) => { d.open = false; });
      box.style.visibility = ''; btn.disabled = false; btn.innerHTML = label; busy = false;
    }
  }
  const ascii = (s) => String(s).replace(/[·]/g, '-').replace(/[^\x20-\x7E]/g, '');
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- chart picture ---------- */
  async function chartImage() {
    const svg = $('kundli')?.querySelector('svg'); if (!svg) return;
    const p = prof(); const clone = svg.cloneNode(true);
    const box2 = svg.getBoundingClientRect(); const w = Math.round(box2.width) || 520, h = Math.round(box2.height) || 520;
    clone.setAttribute('width', w); clone.setAttribute('height', h); clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // copy the computed text styling so the picture looks like the page
    clone.querySelectorAll('text').forEach((t, i) => { const src = svg.querySelectorAll('text')[i]; if (!src) return; const cs = getComputedStyle(src); t.setAttribute('style', `font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};fill:${cs.fill}`); });
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const pad = 40, foot = 46, sc = 2;
      const c = document.createElement('canvas'); c.width = (w + pad * 2) * sc; c.height = (h + pad * 2 + foot) * sc;
      const g = c.getContext('2d'); g.scale(sc, sc); g.fillStyle = '#fff'; g.fillRect(0, 0, w + pad * 2, h + pad * 2 + foot);
      g.drawImage(img, pad, pad, w, h);
      g.fillStyle = '#241b14'; g.font = '700 16px Mukta, sans-serif';
      g.fillText(p ? `${p.name} · ${p.d} ${MON[p.m - 1]} ${p.y}` : 'Birth chart', pad, h + pad + 26);
      g.fillStyle = '#6b5f55'; g.font = '13px Mukta, sans-serif'; g.fillText('astro.trivionapps.com', pad, h + pad + 46);
      URL.revokeObjectURL(url);
      c.toBlob(async (b) => {
        const name = `${slug(p ? p.name : 'chart')}-kundli.png`.toLowerCase();
        const f = new File([b], name, { type: 'image/png' });
        try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Birth chart' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
        download(b, name); toast(`Saved ${name}`);
      }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('The picture could not be made. Use Print instead.'); };
    img.src = url;
  }

  /* ---------- today's panchang as text ---------- */
  async function sharePanchang() {
    const lines = (id) => ($(id)?.innerText || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const L = lines('limbs'), Hh = lines('hours');
    const pairs = (a) => { const o = []; for (let i = 0; i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
    const limbs = []; for (let i = 0; i < L.length;) { const k = L[i], v = L[i + 1] || '', extra = L[i + 2] && !/^(Tithi|Nakshatra|Yoga|Karana|Vara)$/.test(L[i + 2]) ? L[i + 2] : ''; limbs.push(`${k}: ${v}${extra ? ` (${extra})` : ''}`); i += extra ? 3 : 2; }
    const hours = pairs(Hh).filter(([k]) => /Rahu|Abhijit|Brahma|Yamaganda|Gulika/.test(k)).map(([k, v]) => `${k.replace(', avoid', ' (avoid)')}: ${v}`);
    const d = $('pdate')?.value ? new Date(`${$('pdate').value}T12:00:00`) : new Date();
    const text = [`🪔 Panchang for ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}, ${($('pplace')?.value || '').split(',')[0]}`, '', ...limbs, '', ...hours, '', `Free daily panchang: ${SITE}`].join('\n');
    try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Panchang copied. Paste it into WhatsApp or any chat.'); }
    catch { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); }
  }

  /* ---------- link to a chart ---------- */
  const b64u = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
  const FIELDS = ['name', 'sex', 'y', 'm', 'd', 'h', 'mi', 'lat', 'lon', 'tz', 'place', 'unk'];
  async function shareLink() {
    const p = prof(); if (!p) { toast('Add your own chart first with New chart.'); return; }
    if (!confirm(`This link contains ${p.name}'s birth date, time and place. Anyone who gets the link can see them. Share it?`)) return;
    const data = b64u(JSON.stringify(FIELDS.map((k) => p[k] ?? null)));
    const url = `${SITE}?c=${data}${location.hash || '#chart'}`;
    const text = `${p.name}'s birth chart on Jyotish and palm reader`;
    try { if (navigator.share) { await navigator.share({ title: text, text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it into any chat.'); }
    catch { prompt('Copy this link:', url); }
  }
  // Opening a shared link adds that chart to this browser's list.
  (function importShared() {
    const q = new URLSearchParams(location.search).get('c'); if (!q) return;
    try {
      const v = JSON.parse(unb64u(q)); if (!Array.isArray(v) || v.length !== FIELDS.length) throw 0;
      const p = Object.fromEntries(FIELDS.map((k, i) => [k, v[i]]));
      const num = (x, lo, hi) => typeof x === 'number' && x >= lo && x <= hi;
      if (!num(p.y, 1800, 2100) || !num(p.m, 1, 12) || !num(p.d, 1, 31) || !num(p.h, 0, 23) || !num(p.mi, 0, 59) || !num(p.lat, -90, 90) || !num(p.lon, -180, 180) || typeof p.tz !== 'string' || p.tz.length > 64) throw 0;
      try { new Intl.DateTimeFormat('en', { timeZone: p.tz }); } catch { throw 0; } // a bad time zone would break the page for this chart
      p.name = String(p.name || 'Shared chart').replace(/[<>]/g, '').slice(0, 60); p.place = String(p.place || '').replace(/[<>]/g, '').slice(0, 120);
      p.sex = ['man', 'woman', 'any'].includes(p.sex) ? p.sex : 'any'; p.unk = !!p.unk;
      const S = A.S;
      const same = S.list.find((x) => FIELDS.every((k) => k === 'name' || x[k] === p[k]));
      if (same) S.cur = same.id; else { p.id = 'c' + Date.now(); S.list.push(p); S.cur = p.id; }
      A.save(); A.load();
      toast(same ? `Showing ${same.name}'s chart.` : `${p.name}'s chart was added to your charts on this device.`, 4500);
    } catch { toast('That chart link is not valid.'); }
    history.replaceState(null, '', location.pathname + location.hash);
  })();
  window.AstroShare = { buildPdf, deliver, blocks, openDetails, toast, slug, canShareFiles, menuExtra: [] };
})();

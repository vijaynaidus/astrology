/* Astro Premium: complete PDF reports, paid with Razorpay.
 * Every reading on the site stays free. Premium puts them together into one finished report
 * with a cover and contents, ready to keep, print or send.
 * Payments and licence codes are handled by the Trivion Apps server (see API below).
 * Load after share.js:  <script src="premium.js"></script>  */
(() => {
  'use strict';
  if (!window.App || !window.AstroShare) return;
  const A = window.App, X = window.AstroShare, $ = (i) => document.getElementById(i);
  const API = window.ASTRO_API || 'https://arthataxai.trivionapps.com/api/astro';
  const SUPPORT = 'support@trivionapps.com';
  const PRICE = { life: 99, match: 149, plus: 299 };
  const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const p2 = (n) => String(n).padStart(2, '0');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const store = {
    get() { try { const v = JSON.parse(localStorage.getItem('astro-licences') || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } },
    add(code) { const l = store.get(); if (!l.includes(code)) { l.push(code); try { localStorage.setItem('astro-licences', JSON.stringify(l)); } catch { /* storage blocked */ } } },
  };
  const charts = () => A.S.list || [];
  const current = () => charts().find((p) => p.id === A.S.cur) || null;
  const born = (p) => `${p.d} ${MON[p.m - 1]} ${p.y}${p.unk ? ', time unknown' : `, ${p2(p.h)}:${p2(p.mi)}`}, ${p.place}`;

  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((v) => v.toString(16).padStart(2, '0')).join('').slice(0, 32); }
  const chartKey = (p) => sha(JSON.stringify(['chart', p.y, p.m, p.d, p.h, p.mi, +(+p.lat).toFixed(3), +(+p.lon).toFixed(3), p.tz, !!p.unk]));
  const matchKey = async (a, b) => { const k = [await chartKey(a), await chartKey(b)].sort(); return sha(`match|${k[0]}|${k[1]}`); };

  /* ---------- licences ---------- */
  let valid = null;
  async function refresh() {
    const codes = store.get();
    if (!codes.length) { valid = []; return valid; }
    try {
      const r = await fetch(`${API}/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ licences: codes }) });
      valid = (await r.json()).valid || [];
    } catch { valid = null; }
    return valid;
  }
  const plus = () => (valid || []).find((l) => l.product === 'plus') || null;
  const owns = (product, key) => !!plus() || (valid || []).some((l) => l.product === product && l.key === key);

  /* ---------- payment ---------- */
  let rzpP = null;
  const loadRazorpay = () => rzpP || (rzpP = new Promise((res, rej) => {
    if (window.Razorpay) return res();
    const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = res; s.onerror = () => { rzpP = null; rej(new Error('Razorpay could not load. Check your connection.')); };
    document.head.appendChild(s);
  }));
  async function pay(product, key) {
    const r = await fetch(`${API}/order`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product, key: key || '' }) });
    const o = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(o.error || 'Payment could not be started.');
    await loadRazorpay();
    return new Promise((resolve, reject) => {
      const rz = new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: 'INR', order_id: o.orderId, name: o.name, description: o.description,
        theme: { color: '#9c1233' },
        notes: { product },
        handler: async (resp) => {
          try {
            const v = await fetch(`${API}/verify`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...resp, current: plus()?.code || '' }) });
            const d = await v.json();
            if (!v.ok || !d.licence) throw new Error(d.error || 'The payment could not be confirmed.');
            store.add(d.licence); await refresh(); resolve(d);
          } catch (e) { reject(new Error(`${e.message} If money left your account, write to ${SUPPORT} with the payment ID ${resp.razorpay_payment_id}.`)); }
        },
        modal: { ondismiss: () => reject(Object.assign(new Error('Payment cancelled.'), { cancelled: true })) },
      });
      rz.on('payment.failed', (e) => reject(new Error(e?.error?.description || 'The payment failed. No money was taken.')));
      rz.open();
    });
  }

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #apx{position:fixed;inset:0;z-index:30;background:#1a120cd0;display:grid;place-items:center;padding:12px;overflow:auto;font:16px/1.5 Mukta,system-ui,sans-serif;color:#241b14}
  #apx .ap-box{background:#fff;border-radius:10px;width:min(980px,100%);max-height:100%;overflow:auto;padding:22px 24px 18px;position:relative}
  #apx h2{font:400 clamp(26px,3.4vw,34px)/1.15 Marcellus,Georgia,serif;margin:0 0 6px}
  #apx .ap-x{position:absolute;right:12px;top:10px;border:0;background:none;font-size:28px;line-height:1;cursor:pointer;min-width:44px;min-height:44px}
  #apx .ap-lead{color:#5b4f45;max-width:70ch;margin:0 0 16px}
  #apx .ap-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  #apx .ap-card{border:1px solid #241b1424;border-radius:8px;padding:16px 18px;display:flex;flex-direction:column;gap:8px;background:#fff}
  #apx .ap-card.plus{border:2px solid #b5862f;background:#fbf3df}
  #apx .ap-card h3{font:400 22px/1.2 Marcellus,Georgia,serif;margin:0}
  #apx .ap-price{font:400 32px/1 Marcellus,Georgia,serif;color:#9c1233}#apx .ap-price small{font:600 14px Mukta,sans-serif;color:#6b5f55;margin-left:4px}
  #apx ul{margin:0;padding-left:20px;font-size:15px}#apx li{margin:3px 0}
  #apx .ap-card .btn{margin-top:auto}
  #apx .ap-own{font-weight:700;color:#14622a;font-size:14.5px}
  #apx .ap-tag{align-self:flex-start;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;background:#9c1233;color:#fff;border-radius:4px;padding:2px 8px}
  #apx select{width:100%;min-height:42px;border:1.5px solid #241b14;border-radius:6px;padding:4px 8px;background:#fff;margin-top:2px}
  #apx .ap-foot{margin-top:18px;padding-top:14px;border-top:1px solid #241b1424;display:grid;gap:10px;font-size:14.5px;color:#5b4f45}
  #apx .ap-restore{display:flex;gap:8px;flex-wrap:wrap}#apx .ap-restore input{flex:1 1 240px;min-height:42px;border:1.5px solid #241b14;border-radius:6px;padding:4px 10px}
  #apx .ap-msg{min-height:1.4em;font-weight:600}#apx .ap-msg.err{color:#a81616}#apx .ap-msg.ok{color:#14622a}
  #apx .ap-codes code{font-size:12.5px;background:#f3f1ed;padding:2px 6px;border-radius:4px;word-break:break-all}
  #apx .ap-prog{display:grid;gap:10px;text-align:center;padding:30px 10px}#apx .ap-bar{height:10px;border-radius:5px;background:#241b141a;overflow:hidden}#apx .ap-bar i{display:block;height:100%;width:0;background:#9c1233;transition:width .3s}
  #ap-strip{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#fbf3df;border:1px solid #d8bd80;border-radius:8px;padding:12px 16px;margin:14px 0 0}
  #ap-strip b{font-weight:700}#ap-strip span{color:#5b4f45;font-size:15px}
  @media(max-width:860px){#apx .ap-grid{grid-template-columns:minmax(0,1fr)}#apx .ap-box{padding:18px 16px}}
  @media print{#apx,#ap-strip{display:none!important}}`;
  document.head.appendChild(css);

  /* ---------- the Premium panel ---------- */
  let panel = null;
  function close() { panel?.remove(); panel = null; document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape' && !building) close(); }
  async function openPanel(msg) {
    close();
    panel = document.createElement('div'); panel.id = 'apx'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Premium reports');
    panel.innerHTML = `<div class="ap-box"><button class="ap-x" aria-label="Close">×</button><div class="ap-body"><p>Loading…</p></div></div>`;
    document.body.appendChild(panel);
    panel.querySelector('.ap-x').onclick = () => { if (!building) close(); };
    panel.addEventListener('click', (e) => { if (e.target === panel && !building) close(); });
    document.addEventListener('keydown', onKey);
    if (valid === null) await refresh();
    await renderPanel(msg);
  }
  async function renderPanel(msg) {
    if (!panel) return;
    const body = panel.querySelector('.ap-body'), p = current(), list = charts(), P = plus();
    const lifeOwned = p ? owns('life', await chartKey(p)) : false;
    const opts = list.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    const until = P ? new Date(P.expires) : null;
    body.innerHTML = `
      <h2>Premium reports</h2>
      <p class="ap-lead">Every reading on this site stays free. Premium puts them together into one finished report with a cover and contents, ready to keep, print or send to family. Made on your phone in a minute; your birth details are never uploaded.</p>
      <div class="ap-grid">
        <div class="ap-card">
          <h3>Full life report</h3>
          <div class="ap-price">₹${PRICE.life}<small>one chart, yours to keep</small></div>
          <ul><li>Birth chart, yogas and planet strength</li><li>All 11 areas of life: career, money, marriage, family, children, studies, home, travel, health habits, faith</li><li>Your past and your future, period by period</li><li>What to wear, with the reasons</li><li>About 40 pages, with cover and contents</li></ul>
          ${p ? `<small>For <b>${esc(p.name)}</b>, ${esc(born(p))}</small>` : '<small>Add your chart first with <b>New chart</b>.</small>'}
          ${lifeOwned ? '<span class="ap-own">✓ Yours. Make it as often as you like.</span>' : ''}
          <button class="btn main" data-go="life" ${p ? '' : 'disabled'}>${lifeOwned ? 'Make my life report' : `Get it for ₹${PRICE.life}`}</button>
        </div>
        <div class="ap-card">
          <h3>Marriage matching report</h3>
          <div class="ap-price">₹${PRICE.match}<small>per couple</small></div>
          <ul><li>Guna score out of 36, with all eight kootas and what each one means</li><li>Mangal dosha, Rajju and Vedha checks for both</li><li>Both full birth charts, with each person's good and careful points</li><li>About 10 pages, with cover and contents</li></ul>
          ${list.length >= 2 ? `<label>First person<select id="ap-a">${opts}</select></label><label>Second person<select id="ap-b">${opts}</select></label>` : '<small>Save two birth charts first (use <b>New chart</b> for each person).</small>'}
          <span class="ap-own" id="ap-mown" hidden>✓ Yours. Make it as often as you like.</span>
          <button class="btn main" data-go="match" ${list.length >= 2 ? '' : 'disabled'}>Get it for ₹${PRICE.match}</button>
        </div>
        <div class="ap-card plus">
          <span class="ap-tag">Best value</span>
          <h3>Astro Plus</h3>
          <div class="ap-price">₹${PRICE.plus}<small>a year, whole family</small></div>
          <ul><li>Unlimited life reports for every chart you save</li><li>Unlimited matching reports</li><li><b>Year-ahead report</b>: turning points, running periods and the next 90 good days for marriage, a new home, business, vehicle, travel, studies and naming</li><li>New premium features as they arrive</li></ul>
          ${P ? `<span class="ap-own">✓ Plus is active until ${until.getDate()} ${MON[until.getMonth()]} ${until.getFullYear()}</span>` : ''}
          ${P ? `<button class="btn main" data-go="year" ${p ? '' : 'disabled'}>Make my year-ahead report</button>` : `<button class="btn main" data-go="plus">Get Plus for ₹${PRICE.plus}</button>`}
          ${P && until - Date.now() < 30 * 864e5 ? `<button class="btn" data-go="plus">Renew for a year</button>` : ''}
        </div>
      </div>
      <p class="ap-msg ${msg && msg.err ? 'err' : 'ok'}" role="status">${msg ? esc(msg.text) : ''}</p>
      <div class="ap-foot">
        <div><b>Already paid on another phone?</b> Paste your licence code, or the payment ID (starts with pay_) from your Razorpay receipt email.</div>
        <div class="ap-restore"><input id="ap-code" placeholder="Licence code or pay_…" autocomplete="off"><button class="btn" data-go="restore">Restore</button></div>
        ${store.get().length ? `<details class="ap-codes"><summary>Your licence codes (keep them to use on another device)</summary>${store.get().map((c) => `<p><code>${esc(c)}</code></p>`).join('')}</details>` : ''}
        <div>Payments are handled securely by Razorpay (UPI, cards, net banking). Reports follow the traditional Indian method and are belief, not proven fact. If a report fails to make after you pay, write to <a href="mailto:${SUPPORT}">${SUPPORT}</a> and we'll fix it or refund you.</div>
      </div>`;
    if (list.length >= 2) {
      const a = $('ap-a'), b = $('ap-b'); a.value = p?.id || list[0].id; b.value = list.find((c) => c.id !== a.value)?.id || list[1].id;
      const upd = async () => { const ca = list.find((c) => c.id === a.value), cb = list.find((c) => c.id === b.value); const btn = body.querySelector('[data-go="match"]'); if (!ca || !cb || ca.id === cb.id) { btn.disabled = true; btn.textContent = 'Choose two different people'; $('ap-mown').hidden = true; return; } btn.disabled = false; const own = owns('match', await matchKey(ca, cb)); $('ap-mown').hidden = !own; btn.textContent = own ? 'Make our matching report' : `Get it for ₹${PRICE.match}`; };
      a.onchange = b.onchange = upd; upd();
    }
    body.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
  }
  const say = (text, err) => { const m = panel?.querySelector('.ap-msg'); if (m) { m.textContent = text; m.className = `ap-msg ${err ? 'err' : 'ok'}`; } };

  async function go(what) {
    try {
      if (what === 'restore') return restore();
      if (what === 'plus') { say('Opening Razorpay…'); await pay('plus', ''); await renderPanel({ text: 'Thank you! Astro Plus is active. Your licence code is saved on this device.' }); return; }
      const p = current();
      if (what === 'life') {
        const key = await chartKey(p);
        if (!owns('life', key)) { say('Opening Razorpay…'); await pay('life', key); }
        return build(lifeReport(p));
      }
      if (what === 'match') {
        const a = charts().find((c) => c.id === $('ap-a').value), b = charts().find((c) => c.id === $('ap-b').value);
        const key = await matchKey(a, b);
        if (!owns('match', key)) { say('Opening Razorpay…'); await pay('match', key); }
        return build(matchReport(a, b));
      }
      if (what === 'year') { if (!plus()) return say('The year-ahead report is part of Astro Plus.', true); return build(yearReport(p)); }
    } catch (e) { if (panel) say(e.cancelled ? 'Payment cancelled. Nothing was charged.' : e.message, !e.cancelled); }
  }
  async function restore() {
    const v = ($('ap-code')?.value || '').trim();
    if (!v) return say('Paste a licence code or payment ID first.', true);
    let code = v;
    if (/^pay_/i.test(v)) {
      const r = await fetch(`${API}/restore`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ paymentId: v }) });
      const d = await r.json().catch(() => ({})); if (!r.ok) return say(d.error || 'Could not restore.', true); code = d.licence;
    }
    const r = await fetch(`${API}/check`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ licences: [code] }) });
    const d = await r.json().catch(() => ({}));
    if (!d.valid?.length) return say('That code is not valid or has expired.', true);
    store.add(code); await refresh(); await renderPanel({ text: 'Restored. Your purchase works on this device now.' });
  }

  /* ---------- building reports ---------- */
  let building = false;
  async function show(tab) { if (location.hash.slice(1) !== tab) { location.hash = tab; } else A.draw(); await wait(650); }
  async function useChart(p) { if (A.S.cur !== p.id) { A.S.cur = p.id; A.load(); await wait(400); } }
  const tabBlocks = () => X.blocks().filter((el) => el.id !== 'wholine');
  function facts(p) {
    const txt = (id) => ($(id)?.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    const g = txt('glance'), out = [];
    const grab = (label) => { const i = g.findIndex((x) => x.toLowerCase().startsWith(label)); return i >= 0 ? g[i + 1] : ''; };
    const lagna = grab('lagna'), moon = grab('moon sign'), star = grab('birth star');
    if (lagna) out.push(['Ascendant (lagna)', lagna]); if (moon) out.push(['Moon sign', moon]); if (star) out.push(['Birth star', star]);
    return out;
  }
  async function cover(kind, lines, image) {
    await new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = `img/${image}.webp`; });
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:-12000px;top:0;width:794px;height:1123px;background:#fff;font:18px/1.5 Mukta,sans-serif;color:#241b14;display:flex;flex-direction:column';
    const made = new Date();
    d.innerHTML = `<div style="height:14px;background:#9c1233"></div>
      <div style="height:520px;background:#f3f1ed url(img/${image}.webp) center/cover"></div>
      <div style="padding:46px 64px;flex:1;display:flex;flex-direction:column;gap:14px">
        <div style="font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#8a6420;font-size:15px">Jyotish and palm reader · Premium report</div>
        <div style="font:400 54px/1.05 Marcellus,Georgia,serif">${esc(kind)}</div>
        ${lines.map((l) => `<div style="font-size:21px">${l}</div>`).join('')}
        <div style="margin-top:auto;border-top:2px solid #b5862f;padding-top:14px;font-size:14px;color:#6b5f55">Made ${made.getDate()} ${MON[made.getMonth()]} ${made.getFullYear()} at astro.trivionapps.com. Planet positions from real astronomy; meanings from tradition, which is belief, not proven fact.</div>
      </div>`;
    document.body.appendChild(d);
    await wait(50);
    return d;
  }
  async function build(spec) {
    if (building) return; building = true;
    const body = panel?.querySelector('.ap-body');
    if (body) body.innerHTML = `<div class="ap-prog"><h2>Making your report…</h2><p id="ap-step">Getting ready</p><div class="ap-bar"><i id="ap-fill"></i></div><p class="ap-lead" style="margin:0 auto">Keep this page open. It takes about a minute on a phone.</p></div>`;
    const back = { hash: location.hash, cur: A.S.cur };
    let coverEl = null;
    try {
      coverEl = await spec.cover();
      const blob = await X.buildPdf({
        title: spec.title, who: spec.who, cover: coverEl, sections: spec.sections, scale: 1.2, quality: 0.72,
        onProgress: (i, n, h) => { const f = $('ap-fill'), s = $('ap-step'); if (f) f.style.width = `${Math.round((i / n) * 100)}%`; if (s) s.textContent = h ? `${i + 1} of ${n}: ${h}` : 'Finishing'; },
      });
      await useChart(charts().find((c) => c.id === back.cur) || charts()[0]);
      if (back.hash) location.hash = back.hash; else history.replaceState(null, '', location.pathname);
      const r = await X.deliver(blob, spec.file, true, spec.title, `${spec.title} for ${spec.forWho}. Made at astro.trivionapps.com`);
      building = false;
      await renderPanel({ text: r === 'shared' ? 'Report shared.' : r === 'saved' ? `Saved ${spec.file}. You can make it again any time.` : 'Report ready. You can make it again any time.' });
    } catch (e) {
      building = false;
      await renderPanel({ text: `${e.message || 'The report could not be made.'} Please try again; you won't be charged again.`, err: true });
    } finally {
      coverEl?.remove(); building = false;
      document.querySelectorAll('[data-tab] details[data-ap-open]').forEach((d) => { d.open = false; d.removeAttribute('data-ap-open'); });
    }
  }
  const openAll = () => document.querySelectorAll('[data-tab]:not([hidden]) details:not([open])').forEach((d) => { d.open = true; d.setAttribute('data-ap-open', ''); });
  const tabSection = (heading, tab, chart) => ({ heading, blocks: async () => { if (chart) await useChart(chart); await show(tab); openAll(); await wait(100); return tabBlocks(); } });

  function lifeReport(p) {
    const sections = [tabSection('Birth chart', 'chart', p), tabSection('Yogas and strength', 'strength', p)];
    const areas = () => [...document.querySelectorAll('#p-areas button')];
    const names = ['Career and work', 'Money and wealth', 'Business and enterprise', 'Love and marriage', 'Family and parents', 'Children and creativity', 'Studies and learning', 'Home, land and vehicles', 'Travel and life abroad', 'Energy, mind and habits', 'Faith and inner life'];
    names.forEach((n, i) => sections.push({ heading: `Predictions: ${n}`, blocks: async () => {
      await useChart(p); await show('detail');
      const b = areas().find((x) => x.textContent.trim().startsWith(n)) || areas()[i]; b?.click(); await wait(350); openAll();
      const main = $('p-main'); return main ? [main] : [];
    } }));
    sections.push(tabSection('Your past', 'past', p), tabSection('Your future', 'future', p), tabSection('Timing of periods', 'timing', p), tabSection('What to wear', 'wear', p));
    return {
      title: 'Full life report', who: `${p.name} - born ${born(p)}`, forWho: p.name, file: `${X.slug(p.name)}-life-report.pdf`.toLowerCase(), sections,
      cover: async () => { await useChart(p); await show('chart'); const f = facts(p); return cover('Full life report', [`<b>${esc(p.name)}</b>`, esc(`Born ${born(p)}`), ...f.map(([k, v]) => `${esc(k)}: <b>${esc(v)}</b>`)], 'chart'); },
    };
  }
  function matchReport(a, b) {
    const sections = [
      { heading: 'Matching', blocks: async () => { await show('match'); const ma = $('m-a'), mb = $('m-b'); if (ma && mb) { ma.value = a.id; mb.value = b.id; ma.dispatchEvent(new Event('change')); await wait(400); } openAll(); return tabBlocks(); } },
      tabSection(`${a.name}: birth chart`, 'chart', a), tabSection(`${b.name}: birth chart`, 'chart', b),
    ];
    return {
      title: 'Marriage matching report', who: `${a.name} and ${b.name}`, forWho: `${a.name} and ${b.name}`, file: `${X.slug(a.name)}-${X.slug(b.name)}-matching.pdf`.toLowerCase(), sections,
      cover: async () => cover('Marriage matching report', [`<b>${esc(a.name)}</b> · ${esc(born(a))}`, `<b>${esc(b.name)}</b> · ${esc(born(b))}`], 'match'),
    };
  }
  function yearReport(p) {
    const kinds = [['marriage', 'Marriage'], ['house', 'Entering a new home'], ['business', 'Starting a business'], ['vehicle', 'Buying a vehicle'], ['travel', 'Travel'], ['study', 'Starting studies'], ['naming', 'Naming a child']];
    const sections = [tabSection('Your future', 'future', p), tabSection('Running periods', 'timing', p)];
    for (const [k, n] of kinds) sections.push({ heading: `Good days: ${n}`, blocks: async () => {
      await useChart(p); await show('muhurta');
      const kind = $('u-kind'), days = $('u-n'); if (kind) kind.value = k; if (days) days.value = '90';
      document.querySelector('[data-tab="muhurta"] button')?.click(); await wait(900);
      return [document.querySelector('[data-tab="muhurta"]')].filter(Boolean);
    } });
    const d = new Date();
    return {
      title: 'Year-ahead report', who: `${p.name} - born ${born(p)}`, forWho: p.name, file: `${X.slug(p.name)}-year-ahead-${d.getFullYear()}.pdf`.toLowerCase(), sections,
      cover: async () => cover('Year-ahead report', [`<b>${esc(p.name)}</b>`, esc(`From ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`), 'Turning points, running periods and the best days for seven purposes in the next 90 days'], 'timing'),
    };
  }

  /* ---------- entry points ---------- */
  X.menuExtra.push(() => ['★', 'Premium reports', 'Complete life report, matching report, Astro Plus', () => openPanel()]);
  const PERSONAL = ['chart', 'detail', 'past', 'hard', 'wear', 'future', 'timing', 'strength', 'solutions', 'match'];
  function strip() {
    const t = location.hash.slice(1), who = $('who');
    let s = $('ap-strip');
    if (!who || !PERSONAL.includes(t)) { if (s) s.hidden = true; return; }
    if (!s) {
      s = document.createElement('div'); s.id = 'ap-strip';
      s.innerHTML = `<div><b>Keep it all in one report.</b> <span>Your complete life report as a PDF with cover and contents, from ₹${PRICE.life}.</span></div><button class="btn main" type="button">See premium reports</button>`;
      s.querySelector('button').onclick = () => openPanel();
      who.appendChild(s);
    }
    s.hidden = false;
  }
  addEventListener('hashchange', () => { if (!building) strip(); });
  strip();
  if (new URLSearchParams(location.search).has('premium')) openPanel();
  window.AstroPremium = { openPanel, refresh, chartKey, matchKey };
})();

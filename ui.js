/* One toast and one dialog for the whole app. All text is inserted as text, never as HTML. */
(function () {
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };

    /* Toast Hidup: satu gaya toast untuk seluruh app */
    const KINDS = {
        success: ['Success', '#10B981', '#F1FBF6', '#022C22', '<circle cx="14" cy="14" r="11" stroke="#fff8" stroke-width="1.5" stroke-dasharray="2.5 2"/><path class="th-check" d="M8.5 14.2l3.8 3.8 7.2-7.8" stroke="#fff" stroke-width="2.6"/>'],
        error: ['Failed', '#F43F5E', '#FFF1F3', '#4C0519', '<g class="th-plug-l" stroke="#E11D48" stroke-width="2.5"><path d="M1 14h5M11 12h2M11 16h2"/><rect x="6" y="10" width="4" height="8" rx="1.5" fill="#E11D48"/></g><path class="th-spark" stroke="#FB7185" stroke-width="1.8" d="M14 6v4M14 18v4"/><g class="th-plug-r" stroke="#E11D48" stroke-width="2.5"><path d="M22 14h5"/><rect x="18" y="10" width="4" height="8" rx="1.5" fill="#E11D48"/></g>'],
        info: ['Notice', '#0EA5E9', '#EFF9FF', '#082F49', '<g class="th-plane"><path d="M23 5L10 14l5 6z" fill="#0EA5E9"/><path d="M23 5L10 14l-5-2.500z" fill="#38BDF8"/></g><path class="th-trail" d="M4 23c3-4 5-5 8-7" stroke="#38BDF8" stroke-width="1.8"/>'],
        warn: ['Attention', '#F59E0B', '#FFFBEB', '#451A03', '<g class="th-bell" stroke="#D97706" stroke-width="2.2"><path d="M20 11a6 6 0 00-12 0c0 7-3 8-3 8h18s-3-1-3-8M12 22.500a2.300 2.300 0 004 0"/></g>']
    };
    KINDS.sent = ['Sent', ...KINDS.info.slice(1)];

    const css = el('style', '', `
.th-stage{position:fixed;z-index:2147483647;top:calc(16px + env(safe-area-inset-top,0px));left:16px;right:16px;margin:auto;max-width:28rem;max-height:90vh;overflow-y:auto;display:flex;flex-direction:column;align-items:center;gap:12px;pointer-events:none;padding-bottom:24px}
.th{--c:#0EA5E9;position:relative;overflow:hidden;flex:none;pointer-events:auto;box-sizing:border-box;max-width:100%;display:flex;align-items:center;gap:12px;padding:9px 18px 10px 10px;border-radius:30px;background:var(--bg);color:var(--ink);box-shadow:0 18px 36px -12px color-mix(in srgb,var(--c) 40%,transparent),0 4px 12px #1c1b180a,inset 0 1px 0 #ffffffe6;font:500 12px/1.4 var(--font,system-ui);text-align:left;cursor:pointer;animation:th-pop .44s cubic-bezier(.22,1,.36,1) both}
.th--error{animation-name:th-wobble;animation-duration:.56s}
.th--card{width:100%;flex-direction:column;align-items:stretch;border-radius:24px;padding:12px;cursor:default;overflow:visible}
.th-head{display:flex;align-items:center;gap:12px}
.th-ico{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 15%,transparent)}
.th--success .th-ico{background:var(--c);animation:th-seal .48s .1s both}
.th--warn .th-ico{box-shadow:0 0 0 2px color-mix(in srgb,var(--c) 45%,transparent)}
.th-ico svg{width:28px;height:28px;fill:none;stroke-linecap:round;stroke-linejoin:round}
.th-copy{flex:1;min-width:0;white-space:pre-line;overflow-wrap:anywhere}
.th-copy b{display:block;font:700 14px/1.3 "Space Grotesk",var(--font,system-ui)}
.th-bar{position:absolute;left:22px;right:22px;bottom:0;height:2px;background:var(--c);transform-origin:left;animation:th-drain linear forwards}
.th:hover .th-bar{animation-play-state:paused}
.th button{width:auto;margin:0;border:0;border-radius:999px;font:700 12px var(--font,system-ui);cursor:pointer}
.th .th-x{align-self:flex-start;background:none;color:inherit;box-shadow:none!important;font-size:18px;padding:0 4px;opacity:.6}
.th-body{background:#fff;color:#1f2937;border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:8px}
.th-actions{display:flex;flex-direction:column;gap:8px}
.th .th-btn{padding:10px 14px;background:var(--b,#16161A);color:#fff}
.th .th-btn i{margin-right:6px}
.th-out{animation:th-out .26s ease-in forwards!important}
.th-check{stroke-dasharray:28;stroke-dashoffset:28;animation:th-draw .34s .36s forwards}
.th-plug-l{animation:th-plug-l .42s .14s both}.th-plug-r{animation:th-plug-r .42s .14s both}
.th-spark{transform-origin:center;animation:th-spark .6s .2s both}
.th-plane{animation:th-plane .62s .1s both}
.th-trail{stroke-dasharray:4 3;animation:th-draw .55s .08s both}
.th-bell{transform-origin:14px 4px;animation:th-bell .9s .18s both}
@keyframes th-pop{0%{opacity:0;transform:translateY(-22px) scale(.9)}65%{opacity:1;transform:translateY(3px) scale(1.02)}}
@keyframes th-wobble{0%{opacity:0;transform:scale(.92)}18%{opacity:1;transform:translateX(-7px)}34%{transform:translateX(6px)}50%{transform:translateX(-4px)}68%{transform:translateX(2px)}}
@keyframes th-out{to{opacity:0;transform:translateY(-6px) scale(.88);filter:blur(3px)}}
@keyframes th-drain{to{transform:scaleX(0)}}
@keyframes th-seal{0%{opacity:0;transform:translateY(-16px) scale(1.38) rotate(-14deg)}55%{opacity:1;transform:scale(.88) rotate(3deg)}78%{transform:scale(1.06) rotate(-2deg)}}
@keyframes th-draw{from{stroke-dashoffset:28}to{stroke-dashoffset:0}}
@keyframes th-plug-l{from{transform:translateX(2.500px)}to{transform:translateX(-1px)}}
@keyframes th-plug-r{from{transform:translateX(-2.500px)}to{transform:translateX(1px)}}
@keyframes th-spark{0%{opacity:0;transform:scale(.4)}30%{opacity:1;transform:scale(1.25)}100%{opacity:0;transform:scale(.6)}}
@keyframes th-plane{0%{opacity:0;transform:translate(-14px,9px) rotate(-18deg)}62%{opacity:1;transform:translate(2px,-2px) rotate(6deg)}}
@keyframes th-bell{15%{transform:rotate(18deg)}30%{transform:rotate(-16deg)}45%{transform:rotate(12deg)}60%{transform:rotate(-9deg)}75%{transform:rotate(4deg)}}
@media (prefers-reduced-motion:reduce){.th,.th :not(.th-bar){animation-duration:1ms!important;animation-delay:0s!important}}
@media print{.th-stage{display:none!important}}`);
    document.head.appendChild(css);

    function build(type, title, message) {
        if (type === 'warning') type = 'warn';
        if (!KINDS[type]) type = 'info';
        const [label, c, bg, ink, art] = KINDS[type];
        let stage = document.querySelector('.th-stage');
        if (!stage) { stage = el('div', 'th-stage'); stage.id = 'th-toast-stage'; document.body.appendChild(stage); }
        const node = el('div', `th th--${type}`);
        node.style.cssText = `--c:${c};--bg:${bg};--ink:${ink}`;
        node.setAttribute('role', type === 'error' || type === 'warn' ? 'alert' : 'status');
        const ico = el('span', 'th-ico');
        ico.innerHTML = `<svg viewBox="0 0 28 28">${art}</svg>`;
        const copy = el('span', 'th-copy');
        copy.append(el('b', '', title || label), el('span', '', String(message ?? '')));
        const close = () => { node.classList.add('th-out'); setTimeout(() => node.remove(), 260); };
        return { node, stage, ico, copy, close };
    }

    function toast(message, type = 'info', duration) {
        if (!document.body) return null;
        const t = build(type, '', message);
        if (duration == null) duration = type === 'error' || type === 'warn' || type === 'warning' ? 6000 : 4400;
        t.node.append(t.ico, t.copy);
        t.node.onclick = t.close;
        if (duration > 0) {
            const bar = el('span', 'th-bar');
            bar.style.animationDuration = duration + 'ms';
            bar.onanimationend = e => { e.stopPropagation(); t.close(); };
            t.node.appendChild(bar);
        }
        t.stage.appendChild(t.node);
        return t.node;
    }

    /* Toast dengan butang. Kekal sampai butang atau × ditekan. title/label = teks; message/html = HTML dari kod app sahaja. */
    function choice({ type = 'warn', title = '', subtitle = '', message = '', html = '', actions = [], onDismiss = null } = {}) {
        if (!document.body) return { close() {}, el: null };
        const t = build(type, title, subtitle);
        t.node.classList.add('th--card');
        const head = el('div', 'th-head');
        const x = el('button', 'th-x', '\u00d7');
        x.type = 'button';
        x.setAttribute('aria-label', 'Close');
        x.onclick = () => { t.close(); if (onDismiss) onDismiss(); };
        head.append(t.ico, t.copy, x);
        t.node.appendChild(head);
        if (message) { const m = el('div'); m.innerHTML = message; t.node.appendChild(m); }
        if (html) { const b = el('div', 'th-body'); b.innerHTML = html; t.node.appendChild(b); }
        const colours = { blue: '#0284C7', emerald: '#059669', purple: '#7C3AED', red: '#E11D48', gray: '#6E6B63' };
        const wrap = el('div', 'th-actions');
        actions.forEach(a => {
            const b = el('button', 'th-btn');
            b.type = 'button';
            b.style.setProperty('--b', colours[a.cls] || '#16161A');
            if (a.icon) b.appendChild(el('i', 'fa-solid ' + a.icon));
            b.append(a.label);
            b.onclick = () => { try { if (a.onClick) a.onClick(); } finally { t.close(); } };
            wrap.appendChild(b);
        });
        t.node.appendChild(wrap);
        t.stage.appendChild(t.node);
        return { close: t.close, el: t.node };
    }

    let queue = Promise.resolve();

    /* Kad dalam page (bukan dialog): tiada overlay. Satu pada satu masa. */
    function dialog({ title = '', message = '', confirmText = 'OK', cancelText = null, danger = false, type, input, validate } = {}) {
        if (!cancelText && !input) {
            toast([title, message].filter(t => t && t !== 'Notice').join(': '), type || 'info');
            return Promise.resolve(true);
        }
        const open = () => new Promise(resolve => {
            const card = el('div');
            card.setAttribute('role', 'group');
            card.style.cssText = 'position:fixed;left:16px;right:16px;top:50%;transform:translateY(-50%);margin:auto;max-width:400px;z-index:2147483646;background:#1E1B4B;color:#fff;border-radius:18px;padding:18px;box-shadow:0 0 0 100vmax rgba(0,0,0,.55);font:14px/1.5 system-ui';
            const text = el('div', '', String(message));
            text.style.cssText = 'white-space:pre-line;margin-bottom:12px;font-weight:600';
            card.appendChild(text);
            let field;
            if (input) {
                field = el('input');
                field.type = input;
                field.inputMode = input === 'text' || input === 'password' ? 'text' : 'numeric';
                field.autocomplete = 'off';
                field.setAttribute('aria-label', String(message));
                field.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border:0;border-radius:10px;font-size:18px;text-align:center;background:#fff;color:#17163a';
                card.appendChild(field);
            }
            const row = el('div');
            row.style.cssText = 'display:flex;gap:8px';
            // validate: pulangkan mesej ralat untuk kekalkan popup terbuka (gegar + teks kecil)
            const error = el('div', '', '');
            error.setAttribute('role', 'alert');
            error.style.cssText = 'color:#fca5a5;font-size:13px;margin:-6px 0 10px;text-align:center';
            if (validate) card.appendChild(error);
            let checking = false;
            const finish = async ok => {
                if (ok && validate) {
                    if (checking) return;
                    checking = true;
                    error.textContent = 'Checking…';
                    const message = field.value ? await validate(field.value) : 'Enter your password';
                    checking = false;
                    if (!card.isConnected) return;
                    if (message) {
                        error.textContent = message;
                        card.animate({ translate: ['0', '-12px', '12px', '-9px', '9px', '-4px', '0'] }, { duration: 420 });
                        navigator.vibrate?.(120);
                        field.value = '';
                        return field.focus();
                    }
                }
                card.remove();
                resolve(input ? (ok ? field.value : null) : ok);
            };
            const button = (label, colour, ink, ok) => {
                const b = el('button', '', label);
                b.type = 'button';
                b.style.cssText = `flex:1;padding:12px;border:0;border-radius:10px;font-weight:700;cursor:pointer;background:${colour};color:${ink}`;
                b.onclick = () => finish(ok);
                row.appendChild(b);
            };
            button(cancelText || 'Cancel', 'rgba(255,255,255,.14)', '#fff', false);
            button(confirmText, danger ? '#dc2626' : '#F5B301', danger ? '#fff' : '#17163a', true);
            if (field) field.onkeydown = e => { if (e.key === 'Enter') finish(true); };
            card.appendChild(row);
            document.body.appendChild(card);
            if (field) field.focus();
        });
        const result = queue.then(open);
        queue = result.catch(() => {});
        return result;
    }

    window.UI = {
        toast,
        choice,
        dialog,
        alert: (message, title) => dialog({ message, title }),
        confirm: (message, opts = {}) => dialog({ title: 'Please confirm', confirmText: 'Confirm', cancelText: 'Cancel', ...opts, message })
    };
})();

/* Loading skeleton untuk semua page */
(function(){
  var pending=0,t,re=/^\s*(loading|memuat)/i;
  var box='tbody,[id$="List"],[id$="list"],[id$="-container"],[id$="_container"],[id$="CardContainer"],#list,#indentWoContainer';
  var real=window.fetch;
  window.fetch=function(i,o){
    var m=((o&&o.method)||(i&&i.method)||'GET').toUpperCase();
    if(m!=='GET')return real.apply(this,arguments);
    pending++;q();
    var done=function(){setTimeout(function(){pending--;q()},200)};
    var p=real.apply(this,arguments);p.then(done,done);return p;
  };
  function loadingText(e){return [].some.call(e.childNodes,function(n){return n.nodeType===3&&re.test(n.textContent)})}
  function empty(e){return ![].some.call(e.children,function(n){return !n.classList.contains('ui-gen')})&&!e.textContent.trim()&&!/toast/i.test(e.id)}
  function el(tag,cls){var n=document.createElement(tag);n.className=cls;return n}
  /* kad ikut gaya profile: petak ikon, dua baris, butang */
  function fill(e){
    var table=e.tagName==='TBODY',head=table&&e.parentNode.tHead,cols=(head&&head.rows[0]&&head.rows[0].cells.length)||3;
    for(var i=0;i<(table?4:3);i++){
      var x=el(table?'tr':'span','ui-gen '+(table?'ui-gen-row':'ui-gen-card'));x.setAttribute('aria-hidden','true');
      for(var j=0;j<(table?cols:4);j++){
        var b=el('span','ui-bone');
        if(table){var td=el('td','');td.appendChild(b);x.appendChild(td)}else x.appendChild(b);
      }
      e.appendChild(x);
    }
  }
  function scan(){
    if(!document.body)return;
    document.querySelectorAll('body *').forEach(function(e){
      if(/^(SCRIPT|STYLE|BUTTON|OPTION|SELECT)$/.test(e.tagName)||e.closest('.ui-gen'))return;
      var text=loadingText(e),on=text||(pending>0&&e.matches(box)&&empty(e));
      var inline=text&&/^(H[1-6]|P|SPAN|SMALL|STRONG|B|EM|LABEL|TH|A)$/.test(e.tagName);
      var gen=e.querySelector(':scope>.ui-gen');
      if(on&&!inline){if(!gen)fill(e)}
      else if(gen)e.querySelectorAll(':scope>.ui-gen').forEach(function(n){n.remove()});
      e.classList.toggle('ui-sk-text',!!inline);
      if(on!==e.classList.contains('ui-sk')){e.classList.toggle('ui-sk',on);on?e.setAttribute('aria-busy','true'):e.removeAttribute('aria-busy')}
    });
  }
  function q(){if(!t)t=setTimeout(function(){t=0;scan()},60)}
  new MutationObserver(q).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  document.addEventListener('DOMContentLoaded',q);
})();

/* Skrin besar (monitor 2K/4K, TV, projektor): skala seluruh page berdasarkan 1920x1080 */
(function () {
    var root = document.documentElement, k = 1;
    function fit() {
        if (!root.hasAttribute('data-scale')) return;
        k = Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080));
        root.style.setProperty('--ui-scale', k);
    }
    fit();
    addEventListener('resize', fit);
    window.UI.scale = function () { return k; };
    window.UI.rect = function (el) {
        var r = el.getBoundingClientRect();
        return { top: r.top / k, bottom: r.bottom / k, left: r.left / k, right: r.right / k, width: r.width / k, height: r.height / k };
    };
})();

/* Cache IndexedDB disahkan dengan ETag: server jawab 304 kalau data sama, jadi padam manual pun dikesan */
(function () {
    let dbp;
    function db() {
        return dbp || (dbp = new Promise((ok, fail) => {
            const r = indexedDB.open('me-connect-etag', 1);
            r.onupgradeneeded = () => r.result.createObjectStore('responses', { keyPath: 'url' });
            r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); };
            r.onerror = () => fail(r.error);
        }));
    }
    async function store(mode, action) {
        try {
            const d = await db();
            return await new Promise((ok, fail) => {
                const q = action(d.transaction('responses', mode).objectStore('responses'));
                q.onsuccess = () => ok(q.result);
                q.onerror = () => fail(q.error);
            });
        } catch (_) { return undefined; }   // tiada IndexedDB: terus guna network
    }

    async function cachedJson(url, headers) {
        const hit = await store('readonly', s => s.get(url));
        const h = new Headers(headers || {});
        if (hit) h.set('If-None-Match', hit.etag);
        let res;
        try {
            res = await fetch(url, { headers: h, cache: 'no-store' });
        } catch (err) {
            if (hit) return { data: hit.data, changed: false, offline: true };
            throw err;
        }
        if (res.status === 304 && hit) return { data: hit.data, changed: false };
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const etag = res.headers.get('ETag');
        if (etag) await store('readwrite', s => s.put({ url, etag, data }));
        return { data, changed: !hit || hit.etag !== etag };
    }

    /* bila user kembali ke tab: semak semula, muat semula hanya kalau ada perubahan */
    function watchData(urls, headers, reload) {
        let last = 0, busy = false;
        async function check() {
            const list = urls();
            if (!list || busy || document.visibilityState !== 'visible' || Date.now() - last < 5000) return;
            busy = true; last = Date.now();
            try {
                const results = await Promise.all(list.map(url => cachedJson(url, headers)));
                if (results.some(r => r.changed)) await reload();
            } catch (_) { /* kekalkan data sedia ada */ }
            finally { busy = false; }
        }
        document.addEventListener('visibilitychange', check);
        window.addEventListener('focus', check);
    }

    Object.assign(window.UI, { cachedJson, watchData });
})();

/* Empty state: mesej "No ... found" / "Tiada ..." dapat gaya kosong */
(function(){
  function mark(){document.querySelectorAll('td,p,div').forEach(function(e){
    var on=!e.children.length&&/^\s*(No\s.+(found|yet|records?|data)|Tiada\s.+)[.!]?\s*$/i.test(e.textContent);
    if(on!==e.classList.contains('ui-empty'))e.classList.toggle('ui-empty',on)})}
  var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(mark,150)}).observe(document.documentElement,{childList:true,subtree:true});mark();
})();

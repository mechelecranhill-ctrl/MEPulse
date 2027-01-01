/* One toast and one dialog for the whole app. All text is inserted as text, never as HTML. */
(function () {
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };

    function toast(message, type = 'info', duration) {
        if (!document.body) return null;
        let stack = document.querySelector('.ui-toasts');
        if (!stack) stack = document.getElementById('appToastContainer');
        if (!stack) { stack = el('div', 'ui-toasts'); document.body.appendChild(stack); }

        if (type === 'warning') type = 'warn';
        const urgent = type === 'error' || type === 'warn';
        if (duration == null) duration = urgent ? 6000 : 3500;

        const node = el('div', `ui-toast ui-toast--${type}`);
        node.setAttribute('role', urgent ? 'alert' : 'status');
        const close = el('button', 'ui-toast__close', '×');
        close.type = 'button';
        close.setAttribute('aria-label', 'Close');
        close.onclick = () => node.remove();
        const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warn: 'fa-triangle-exclamation', info: 'fa-circle-info' };
        node.append(el('i', `fa-solid ${icons[type] || icons.info}`), el('span', 'ui-toast__msg', String(message)), close);
        stack.appendChild(node);

        if (duration > 0) {
            let timer;
            const start = () => { clearTimeout(timer); timer = setTimeout(() => node.remove(), duration); };
            node.onmouseenter = node.onfocusin = () => clearTimeout(timer);
            node.onmouseleave = node.onfocusout = start;
            start();
        }
        return node;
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

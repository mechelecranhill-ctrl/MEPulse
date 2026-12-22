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

    /* Resolves true for the main button, false for cancel or Esc. Dialogs are shown one at a time. */
    function dialog({ title = 'Notice', message = '', confirmText = 'OK', cancelText = null, danger = false, type } = {}) {
        const open = () => new Promise(resolve => {
            const box = el('dialog', 'ui-dialog');
            const actions = el('div', 'ui-dialog__actions');
            const finish = value => { box.close(); box.remove(); resolve(value); };
            const button = (label, cls, value) => {
                const b = el('button', cls, label);
                b.type = 'button';
                b.onclick = () => finish(value);
                actions.appendChild(b);
                return b;
            };
            const cancel = cancelText ? button(cancelText, 'ui-btn ui-btn--secondary', false) : null;
            const ok = button(confirmText, danger ? 'ui-btn ui-btn--danger' : 'ui-btn', true);
            const kind = type || (danger ? 'error' : cancelText ? 'confirm' : 'info');
            const names = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', warn: 'fa-triangle-exclamation', confirm: 'fa-circle-question' };
            const icon = el('div', `ui-dialog__icon ui-dialog__icon--${kind}`);
            icon.appendChild(el('i', `fa-solid ${names[kind] || 'fa-circle-info'}`));
            box.append(icon, el('h2', '', title), el('p', '', String(message)), actions);
            box.setAttribute('aria-label', title);
            box.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
            document.body.appendChild(box);
            box.showModal();
            /* Destructive actions start on Cancel so Enter cannot delete by accident. */
            (danger && cancel ? cancel : ok).focus();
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


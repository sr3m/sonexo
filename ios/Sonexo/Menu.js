// Isolated WKContentWorld. Observe the dialog container, never the animated map.
const panel = document.getElementById('panel');
if (panel) {
    const updateMenu = () => {
        // Browser OAuth would finish in a different cookie store. Offer the
        // existing account's linked sign-in method beside the Sonexo form.
        const providers = panel.querySelector('#signInOptions');
        if (providers && !panel.querySelector('#iosAccountHelp')) {
            providers.style.display = 'none';
            const help = document.createElement('button');
            help.id = 'iosAccountHelp';
            help.className = 'chip';
            help.textContent = document.documentElement.lang === 'en'
                ? 'Already use Google, GitHub or Apple?' : '¿Ya usas Google, GitHub o Apple?';
            help.addEventListener('click', () => window.webkit.messageHandlers.accountHelp.postMessage('open'));
            providers.after(help);
        }
        const source = panel.querySelector('.mobileMenu [data-action="bookmarks"]');
        if (!source || panel.querySelector('[data-action="iosCatalog"]')) return;
        const english = document.documentElement.lang === 'en';
        function menuButton(action, title, handler) {
            const button = source.cloneNode(true);
            button.dataset.action = action;
            button.querySelector('span').textContent = title;
            button.addEventListener('click', () => {
                document.getElementById('cross')?.click();
                handler.postMessage('open');
            });
            return button;
        }
        const handlers = window.webkit.messageHandlers;
        const catalog = menuButton('iosCatalog', english ? 'Offline catalog' : 'Catálogo sin conexión', handlers.catalog);
        const share = menuButton('iosShare', english ? 'Share Sonexo web' : 'Compartir Sonexo web', handlers.share);
        const icon = share.querySelector('svg');
        if (icon) icon.innerHTML = '<path d="M12 15V3m0 0L7 8m5-5 5 5M7 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>';
        source.after(catalog, share);
    };
    new MutationObserver(updateMenu).observe(panel, { childList: true });
    updateMenu();
}

// Keep the extra action out of the compact transport bar. The public watch
// link belongs to the active player and changes whenever the song changes.
const playerMenu = document.querySelector('#playerOptions > div');
const more = document.getElementById('playerMore');
const watch = document.getElementById('youtubeOpen');
if (playerMenu && more && watch) {
    const currentVideo = () => {
        if (!document.querySelector('#youtubeDock:not([hidden]) #youtubeFrame iframe')) return null;
        return /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})(?:&t=\d{1,8}s)?$/.exec(watch.href)?.[1] ?? null;
    };
    const background = document.createElement('button');
    background.id = 'iosBackground';
    background.type = 'button';
    background.setAttribute('aria-haspopup', 'dialog');
    background.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/></svg><span></span>';
    more.addEventListener('click', () => {
        if (!currentVideo()) return background.remove();
        background.lastElementChild.textContent = document.documentElement.lang === 'en'
            ? 'Background play' : 'Segundo plano';
        playerMenu.prepend(background);
    }, true);
    background.addEventListener('click', event => {
        const id = currentVideo();
        if (event.isTrusted && id) window.webkit.messageHandlers.youtube.postMessage(id);
    });

    // Called only by the native picker in WKContentWorld.defaultClient. Reuse
    // Sonexo's click handler to sample the clock, remember position and pause.
    // UIKit handles the link, so suppress the anchor's own navigation.
    globalThis.sonexoHandoff = expectedID => {
        if (!expectedID || currentVideo() !== expectedID) return null;
        watch.addEventListener('click', event => event.preventDefault(), {capture:true, once:true});
        watch.click();
        return currentVideo() === expectedID ? watch.href : null;
    };
}

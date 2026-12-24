// Isolated WKContentWorld. Observe the dialog container, never the animated map.
const panel = document.getElementById('panel');
if (panel) {
    let pendingSignIn;
    const updateMenu = () => {
        const english = document.documentElement.lang === 'en';
        const providers = panel.querySelector('#signInOptions');
        if (providers && !panel.querySelector('#iosSignIn') &&
            window === top && location.origin === 'https://www.sonexo.app') {
            // The provider must run in the system authentication sheet, not WebKit.
            providers.dataset.iosSignIn = '1';
            providers.style.display = 'none';
            const signIn = document.createElement('button');
            signIn.id = 'iosSignIn';
            signIn.type = 'button';
            signIn.className = 'providerSignIn';
            signIn.textContent = english ? 'Continue with Google or GitHub' : 'Continuar con Google o GitHub';
            signIn.addEventListener('click', event => {
                if (!event.isTrusted || !providers.isConnected || panel.querySelector('#authForm button:disabled')) return;
                pendingSignIn = providers;
                window.webkit.messageHandlers.signIn.postMessage(english ? 'en' : 'es');
            });
            providers.after(signIn);
        }
        const source = panel.querySelector('.mobileMenu [data-action="bookmarks"]');
        if (!source || panel.querySelector('[data-action="iosCatalog"]')) return;
        function menuButton(action, title, handler) {
            const button = source.cloneNode(true);
            button.dataset.action = action;
            button.querySelector('span').textContent = title;
            button.addEventListener('click', event => {
                if (action === 'iosCarPlay' && !event.isTrusted) return;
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
        if (handlers.carPlaySetup && location.origin === 'https://www.sonexo.app') {
            const car = menuButton('iosCarPlay', 'CarPlay', handlers.carPlaySetup);
            const symbol = car.querySelector('svg');
            if (symbol) symbol.innerHTML = '<rect x="3" y="4" width="18" height="16" rx="5"/><path d="M10 8.5v7l5-3.5z"/>';
            catalog.after(car);
        }
    };
    new MutationObserver(updateMenu).observe(panel, { childList: true });
    updateMenu();

    // Called only by the system session's completion handler in the isolated world.
    // The browser and the map never need access to each other's session cookies.
    globalThis.sonexoRedeem = async (code, verifier) => {
        const providers = pendingSignIn;
        pendingSignIn = null;
        if (window !== top || location.origin !== 'https://www.sonexo.app' || !providers?.isConnected) return false;
        const form = panel.querySelector('#authForm');
        const button = panel.querySelector('#iosSignIn');
        if (!form || !button || form.querySelector('button:disabled')) return false;
        const label = button.textContent;
        form.inert = button.disabled = true;
        button.textContent = document.documentElement.lang === 'en' ? 'Signing in…' : 'Iniciando sesión…';
        try {
            const response = await fetch('https://www.sonexo.app/api/profile', {
                method: 'POST', redirect: 'error', mode: 'same-origin', credentials: 'same-origin',
                cache: 'no-store', referrerPolicy: 'strict-origin', signal: AbortSignal.timeout(15000),
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({action:'mobileRedeem', code, verifier})
            });
            if (!response.ok || (await response.json()).ok !== true) return false;
        } finally {
            form.inert = button.disabled = false;
            button.textContent = label;
        }
        providers.dispatchEvent(new Event('sonexo:mobile:signin'));
        // A fragment-only change would skip the account bootstrap on the home map.
        location.replace(location.origin + (location.search === '?ios=1' ? '/' : '/?ios=1') + '#signin=ok');
        return true;
    };

    // Provider linking and deletion require a separate browser confirmation.
    // Sonexo password forms remain within the app.
    panel.addEventListener('submit', event => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement)) return;
        if ((form.matches('#googleAccount form') && !form.elements.username) ||
            (form.id === 'removeProfile' && !form.elements.password)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (event.isTrusted) window.webkit.messageHandlers.accountHelp.postMessage('open');
        }
    }, true);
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

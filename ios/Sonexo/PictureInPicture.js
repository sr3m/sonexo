// WebKit delivers presentation events in the document that owns the media.
// Relay PiP state and system track requests from a direct YouTube embed to Sonexo.
(() => {
    if (window === top || parent !== top ||
        !['https://www.youtube.com', 'https://www.youtube-nocookie.com'].includes(location.origin) ||
        !/^\/embed\/[\w-]{11}\/?$/.test(location.pathname)) return;
    const host = new URLSearchParams(location.search).get('origin');
    if (host !== 'https://www.sonexo.app' && host !== 'https://sonexo.app') return;

    // The playing frame can own Now Playing even when Sonexo owns the queue.
    function trackControls(event) {
        if (!event.isTrusted || !(event.target instanceof HTMLVideoElement)) return;
        const session = navigator.mediaSession;
        if (!session) return;
        const actions = {
            seekbackward: null,
            seekforward: null,
            previoustrack: () => parent.postMessage('sonexo:track:previous', host),
            nexttrack: () => parent.postMessage('sonexo:track:next', host)
        };
        for (const [action, handler] of Object.entries(actions)) {
            try { session.setActionHandler(action, handler); } catch {} // Optional WebKit action.
        }
    }
    document.addEventListener('playing', trackControls, true);

    let active = false;
    function signal(next) {
        if (active === next) return;
        active = next;
        parent.postMessage(active ? 'sonexo:pip:enter' : 'sonexo:pip:leave', host);
    }
    function presentation(event) {
        if (!event.isTrusted || !(event.target instanceof HTMLVideoElement)) return;
        if (event.type === 'webkitpresentationmodechanged') {
            signal(event.target.webkitPresentationMode === 'picture-in-picture');
        } else {
            signal(event.type === 'enterpictureinpicture');
        }
    }
    for (const type of ['enterpictureinpicture', 'leavepictureinpicture', 'webkitpresentationmodechanged']) {
        document.addEventListener(type, presentation, true);
    }
    window.addEventListener('pagehide', () => signal(false));
})();

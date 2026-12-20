// WebKit delivers presentation events in the document that owns the media.
// Relay only the system's PiP state from a direct YouTube embed to Sonexo.
(() => {
    if (window === top || parent !== top ||
        !['https://www.youtube.com', 'https://www.youtube-nocookie.com'].includes(location.origin) ||
        !/^\/embed\/[\w-]{11}\/?$/.test(location.pathname)) return;
    const host = new URLSearchParams(location.search).get('origin');
    if (host !== 'https://www.sonexo.app' && host !== 'https://sonexo.app') return;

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

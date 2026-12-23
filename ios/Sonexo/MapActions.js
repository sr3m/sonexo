// Runs in the map's top frame via callAsyncJavaScript, with action and term
// passed as data. A committed navigation may still be parsing the document.
const get = id => document.getElementById(id);
const ready = () => !!(get('history')?.onclick && get('mobileSearch')?.onclick && get('saved')?.onclick);
if (document.readyState === 'loading') {
    await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
}
if (!ready()) {
    // A saved account can finish restoring after DOMContentLoaded. The first
    // map render populates #nodes after the toolbar handlers are installed.
    const nodes = get('nodes');
    if (!nodes) return false;
    await new Promise(resolve => {
        function finish() {
            observer.disconnect();
            clearTimeout(timeout);
            resolve();
        }
        const observer = new MutationObserver(() => { if (ready()) finish(); });
        const timeout = setTimeout(finish, 15000);
        observer.observe(nodes, {childList:true});
    });
}
if (!ready()) return false;
if (action === 'ready') return true;
get('cross')?.click();
if (action === 'orbit') {
    if (get('saved').getAttribute('aria-expanded') !== 'true') get('saved').click();
} else if (action === 'search') {
    if (term && ['artists', 'genres'].some(id => get(id)?.getAttribute('aria-pressed') === 'true')) {
        get('songs').click();
    }
    get('mobileSearch').click();
    if (term) {
        const input = get('query');
        input.value = term;
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }
}
return true;

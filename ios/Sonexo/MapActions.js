// Runs in the map's top frame via callAsyncJavaScript, with action and term
// passed as data. The web app can take a few seconds to restore an account.
const get = id => document.getElementById(id);
for (let attempt = 0; attempt < 150 && !get('history')?.onclick; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 100));
}
if (!get('history')?.onclick || !get('mobileSearch')?.onclick || !get('saved')?.onclick) return false;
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

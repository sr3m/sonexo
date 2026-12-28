import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

// Run from the patched Sonexo root, using the project's installed Playwright.
const require = createRequire(resolve('package.json'));
const {chromium} = require('playwright');
const source = name => readFileSync('src/' + name, 'utf8');
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),
  args:['--disable-gpu']
});
try {
  for (const language of ['es', 'en']) {
    const page = await browser.newPage({locale: language});
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('**/*', route => route.abort());
    // Use the actual search markup, with unrelated services replaced by local fixtures.
    const html = source('index.html');
    const start = html.indexOf('<div id="searchZone"');
    const end = html.indexOf('</header>', start);
    assert.ok(start > 0 && end > start);
    await page.setContent(`
      <style>#matches{max-height:96px;overflow:auto}
        .result{display:block;height:30px}</style>
      <header>${html.slice(start,end)}</header>
      <button id="saved"></button>
      <span id="languageCode"></span><select id="language"></select>
    `);
    await page.addScriptTag({content: `(() => {
      const $ = id => document.getElementById(id);
      const read = () => '${language}', loadArt = () => {};
      const picture = () => '', releaseYear = () => 0, ic = () => '';
      const go = v => document.body.dataset.opened = v.id;
      ${source('shared/language.js')}
      ${source('shared/ui.js')}
      ${source('shared/rows.js')}
      ${source('features/search/search.js')}
      const items = Array.from({length:45}, (_, i) => ({
        id:'record-'+i, title:'Album '+i, artist:'A', a:{}
      }));
      display(items, 'Fixture', '', '', 'chart');
    })()`});
    assert.deepEqual(errors, []);
    const field = page.locator('#query');
    assert.equal(await field.getAttribute('title'), language === 'es'
      ? 'Re Pág y Av Pág desplazan la selección cinco resultados'
      : 'Page Up and Page Down move the selection by five results');
    await field.focus();
    const active = () => field.getAttribute('aria-activedescendant');
    async function press(key, index) {
      await page.keyboard.press(key);
      assert.equal(await active(), 'opt' + index);
      assert.equal(await page.locator('[aria-selected="true"]').count(), 1);
      assert.equal(await page.locator('.hi').getAttribute('id'), 'opt' + index);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'query');
    }
    await press('PageDown', 0);
    await press('PageDown', 5);
    await press('PageUp', 0);
    await press('ArrowUp', 19);
    await press('PageDown', 19);
    assert.equal(await page.locator('[role="option"]').count(), 20);
    assert.ok(await page.locator('#matches').evaluate(el => el.scrollTop > 0));
    await page.locator('#moreResults').click();
    await field.focus();
    await press('PageDown', 24);
    assert.equal(await page.locator('[role="option"]').count(), 40);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('body').getAttribute('data-opened'), 'record-24');
    assert.equal(await field.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(errors, []);
    await page.close();
    console.log(language + ' passed, opened record-24');
  }
} finally {
  await browser.close();
}

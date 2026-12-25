// Exercise the two bundled scripts against the current web build, without a server.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webkit} from 'playwright';
import {compile} from '../../build.mjs';

const files = compile({minify:true});
files['index.html'] = files['index.html'].replace(/<link rel="preconnect"[^>]*>/g, '')
  .replace('</body>', '<img hidden src="/delayed-art.png"></body>');
const types = {html:'text/html', js:'text/javascript', css:'text/css', svg:'image/svg+xml',
  png:'image/png', webp:'image/webp', json:'application/json'};
// Match the native bridge's exact origin. Every request is intercepted below.
const origin = 'https://www.sonexo.app';
const source = name => readFileSync(new URL(`../Sonexo/${name}.js`, import.meta.url), 'utf8');
const menu = source('Menu'), actions = source('MapActions');
const browser = await webkit.launch();

async function checkLyrics(page) {
  const lookup = origin + '/api/lyrics?*';
  const cues = Array.from({length:12}, (_, i) => ({
    time:i * 4, text:'Prueba de la pantalla del lector ' + i
  }));
  await page.route(lookup, route => route.fulfill({json:{
    lyrics:cues.map(cue => cue.text).join('\n'), cues,
    instrumental:false, source:'https://lrclib.net/api/get/1'
  }}));
  await page.emulateMedia({reducedMotion:'no-preference'});
  const lyrics = page.locator('#songActions #playerLyrics');
  assert.equal(await lyrics.isVisible(), true);
  assert.equal(await page.locator('#playerOptions #playerLyrics').count(), 0);
  await lyrics.tap();
  assert.equal(await lyrics.getAttribute('aria-pressed'), 'true');
  const line = page.locator('#lyricLines > [aria-current]');
  await line.waitFor();
  assert.equal(await line.textContent(), cues[4].text);
  const fill = () => line.locator('span').evaluate(el => parseFloat(el.style.getPropertyValue('--lyric-fill')));
  const progress = await fill();
  assert.ok(progress > 0 && progress < 100);
  const highlight = await line.locator('span').evaluate(el => getComputedStyle(el).backgroundImage);
  assert.match(highlight, /linear-gradient\(.*radial-gradient\(/);
  const glow = () => line.evaluate(el => getComputedStyle(el).filter);
  assert.equal(await glow(), 'none');
  assert.equal(await page.locator('filter#lyricGlow feGaussianBlur').count(), 1);
  const {width,height} = page.viewportSize();
  const backdrop = () => page.locator('#lyricDock').evaluate(el => {
    const style = getComputedStyle(el);
    return style.backdropFilter || style.webkitBackdropFilter;
  });
  assert.equal(await backdrop(), 'none');
  const playerLayer = () => page.locator('#player').evaluate(el => {
    const style = getComputedStyle(el, '::before');
    return style.backdropFilter || style.webkitBackdropFilter;
  });
  if (width <= 680) assert.equal(await playerLayer(), 'none');
  // Exercise both CSS states independently of the test machine's refresh rate.
  await page.evaluate(() => document.body.classList.add('smoothOrbit'));
  assert.equal(await backdrop(), 'blur(6px)');
  assert.match(await glow(), /#lyricGlow/);
  if (width <= 680) assert.equal(await playerLayer(), 'blur(6px)');
  await page.evaluate(() => document.body.classList.remove('smoothOrbit'));
  assert.equal(await backdrop(), 'none');
  // A filter on the video container would hide the map from the reader.
  assert.equal(await page.locator('main + #transportDock').evaluate(el => getComputedStyle(el).backdropFilter), 'none');
  const centered = async () => {
    await page.waitForFunction(() => {
      const reader = document.querySelector('.lyricReader').getBoundingClientRect();
      const row = document.querySelector('#lyricLines > [aria-current]');
      const active = row.getBoundingClientRect();
      // Compare one rendered line fragment even when the text wraps.
      const textHeight = el => el.firstElementChild.getClientRects()[0].height;
      const ratio = textHeight(row) / textHeight(row.previousElementSibling);
      return Math.abs(ratio - 1.25) < .03 &&
        Math.abs((active.top + active.bottom - reader.top - reader.bottom) / 2) < 2;
    });
  };
  await centered();
  const layout = await page.evaluate(() => {
    const box = id => document.getElementById(id).getBoundingClientRect();
    const dock = box('lyricDock'), player = box('player').width ? box('player') : box('transportDock');
    return {width:Math.abs(dock.width - player.width), gap:player.top - dock.bottom};
  });
  assert.ok(layout.width < 1 && layout.gap >= 7);

  // UIKit can cover a drag without delivering pointerup or document.hidden.
  const display = covered => page.evaluate(covered => {
    document.dispatchEvent(new CustomEvent('sonexo:ios:display',{detail:{covered,saving:true}}));
  }, covered);
  await page.locator('#seek').dispatchEvent('pointerdown', {pointerType:'touch'});
  await display(true);
  const frozen = await fill();
  await page.setViewportSize({width:height,height:width});
  await page.evaluate(() => { window.video.time = 25 });
  await page.waitForFunction(() => document.getElementById('youtubeOpen').href.endsWith('&t=25s'));
  assert.equal(await fill(), frozen);
  await display(false);
  await page.waitForFunction(text => document.querySelector('#lyricLines > [aria-current]')?.textContent === text, cues[6].text);
  assert.equal(await backdrop(), 'none');
  await centered();
  if (width <= 500) {
    // PiP and Expand share a narrow video tile in landscape.
    const expand = page.locator('#youtubeMaximize');
    await expand.waitFor();
    assert.ok(await expand.evaluate(button => {
      const box = button.getBoundingClientRect();
      const target = document.elementFromPoint(box.left + box.width/2, box.top + box.height/2);
      return box.width >= 38 && button.contains(target);
    }));
    // On a short phone the reader shares the remaining space with the video.
    await page.setViewportSize({width:375,height:548});
    await expand.tap();
    await page.locator('#youtubeSize').waitFor();
    await page.waitForFunction(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const dock = box('#lyricDock'), reader = box('.lyricReader');
      return box('#youtubeDock').top >= box('#mobileMore').bottom &&
        reader.height >= 44 && dock.bottom <= box('#player').top;
    });
  }
  await page.locator('.lyricReader').dispatchEvent('touchmove');
  await page.locator('#followLyrics').tap();
  if (width <= 500) await page.locator('#youtubeSize').tap();
  await page.setViewportSize({width,height});
  await centered();
  await lyrics.tap();
  assert.equal(await page.locator('#lyricDock').isHidden(), true);
  assert.equal(await lyrics.getAttribute('aria-pressed'), 'false');
  await lyrics.tap();
  await line.waitFor();
  await page.emulateMedia({contrast:'more'});
  assert.equal(await backdrop(), 'none');
  await page.emulateMedia({contrast:'no-preference'});
  await page.locator('#closeLyrics').tap();
  assert.equal(await lyrics.getAttribute('aria-pressed'), 'false');
  await page.evaluate(() => {
    window.video.time = 17;
    document.dispatchEvent(new CustomEvent('sonexo:ios:display',{detail:{covered:false,saving:false}}));
  });
  await page.waitForFunction(() => document.getElementById('youtubeOpen').href.endsWith('&t=17s'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.unroute(lookup);
}

async function checkYouTube(page, locale) {
  const more = page.locator('#playerMore');
  const background = page.locator('#playerOptions > div #iosBackground');
  const link = page.locator('#youtubeOpen');
  const watch = 'https://www.youtube.com/watch?v=4NRXx6U8ABQ';
  await more.click();
  assert.equal(await background.isVisible(), false);
  await more.click();

  // Only the provider SDK is simulated. Sonexo mounts the iframe, updates the
  // watch link, reads the live clock on confirmation and pauses the player.
  await page.evaluate(() => {
    window.video = {time:17, pauses:0, requests:[]};
    window.YT = {Player:class {
      constructor(frame, {events}) {
        this.events = events;
        queueMicrotask(() => events.onReady({target:this}));
      }
      getDuration() { return 240 }
      getCurrentTime() { return window.video.time }
      playVideo() { this.events.onStateChange({target:this, data:1}) }
      pauseVideo() {
        window.video.pauses++;
        this.events.onStateChange({target:this, data:2});
      }
    }};
    document.getElementById('playYouTube').click();
  });
  await page.locator('#youtubeDock:not([hidden]) #youtubeFrame iframe').waitFor();
  await page.locator('#playYouTube[aria-pressed="true"]').waitFor({state:'attached'});
  await checkLyrics(page);
  // UIKit sheets and Low Power Mode only change drawing. Playback keeps
  // the same clock, iframe and visibility state.
  assert.deepEqual(await page.evaluate(() => {
    const frame = document.querySelector('#youtubeFrame iframe');
    const show = (covered, saving) => {
      document.dispatchEvent(new CustomEvent('sonexo:ios:display', {detail:{covered,saving}}));
      return document.querySelector('main').classList.contains('backgrounded');
    };
    return [show(true,false), show(true,true), show(false,true), show(false,false),
      document.hidden, frame === document.querySelector('#youtubeFrame iframe'), window.video.pauses];
  }), [true,true,false,false,false,true,0]);
  assert.equal(await link.getAttribute('href'), watch + '&t=17s');
  await link.evaluate(el => { el.href = 'https://www.youtube.com/results?search_query=test' });
  await more.click();
  assert.equal(await background.isVisible(), false);
  await more.click();
  await link.evaluate((el, url) => { el.href = url }, watch + '&t=17s');
  await more.click();
  await background.waitFor();
  assert.equal(await background.locator('span').textContent(),
    locale === 'es-DO' ? 'Segundo plano' : 'Background play');
  await background.evaluate(el => el.click());
  assert.deepEqual(await page.evaluate(() => window.video.requests), []);
  if (await page.locator('#playerOptions').isHidden()) await more.click();
  await background.click();
  assert.deepEqual(await page.evaluate(() => window.video.requests), ['4NRXx6U8ABQ']);
  assert.equal(await page.evaluate(() => window.video.pauses), 0);

  // A stale prompt cannot stop a different video. A current prompt must use
  // the position at confirmation, even before the next progress tick.
  const stale = await link.evaluate(el => {
    const original = el.href;
    el.href = 'https://www.youtube.com/watch?v=AbCdEF123_-';
    const result = window.sonexoHandoff(window.video.requests[0]);
    el.href = original;
    return result;
  });
  assert.equal(stale, null);
  assert.equal(await page.evaluate(() => window.video.pauses), 0);
  const result = await page.evaluate(() => {
    window.video.time = 83.75;
    return window.sonexoHandoff(window.video.requests[0]);
  });
  assert.equal(result, watch + '&t=83s');
  assert.equal(await page.evaluate(() => window.video.pauses), 1);
  assert.equal(page.context().pages().length, 1);
  await page.evaluate(() => document.getElementById('youtubeClose').click());
  await more.click();
  assert.equal(await background.isVisible(), false);
  await more.click();
}

// Real minified map and queue. WebKit headless has no system PiP window, so
// simulate only its document state, the provider SDK and video ID lookup.
async function checkNativePiP(page) {
  const lookup = origin + '/api/youtube?*';
  const ids = new Map([['Blinding Lights', '4NRXx6U8ABQ']]);
  await page.route(lookup, route => {
    const params = new URL(route.request().url()).searchParams;
    const title = params.get('title'), channel = params.get('artist');
    if (!ids.has(title)) ids.set(title, 'PiP' + String(ids.size).padStart(8, '0'));
    const id = ids.get(title);
    return route.fulfill({json:{id, candidates:[{id, title, channel}]}});
  });
  await page.evaluate(() => {
    window.pipTest = {players:[], loads:[]};
    window.YT = {Player:class {
      constructor(frame, {events}) {
        this.frame = frame;
        this.events = events;
        this.id = new URL(frame.src).pathname.split('/').pop();
        window.pipTest.players.push(this);
        queueMicrotask(() => events.onReady({target:this}));
      }
      getDuration() { return 240 }
      getCurrentTime() { return 17 }
      getVideoUrl() { return 'https://www.youtube.com/watch?v=' + this.id }
      state(data) { this.events.onStateChange({target:this, data}) }
      playVideo() { this.state(1) }
      pauseVideo() { this.state(2) }
      destroy() { this.destroyed = true }
      loadVideoById(selection) {
        this.id = selection.videoId ?? selection;
        window.pipTest.loads.push(this.id);
        queueMicrotask(() => this.playVideo());
      }
    }};
    document.getElementById('playYouTube').click();
  });
  await page.locator('#youtubePip:not([hidden])').waitFor({state:'attached'});
  await page.locator('#playerLoop').tap();
  await page.locator('#peekNext').waitFor();
  // Showing Up next must leave Lyrics reachable and the active Loop round.
  const [lyrics,loop,queue] = await page.locator('#songActions :is(#playerLyrics,#playerLoop,#peekNext)')
    .evaluateAll(buttons => buttons.map(button => {
      const {left,right,width,height} = button.getBoundingClientRect();
      return {left,right,width,height};
    }));
  assert.ok(lyrics.width > 0 && lyrics.right <= loop.left && loop.right <= queue.left);
  assert.ok(Math.abs(loop.width - loop.height) < 1);
  const next = await page.evaluate(() => {
    const get = id => document.getElementById(id);
    get('peekNext').click();
    const title = get('nextSongTitle').textContent;
    get('youtubePip').click();
    return title;
  });
  assert.ok(next && next !== 'Blinding Lights');
  await page.locator('#pipScreen').click();
  await page.waitForFunction(() => window.pipTest.players.length === 2 && !document.getElementById('youtubePip').hidden);
  await page.evaluate(() => {
    const full = window.pipTest.players[1];
    Object.defineProperties(document, {
      pictureInPictureElement:{value:full.frame, configurable:true},
      hidden:{value:true, configurable:true}
    });
    document.dispatchEvent(new Event('visibilitychange'));
    full.state(0);
    full.state(0); // A duplicate ENDED must not consume another track.
  });
  await page.waitForFunction(() => window.pipTest.loads.length || !window.pipTest.players[1].frame.isConnected);
  const result = await page.evaluate(() => {
    const {players, loads} = window.pipTest;
    const full = players[1];
    return {players:players.length, loads,
      reused:!full.destroyed && full.frame === document.querySelector('#youtubeFrame iframe'),
      title:document.getElementById('now').textContent, link:document.getElementById('youtubeOpen').href};
  });
  assert.ok(ids.has(next), 'The next song should be resolved by the YouTube lookup');
  assert.deepEqual(result, {players:2, loads:[ids.get(next)], reused:true, title:next,
    link:'https://www.youtube.com/watch?v=' + ids.get(next) + '&t=17s'});
  await page.evaluate(() => {
    delete document.hidden;
    delete document.pictureInPictureElement;
    document.dispatchEvent(new Event('visibilitychange'));
    document.getElementById('youtubeClose').click();
  });
  await page.unroute(lookup);
}

async function checkSignIn(page, locale) {
  const language = locale === 'es-DO' ? 'es' : 'en';
  const code = 'a'.repeat(64) + '.' + 'b'.repeat(64), verifier = 'x'.repeat(43);
  const attempts = [], reads = [];
  const profile = Promise.withResolvers();
  await page.route(origin + '/api/profile', async route => {
    const request = route.request(), body = request.postDataJSON();
    if (body.action === 'providers') return route.fulfill({json:{providers:['google','github']}});
    if (body.action === 'mobileRedeem') {
      attempts.push({body, url:request.url(), method:request.method()});
      if (attempts.length === 1) return route.fulfill({status:401, json:{}});
      return route.fulfill({headers:{'Set-Cookie':'__Host-sonexo=mock; Path=/; Secure; HttpOnly; SameSite=Lax'},
        json:{ok:true}});
    }
    if (body.action === 'read') {
      await profile.promise;
      // WebKit exposes cookies through the context, not intercepted request headers.
      const cookies = await page.context().cookies(request.url());
      reads.push(cookies.some(c => c.name === '__Host-sonexo' && c.value === 'mock' && c.httpOnly && c.secure));
      return route.fulfill({json:{provider:'github',name:'GitHub · test',preferences:{},orbit:[],revision:0}});
    }
    return route.abort();
  });
  await page.evaluate(() => document.getElementById('mobileMore').click());
  await page.locator('#openProfile').click();
  const button = page.locator('#iosSignIn');
  assert.equal(await button.textContent(), language === 'es' ? 'Continuar con Google o GitHub' : 'Continue with Google or GitHub');
  assert.equal(await page.locator('#authForm [name="username"]').isVisible(), true);
  assert.equal(await page.locator('#signInOptions').isHidden(), true);
  assert.equal(await page.locator('#signInOptions').getAttribute('data-ios-sign-in'), '1');
  const redeem = () => page.evaluate(args => window.sonexoRedeem(...args), [code,verifier]);
  await button.evaluate(el => el.click());
  assert.equal(await redeem(), false, 'A synthetic click must not start sign-in');
  assert.deepEqual(await page.evaluate(() => window.messages), ['open', 'share-open']);
  await button.click();
  assert.deepEqual(await page.evaluate(() => window.messages), ['open', 'share-open', 'signIn-' + language]);
  await page.locator('#switchAuth').click();
  assert.equal(await redeem(), false, 'Ignore a callback after the user left the original form');
  assert.equal(attempts.length, 0);
  await page.locator('#switchAuth').click();
  await button.click();
  assert.equal(await redeem(), false, 'Failure keeps the guest map and allows retry');
  assert.equal(await page.evaluate(() => localStorage.getItem('sonexo.session')), null);
  assert.equal(await redeem(), false, 'Ignore duplicate callbacks');
  assert.equal(attempts.length, 1);

  await button.click();
  const loaded = page.waitForEvent('domcontentloaded');
  assert.equal(await redeem(), true);
  await loaded;
  // DOMContentLoaded is insufficient while the account is still restoring.
  assert.equal(await page.evaluate(() => window.mapReady), undefined);
  profile.resolve();
  await page.waitForFunction(() => window.mapReady === true);
  await page.waitForFunction(() => localStorage.getItem('sonexo.session') === '1');
  assert.equal(attempts.length, 2);
  for (const attempt of attempts) assert.deepEqual(attempt,
    {body:{action:'mobileRedeem', code, verifier}, url:origin + '/api/profile', method:'POST'});
  assert.ok(reads.length && reads.every(Boolean));
  assert.ok(!page.url().includes(code) && !page.url().includes(verifier));
  assert.equal(await page.evaluate(() => document.cookie.includes('__Host-sonexo')), false);
  await page.locator('#saved[aria-expanded="true"]').waitFor({state:'attached'});
  await page.evaluate(() => document.getElementById('mobileMore').click());
  assert.match(await page.locator('#openProfile').textContent(), /GitHub · test/);
}

async function check(device, width, height, locale) {
  const platform = device === 'iPhone' ? 'iPhone; CPU iPhone OS' : 'iPad; CPU OS';
  const page = await browser.newPage({viewport:{width,height}, isMobile:true, hasTouch:true,
    userAgent:`Mozilla/5.0 (${platform} 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148`,
    deviceScaleFactor:2, reducedMotion:'reduce', locale, serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('popup', () => errors.push('Unexpected popup'));
  // Like didCommit, start checking before the document has been parsed.
  await page.addInitScript({content:`
    if (top === window) {
      window.carMessages = [];
      window.carHandlers = ${device === 'iPhone'} ? {
        carPlaySetup:{postMessage: value => window.carMessages.push(value)},
        carPlayData:{postMessage: value => window.carMessages.push(value)}
      } : {};
      window.webkit = {messageHandlers:window.carHandlers};
      window.carSnapshot = () => {
        const detail = {};
        document.dispatchEvent(new CustomEvent('sonexo:ios:carplay', {detail}));
        return detail.snapshot;
      };
      window.mapAction = async (action, term) => { ${actions} };
      window.mapAction('ready').then(ok => { window.mapReady = ok });
    }
  `});
  const artwork = Promise.withResolvers();
  await page.context().route('**/*', async route => {
    const url = new URL(route.request().url());
    const key = url.pathname.slice(1) || 'index.html';
    if (key === 'delayed-art.png') {
      await artwork.promise;
      return route.fulfill({body:files['assets/sonexo-512.png'], contentType:'image/png'});
    }
    if (url.origin !== origin || !Object.hasOwn(files, key)) return route.abort();
    return route.fulfill({body:files[key], contentType:types[key.split('.').pop()] || 'application/octet-stream'});
  });
  await page.goto(origin + '/#ejemplo=blinding-lights', {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.mapReady === true);
  assert.equal(await page.evaluate(() => document.readyState), 'interactive', 'Map should not wait for artwork');
  artwork.resolve();
  await page.waitForLoadState('load');
  // Playwright has no WKContentWorld. Scope the menu separately and mock only its receiver.
  await page.addScriptTag({content:`
    window.messages = [];
    window.webkit = {messageHandlers:{
      ...window.carHandlers,
      catalog:{postMessage: value => window.messages.push(value)},
      youtube:{postMessage: value => window.video.requests.push(value)},
      share:{postMessage: value => window.messages.push('share-' + value)},
      signIn:{postMessage: value => window.messages.push('signIn-' + value)},
      accountHelp:{postMessage: value => window.messages.push('help-' + value)}
    }};
    (() => { ${menu} })();
  `});
  async function run(action, term = '') {
    assert.equal(await page.evaluate(args => window.mapAction(...args), [action, term]), true, action);
  }

  const state = await page.evaluate(() => window.carSnapshot());
  if (device === 'iPhone') {
    assert.equal(state.map[0].title, 'Blinding Lights');
    assert.equal(state.map[0].artist, 'The Weeknd');
    assert.ok(state.map.length > 1);
    assert.deepEqual(state.orbit, []);
    assert.doesNotMatch(JSON.stringify(state), /https:|cookie|profile|token/i);
  } else {
    assert.equal(state, undefined);
  }
  await page.evaluate(() => document.getElementById('mobileMore').click());
  const customization = page.locator('#panel [data-action="customization"]');
  const title = locale === 'es-DO' ? 'Personalización' : 'Customization';
  assert.equal(await customization.locator('span').textContent(), title);
  await customization.tap();
  assert.equal(await page.locator('#panelTitle').textContent(), title);
  const theme = page.locator('#panel [data-look="theme"]');
  const covers = page.locator('#panel [data-look="covers"]');
  await theme.first().waitFor();
  assert.deepEqual(await theme.allTextContents(), locale === 'es-DO' ?
    ['Clásico','Neón','Carina','Trífida'] : ['Classic','Neon','Carina','Trifid']);
  assert.deepEqual(await covers.allTextContents(), locale === 'es-DO' ? ['Circulares','Cuadradas'] : ['Circle','Square']);
  for (const [pick, color, shape] of [
    ['neon','neon','round'], ['original','neon','original'],
    ['carina','carina','original'], ['trifid','trifid','original'],
    ['classic','classic','original'], ['round','classic','round']
  ]) {
    const button = page.locator('#panel [data-pick="' + pick + '"]');
    const photo = pick === 'carina' || pick === 'trifid'
      ? page.waitForResponse(r => new URL(r.url()).pathname === '/assets/' + pick + '-portrait.webp')
      : null;
    await button.tap();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('html').getAttribute('data-theme'), color);
    assert.equal(await page.locator('html').getAttribute('data-covers'), shape);
    if (photo) {
      const response = await photo;
      assert.ok(response.ok());
      const sky = await page.locator('.soundscape').evaluate(el => ({
        base:getComputedStyle(el).backgroundColor,
        image:getComputedStyle(el, '::before').backgroundImage,
        opacity:Number(getComputedStyle(el, '::before').opacity)
      }));
      assert.ok(sky.image.includes(response.url()));
      assert.equal(sky.base, color === 'carina' ? 'rgb(5, 8, 16)' : 'rgb(8, 8, 18)');
      assert.ok(sky.opacity > 0 && sky.opacity <= .2);
    }
    const logo = await page.locator('.logo img').evaluate(el => el.src);
    assert.equal(new URL(logo).pathname, '/assets/sonexo-header' + (color === 'classic' ? '' : '-' + color) + '.svg');
    assert.equal(await page.locator('link[rel="icon"][type="image/svg+xml"]').evaluate(el => el.href), logo);
  }
  await page.locator('#panelBack').tap();
  assert.equal(await customization.evaluate(el => document.activeElement === el), true);
  const car = page.locator('#panel [data-action="iosCarPlay"]');
  if (device === 'iPhone') {
    assert.equal(await car.locator('span').textContent(), 'CarPlay');
    await car.evaluate(el => el.click());
    assert.deepEqual(await page.evaluate(() => window.carMessages), []);
    await car.click();
    assert.deepEqual(await page.evaluate(() => window.carMessages), ['open']);
  } else {
    assert.equal(await car.count(), 0);
    await page.evaluate(() => document.getElementById('cross').click());
  }

  await checkYouTube(page, locale);
  await checkNativePiP(page);
  const term = 'Blinding Lights The Weeknd';
  await run('search', term);
  assert.equal(await page.locator('#query').inputValue(), term);
  await page.locator('#matches .result').filter({hasText:/Blinding Lights.*The Weeknd/}).first().waitFor();
  await page.setViewportSize({width:height, height:width});
  await page.evaluate(() => document.getElementById('mobileMore').click());
  const catalog = page.locator('#panel [data-action="iosCatalog"]');
  assert.equal(await catalog.locator('span').textContent(), locale === 'es-DO' ? 'Catálogo sin conexión' : 'Offline catalog');
  await catalog.click();
  assert.deepEqual(await page.evaluate(() => window.messages), ['open']);
  assert.equal(await page.locator('#backdrop').isHidden(), true);

  await page.evaluate(() => document.getElementById('mobileMore').click());
  const share = page.locator('#panel [data-action="iosShare"]');
  assert.equal(await share.locator('span').textContent(), locale === 'es-DO' ? 'Compartir Sonexo web' : 'Share Sonexo web');
  await share.click();
  assert.deepEqual(await page.evaluate(() => window.messages), ['open', 'share-open']);
  assert.equal(await page.locator('#backdrop').isHidden(), true);

  await run('orbit');
  await page.locator('#orbit').waitFor();
  await page.setViewportSize({width, height});
  await run('orbit');
  assert.equal(await page.locator('#saved').getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('#orbit').isVisible(), true);
  await checkSignIn(page, locale);
  if (device === 'iPhone') {
    assert.deepEqual(await page.evaluate(() => window.carMessages), ['clear']);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`${device} WebKit (${locale}): account handoff, YouTube, karaoke, simulated PiP queue, search, catalog, sharing, rotation and My Orbit passed`);
}

try {
  await check('iPhone', 390, 844, 'es-DO');
  await check('iPad', 820, 1180, 'en-US');
} finally {
  await browser.close();
}

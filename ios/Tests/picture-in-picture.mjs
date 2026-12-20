// Event and origin checks for the isolated WebKit script, without a provider.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script = readFileSync(new URL('../Sonexo/PictureInPicture.js', import.meta.url), 'utf8');
const host = 'https://www.sonexo.app';
const embed = 'https://www.youtube-nocookie.com/embed/4NRXx6U8ABQ?origin=' + encodeURIComponent(host);
class HTMLVideoElement {}
function fixture(url, nested = false) {
  const output = [], handlers = {};
  const parent = {postMessage:(...message) => output.push(message)};
  const window = {addEventListener:(type, listener) => { handlers[type] = listener }};
  runInNewContext(script, {parent, top:nested ? {} : parent, document:window, window,
    location:new URL(url), URLSearchParams, HTMLVideoElement});
  const fire = (type, target, isTrusted = true) => handlers[type]?.({type, target, isTrusted});
  return {output, handlers, fire};
}
for (const url of [embed.replace('youtube-nocookie.com','youtube-nocookie.com.example'),
  embed.replace('embed','watch'), embed + '.example', embed.replace('https:', 'http:')]) {
  assert.deepEqual(fixture(url).handlers, {});
}
assert.deepEqual(fixture(embed, true).handlers, {});
for (const url of [embed, embed.replace('youtube-nocookie.com', 'youtube.com')]) {
  const {fire, output} = fixture(url);
  const video = new HTMLVideoElement();
  fire('enterpictureinpicture', video, false);
  fire('enterpictureinpicture', {});
  video.webkitPresentationMode = 'fullscreen';
  fire('webkitpresentationmodechanged', video);
  assert.deepEqual(output, []);
  video.webkitPresentationMode = 'picture-in-picture';
  fire('webkitpresentationmodechanged', video);
  fire('enterpictureinpicture', video);
  fire('leavepictureinpicture', video);
  fire('enterpictureinpicture', video);
  fire('pagehide');
  assert.deepEqual(output, ['enter', 'leave', 'enter', 'leave'].map(state => ['sonexo:pip:' + state, host]));
}
console.log('Native PiP origin and presentation event checks passed');

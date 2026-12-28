import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Run only in a trusted Sonexo checkout. Use its root as your working directory.
const source = path => readFileSync('src/' + path, 'utf8');
const controller = [
  source('shared/ui.js'),
  source('shared/rows.js'),
  source('features/search/search.js'),
  `return {
    display, closeSearch,
    target: typeof searchJumpTarget === 'function' ? searchJumpTarget : null,
    queueEnter(){ pending=true; enterAfterSearch=true; },
    state(){ return {index, length:options.length, pending, enterAfterSearch}; }
  }`
].join('\n');

function setup(size = 12) {
  const noop = () => {};
  const elements = new Map();
  const visited = [];
  function $(id) {
    if (!elements.has(id)) {
      const attrs = new Map();
      const classes = new Set();
      elements.set(id, {
        value: '', scrollTop: 0, attrs, classes,
        addEventListener: noop,
        setAttribute: (name, value) => attrs.set(name, String(value)),
        removeAttribute: name => attrs.delete(name),
        classList: {add: v => classes.add(v), remove: v => classes.delete(v)},
        scrollIntoView: opts => visited.push([id, opts.block])
      });
    }
    return elements.get(id);
  }
  const opened = [];
  const env = {
    $, document: {
      addEventListener: noop,
      querySelector: () => ({classList: {remove: noop}})
    },
    tr: (_es, en) => en, picture: () => '', releaseYear: () => 0,
    ic: () => '', loadArt: noop, go: v => opened.push(v.id)
  };
  // This is the actual controller plus small substitutes for browser services.
  const make = Function(...Object.keys(env), controller);
  const api = make(...Object.values(env));
  const rows = Array.from({length: size}, (_, i) => ({
    id: 'record-' + i, title: 'Album ' + i, artist: 'A', a: {}
  }));
  const render = data => api.display(data, 'Fixture', '', '', 'chart');
  $('results').hidden = true;
  render(rows);

  function key(key, overrides = {}) {
    let canceled = false;
    $('query').onkeydown({
      key, preventDefault(){ canceled = true; }, ...overrides
    });
    return canceled;
  }
  return {$, api, key, visited, opened, rows, render};
}

test('Page Down starts at zero and updates the old and new rows', () => {
  const {$, api, key, visited} = setup();
  assert.equal(key('PageDown'), true);
  assert.equal(api.state().index, 0);
  assert.equal(key('PageDown'), true);
  assert.equal(api.state().index, 5);
  assert.equal($('query').attrs.get('aria-activedescendant'), 'opt5');
  assert.equal($('opt0').attrs.get('aria-selected'), 'false');
  assert.equal($('opt0').classes.has('hi'), false);
  assert.equal($('opt5').attrs.get('aria-selected'), 'true');
  assert.equal($('opt5').classes.has('hi'), true);
  assert.deepEqual(visited, [['opt0', 'nearest'], ['opt5', 'nearest']]);
  assert.match($('matches').innerHTML, /role="option" id="opt5"/);
});

test('Page jumps clamp, enter from either end and ignore unrelated keys', () => {
  const {api: {target}} = setup();
  assert.equal(typeof target, 'function');
  for (const [key, from, size, expected] of [
    ['PageUp', -1, 12, 11], ['PageDown', -1, 12, 0],
    ['PageDown', 9, 12, 11], ['PageUp', 2, 12, 0],
    ['PageUp', 9, 12, 4], ['PageDown', 0, 1, 0],
    ['PageUp', -1, 0, -1], ['ArrowDown', 3, 12, -1]
  ]) assert.equal(target(key, from, size), expected, [key, from, size].join(' '));
});

test('The boundary is the rendered page even with more records available', () => {
  const {api, key, rows} = setup(45);
  assert.equal(rows.length, 45);
  assert.equal(api.state().length, 20);
  key('PageUp');
  assert.equal(api.state().index, 19);
  key('PageDown');
  assert.equal(api.state().index, 19);
});

test('Empty and closed lists leave the event untouched', () => {
  assert.equal(setup(0).key('PageUp'), false);
  const {key, api} = setup();
  api.closeSearch();
  assert.equal(api.state().length, 12);
  assert.equal(key('PageDown'), false);
  assert.equal(api.state().index, -1);
});

test('Composition, modifiers and an already consumed event bypass the shortcut', () => {
  const {key, visited} = setup();
  for (const name of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey',
                      'isComposing', 'defaultPrevented']) {
    assert.equal(key('PageDown', {[name]: true}), false, name);
  }
  assert.deepEqual(visited, []);
});

test('Moving the highlight drops a queued Enter and leaves the lookup pending', () => {
  const {key, api, opened} = setup();
  api.queueEnter();
  key('PageDown');
  assert.deepEqual(api.state(), {
    index: 0, length: 12, pending: true, enterAfterSearch: false
  });
  assert.deepEqual(opened, []);
});

test('A reordered refresh keeps the highlighted ID, then Enter opens it', () => {
  const {key, api, render, rows, opened} = setup();
  key('PageDown');
  key('PageDown');
  render([...rows].reverse());
  assert.equal(api.state().index, 6);
  key('Enter');
  assert.deepEqual(opened, ['record-5']);
});

test('Ordinary arrows still wrap', () => {
  const {key, api} = setup();
  key('ArrowUp');
  assert.equal(api.state().index, 11);
  key('ArrowDown');
  assert.equal(api.state().index, 0);
});

test('The field declares both keys and has a bilingual title', () => {
  const input = source('index.html').match(/<input\s+id="query"[^>]*>/)?.[0] || '';
  assert.match(input, /aria-keyshortcuts="PageUp PageDown"/);
  const title = input.match(/title="([^"]+)"/)?.[1];
  assert.equal(title, 'Re Pág y Av Pág desplazan la selección cinco resultados');
  const language = source('shared/language.js').split('function staticLabels(')[0];
  const getLabels = Function('read', 'navigator', language + '\nreturn interfaceText');
  const labels = getLabels(() => 'es', {});
  assert.equal(labels[title], 'Page Up and Page Down move the selection by five results');
});

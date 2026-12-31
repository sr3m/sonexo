import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localizedModule} from './localized-module.mjs';
import customization from '../src/features/settings/customization.js';
const file=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
function settings(language='es',storage={}){
 const dataset={},buttons=[],status={},panel={querySelectorAll:q=>q==='[data-look]'?buttons:[]};
 const updates=[];
 const factory=localizedModule({language},'document','panel','read','save','showPanel','openLazyPanel','loadCustomization','anchor','motion',
  file('features/settings/appearance.js')+'\nreturn appearance');
 const brand={src:'red',dataset:{spotify:'green'}},icon={href:brand.src,dataset:{neon:'cyan',carina:'orange',trifid:'pink'}};
 function showPanel(title,glyph,html){
  panel.title=title;
  panel.html=html;
  for(const [,look,pick,value] of html.matchAll(/data-look="(\w+)" data-pick="(\w+)" aria-pressed="(\w+)"/g)){
   status[look]={};
   buttons.push({dataset:{look,pick},pressed:value,closest:()=>({querySelector:()=>status[look]}),
    setAttribute(name,x){assert.equal(name,'aria-pressed');this.pressed=x}});
  }
 }
 const look=factory({documentElement:{dataset},querySelector:q=>q==='.logo img'?brand:icon},panel,(k,def)=>storage[k]||def,
  (k,v)=>Reflect.set(storage,k,v),showPanel,(_title,_icon,load,show)=>show(load()),()=>customization,(_url,label)=>label,
  {updateEffects:()=>updates.push(look.effects)});
 look.open();
 return {dataset,storage,panel,brand,icon,status,updates,look,
  select:(id,key)=>buttons.find(el=>el.dataset.pick===id&&(!key||key===el.dataset.look)).onclick(),
  service:name=>{dataset.music=name;look.syncBrand()},
  active:(keys=['theme','covers'])=>buttons.filter(el=>keys.includes(el.dataset.look)&&el.pressed==='true').map(el=>el.dataset.pick)};
}
test('Auto recalls individual opt-outs, never the performance of another session',()=>{
 const keys=['planetGlow','particles','asteroids'];
 const s=settings();
 assert.deepEqual(s.look.effects,keys);
 assert.deepEqual(s.active(keys),['auto','auto','auto']);
 assert.match(s.panel.html,/Efectos adaptativos.*57 FPS.*55 FPS.*Brillo interior.*Partículas.*Asteroides/);
 s.select('off','particles');
 s.select('off','planetGlow');
 assert.deepEqual(s.updates,[['planetGlow','asteroids'],['asteroids']]);
 assert.deepEqual(s.storage,{particles:'off',planetGlow:'off'});
 const t=settings('en',s.storage);
 assert.match(t.panel.html,/Adaptive effects.*57 FPS.*55 FPS.*Inner glow.*Particles.*Asteroids/);
 assert.deepEqual(t.active(keys),['off','off','auto']);
 assert.deepEqual(t.look.effects,['asteroids']);
 t.select('auto','particles');
 assert.deepEqual(t.look.effects,['particles','asteroids']);
 assert.deepEqual(t.dataset,{theme:'classic',covers:'round'});
});
test('Tema y portadas se ajustan por separado, se recuerdan y se revierten sin cambiar la afinidad',()=>{
 const s=settings();
 assert.deepEqual(s.active(),['classic','round']);
 assert.deepEqual(s.dataset,{theme:'classic',covers:'round'});
 assert.deepEqual(s.storage,{});
 assert.equal(s.panel.title,'Personalización');
 assert.match(s.panel.html,/aria-label="Tema".*Clásico.*Neón.*Carina.*Trífida/);
 assert.match(s.panel.html,/aria-label="Portadas".*Circulares.*Cuadradas/);
 s.select('neon');assert.deepEqual(s.dataset,{theme:'neon',covers:'round'});
 s.select('original');assert.deepEqual(s.active(),['neon','original']);
 assert.deepEqual(s.storage,{theme:'neon',covers:'original'});
 const t=settings('en',s.storage);
 assert.equal(t.panel.title,'Customization');
 assert.match(t.panel.html,/aria-label="Covers".*Circle.*Square/);
 assert.match(t.panel.html,/aria-label="Theme".*Classic.*Neon.*Carina.*Trifid/);
 assert.deepEqual(t.active(),s.active());
 assert.equal(t.dataset.covers,'original');
 t.select('classic');assert.deepEqual(t.active(),['classic','original']);
 t.select('round');assert.deepEqual(t.active(),['classic','round']);
 assert.equal(settings('es',s.storage).dataset.covers,'round');
 assert.deepEqual(settings('es',{theme:'bad',covers:123}).active(),['classic','round']);
});

test('Carina y Trífida conservan la forma y el isotipo al cambiar de servicio o recargar',()=>{
 for(const [theme,logo] of [['carina','orange'],['trifid','pink']]){
  const s=settings('es',{covers:'original'});
  s.service('spotify');
  s.select(theme);
  assert.deepEqual(s.active(),[theme,'original']);
  assert.deepEqual(s.storage,{covers:'original',theme});
  assert.deepEqual([s.brand.src,s.icon.href],[logo,logo]);
  const restored=settings('en',s.storage);
  restored.service('youtube');
  assert.deepEqual(restored.active(),s.active());
  assert.deepEqual([restored.brand.src,restored.icon.href],[logo,logo]);
  restored.select('classic');
  assert.equal(restored.icon.href,'red');
 }
});

test('Cada selector avisa en su propia fila si no se puede guardar la preferencia',()=>{
 const s=settings('es',Object.freeze({}));
 s.select('original');
 assert.equal(s.dataset.covers,'original');
 assert.match(s.status.covers.textContent,/solo durará esta sesión/);
 assert.equal(s.status.theme.textContent,undefined);
 s.select('neon');
 assert.equal(s.dataset.theme,'neon');
 assert.match(s.status.theme.textContent,/solo durará esta sesión/);
});

test('El isotipo y la pestaña respetan el tema guardado antes y después de conectar Spotify',()=>{
 const s=settings('es',{theme:'neon'});
 const check=color=>assert.deepEqual([s.brand.src,s.icon.href],[color,color]);
 check('cyan');
 s.service('spotify');check('cyan');
 s.select('classic');check('green');
 s.select('neon');check('cyan');
 s.select('original');check('cyan');
 s.service('apple');check('cyan');
 s.select('classic');check('red');
 s.service('youtube');check('red');
});

test('El halo de la canción y del planeta activo hereda la paleta de las conexiones',()=>{
 const styles=file('features/account/orbit.css');
 const rim=styles.match(/#orbitPlanets button\[aria-current\],\s*#plane[^{]*\.songLight[^{]*\{([^}]+)\}/)?.[1];
 const glow=styles.match(/#orbitPlanets button\[aria-current\]::before,\s*\.songLight::before\s*\{([^}]+)\}/)?.[1];
 for(const rule of [rim,glow]){
  assert.ok(rule);
  assert.match(rule,/var\(--red\)/);
  assert.match(rule,/var\(--accent\)/);
  assert.doesNotMatch(rule,/#[\da-f]{3,8}\b|rgba?\(/i);
 }
});

test('La letra sincronizada usa el acento de la app y amplía sin cambiar los saltos de línea',()=>{
 const styles=file('features/player/lyric-reader.css');
 for(const shade of ['waiting','shine']){
  assert.match(styles,new RegExp('--'+shade+':[^;]*var\\(--accent\\)'));
 }
 const line=styles.match(/#lyricLines\.synced > div\[aria-current\]\s*\{([^}]+)\}/)?.[1];
 assert.match(line,/color:\s*var\(--waiting\)/);
 assert.doesNotMatch(line,/font-size/);
 const size=Number(styles.match(/#lyricLines\.synced > div\s*\{[^}]*font-size:\s*([\d.]+)em/)?.[1]);
 const scale=Number(styles.match(/> div:not\(\[aria-current\]\)\s*\{[^}]*scale:\s*([\d.]+)/)?.[1]);
 assert.equal(size,1.25);
 assert.equal(size*scale,1);
 assert.match(styles,/prefers-reduced-motion: no-preference[\s\S]*forced-colors: none[\s\S]*linear-gradient\([^;]*var\(--lyric-fill\)[^;]*;\s*background-clip: text/);
});

test('El brillo del karaoke acompaña el avance y deja un tono suave del tema',()=>{
 const styles=file('features/player/lyric-reader.css');
 const effect=styles.slice(styles.indexOf('@media (prefers-reduced-motion: no-preference)'));
 assert.match(styles,/--sung: color-mix\(in srgb, var\(--red\) \d{1,2}%, var\(--waiting\)\)/);
 assert.match(effect,/> div\[aria-current\]\s*\{\s*color: var\(--sung\);\s*& \.sung ~ span \{ color: var\(--waiting\)/);
 const sweep=effect.slice(effect.indexOf(':is(.sung, span:only-child)'));
 assert.match(sweep,/linear-gradient\([^;]*var\(--sung\)[^;]*var\(--shine\) var\(--lyric-fill\)[^;]*var\(--waiting\)/);
 assert.match(sweep,/--front: var\(--lyric-fill\)/);
 assert.match(sweep,/:dir\(rtl\) \{ --front: calc\(100% - var\(--lyric-fill\)\)/);
 assert.match(sweep,/radial-gradient\(ellipse [^;]*at var\(--front\) 50%[^;]*transparent var\(--fade\)/);
 assert.match(sweep,/background-clip: text, border-box/);
});

test('El lector de escritorio reserva tres filas con y sin video acoplado',()=>{
 const dock=file('features/player/transport-dock.css');
 assert.match(dock,/#lyricDock\.freeLyrics\s*\{[^}]*height: calc\(46px \+ 3 \* var\(--lyric-row\)\)/);
 assert.doesNotMatch(dock,/--lyric-rows:|5 \* var\(--lyric-row\)/);
 assert.match(file('features/player/lyric-reader.css'),/\.lyricReader:has\(#lyricLines\.synced\)\s*\{[^}]*overflow-anchor: none/);
});

test('Con el video acoplado, el volumen queda por encima de la letra flotante',()=>{
 const dock=file('features/player/transport-dock.css');
 const lyrics=Number(dock.match(/#lyricDock\.freeLyrics\s*\{[^}]*z-index:\s*(\d+)/)?.[1]);
 const volume=Number(dock.match(/#volumePanel\s*\{[^}]*z-index:\s*(\d+)/)?.[1]);
 assert.ok(volume>lyrics);
});

test('El desenfoque progresivo solo acompaña al verso activo durante el seguimiento',()=>{
 const styles=file('features/player/lyric-reader.css');
 const focus=styles.match(/@media \(forced-colors: none\) and \(prefers-contrast: no-preference\) \{([\s\S]*?)\n\}/)?.[1];
 assert.match(focus,/#followLyrics\[hidden\][^\n]*:has\(> \[aria-current\]\)/);
 const [far,second,first]=[...focus.matchAll(/opacity:\s*([.\d]+);\s*filter: blur\(([.\d]+)px\)/g)]
  .map(([,opacity,blur])=>({opacity:+opacity,blur:+blur}));
 assert(far.blur>second.blur&&second.blur>first.blur);
 assert(far.opacity<second.opacity&&second.opacity<first.opacity);
 assert.doesNotMatch(styles,/> div\[aria-current\]\s*\{[^}]*filter:\s*blur/);
});

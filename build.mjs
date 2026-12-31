import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {guideFiles} from './guides/render.mjs';
import {ic} from './src/shared/icons.js';
import {pending} from './scripts/version.mjs';
import {Script} from 'node:vm';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';

const source = file => readFileSync(new URL('./src/' + file, import.meta.url), 'utf8');

// El motor se comparte con las pruebas y se evalúa antes de crear la interfaz.
export const engineFiles = [
  'data/themes.js',
  'core/catalog.js',
  'core/storage.js',
  'core/versions.js',
  'core/lyric-profile.js',
  'core/song-language.js',
  'data/holiday-harmony.js',
  'data/rock-harmony.js',
  'data/pop-harmony.js',
  'data/latin-harmony.js',
  'core/harmony.js',
  'core/affinity.js',
  'features/map/network.js',
  'features/map/layout.js',
  'features/map/album.js',
  'core/shuffle-affinity.js',
  'core/affinity-groups.js',
  'core/musical-network.js',
];

const scripts = [
  ...engineFiles,
  'shared/icons.js',
  'shared/language.js',
  'shared/music-terms.js',
  'shared/ui.js',
  'shared/artwork.js',
  'shared/rows.js',
  'services/itunes.js',
  'services/catalog.js',
  'services/recommendations.js',
  'features/map/discovery.js',
  'features/map/interactions.js',
  'features/player/volume.js',
  'features/player/preview-meter.js',
  'features/player/previews.js',
  'features/player/next-in-loop.js',
  'features/player/affinity-loop.js',
  'features/player/loop-motion.js',
  'features/player/audio-session.js',
  'services/spotify-embed.js',
  'features/player/music-services.js',
  'features/player/player.js',
  'features/charts/global.js',
  'features/map/viewport.js',
  'features/map/leader-visibility.js',
  'features/map/render.js',
  'features/map/history.js',
  'features/map/origin.js',
  'features/map/navigation.js',
  'features/map/shuffle.js',
  'features/map/events.js',
  'features/map/affinity-tabs.js',
  'features/map/artist-tree.js',
  'shared/panel.js',
  'features/library/album.js',
  'features/library/collection.js',
  'features/settings/appearance.js',
  'features/settings/affinity.js',
  'shared/panel-loader.js',
  'services/spotify.js',
  'services/musickit.js',
  'services/apple-export.js',
  'services/apple-playback.js',
  'services/spotify-playback.js',
  'features/player/floating-video.js',
  'features/player/picture-in-picture.js',
  'services/youtube-playback.js',
  'services/youtube-export.js',
  'services/lyrics.js',
  'features/player/lyric-reader.js',
  'features/map/lyric-affinity.js',
  'features/account/account.js',
  'features/player/youtube-controls.js',
  'features/playlist/mix.js',
  'features/playlist/transfer.js',
  'features/playlist/playlist.js',
  'features/compare/loader.js',
  'features/motion/orbit-surface.js',
  'features/motion/motion.js',
  'features/explore3d/explore3d.js',
  'features/search/local.js',
  'features/search/network-search.js',
  'features/search/artist-hits.js',
  'features/search/search.js',
  'features/map/display.js',
  'features/mobile/menu.js',
  'features/motion/idle-orbit.js',
  'features/library/galaxy-layout.js',
  'features/share/orbit-data.js',
  'features/share/orbit-share.js',
  'features/share/flight-loader.js',
  'features/library/galaxies.js',
  'features/library/galaxy-cards.js',
  'features/account/profile.js',
  'features/account/orbit-catalog.js',
  'features/account/orbit-layout.js',
  'features/account/orbit.js',
  'features/account/solar-texture.js',
  'features/account/sun.js',
  'features/share/story-data.js',
  'features/player/player-tools.js',
  'features/player/reload.js',
  'features/map/tv-link.js',
  'features/map/tv-map.js',
  'features/map/tv-tab.js',
  'features/map/tv-session.js',
  'features/map/carplay.js',
  'main.js',
  'shared/update-notice.js',
];

const styles = [
  'styles/base.css',
  'features/map/network.css',
  'styles/controls.css',
  'features/playlist/playlist.css',
  'features/compare/compare.css',
  'styles/responsive.css',
  'features/player/loop-motion.css',
  'features/motion/motion.css',
  'features/motion/map-dust.css',
  'features/explore3d/explore3d.css',
  'features/account/account.css',
  'features/charts/global.css',
  'features/mobile/mobile.css',
  'features/player/youtube.css',
  'features/player/lyric-reader.css',
  'styles/spotify.css',
  'features/map/affinity-tabs.css',
  'features/search/network-search.css',
  'styles/header.css',
  'styles/appearance.css',
  'features/mobile/compact.css',
  'features/mobile/nodes.css',
  'features/account/profile.css',
  'features/library/galaxy-cards.css',
  'features/player/music-services.css',
  'features/player/floating-video.css',
  'features/player/lyric-dock.css',
  'features/player/transport-dock.css',
  'features/account/orbit.css',
  'features/map/display.css',
  'features/map/tv.css',
  'styles/update-notice.css',
];

// Todo lo que se incluya aquí será público en el navegador.
function serviceConfig() {
  // Keep embeds available while Spotify sign-in is suspended.
  const spotifyId = process.env.SONEXO_SPOTIFY_PAUSED === '1' || process.env.SONEXO_SPOTIFY_PROFILE_SHA256 ? '' : process.env.SONEXO_SPOTIFY_CLIENT_ID || '';
  const appleToken = process.env.SONEXO_MUSICKIT_WEB_TOKEN || '';
  if (spotifyId && !/^[a-zA-Z0-9]{32}$/.test(spotifyId))
    throw Error('ID público de Spotify incorrecto');
  if (appleToken && !/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(appleToken))
    throw Error('Se requiere un JWT web de MusicKit');
  const appleServer = Boolean(process.env.SONEXO_MUSICKIT_TEAM_ID &&
    process.env.SONEXO_MUSICKIT_KEY_ID && process.env.SONEXO_MUSICKIT_PRIVATE_KEY);
  const youtubeSearch=true;
  const youtubeClientId = process.env.SONEXO_YOUTUBE_CLIENT_ID?.trim() || '';
  if (youtubeClientId && !/^\d+(?:-[\w-]+)?\.apps\.googleusercontent\.com$/.test(youtubeClientId))
    throw Error('Se requiere el ID público del cliente web de Google');
  return {spotifyId, appleToken:appleServer?'':appleToken, appleServer, youtubeSearch, youtubeClientId};
}

// Cada URL cambia solo cuando cambia el archivo al que apunta.
const fingerprint = data => createHash('sha256').update(data).digest('hex').slice(0, 12);
function versionUrls(text, files) {
  return text.replace(/("\.\/|url\("\/)(assets\/[^"]+|manifest\.webmanifest|favicon\.ico)"/g, (_, prefix, path) => {
    return prefix + path + '?v=' + fingerprint(files[path]) + '"';
  });
}

export function compile({minify=false, identityPreview=false, commit=process.env.VERCEL_GIT_COMMIT_SHA}={}) {
  const {version} = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
  const changes = pending(readFileSync(new URL('./CHANGELOG.md', import.meta.url), 'utf8'), version);
  // Mantener la versión local legible. En producción calcular las huellas
  // después de compactar para que correspondan a los bytes publicados.
  const transform = minify && createRequire(import.meta.url)('esbuild').transformSync;
  const compact = (code, loader='js') => minify ? transform(code, {
    loader, charset:'utf8', target:'esnext', minify:true, legalComments:'inline'
  }).code : code;
  const catalog = JSON.parse(source('data/catalog.json'));
  if (!catalog.every(a => a.title && a.artist && a.tracks?.length && a.tags?.length &&
    (!a.tempos || a.tempos.length === a.tracks.length))) {
    throw Error('Metadatos de álbum incompletos');
  }
  const bundle = files => files.map(file => {
    const code=source(file);
    // El catálogo de videos se importa también desde la función de Vercel.
    return '/* ' + file + ' */\n' + (['data/youtube.js','features/library/galaxy-layout.js','features/share/orbit-data.js','shared/icons.js'].includes(file) ? code.replace(/^export \{[^}]+\};$/m,'') : code);
  }).join('\n');
  // El codificador solo se descarga al crear un video. Conservar el aviso
  // MPL del paquete y distribuir el módulo separado del código de Sonexo.
  const media = readFileSync(new URL('./node_modules/mediabunny/dist/bundles/mediabunny.min.mjs', import.meta.url));
  const solarWorker = compact(source('features/account/solar-texture.js') + `
const textures=drawSolarLayers((w,h)=>new OffscreenCanvas(w,h)).map(layer=>layer.transferToImageBitmap());
self.postMessage(textures,textures);`);
  new Script(solarWorker, {filename:'solar-worker.js'});
  const flight = compact([
    panelStyles('features/share/orbit-flight.css'),
    'export default function run(arrive,route,{$,motion,tr,ic,myOrbit,idleOrbit,solarCanvas,solarLayers,flightBackdrop}){',
    bundle(['features/share/solar-lens.js','features/share/flight-sky.js','features/share/orbit-flight.js']),
    'return orbitFlight(arrive,route);}'
  ].join('\n'));
  const orbitDust = compact(bundle(['features/account/orbit-dust.js']));
  const loudness = compact(bundle(['features/player/loudness-processor.js']));
  new Script(loudness, {filename:'loudness-processor.js'});
  const help = compact([
    'export default function show({tr,SEED,youtubePicks,anchor,showPanel}){',
    bundle(['features/settings/guide.js']),
    'return help();}'
  ].join('\n'));
  const comparison = compact([
    'export default function show({$,tr,esc,cap,ic,anchor,cur,disc,item,SEED,showPanel,panel,isCurrent,' +
    'sampleButton,picture,loadArt,notify,searchLocal,related,chart,keyOf,row,searchApple,orderByQuery,' +
    'syncPlayer,weights,compareLyrics,getLyrics,match,musicTerm,unique,criterionLabels,releaseYear,harmony,refreshMap}){',
    bundle(['features/compare/vocabulary.js','features/compare/composition.js','features/compare/compare.js']),
    'return comparePanel(disc);}'
  ].join('\n'));
  // El navegador evalúa cada módulo una sola vez, aunque se reabra el panel.
  function panelStyles(path, assets) {
    const styles = bundle([path]);
    const css = compact(assets ? versionUrls(styles, assets) : styles, 'css');
    return 'if(typeof document!=="undefined"){const style=document.createElement("style");'+
      'style.textContent='+JSON.stringify(css)+';document.head.append(style);}';
  }
  const planetMedia = Object.fromEntries(['planet-dust.webp','asteroids.webp'].map(name=>
    ['assets/'+name,readFileSync(new URL('./src/assets/'+name,import.meta.url))]));
  const planetEffects = compact([
    panelStyles('features/motion/planet-effects.css', planetMedia),
    versionUrls(bundle(['features/motion/planet-effects.js']),planetMedia)
  ].join('\n'));
  const loopFusion = compact([
    panelStyles('features/player/loop-fusion.css'),
    bundle(['features/player/loop-fusion.js'])
  ].join('\n'));
  const customization = compact([
    panelStyles('features/settings/appearance.css'),
    bundle(['features/settings/customization.js'])
  ].join('\n'));
  const editor = compact([
    panelStyles('features/share/story.css'),
    'export default function create({$,ic,tr,esc,showPanel,onPanelClose,isRunning,toggleAudio,profileSession,unique,validUrl,branchCover,quickSeedCovers,storySun,loadStoryMedia}){',
    bundle(['features/share/story-poster.js','features/share/story-audio.js','features/share/story-video.js','features/share/story-share.js']),
    'return storyShare;}'
  ].join('\n'));
  // Start one cover or profile read before the stylesheet can delay the script.
  // Generate the hints from the same public snapshot as the chart itself.
  const {chartSnapshot,seasonalTracks} = new Script(
    bundle(['data/seasonal.js','data/chart-global.js'])+'\n;({chartSnapshot,seasonalTracks})'
  ).runInNewContext();
  const covers = chartSnapshot.tracks.map(({song,title,artist})=>
    song?.artworkUrl100?.replace('100x100bb','400x400bb') ||
    seasonalTracks.find(a=>a.artist===artist&&a.tracks[0].toLowerCase()===title.toLowerCase())?.cover);
  const profileStart = identityPreview ? '/* Tab storage only. */' : compact([
    '(()=>{const chartCovers='+JSON.stringify(covers).replaceAll('<','\\u003c')+';',
    bundle(['features/account/profile-start.js']),
    '})();'
  ].join('\n'));
  const config = serviceConfig();
  // Los dos scripts defer se descargan en paralelo, pero siempre están
  // listos en orden antes de DOMContentLoaded, también en la vista de TV.
  const dataNames = 'SEED,streamSources,spotifyTracks,seasonalTracks,chartArtists,rankingUrl,chartSnapshot,chartProfiles,' +
    'videoIdentity,videoText,catalogVideos,catalogVideoInfo,orderVideoCandidates,youtubePicks';
  const catalogScript = compact([
    "const sonexoCatalog = (() => {\n'use strict';",
    bundle(['data/seasonal.js','data/chart-artists.js','data/chart-global.js','data/youtube.js']),
    'const SEED = ' + JSON.stringify(catalog) + ';',
    'const streamSources = ' + JSON.stringify(JSON.parse(source('data/stream-reports.json'))) + ';',
    'const spotifyTracks = ' + JSON.stringify(JSON.parse(source('data/spotify-tracks.json'))) + ';',
    'return {' + dataNames + '};',
    '})();'
  ].join('\n'));
  new Script(catalogScript, {filename: 'catalog.js'});
  const js = compact([
    "(async () => {\n'use strict';",
    `const loadFlight=()=>import("/assets/orbit-flight.js?v=${fingerprint(flight)}");`,
    `const loadOrbitDust=()=>import("/assets/orbit-dust.js?v=${fingerprint(orbitDust)}");`,
    `const loadPlanetEffects=()=>import("/assets/planet-effects.js?v=${fingerprint(planetEffects)}");`,
    `const loadLoopFusion=()=>import("/assets/loop-fusion.js?v=${fingerprint(loopFusion)}");`,
    `const loadHelp=()=>import("/assets/help.js?v=${fingerprint(help)}");`,
    `const loadComparison=()=>import("/assets/compare.js?v=${fingerprint(comparison)}");`,
    `const loadCustomization=()=>import("/assets/customization.js?v=${fingerprint(customization)}");`,
    `const loadEditor=()=>import("/assets/story-editor.js?v=${fingerprint(editor)}");`,
    `const loadStoryMedia=()=>import("/assets/mediabunny.js?v=${fingerprint(media)}");`,
    `const loudnessUrl="/assets/loudness-processor.js?v=${fingerprint(loudness)}";`,
    `const solarWorkerUrl="/assets/solar-worker.js?v=${fingerprint(solarWorker)}";`,
    bundle(['core/orbit.js']).replace('export function applyOrbit','function applyOrbit'),
    identityPreview ? readFileSync(new URL('./scripts/identity/preview.js',import.meta.url),'utf8') :
      bundle(['features/account/session.js']),
    "const $=id=>document.getElementById(id), app=document.querySelector('main');",
    `const {${dataNames}} = sonexoCatalog;`,
    bundle(['data/related-releases.js']),
    'const services = ' + JSON.stringify(config) + ';',
    // Production OAuth is registered only for the canonical origin.
    process.env.VERCEL_ENV==='production' && config.spotifyId
      ? "if(location.origin!=='https://www.sonexo.app')services.spotifyId='';" : '',
    bundle(scripts),
    '})();',
  ].join('\n'));
  new Script(js, {filename: 'sonexo.js'});
  // La pestaña y la cabecera usan la misma onda blanca que los PNG de inicio.
  const logo = source('assets/sonexo-squircle.svg');
  function headerMark(svg) {
    return svg.replace('viewBox="0 0 330 330"', 'viewBox="-14 -14 358 358"')
      .replace(/    <mask [\s\S]*?<\/mask>\n/, '')
      .replace(' mask="url(#network)"', '')
      .replace('</svg>', '  <use xlink:href="#wave" color="#ffffff"/>\n</svg>');
  }
  function recolorLogo(start, middle, end) {
    return logo.replace('#ff714f', start).replace('#ff354b', middle).replace('#ed0b45', end);
  }
  const green = recolorLogo('#73f6a1', '#1ed760', '#06ab50');
  const files = {
    'robots.txt': source('robots.txt'),
    'confirm-name.html': readFileSync(new URL('./scripts/identity/confirm.html', import.meta.url), 'utf8'),
    'confirm-name.js': readFileSync(new URL('./scripts/identity/confirm.js', import.meta.url), 'utf8'),
    'privacidad.html': source('privacidad.html'),
    ...guideFiles(),
    'favicon.ico': readFileSync(new URL('./src/assets/favicon.ico', import.meta.url)),
    'assets/sonexo-squircle.svg': logo,
    'assets/sonexo.svg': logo,
    'assets/sonexo-green.svg': green,
    'assets/sonexo-header.svg': headerMark(logo),
    'assets/sonexo-header-green.svg': headerMark(green),
    // Un tono más profundo en el centro mantiene nítida la onda blanca a 16 px.
    'assets/sonexo-header-neon.svg': headerMark(recolorLogo('#29e5de', '#4787fb', '#aa79ff')),
    'assets/sonexo-header-carina.svg': headerMark(recolorLogo('#8056ed', '#367ef5', '#ff923e')),
    'assets/sonexo-header-trifid.svg': headerMark(recolorLogo('#415be0', '#9147c9', '#ef7299')),
    'assets/sonexo-wordmark.svg': source('assets/sonexo-wordmark.svg'),
    ...Object.fromEntries([
      'apple-touch-icon.png', 'sonexo-192.png', 'sonexo-512.png', 'sonexo-maskable.png',
      'carina-wide.webp', 'carina-large.webp', 'carina-portrait.webp',
      'trifid-wide.webp', 'trifid-large.webp', 'trifid-portrait.webp',
      'map-dust.webp', 'dust-streams.webp', 'nebula-soft.webp', 'nebula-mist.webp', 'orbit-sun.png', 'orbit-sky.webp', 'orbit-dust-384.webp', 'orbit-dust-640.webp', 'flight-disk.webp',
    ].map(name => {
      const path = 'assets/' + name;
      return [path, readFileSync(new URL('./src/' + path, import.meta.url))];
    })),
    'assets/sonexo.js': js,
    'assets/catalog.js': catalogScript,
    // Older cached pages still request the separate startup script.
    'assets/profile-start.js': profileStart,
    'assets/solar-worker.js': solarWorker,
    'assets/loudness-processor.js': loudness,
    'assets/orbit-flight.js': flight,
    'assets/orbit-dust.js': orbitDust,
    ...planetMedia,
    'assets/planet-effects.js': planetEffects,
    'assets/loop-fusion.js': loopFusion,
    'assets/help.js': help,
    'assets/compare.js': comparison,
    'assets/customization.js': customization,
    'assets/story-editor.js': editor,
    'assets/mediabunny.js': media,
  };
  files['assets/sonexo.css'] = compact(versionUrls(bundle(styles), files), 'css');
  files['assets/tv-receiver.css'] = compact(bundle(['features/map/tv-receiver.css']), 'css');
  // Respaldo para los accesos que buscan el icono de Apple en la raíz.
  files['apple-touch-icon.png'] = files['assets/apple-touch-icon.png'];
  files['manifest.webmanifest'] = versionUrls(source('manifest.webmanifest'), files);
  // La pestaña conserva su versión. El diagnóstico público se consulta
  // a demanda y distingue despliegues aunque compartan número de versión.
  if (/<\/script|<!--/i.test(profileStart)) throw Error('Unsafe startup script for HTML');
  // Conservar los saltos entre nodos y quitar la sangría de la plantilla
  // antes de insertar el script de arranque y los iconos.
  const template = source('index.html');
  files['index.html'] = versionUrls(minify ? template.replace(/^[ \t]+/gm,'') : template, files)
    // Render the actual controls with the first stylesheet, including the
    // icon-only mobile toolbar. Keep data-ic for CSS and dynamic updates.
    .replace(/data-ic="(\w+)"[^>]*>(?=<\/)/g,(tag,name)=>tag+ic(name))
    .replace('<script id="profileStart">', tag => tag + profileStart)
    .replace('<head>', '<head>\n    <meta name="application-version" content="' + version + '">');
  const revision = fingerprint(files['index.html']);
  files['version.txt'] = revision;
  files['index.html'] = files['index.html'].replace('<head>', `<head>\n    <meta name="sonexo-version" content="${revision}">`);
  files['version.json'] = JSON.stringify({
    version,
    commit: typeof commit === 'string' && /^[a-f0-9]{40}$/.test(commit) ? commit : null,
    pending: {minor:changes.minors, important:changes.important},
    assets: {js:fingerprint(js), css:fingerprint(files['assets/sonexo.css'])},
  }, null, 2) + '\n';
  // cleanUrls resuelve /tv directamente, sin reescribir a /index.html.
  const receiverStyle=versionUrls('<link rel="stylesheet" href="./assets/tv-receiver.css">',files);
  files['tv.html'] = files['index.html']
    .replace('<head>', '<head>\n    <meta name="robots" content="noindex">')
    .replace('</head>', receiverStyle+'\n</head>');
  return files;
}

export function build() {
  const files = compile({minify:true});
  const dist = new URL('./dist/', import.meta.url);
  for (const [file, content] of Object.entries(files)) {
    const destination = new URL(file, dist);
    mkdirSync(new URL('.', destination), {recursive: true});
    writeFileSync(destination, content);
  }
  console.log('Sonexo · ' + Object.keys(files).length + ' archivos en ' + fileURLToPath(dist));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) build();

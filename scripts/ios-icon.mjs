// iOS masks the Home Screen icon. Inside the app the SVG supplies the squircle.
import {readFileSync, writeFileSync} from 'node:fs';
import sharp from 'sharp';

const assets = new URL('../src/assets/', import.meta.url);
const logo = readFileSync(new URL('sonexo-squircle.svg', assets), 'utf8');
const catalog = new URL('../ios/Sonexo/Assets.xcassets/', import.meta.url);
function render(size, squircle = false) {
  const plate = squircle ? '<use xlink:href="#plate" fill="url(#orbit)"/>'
    : '<rect width="330" height="330" fill="url(#orbit)"/>';
  const svg = logo.replace(/<use xlink:href="#plate"[^>]*\/>/, `${plate}
    <use xlink:href="#wave" color="white" transform="translate(165 165) scale(${330 / 358}) translate(-165 -165)"/>`);
  const image = sharp(Buffer.from(svg)).resize(size);
  return squircle ? image : image.removeAlpha();
}
const reference = await sharp(readFileSync(new URL('apple-touch-icon.png', assets))).removeAlpha().raw().toBuffer();
const preview = await render(180).raw().toBuffer();
if (!preview.equals(reference)) throw Error('The app icon no longer matches the Apple touch icon.');
for (const [name, image] of [
  ['AppIcon.appiconset/Sonexo.png', render(1024)],
  ['LaunchMark.imageset/Mark.png', render(176, true)],
  ['LaunchMark.imageset/Mark@3x.png', render(264, true)]
]) {
  const file = new URL(name, catalog);
  if (process.argv.includes('--check')) {
    const pixels = await sharp(readFileSync(file)).raw().toBuffer();
    if (!pixels.equals(await image.raw().toBuffer())) throw Error(`Rebuild ${name} with node scripts/ios-icon.mjs`);
  } else {
    writeFileSync(file, await image.png().toBuffer());
  }
}

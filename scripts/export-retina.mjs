// Optional studio step. Supply the 2x masters from upscale-prints.mjs.
// The site uses the checked-in exports and never runs this on a request.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const originals = process.argv[2];
assert(originals, 'Usage: node scripts/export-retina.mjs <directory of 2x PNG masters>');

async function master(name, width, height) {
  const image = sharp(path.join(originals, name + '.png'));
  const info = await image.metadata();
  assert(info.width === width && info.height === height, 'Check the framing of ' + name);
  return image;
}

async function print(name, source, width) {
  // Compensate for interpolation at the output size. Limit the contrast
  // change on either side of the ink so the sky and fine hatching stay clean.
  const result = await source.clone().resize(width)
    .sharpen({ sigma: .78, m1: .14, m2: 1.05, x1: 4, y2: 3, y3: 5 })
    .avif({ quality: width > 3000 ? 68 : 72, effort: 6, chromaSubsampling: '4:4:4' })
    .toFile(path.join(publicDir, 'folio/prints', name + '-' + width + '.avif'));
  console.log(name, result.width, result.height, result.size);
}

const portraits = path.join(publicDir, 'assets/portrait');
const portrait = sharp(path.join(portraits, 'mina-mankarious-color.jpg'));
// Use the same 3:4 framing and studio black point as the public headshot.
assert.equal((await portrait.metadata()).width, 2000);
for (const width of [1050, 1500]) {
  const result = await portrait.clone().rotate().linear(1.1, -20)
    .extract({ left: 224, top: 0, width: 1500, height: 2000 })
    .resize(width).webp({ quality: 92, effort: 6, smartSubsample: true })
    .toFile(path.join(portraits, 'mina-' + width + '.webp'));
  console.log('portrait', result.width, result.height, result.size);
}

for (const name of ['calling', 'pastures', 'city']) {
  const image = await master(name, 3344, 1882);
  if (name === 'calling') {
    await image.clone().extract({ left: 2, top: 0, width: 1440, height: 1080 }).resize(720)
      .webp({ quality: 90, effort: 6 }).toFile(path.join(publicDir, 'folio/prints/paper-720.webp'));
  }
  for (const width of [1672, 2560, 3840]) await print(name, image, width);
}

const sheet = await master('vignettes', 2508, 2508);
for (const [name, top] of [['work', 0], ['writing', 1254]]) {
  const square = sheet.clone().extract({ left: 1254, top, width: 1254, height: 1254 });
  await print(name, square, 960);
}

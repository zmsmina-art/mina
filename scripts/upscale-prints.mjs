// Optional offline studio tool, independent of the Next.js build.
// Run from a directory with sharp and onnxruntime-node@1.22.0 installed.
// Weights from https://huggingface.co/Xenova/swin2SR-lightweight-x2-64/resolve/main/onnx/model.onnx
// Base model https://huggingface.co/caidas/swin2SR-lightweight-x2-64 (Apache-2.0)
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import * as ort from 'onnxruntime-node';
import sharp from 'sharp';

const [inputDir, outputDir, weights] = process.argv.slice(2);
assert(inputDir && outputDir && weights, 'Usage: node upscale-prints.mjs <originals> <output> <model.onnx>');
const bytes = await readFile(weights);
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  'c2abbfe0cc8e685b5e11964970f8ebe3d24072e904fd5545a30ac31ec1e110db', 'Check Swin2SR model checksum');
await mkdir(outputDir, { recursive: true });
assert.notEqual(await realpath(inputDir), await realpath(outputDir), 'Preserve the originals');
const model = await ort.InferenceSession.create(bytes, { intraOpNumThreads: 4, executionProviders: ['cpu'] });

// Supply the network 32 pixels of neighbouring context on every side and
// discard that margin after prediction. Mirror the edges of the print.
const core = 256, pad = 32, size = core + 2 * pad;
const mirror = (n, limit) => n < 0 ? -n - 1 : n >= limit ? 2 * limit - n - 1 : n;
async function upscale(src, width, height) {
  const pixels = size * size;
  const rgb = new Float32Array(3 * pixels);
  const output = Buffer.alloc(width * height * 12);
  for (let top = 0; top < height; top += core) {
    for (let left = 0; left < width; left += core) {
      // The model expects three planes of RGB, normalized to [0, 1].
      for (let y = 0; y < size; y++) {
        const row = mirror(top + y - pad, height) * width;
        for (let x = 0; x < size; x++) {
          const i = 3 * (row + mirror(left + x - pad, width));
          const j = y * size + x;
          for (let c = 0; c < 3; c++) rgb[c * pixels + j] = src[i + c] / 255;
        }
      }
      const input = new ort.Tensor('float32', rgb, [1, 3, size, size]);
      const { reconstruction } = await model.run({ pixel_values: input });
      assert.deepEqual(reconstruction.dims, [1, 3, 2 * size, 2 * size]);
      const values = reconstruction.data;
      const w = 2 * Math.min(core, width - left), h = 2 * Math.min(core, height - top);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (2 * pad + y) * 2 * size + 2 * pad + x;
          const j = 3 * ((2 * top + y) * 2 * width + 2 * left + x);
          for (let c = 0; c < 3; c++) {
            const value = values[c * pixels * 4 + i];
            output[j + c] = Math.min(255, Math.max(0, Math.round(255 * value)));
          }
        }
      }
    }
  }
  return output;
}

for (const name of ['calling', 'pastures', 'city', 'vignettes']) {
  const { data, info: { width, height } } = await sharp(join(inputDir, name + '.png'))
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.deepEqual([width, height], name === 'vignettes' ? [1254, 1254] : [1672, 941]);
  const enlarged = await upscale(data, width, height);
  const raw = { width: 2 * width, height: 2 * height, channels: 3 };
  await sharp(enlarged, { raw }).png({ compressionLevel: 2 }).toFile(join(outputDir, name + '.png'));
  console.log(name, raw.width, raw.height);
}
await model.release();

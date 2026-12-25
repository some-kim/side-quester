// Serve the receipt reader from our own site, so images never leave the device.
import {copyFileSync, mkdirSync} from 'node:fs';
mkdirSync('public/ocr', {recursive: true});
const files = {
  'tesseract.js/dist/tesseract.min.js': 'tesseract.min.js',
  'tesseract.js/dist/worker.min.js': 'worker.min.js',
  'tesseract.js-core/tesseract-core-lstm.wasm.js': 'tesseract-core-lstm.wasm.js',
  'tesseract.js-core/tesseract-core-simd-lstm.wasm.js': 'tesseract-core-simd-lstm.wasm.js',
  'tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js': 'tesseract-core-relaxedsimd-lstm.wasm.js',
  '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz': 'eng.traineddata.gz',
};
for (const [from, to] of Object.entries(files)) copyFileSync(`node_modules/${from}`, `public/ocr/${to}`);

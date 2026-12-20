// Gói src/ thành public/game.js (một tệp, đã nén). Chạy: npm run xay
import { build } from 'esbuild';
import { join } from 'node:path';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', outfile: 'public/game.js', charset: 'utf8', legalComments: 'none', logLevel: 'info', target: 'es2022', nodePaths: [join(import.meta.dirname, 'node_modules')] });

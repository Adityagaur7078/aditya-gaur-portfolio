import { build } from 'esbuild';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = root + (existsSync(root + 'dist/index.html') ? 'dist/' : '') + 'vendor/';
const license = readFileSync(root + 'node_modules/motion/LICENSE.md', 'utf8');
const result = await build({
  stdin: {
    contents: 'export { animate, inView, stagger, scroll } from "motion";',
    resolveDir: root, loader: 'js',
  },
  bundle: true, minify: true, format: 'iife', globalName: 'Motion',
  target: ['es2020'], write: false, banner: { js: '/*!\n' + license + '\n*/' }
});
writeFileSync(directory + 'motion.min.js', result.outputFiles[0].contents);

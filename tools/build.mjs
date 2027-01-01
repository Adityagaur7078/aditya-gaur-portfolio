import { copyFileSync, lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { assertSecurity, site, root, publicFiles } from './security.mjs';

assertSecurity();
const output = new URL('public-build/', root);
const folders = new Set(publicFiles.flatMap(name => {
  const parts = name.split('/');
  return parts.slice(1).map((_, i) => parts.slice(0, i + 1).join('/'));
}));

// Never publish stale files left over from an earlier build.
mkdirSync(output, { recursive: true });
if (lstatSync(output).isSymbolicLink()) throw Error('Use a local build directory.');
for (const item of readdirSync(output, { recursive: true, withFileTypes: true })) {
  if (item.isSymbolicLink()) throw Error('Unexpected symbolic link in output.');
}
for (const name of readdirSync(output, { recursive: true })) {
  const path = name.replaceAll('\\', '/');
  if (!publicFiles.includes(path) && !folders.has(path)) throw Error('Unexpected build entry: ' + path);
}
for (const folder of folders) {
  if (!lstatSync(new URL(folder, site)).isDirectory()) throw Error('Expected directory: ' + folder);
  mkdirSync(new URL(folder, output), { recursive: true });
}
for (const name of publicFiles) {
  const source = new URL(name, site);
  if (!lstatSync(source).isFile()) throw Error('Expected file: ' + name);
  copyFileSync(source, new URL(name, output));
}
console.log('Built ' + publicFiles.length + ' public files in public-build/.');

import fs from 'node:fs';
const wasm = fs.readFileSync('dist/clot.wasm');
const imports = WebAssembly.Module.imports(new WebAssembly.Module(wasm));
if (imports.length) throw new Error('The engine must import nothing, but asks for ' + JSON.stringify(imports));
const src = fs.readFileSync('web/index.src.html', 'utf8');
const bare = src.split('\n').flatMap((line, i) =>
  [...line.matchAll(/\b(?:U|F|WU|WF)\[(?:\d+|[^\]]*\+\d+|[^\]+]*\*STRIDE|o)\]/g)].map(m => `  line ${i + 1}: ${m[0]}`));
if (bare.length) throw new Error('Use the K and W tables, not bare offsets:\n' + bare.join('\n'));
const html = src
  .replace('__KB__', String(Math.round(wasm.length / 1024)))
  .replace('__WASM__', () => wasm.toString('base64'));
fs.writeFileSync('dist/index.html', html);
console.log(`dist/index.html: ${(html.length / 1024).toFixed(0)} KB, engine ${wasm.length} bytes, 0 imports`);

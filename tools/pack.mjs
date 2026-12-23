import fs from 'node:fs';
const wasm = fs.readFileSync('dist/clot.wasm');
const imports = WebAssembly.Module.imports(new WebAssembly.Module(wasm));
if (imports.length) throw new Error('The engine must import nothing, but asks for ' + JSON.stringify(imports));
const html = fs.readFileSync('web/index.src.html', 'utf8')
  .replace('__KB__', String(Math.round(wasm.length / 1024)))
  .replace('__WASM__', () => wasm.toString('base64'));
fs.writeFileSync('dist/index.html', html);
console.log(`dist/index.html: ${(html.length / 1024).toFixed(0)} KB, engine ${wasm.length} bytes, 0 imports`);

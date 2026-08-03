import { createRequire } from 'node:module';
import { access, readFile, readdir } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let ts;
try {
  ts = require('typescript');
} catch {
  ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js');
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(path));
    else if (['.js', '.jsx', '.mjs'].includes(extname(path))) out.push(path);
  }
  return out;
}

const files = await walk(root);
const errors = [];
let imports = 0;

for (const file of files) {
  const source = await readFile(file, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      allowJs: true,
    },
  });

  for (const diagnostic of result.diagnostics || []) {
    if (diagnostic.category === ts.DiagnosticCategory.Error) {
      errors.push(`${file}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`);
    }
  }

  const importPattern = /from\s+['"](\.[^'"]+)['"]|import\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g;
  let match;
  while ((match = importPattern.exec(source))) {
    imports += 1;
    const specifier = match[1] || match[2];
    const base = resolve(dirname(file), specifier);
    const candidates = [
      base,
      `${base}.js`,
      `${base}.jsx`,
      `${base}.mjs`,
      resolve(base, 'index.js'),
      resolve(base, 'index.jsx'),
    ];
    let found = false;
    for (const candidate of candidates) {
      try {
        await access(candidate);
        found = true;
        break;
      } catch {
        // Try the next candidate.
      }
    }
    if (!found) errors.push(`${file}: missing relative import ${specifier}`);
  }
}

if (errors.length) throw new Error(errors.join('\n'));
console.log(`Syntax valid: ${files.length} JavaScript/JSX files; ${imports} relative imports resolved.`);

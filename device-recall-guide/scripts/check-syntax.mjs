import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let ts;
try { ts = require('typescript'); } catch {
  const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
  ts = require(path.join(globalRoot, 'typescript'));
}
const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const roots = ['src', 'functions', 'scripts'];
const failures = [];
let checked = 0;

async function walk(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(full);
  }
  return files;
}

for (const folder of roots) {
  const files = await walk(path.join(ROOT, folder));
  for (const file of files) {
    const source = await fs.readFile(file, 'utf8');
    const result = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
        allowJs: true,
      },
      fileName: file,
      reportDiagnostics: true,
    });
    checked += 1;
    for (const diagnostic of result.diagnostics || []) {
      if (diagnostic.category === ts.DiagnosticCategory.Error) {
        failures.push(`${path.relative(ROOT, file)}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`);
      }
    }
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`${checked} JavaScript/JSX files passed syntax transpilation.`);

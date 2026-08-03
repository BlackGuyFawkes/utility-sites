import ts from 'typescript';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const files = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(target);
    else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(target);
  }
}
await walk(path.resolve('.'));

const errors = [];
for (const file of files) {
  const source = await readFile(file, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      allowJs: true,
    },
    reportDiagnostics: true,
  });
  for (const diagnostic of result.diagnostics || []) {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
    errors.push(`${path.relative('.', file)}: ${message}`);
  }
}
if (errors.length) throw new Error(`Syntax diagnostics:\n${errors.join('\n')}`);
console.log(`Syntax check passed: ${files.length} JavaScript/JSX files.`);

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist', 'pages');
const published = path.join(root, 'public', 'publication');
for (const name of ['home-page.json', 'site-content.json']) {
  await readFile(path.join(published, name));
}

const projectFile = path.join(root, 'lib', 'projects.ts');
const source = ts.createSourceFile(projectFile, await readFile(projectFile, 'utf8'), ts.ScriptTarget.Latest, true);
const projects = source.statements
  .filter(ts.isVariableStatement)
  .flatMap(statement => [...statement.declarationList.declarations])
  .find(declaration => declaration.name.getText(source) === 'projects')?.initializer;
if (!projects || !ts.isArrayLiteralExpression(projects)) throw new Error('Could not read portfolio project routes.');
const slugs = projects.elements.map(project => {
  if (!ts.isObjectLiteralExpression(project)) throw new Error('Expected a project object.');
  const id = project.properties.find(property => ts.isPropertyAssignment(property) && property.name.getText(source) === 'id');
  if (!id || !ts.isPropertyAssignment(id) || !ts.isStringLiteral(id.initializer) || !/^[a-z0-9-]+$/.test(id.initializer.text)) {
    throw new Error('Invalid portfolio project slug.');
  }
  return id.initializer.text;
});

await build({
  configFile: path.join(root, 'vite.preview.config.ts'),
  mode: 'github-pages',
  build: { outDir: output, emptyOutDir: true },
});

const routes = ['cases', 'archive', 'about', 'resume', 'contact', 'typography'];
for (const slug of [...slugs, 'node']) routes.push(`project/${slug}`, `cases/${slug}`);
await Promise.all(routes.map(async route => {
  const directory = path.join(output, route);
  await mkdir(directory, { recursive: true });
  await copyFile(path.join(output, 'index.html'), path.join(directory, 'index.html'));
}));
await copyFile(path.join(output, 'index.html'), path.join(output, '404.html'));
await writeFile(path.join(output, '.nojekyll'), '');

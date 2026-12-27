import { copyFile, link, mkdir, readFile, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const edgeone = process.argv.includes('--edgeone');
const output = path.resolve('dist', 'pages');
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

// Makers copies dist into .edgeone/assets on the same limited tmpfs as the
// checkout. Avoid a third physical copy of the unmodified portfolio media.
// Ordinary local builds keep independent, writable copies.
const linkMedia = edgeone && (root.startsWith('/dev/shm/') || process.argv.includes('--link-media'));
await build({
  configFile: path.join(root, 'vite.preview.config.ts'),
  mode: edgeone ? 'edgeone-pages' : 'github-pages',
  build: { outDir: output, emptyOutDir: true, copyPublicDir: !linkMedia },
});

if (linkMedia) {
  const assets = path.join(root, 'public');
  for (const file of await readdir(assets, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const src = path.join(file.parentPath, file.name);
    const dest = path.join(output, path.relative(assets, src));
    await mkdir(path.dirname(dest), { recursive: true });
    if (/\.(mp4|webm|webp|jpe?g|png|avif|glb)$/i.test(file.name)) {
      try {
        await link(src, dest);
        continue;
      } catch (error) {
        if (!['EXDEV', 'EPERM', 'ENOTSUP', 'EOPNOTSUPP'].includes(error.code)) throw error;
      }
    }
    await copyFile(src, dest);
  }
}

const routes = ['cases', 'archive', 'about', 'resume', 'contact', 'typography'];
for (const slug of [...slugs, 'node']) routes.push(`project/${slug}`, `cases/${slug}`);
await Promise.all(routes.map(async route => {
  const directory = path.join(output, route);
  await mkdir(directory, { recursive: true });
  await copyFile(path.join(output, 'index.html'), path.join(directory, 'index.html'));
}));
await copyFile(path.join(output, 'index.html'), path.join(output, '404.html'));
if (edgeone) {
  // Makers limits each public file to 25 MiB. Preserve the original GLB byte for byte.
  const avatarPath = path.join(output, 'models', 'yuson-avatar.glb');
  const avatar = await readFile(avatarPath);
  const midpoint = Math.ceil(avatar.length / 2);
  await Promise.all([
    writeFile(`${avatarPath}.part0`, avatar.subarray(0, midpoint)),
    writeFile(`${avatarPath}.part1`, avatar.subarray(midpoint)),
  ]);
  await unlink(avatarPath);

  const files = await readdir(output, { recursive: true, withFileTypes: true });
  for (const file of files.filter(entry => entry.isFile())) {
    const filename = path.join(file.parentPath, file.name);
    if ((await stat(filename)).size > 25 * 1024 * 1024) {
      throw new Error(`EdgeOne file exceeds 25 MiB: ${path.relative(output, filename)}`);
    }
  }
} else {
  await writeFile(path.join(output, '.nojekyll'), '');
}

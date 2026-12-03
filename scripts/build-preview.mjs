// Vinext emits a server build, not index.html. The existing local static preview
// needs an explicit SPA entry compiled from the SAME app component and CSS.
import {build} from 'vite';
import {fileURLToPath} from 'node:url';
await build({configFile:fileURLToPath(new URL('../vite.preview.config.ts',import.meta.url)),build:{outDir:'dist/client',emptyOutDir:false}});

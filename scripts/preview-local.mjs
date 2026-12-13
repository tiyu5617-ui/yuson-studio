import http from 'node:http';
import {spawn} from 'node:child_process';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {editorMediaFile,handleSiteContent} from './local-site-content.mjs';
import {createHomeHandler} from './local-home-page.mjs';
import {serveLocalTypeface} from './local-oppo-font.mjs';
const root=path.resolve(fileURLToPath(new URL('../dist/client/',import.meta.url)));
const port=Number(process.argv[2]||5174);
const handleHomePage=createHomeHandler();
const handleWorkPage=createHomeHandler({page:'work'});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.mp4':'video/mp4','.wav':'audio/wav','.woff2':'font/woff2','.ttf':'font/ttf'};
http.createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(await serveLocalTypeface(req,res,pathname))return;
    if(await handleHomePage(req,res,pathname,port))return;
    if(await handleWorkPage(req,res,pathname,port))return;
    if(await handleSiteContent(req,res,pathname,port))return;
    let file=path.resolve(root,`.${pathname}`);
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    // Only page routes fall back. Missing media must report a real 404.
    if(pathname==='/'||/^\/(about|resume|contact|editor|archive|cases|typography)\/?$/.test(pathname)||/^\/(project|cases)\/[^/]+\/?$/.test(pathname))file=path.join(root,'index.html');
    const localMedia=editorMediaFile(pathname,process.env.YUSON_HOME_EDITOR_STORAGE||undefined);
    if(localMedia) file=await stat(localMedia).then(()=>localMedia,error=>{
      if(error.code!=='ENOENT')throw error;
      return file;
    });
    const info=await stat(file);if(!info.isFile())throw Error('Not a file');
    const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if(range){const start=Number(range[1]),end=Math.min(Number(range[2]||info.size-1),info.size-1);if(start>end){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${info.size}`,'Content-Length':end-start+1});if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).pipe(res);}
    else{res.writeHead(200,{...headers,'Content-Length':info.size});if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);}
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
}).listen(port,'127.0.0.1',()=>{
  const url=`http://127.0.0.1:${port}/`;
  console.log(`YUSON built preview: ${url}\nSource: ${root}`);
  if(process.platform==='win32' && process.argv.includes('--open')){
    const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{stdio:'ignore',windowsHide:true});
    browser.on('error',()=>console.error(`Open ${url} in your browser.`));
    browser.unref();
  }
});

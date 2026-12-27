import {protectedFiles} from './lab-files.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('dist');
const types={'.woff2':'font/woff2','.webp':'image/webp','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.jfif':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.jpeg':'image/jpeg','.ttf':'font/ttf'};
import './catalogue-summary.mjs';
import {api} from './worker/core.mjs';
if(process.env.NODE_ENV==='production')throw Error('The development server cannot run in production.');
const {DB}=await import('./local-rooms.mjs').catch(error=>{
  console.warn('Local rooms need Node with node:sqlite.',error.message);
  return {};
});
const premium=new Set(protectedFiles);
const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const host=req.headers.host;
  if(!['127.0.0.1:4173','localhost:4173'].includes(host)||req.socket.remoteAddress!=='127.0.0.1'){
    return res.writeHead(403).end();
  }
  try{
    const url=new URL(req.url,'http://'+host);
    if(url.origin!=='http://'+host)return res.writeHead(403).end();
    const pathname=decodeURIComponent(url.pathname);
    if(pathname==='/api/me'||/^\/api\/rooms(\/|$)/.test(pathname)){
      const headers=new Headers();
      for(const name of ['origin','authorization','content-type','content-length']){
        if(req.headers[name])headers.set(name,req.headers[name]);
      }
      const request=new Request(url,{method:req.method,headers,
        ...(['GET','HEAD'].includes(req.method)?{}:{body:req,duplex:'half'})});
      const response=await api(request,{DB});
      return res.writeHead(response.status,Object.fromEntries(response.headers)).end(await response.text());
    }
    let name=pathname.slice(1)||'index.html';
    if(premium.has(name)||name.startsWith('lab-art/'))return res.writeHead(403).end();
    if(name.startsWith('premium/')){
      res.setHeader('Cache-Control','private, no-store');
      name=name.slice(8);
      if(!premium.has(name))return res.writeHead(404).end();
    }
    const file=name==='development.js'?path.resolve(name):path.resolve(root,name==='offline-shell.html'?'index.html':name);
    if(name!=='development.js'&&(!file.startsWith(root+path.sep)||file.startsWith(root+'/server/')))return res.writeHead(403).end();
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end('Not found');
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    // Install-time cache fetches receive the free, unmodified shell. Live
    // navigations get the development entry and fresh asset URLs, even with
    // a cache-first worker from an older release still controlling the tab.
    if(name==='index.html'){
      const html=fs.readFileSync(file,'utf8')
        .replace('<script src="app.js','<script src="development.js" defer></script><script src="app.js')
        .replace(/(href|src)="([^"?]+\.(?:js|css))(?:\?[^"]*)?"/g,(_,attr,asset)=>{
          const target=asset==='development.js'?asset:path.join(root,asset);
          return `${attr}="${asset}?modified=${fs.statSync(target).mtimeMs}"`;
        });
      return res.end(html);
    }
    if(name==='sw.js'){
      // Development requests always use the latest files while connected.
      const sw=fs.readFileSync(file,'utf8')
        .replaceAll('./index.html','./offline-shell.html')
        .replace('caches.match(event.request).then(cached=>cached||fetch(event.request))',
        'fetch(event.request).catch(()=>caches.match(event.request))');
      return res.end(sw);
    }
    fs.createReadStream(file).pipe(res);
  }catch(error){console.error(error);res.writeHead(400).end('Bad request');}
});
server.listen(4173,'127.0.0.1',()=>console.log('Development only: http://127.0.0.1:4173'));

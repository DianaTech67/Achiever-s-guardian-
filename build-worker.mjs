import {protectedFiles} from './lab-files.mjs';
import './catalogue-summary.mjs';
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const root=path.resolve('dist'),assets={};
// Keep previous presentation artwork and styles out of the deployed bundle.
const retired = new Set(['lab-apparatus.png','three.min.js','lab3d.js','logo.css','upgrade.css','welcome-trial.css',
  'guardian-logo.jpg','labubu-pink.png','lilac-desk.jfif','pink-study.jfif','study-mood.jfif',
  'caveat-bold.ttf','nunito-bold.ttf','nunito-regular.ttf','Nunito-LICENSE.txt','Caveat-LICENSE.txt']);
function scan(dir){for(const name of fs.readdirSync(dir)){if(['server','.openai'].includes(name)||retired.has(name)||/^(girl|boy)-.*\.jpeg$/.test(name))continue;const file=path.join(dir,name);if(fs.statSync(file).isDirectory())scan(file);else {const key='/'+path.relative(root,file).replaceAll('\\','/');assets[key]=fs.readFileSync(file).toString('base64');}}}scan(root);
const c={};vm.createContext(c);for(const file of ['science-curriculum.js','humanities-curriculum.js','additional-curriculum.js'])if(fs.existsSync(path.join(root,file)))vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c);const context=vm.runInContext('[...(typeof SCIENCE_CURRICULUM!=="undefined"?SCIENCE_CURRICULUM:[]),...(typeof HUMANITIES_CURRICULUM!=="undefined"?HUMANITIES_CURRICULUM:[]),...(typeof ADDITIONAL_CURRICULUM!=="undefined"?ADDITIONAL_CURRICULUM:[])]',c);
// The bundle contains reviewed public text only. Never read private editorial drafts.
const publications=fs.readFileSync(path.join(root,'published-lessons.js'),'utf8');
const entries=JSON.parse(publications.slice(publications.indexOf('['),publications.lastIndexOf(']')+1));
for(const {topicId,title,objective,explanation,source} of entries){
  const topic=context.find(t=>t.id===topicId);
  if(!topic)throw Error('Publication has no matching curriculum topic');
  topic.publication={title,objective,explanation,source};
}
const core=fs.readFileSync('worker/core.mjs','utf8').replace(/^export /gm,'');const hosting=JSON.parse(fs.readFileSync('.openai/hosting.json','utf8'));if(hosting.static)throw Error('Worker publication must remove the old static manifest field.');
const runtime=String.raw`
const ASSETS=${JSON.stringify(assets)};
const TOPIC_CONTEXT=${JSON.stringify(context)};
${core}
const MIME={woff2:'font/woff2',webp:'image/webp',html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',jfif:'image/jpeg',svg:'image/svg+xml',ttf:'font/ttf',json:'application/json',webmanifest:'application/manifest+json',xml:'application/xml',txt:'text/plain; charset=utf-8'};
let cleanupAt=0;
export default {async fetch(request,env,ctx){const u=new URL(request.url);if(Date.now()>cleanupAt){cleanupAt=Date.now()+300000;ctx.waitUntil(cleanExpired(env).catch(()=>{}));}
if(u.pathname.startsWith('/api/'))return api(request,env,TOPIC_CONTEXT);
if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
if(u.pathname==='/sitemap.xml'){const origin=env.PUBLIC_ORIGIN||'https://archievers-guardian.dualbutton16.chatgpt.site';return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+origin+'/</loc></url>'+TOPIC_CONTEXT.filter(t=>(t.coverage!=='index'||t.publication)&&!t.framework&&!t.provisional).map(t=>'<url><loc>'+origin+'/topics/'+encodeURIComponent(t.id)+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}});}
if(u.pathname.startsWith('/topics/')){let id;try{id=decodeURIComponent(u.pathname.slice(8));}catch{return new Response('Not found',{status:404});}const t=TOPIC_CONTEXT.find(x=>x.id===id);if(!t)return new Response('Topic not found',{status:404});const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let page=new TextDecoder().decode(Uint8Array.from(atob(ASSETS['/index.html']),x=>x.charCodeAt(0)));page=page.replace('<head>','<head><base href="/">'+((t.coverage==='index'&&!t.publication)||t.provisional?'<meta name="robots" content="noindex,follow">':'')).replace(/<title>[\s\S]*?<\/title>/,'<title>'+escape(t.title)+' · Achievers Guardian</title>').replace(/<link rel="canonical"[^>]*>/,'<link rel="canonical" href="https://archievers-guardian.dualbutton16.chatgpt.site/topics/'+encodeURIComponent(id)+'">').replace(/<main id="main"[\s\S]*?<\/main>/,'<main id="main" tabindex="-1"><article class="reader"><h1>'+escape(t.title)+'</h1><p>Senior '+Number(t.year)+' · '+escape(t.coverage)+'</p>'+(t.publication?'<a href="/#learn/'+encodeURIComponent(t.id)+'">'+escape(t.publication.title)+'</a>':'')+(t.keyIdeas||[]).map(x=>'<p>'+escape(x)+'</p>').join('')+'<p><a href="'+escape(t.source)+'">NCDC syllabus source</a></p></article></main>');return new Response(request.method==='HEAD'?null:page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=0, must-revalidate'}});}

if(u.pathname==='/billing-return')return new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>Verify subscription</title><p>Return to Achievers Guardian to verify your payment. Access is granted only after server verification.</p><a href="/#membership">Return to membership</a><script>location.replace("/#membership?transaction_id="+encodeURIComponent(new URLSearchParams(location.search).get("transaction_id")||"")+"&tx_ref="+encodeURIComponent(new URLSearchParams(location.search).get("tx_ref")||""));</script>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
let key=u.pathname==='/'?'/index.html':u.pathname;
if(key.startsWith('/premium/')){const name=key.slice(9),feature=name==='voice.js'?'dictation':'lab';if(!${JSON.stringify(protectedFiles)}.includes(name))return new Response('Not found',{status:404});if(!await canUsePremium(request,env,feature))return new Response('An active subscription is required.',{status:403,headers:{'Cache-Control':'no-store'}});key='/'+name;}
else if(key.startsWith('/lab-art/')||${JSON.stringify(protectedFiles)}.includes(key.slice(1)))return new Response('Use the subscriber workbench.',{status:403,headers:{'Cache-Control':'no-store'}});
const encoded=ASSETS[key];if(encoded===undefined)return new Response('Page not found',{status:404});const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':MIME[key.split('.').pop()]||'application/octet-stream','Cache-Control':key==='/sw.js'?'no-cache':u.pathname.startsWith('/premium/')?'private, no-store':'public, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
}};`;
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});fs.writeFileSync('dist/server/index.js',runtime);fs.writeFileSync('dist/.openai/hosting.json',JSON.stringify(hosting,null,2));console.log('Worker built:',Object.keys(assets).length,'embedded assets;',context.length,'server-owned topic contexts;',Buffer.byteLength(runtime),'bytes.');

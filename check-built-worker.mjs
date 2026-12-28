import {protectedFiles} from './lab-files.mjs';
import assert from 'node:assert/strict';
const worker=(await import('./dist/server/index.js?check='+Date.now())).default;const ctx={waitUntil(p){p.catch(()=>{});}};const get=path=>worker.fetch(new Request('https://guardian.example'+path),{},ctx);
const home=await get('/');assert.equal(home.status,200);assert((await home.text()).includes('Achievers Guardian'));
for(const [file,type] of [['/assets/guardian-student.webp','image/webp'],['/fonts/jakarta.woff2','font/woff2']]){
  const response=await get(file);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-type'),type);
}
for(const file of ['/assets/girl-classroom.jpeg','/assets/boy-books.jpeg','/logo.css'])assert.equal((await get(file)).status,404);
for(const file of ['/rooms.css','/rooms.js','/membership.js','/focus.css','/focus.js','/learn.css','/hubs.js','/hubs.css','/published-lessons.js','/academic.js','/platform.js','/additional-curriculum.js','/science-curriculum.js','/humanities-curriculum.js'])assert.equal((await get(file)).status,200,file);
for(const file of protectedFiles.flatMap(f=>['/'+f,'/premium/'+f])){const r=await get(file);assert.equal(r.status,403,file);assert(r.headers.get('Cache-Control').includes('no-store'));}
assert.equal((await get('/server/index.js')).status,404,'Worker source is not a public static asset');assert.equal((await get('/drizzle/0000_guardian_services.sql')).status,404);
const t=await get('/topics/science-math-s3t3-simultaneous-equations');assert.equal(t.status,200);const text=await t.text();assert(text.includes('<base href="/">'));assert(text.includes('<title>Simultaneous equations'));assert(text.includes('NCDC syllabus source'));
const sitemap=await get('/sitemap.xml'),xml=await sitemap.text();assert(xml.includes('/topics/science-math-s3t3-simultaneous-equations'));assert(!xml.includes('additional-luganda-'),'Index-only language locators are excluded from search sitemap');
const manifest=await (await get('/manifest.webmanifest')).json();assert.equal(manifest.display,'standalone');assert.equal(manifest.id,'/');for(const size of [192,512]){assert(manifest.icons.some(x=>x.sizes===size+'x'+size));const bytes=new Uint8Array(await (await get('/assets/app-icon-'+size+'.png')).arrayBuffer());assert.deepEqual([...bytes.slice(0,8)],[137,80,78,71,13,10,26,10]);}
assert.equal((await get('/Achievers-Guardian-Founder-Review.html')).status,404);
assert.equal((await get('/drizzle/0002_room_mode.sql')).status,404);
assert(!(await (await get('/')).text()).includes('Private founder review'));
for(const path of ['/development.js','/local-rooms.mjs','/server.mjs'])assert.equal((await get(path)).status,404);
assert(!(await (await get('/')).text()).includes('development.js'));
assert.equal((await get('/lab-totals.js')).status,200);
const me=await (await get('/api/me')).json();assert.equal(me.aiReady,false);assert.equal(me.billingReady,false);assert.equal(me.entitlements.lab,false);assert.equal(me.entitlements.dictation,false);
console.log('PASS: actual built Worker serves the free app, public topic pages, sitemap, install manifest and PNG icons; denies premium/source downloads; reports unconfigured services honestly.');

assert.equal((await get('/content/editorial.mjs')).status,404,'No internal editing tools in the Worker');

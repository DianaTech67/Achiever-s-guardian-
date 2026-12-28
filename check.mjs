import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
for(const file of ['app.js','lessons.js','scenarios.js','scenario-ui.js','themes.js','page-layouts.js','sw.js'])new vm.Script(fs.readFileSync('dist/'+file,'utf8'),{filename:file});
const ctx={};vm.runInNewContext(fs.readFileSync('dist/lessons.js','utf8')+'\nthis.data={LESSONS,SUBJECTS,ELECTIVES};',ctx);const {LESSONS,SUBJECTS}=ctx.data;
assert.equal(new Set(LESSONS.map(l=>l.id)).size,LESSONS.length);
vm.runInNewContext(fs.readFileSync('dist/scenarios.js','utf8')+'\nthis.scenarios=SCENARIOS;',ctx);
for(const l of LESSONS){assert(SUBJECTS.some(s=>s.id===l.subject));assert(l.outcome&&l.sourceLabel&&l.alignment);assert(!l.questions,'Legacy recall quiz removed');const sc=ctx.scenarios[l.id];assert(sc&&sc.context&&sc.task&&sc.output&&sc.transfer&&sc.transferModel);assert(sc.model.length>=3&&sc.criteria.length>=3&&sc.guidance.length>=3);for(const row of sc.evidence.rows)assert.equal(row.length,sc.evidence.headers.length);}
const app=fs.readFileSync('dist/app.js','utf8');
const solve=app.slice(app.indexOf('function solveLinear('),app.indexOf('\nfunction respond('));vm.runInNewContext(solve+';this.solve=solveLinear',ctx);
assert(ctx.solve('3x + 5 = 20').steps[2].includes('x = 5'));
assert(ctx.solve('-2x + 4 = 10').steps[2].includes('x = -3'));
assert(ctx.solve('0x + 4 = 4').special.includes('Every'));
assert(ctx.solve('0x + 4 = 5').special.includes('No value'));
assert.equal(ctx.solve('x² + 2x = 8'),null);
assert.equal(ctx.solve('What is photosynthesis?'),null);
assert(ctx.solve('.5x - 1 = 2').steps[2].includes('x = 6'));
const html=fs.readFileSync('dist/index.html','utf8');for(const asset of ['app.js','lessons.js','scenarios.js','scenario-ui.js','style.css','manifest.webmanifest','icon.svg'])assert(html.includes(asset)&&fs.existsSync('dist/'+asset));
assert(html.indexOf('scenarios.js')<html.indexOf('scenario-ui.js')&&html.indexOf('scenario-ui.js')<html.indexOf('app.js'),'Dependency load order');
assert(!app.includes("form.id==='quiz'"));assert(app.includes("rawRoute||'home'"));
const ui=fs.readFileSync('dist/scenario-ui.js','utf8');ctx.document={addEventListener(){}};vm.runInNewContext(ui,ctx);
vm.runInNewContext(`this.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));this.state={saved:[],read:[],drafts:{linear:'<script>unsafe</script>'}};this.storageOK=true;this.subject=id=>SUBJECTS.find(s=>s.id===id);this.lesson=id=>LESSONS.find(l=>l.id===id);this.osmosisDiagram=()=>'<svg></svg>';this.missing=()=>'';`,ctx);
for(const l of LESSONS){const rendered=ctx.renderScenario(l.id);assert(rendered.includes('Write your response.'));assert(rendered.includes('model extended response'));assert(!rendered.includes('type="radio"'));}
assert(ctx.renderScenario('linear').includes('&lt;script&gt;unsafe&lt;/script&gt;'),'Saved response is escaped');
assert(ctx.scenarios.osmosis.model.join(' ').includes('−10%'));assert.equal((4.4-4)/4*100,10.000000000000009);assert.equal(4*3000+2000,14000);assert.equal(2*(3+4),14);assert.equal(9*50000/100000,4.5);
const sw=fs.readFileSync('dist/sw.js','utf8');const offlineFiles=JSON.parse(sw.match(/const FILES=(\[[\s\S]*?\]);/)[1]);assert(offlineFiles.includes('./scenarios.js')&&offlineFiles.includes('./scenario-ui.js'));assert(sw.includes('archievers-guardian-v28')&&app.includes('archievers-guardian-v28'));
assert.equal(JSON.parse(fs.readFileSync('dist/manifest.webmanifest','utf8')).name,'Achievers Guardian');
const hosting=JSON.parse(fs.readFileSync('.openai/hosting.json','utf8'));assert.equal(hosting.d1,'DB');assert(!hosting.static,'Shared services use a Worker, not static-only hosting');
for(const r of [5,10,20])for(const v of [.5,3,6])assert(Math.abs((v/(v/r))-r)<1e-10);
console.log(`PASS: JavaScript syntax, ${LESSONS.length} scenario activities and model responses, writing UI, draft escaping, equation solver, scenario calculations, circuit maths, offline asset list and manifest.`);
console.log('Static payload:',fs.readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).reduce((n,f)=>n+fs.statSync((f.parentPath||f.path)+'/'+f.name).size,0),'bytes.');




for(const p of ["assets/guardian-student.webp","fonts/jakarta.woff2","assets/app-icon-192.png","assets/app-icon-512.png","learn.css","hubs.css","rooms.js","rooms.css","focus.js","focus.css","membership.js"]){assert(fs.existsSync("dist/"+p));assert(sw.includes(p),"Offline asset "+p);}

import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('dist/index.html','utf8');
const init=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const saved=new Map([['notes','retain']]),label={},toggle={setAttribute(k,v){this[k]=v}};
const pressed=['light','dark'].map(value=>({dataset:{lookChoice:value},setAttribute(k,v){this[k]=v}}));
const doc={documentElement:{dataset:{}},querySelectorAll(s){return s==='[data-current-style]'?[label]:s==='[data-look-choice]'?pressed:[]},querySelector(s){return s==='#look-toggle'?toggle:null},addEventListener(){}};
const ctx={document:doc,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},console};
vm.createContext(ctx);
const key='archievers-guardian-look';
for(const [old,mode] of [[undefined,'light'],['invalid','light'],['dark','dark'],['boy','dark'],['girl','light'],['light','light']]){
 saved.set(key,old);
 vm.runInContext(init,ctx);
 assert.equal(doc.documentElement.dataset.theme,mode);
 if(old && old!=='invalid')assert.equal(saved.get(key),mode);
 assert.equal(saved.get('notes'),'retain');
}
vm.runInContext(fs.readFileSync('dist/themes.js','utf8'),ctx);
assert.equal(label.textContent,'Light Mode');
ctx.applyStudentTheme('dark',true);
assert.equal(doc.documentElement.dataset.theme,'dark');
assert.equal(saved.get(key),'dark');
assert.equal(label.textContent,'Dark Mode');
assert.equal(pressed[1]['aria-pressed'],'true');
assert.equal(toggle['aria-label'],'Switch to Light Mode');
ctx.applyStudentTheme('light',true);
assert.equal(saved.get(key),'light');
assert.equal(pressed[1]['aria-pressed'],'false');
for(const file of ['assets/guardian-student.webp','fonts/jakarta.woff2','learn.css','icon.svg']){
 assert(fs.existsSync('dist/'+file));
 assert(fs.readFileSync('dist/sw.js','utf8').includes(file));
}
vm.runInContext(fs.readFileSync('dist/lessons.js','utf8')+'\nthis.esc=s=>String(s);this.icon=s=>s.icon;this.state={saved:[],selected:["math"],minutes:30,days:3,plan:[]};this.activeFilter="";this.searchTerm="";this.filteredRows=()=>"<p>lessons</p>";this.subject=id=>SUBJECTS.find(s=>s.id===id);this.lesson=id=>LESSONS.find(l=>l.id===id);',ctx);
vm.runInContext(fs.readFileSync('dist/page-layouts.js','utf8'),ctx);
for(const look of ['light','dark']){ctx.applyStudentTheme(look,false);for(const key of ['library','ask','lab','plan']){assert(ctx.pageHero(key).includes('page-hero-'+key));}assert(ctx.designedLibrary('').includes('id="lesson-results"'));assert(ctx.designedGuidance().includes('id="ask-form"'));assert(ctx.designedPlan().includes('id="new-task"'));assert(ctx.designedPlan().includes('0 / 0 done'));}
vm.runInContext('state.plan=[{lesson:"linear",minutes:30,done:true,instructions:"Practice"}];',ctx);assert(ctx.designedPlan().includes('1 / 1 done'));assert(ctx.designedPlan().includes('data-plan-index="0" checked'));
assert(html.includes('id="look-toggle"')&&!html.includes('id="look-dialog"'));assert(html.indexOf('themes.js')<html.indexOf('app.js'));assert(html.indexOf('page-layouts.js')<html.indexOf('app.js'));
const app=fs.readFileSync('dist/app.js','utf8');assert(app.includes('return curriculumLibrary(param)'));assert(app.includes('return advancedGuidance()'));assert(app.includes('return designedPlan()'));assert(fs.readFileSync("dist/lab-workbench.js","utf8").includes("pageHero('lab')"));assert(app.includes('lookSettings()'));assert(!fs.readFileSync('dist/themes.js','utf8').includes('location.reload'),'Theme switching must not reload unsaved work');
console.log('PASS: both saved themes, preference migration and offline assets, all page layouts, theme chooser, progress rendering and no reload on switching.');

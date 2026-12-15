import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('../Archievers-Guardian.html','utf8');
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes('application/json')).map(m=>m[2]);
for(const look of ['girl','boy']){const nodes=new Map(),values=new Map([['archievers-guardian-look',look]]);const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:id==='#resistance'?'10':'3',style:{},setAttribute(){}});return nodes.get(id);};const context={document:{documentElement:{dataset:{},style:{setProperty(){}}},querySelector:node,querySelectorAll(){return [];},addEventListener(){}},window:{addEventListener(){},scrollTo(){}},location:{hash:'',protocol:'file:'},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},navigator:{onLine:false},setTimeout(){},clearTimeout(){},console};vm.createContext(context);for(const code of scripts)vm.runInContext(code,context);assert.equal(context.document.documentElement.dataset.theme,look);for(const route of ['home','library','ask','lab','plan','voice','meetings','membership','install','privacy','settings','lesson/osmosis']){context.location.hash='#'+route;vm.runInContext('render()',context);assert(node('#main').innerHTML.length>200,route+' rendered');}assert(node('#connection').textContent.includes('Offline presentation'));vm.runInContext('applyStudentTheme(currentLook==="boy"?"girl":"boy",true)',context);assert.equal(values.get('archievers-guardian-look'),look==='girl'?'boy':'girl');}
assert(html.includes('>Male</strong>')&&html.includes('>Female</strong>'));
assert(!html.includes('Boy style')&&!html.includes('Girl style'));
assert(!/<script src=|<link rel="stylesheet"/.test(html));
console.log('PASS: standalone app runs free pages and premium gates, settings and a lesson in both themes; labels, saved switching and offline status checked. Browser visuals remain unverified.');

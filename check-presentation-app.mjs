import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('../Archievers-Guardian.html','utf8');
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes('application/json')).map(m=>m[2]);
for(const look of ['light','dark']){const nodes=new Map(),values=new Map([['archievers-guardian-look',look]]);const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:id==='#resistance'?'10':'3',style:{},setAttribute(){}});return nodes.get(id);};const context={document:{documentElement:{dataset:{},style:{setProperty(){}}},querySelector:node,querySelectorAll(){return [];},addEventListener(){}},window:{addEventListener(){},scrollTo(){}},location:{hash:'',protocol:'file:'},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},navigator:{onLine:false},setTimeout(){},clearTimeout(){},console};vm.createContext(context);for(const code of scripts)vm.runInContext(code,context);assert.equal(context.document.documentElement.dataset.theme,look);for(const route of ['home','library','ask','lab','plan','voice','meetings','membership','install','privacy','settings','lesson/osmosis']){context.location.hash='#'+route;vm.runInContext('render()',context);assert(node('#main').innerHTML.length>200,route+' rendered');}assert.equal(node('#connection').textContent,'');assert(html.includes('Offline access'));vm.runInContext('applyStudentTheme(currentLook==="dark"?"light":"dark",true)',context);assert.equal(values.get('archievers-guardian-look'),look==='light'?'dark':'light');}
assert(html.includes('Dark Mode')&&html.includes('Light Mode'));
assert(html.includes('data:image/webp;base64,')&&html.includes('data:font/woff2;base64,'));
assert(!html.includes('>Female</strong>')&&!html.includes('>Male</strong>'));
assert(!html.includes('Boy style')&&!html.includes('Girl style'));
assert(!/<script src=|<link rel="stylesheet"/.test(html));
const founder=fs.readFileSync('../Achievers-Guardian-Founder-Review.html','utf8');
for(const marker of ['Private founder review ·','function virtualLab(','function mountVirtualLab(','function modelReading(']){
 assert(founder.includes(marker),marker);
 assert(!html.includes(marker),marker);
}
for(const file of [html,founder]){
 assert(file.includes('function focusRoom(')&&file.includes('function membershipCards(')&&file.includes('function meetingsPage('));
 assert(!file.includes('US$5'));
}
console.log('PASS: standalone app runs free pages and premium gates, settings and a lesson in both themes; labels, saved switching and offline status checked. Browser visuals remain unverified.');

import {labImages} from './lab-files.mjs';
for(const file of labImages){
 const embedded=fs.readFileSync('dist/'+file).toString('base64');
 assert(founder.includes(embedded)&&!html.includes(embedded),file);
}
for(const marker of ['function labDraft(','function liveArt(','const labSchemas','function restoreEvidence(']){
 assert(founder.includes(marker)&&!html.includes(marker),marker);
}
assert(!founder.includes('function mountLab3D('));

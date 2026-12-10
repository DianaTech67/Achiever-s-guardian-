import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync('dist/'+f,'utf8');
const events={},nodes=new Map(),saved=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{value:id==='#voice-language'?'en-GB':'',textContent:'',innerHTML:'',disabled:false});return nodes.get(id);};
const ctx={document:{querySelector:node,addEventListener:(n,f)=>(events[n]||=[]).push(f)},window:{addEventListener(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},location:{hash:'#voice'},console,setTimeout,toast(){},downloadText(){},esc:s=>String(s).replaceAll('<','&lt;'),pageHero:()=>'',labubuCharm:()=>'',applyStudentTheme(){},currentLook:'girl'};vm.createContext(ctx);
for(const f of ['practical-catalog.js','lab3d.js','lab-workbench.js','voice.js']){new vm.Script(read(f),{filename:f});vm.runInContext(read(f),ctx);}
const ps=vm.runInContext('PRACTICALS',ctx);assert.equal(ps.length,22);assert.equal(new Set(ps.map(p=>p.id)).size,ps.length);
for(const p of ps){for(const field of ['scenario','aim','hypothesis','safety','expected','conclusion','source','review'])assert(p[field]?.length>10,p.id+' '+field);assert(p.equipment.length&&p.procedure.length);assert(p.source.startsWith('https://ncdc.go.ug/'));vm.runInContext(`chosenPractical=${JSON.stringify(p.id)}`,ctx);for(const tab of ['bench','reference','drawing','report']){vm.runInContext(`labTab=${JSON.stringify(tab)}`,ctx);assert(ctx.virtualLab().includes(p.title));}}
assert.equal(ctx.modelReading('circuit',3,10).value,.3);
assert(Math.abs(ctx.modelReading('pendulum',1,1).value-2.006)<.001);
assert.equal(ctx.modelReading('density',20,60).value,3);
assert.equal(ctx.modelReading('neutralization',25,1).value,7);
assert.equal(ctx.modelReading('neutralization',0,1).value,1);
assert(ctx.modelReading('neutralization',50,1).value>12);
assert.equal(ctx.modelReading('chromatography',8,1).value,.65);
for(const mode of ['circuit','pendulum','density','osmosis','microscope','filtration','neutralization','chromatography'])assert(Number.isFinite(ctx.modelReading(mode,4,10).value));
let starts=0,aborts=0,recognition;
class Speech {constructor(){recognition=this;}start(){starts++;this.onstart();}stop(){this.onend();}abort(){aborts++;}}
ctx.window.SpeechRecognition=Speech;
ctx.mountVoice();assert.equal(starts,0,'Rendering must not activate microphone');
node('#voice-transcript').value='Help with';ctx.startVoice();assert.equal(starts,1);assert(node('#voice-start').disabled);
recognition.onresult({resultIndex:0,results:[Object.assign([{transcript:' osmosis'}],{isFinal:true})]});assert.equal(node('#voice-transcript').value,'Help with osmosis');
ctx.stopVoice();assert.equal(aborts,1);assert.equal(recognition.onresult,null,'Stale recognition must not modify another page');assert(node('#voice-stop').disabled);
ctx.startVoice();recognition.onerror({error:'not-allowed'});assert(node('#voice-status').textContent.includes('denied'));
ctx.stopVoice();delete ctx.window.SpeechRecognition;ctx.mountVoice();assert(node('#voice-start').disabled);assert(node('#voice-support').textContent.includes('unavailable'));
// Build all eight scenes with actual Three.js geometries and a renderer stub.
// This checks construction/disposal, not WebGL rendering or visual appearance.
const c={console:{warn(){},error(){}},document:{createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})}),querySelector:node,addEventListener(){},removeEventListener(){}},window:{devicePixelRatio:1},requestAnimationFrame:()=>1,cancelAnimationFrame(){}};vm.createContext(c);vm.runInContext(read('vendor/three.min.js'),c);
let rendered,removed=0;const canvas={setAttribute(){},addEventListener(){},remove(){removed++;}};c.THREE.WebGLRenderer=class{constructor(){this.domElement=canvas;}setPixelRatio(){}setSize(){}render(scene){rendered=scene;}dispose(){}};
const host={clientWidth:360,clientHeight:340,appendChild(){}};c.document.querySelector=id=>id==='#bench-canvas'?host:node(id);let tick;c.requestAnimationFrame=f=>{tick=f;return 1;};vm.runInContext(read('lab3d.js'),c);
for(const mode of ['circuit','pendulum','density','osmosis','microscope','filtration','neutralization','chromatography']){node('#model-a').value='1';c.mountLab3D(mode);tick(16);assert(rendered?.isScene);let meshes=0;rendered.traverse(o=>{if(o.isMesh){meshes++;const p=o.geometry.attributes.position;for(let i=0;i<p.array.length;i++)assert(Number.isFinite(p.array[i]),mode+' finite geometry');}});assert(meshes>=4,mode+' solid apparatus');c.disposeLab3D();}assert.equal(removed,8);
const html=read('index.html'),sw=read('sw.js');for(const file of ['practical-catalog.js','lab3d.js','lab-workbench.js','voice.js','lab-voice.css','vendor/three.min.js','assets/lab-apparatus.png','assets/voice-microphone.jpg']){assert(sw.includes(file));assert(fs.existsSync('dist/'+file));}assert(html.indexOf('vendor/three.min.js')<html.indexOf('lab3d.js'));
console.log('PASS: 22 activity/report views, ideal model calculations, 8 Three.js scene constructions and disposal, speech opt-in/results/denial/unsupported fallback, offline assets. Actual browser graphics and microphone hardware remain unverified.');

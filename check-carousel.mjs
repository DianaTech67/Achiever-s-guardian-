import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class Element extends EventTarget {
  dataset={};
  setAttribute(key,value){this[key]=value;}
  contains(node){return node===this;}
  emit(type,fields={}){this.dispatchEvent(Object.assign(new Event(type),fields));}
}
const hero=new Element(), control=new Element(), copy=new Element();
const dots=[new Element(),new Element(),new Element()];
const slides=dots.map(()=>new Element());
hero.querySelectorAll=s=>s==='.welcome-slide'?slides:dots;
hero.querySelector=s=>s==='#welcome-toggle'?control:copy;
const document=new Element(),window=new Element(),media=new Element();
document.querySelector=()=>hero;
window.matchMedia=()=>media;
media.matches=false;
const pending=new Set();
const scope=vm.createContext({window,document,AbortController,
  setTimeout(fn,ms){assert.equal(ms,6000);pending.add(fn);return fn;},
  clearTimeout(fn){pending.delete(fn);}
});
vm.runInContext(fs.readFileSync('dist/welcome.js','utf8'),scope);
const leave=()=>vm.runInContext('unmountWelcome()',scope);
function tick(){
  assert.equal(pending.size,1);
  const fn=[...pending][0];pending.delete(fn);fn();
}
scope.mountWelcome();
for(const index of [1,2,0]){
  tick();
  assert.equal(hero.dataset.slide,String(index));
  assert.equal(slides.filter(s=>!s.inert).length,1);
  assert.equal(dots[index]['aria-pressed'],'true');
}
hero.emit('pointerenter',{pointerType:'mouse'});assert.equal(pending.size,0);
dots[2].emit('click');assert.equal(hero.dataset.slide,'2');
hero.emit('pointerleave');hero.emit('focusin');assert.equal(pending.size,0);
hero.emit('focusout');tick();
document.hidden=true;document.emit('visibilitychange');assert.equal(pending.size,0);
document.hidden=false;document.emit('visibilitychange');tick();
control.emit('click');assert.equal(pending.size,0);
assert.equal(control['aria-label'],'Resume slideshow');
leave();scope.mountWelcome();assert.equal(pending.size,0);
control.emit('click');tick();
media.matches=true;media.emit('change');assert.equal(pending.size,0);
dots[1].emit('click');assert.equal(slides[1].inert,false);
leave();document.emit('visibilitychange');assert.equal(pending.size,0);
console.log('PASS: six-second loop, inert slides, pagination, pause, hover, focus, hidden page, reduced motion and cleanup.');
